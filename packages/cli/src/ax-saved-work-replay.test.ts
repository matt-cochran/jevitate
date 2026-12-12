import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { projectJourneezeObservation } from "@jevitate/journey";
import { executeSavedWorkReplay } from "./ax-saved-work-replay.js";
import { parseSavedAxEvents, readSavedAxInput } from "./ax-saved-events.js";

const project = "11111111-1111-4111-8111-111111111111";
const item = "guide:22222222-2222-4222-8222-222222222222";
const url = "https://staging.example.test/mcp";
const id = "work-guide-read";
const fixture = {
  version: 1, fixtureId: id, authorityRef: "work.read", resource: url, expectedState: 1,
  descriptor: {
    contractVersion: 1, operationId: "work_get_work_item", runId: "saved-work-run",
    actorKind: "agent", surface: "mcp", authorityRef: "work.read", sourceKind: "synthetic",
    doneCheckRef: "journeeze.work.state",
    inputs: [{ name: "project_id", value: project }, { name: "item_id", value: item }],
  },
};
const result = (state: number) => ({ detail: { item: { item_id: item, state } } });

async function hosted(value: unknown, probe: (env: NodeJS.ProcessEnv, dir: string) => Promise<void>) {
  const dir = await mkdtemp(join(tmpdir(), "jev-work-replay-"));
  try {
    const path = join(dir, "fixture.json");
    const bytes = JSON.stringify(value);
    await writeFile(path, bytes, { mode: 0o600 });
    await probe({
      JOURNEEZE_MCP_URL: url,
      JOURNEEZE_AX_REPLAY_FIXTURE: path,
      JOURNEEZE_AX_REPLAY_FIXTURE_SHA256: createHash("sha256").update(bytes).digest("hex"),
    }, dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("runs the exact saved read and uses a fresh outcome observation", async () => {
  await hosted(fixture, async (env) => {
    const calls: string[][] = [];
    const replay = await executeSavedWorkReplay(id, env, async (p, i) => {
      calls.push([p, i]);
      return result(calls.length === 1 ? 2 : 1);
    });
    expect(calls).toEqual([[project, item], [project, item]]);
    expect(replay).toMatchObject({ state: "completed", doneCheck: "passed", attempts: 1 });
    expect(replay.events.map(({ eventKind }) => eventKind)).toEqual(["attempt", "done-check", "outcome"]);
  });
});

test("an execution acknowledgement cannot verify an unmet independent state", async () => {
  await hosted(fixture, async (env) => {
    let count = 0;
    const replay = await executeSavedWorkReplay(id, env, async () => result(++count === 1 ? 1 : 2));
    expect(count).toBe(2);
    expect(replay).toMatchObject({ state: "negative", doneCheck: "failed", code: "E_AX_DONE_NOT_MET" });
  });
});

test("refuses tampering, resource substitution and generic execution before connecting", async () => {
  let connected = 0;
  const spy = async () => { connected++; return result(1); };
  await hosted(fixture, async (env) => {
    await expect(executeSavedWorkReplay(id, { ...env, JOURNEEZE_AX_REPLAY_FIXTURE_SHA256: "a".repeat(64) }, spy)).rejects.toThrow(/reviewed digest/);
    await expect(executeSavedWorkReplay(id, { ...env, JOURNEEZE_MCP_URL: "https://other.test/mcp" }, spy)).rejects.toThrow(/does not authorize/);
    await expect(executeSavedWorkReplay("other-fixture", env, spy)).rejects.toThrow(/does not authorize/);
  });
  await hosted({ ...fixture, descriptor: { ...fixture.descriptor, operationId: "work_decide_work_item" } }, async (env) => {
    await expect(executeSavedWorkReplay(id, env, spy)).rejects.toThrow(/does not authorize/);
  });
  expect(connected).toBe(0);
});

const bound = {
  ...fixture,
  descriptor: { ...fixture.descriptor, tenantId: "tenant", productId: project, jobId: "job", outcomeId: "outcome" },
};

test("exports the measured Work outcome for the local report without granting upload proof", async () => {
  await hosted(bound, async (env, dir) => {
    const file = join(dir, "observations.json");
    const replay = await executeSavedWorkReplay(id, env, async () => result(1), file);
    expect(replay.events.map(({ eventKind }) => eventKind)).toEqual(["attempt", "done-check", "outcome"]);
    const parsed = parseSavedAxEvents(await readSavedAxInput(file));
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data).toEqual([
      expect.objectContaining({ event_kind: "tool-result", success: true, guidance: null }),
      expect.objectContaining({
        tenant_id: "tenant", product_id: project, job_id: "job", outcome_id: "outcome",
        source_kind: "synthetic", event_kind: "outcome-verified", verified: true,
      }),
    ]);
    expect(projectJourneezeObservation(parsed.data[1]!, {
      localTenantId: "tenant", localProductId: project, tenantId: "tenant", projectId: project,
    })).toBeUndefined();
    expect((await stat(file)).mode & 0o777).toBe(0o600);
  });
});

test.each([
  ["valid mismatch", () => result(2), [{ event_kind: "outcome-verified", verified: false }]],
  ["unknown state", () => result(999), []],
  ["other item", () => ({ detail: { item: { item_id: "different-item", state: 1 } } }), []],
  ["inconclusive read", () => { throw new Error("connection failed"); }, []],
] as const)("exports negative proof only from a %s read", async (_label, second, expected) => {
  await hosted(bound, async (env, dir) => {
    const file = join(dir, "observations.json");
    let count = 0;
    const replay = await executeSavedWorkReplay(id, env, async () => ++count === 1 ? result(1) : second(), file);
    expect(replay).toMatchObject({ state: "negative", doneCheck: "failed" });
    const parsed = parseSavedAxEvents(await readSavedAxInput(file));
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.filter((event) => event.event_kind === "outcome-verified")).toMatchObject(expected);
  });
});

test("requires host-pinned correlation before connecting and preserves existing output files", async () => {
  let attempts = 0;
  const observe = async () => { attempts++; return result(1); };
  for (const invalid of [
    fixture, { ...bound, descriptor: { ...bound.descriptor, productId: "different-project" } },
    { ...bound, descriptor: { ...bound.descriptor, outcomeId: "invalid value" } },
  ]) {
    await hosted(invalid, async (env, dir) => {
      const file = join(dir, "observations.json");
      await expect(executeSavedWorkReplay(id, env, observe, file)).rejects.toThrow(/exact Work project/);
      await expect(stat(file)).rejects.toMatchObject({ code: "ENOENT" });
    });
  }
  expect(attempts).toBe(0);
  await hosted(bound, async (env, dir) => {
    const file = join(dir, "keep.json");
    await writeFile(file, "preserve");
    await expect(executeSavedWorkReplay(id, env, observe, file)).rejects.toThrow(/Existing files are preserved/);
    expect(await readFile(file, "utf8")).toBe("preserve");
  });
});
