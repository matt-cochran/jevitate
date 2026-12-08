import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { RunEvidenceSchema } from "@jevitate/adjudicator";
import { ProfileManager } from "@jevitate/daemon";
import { FsJourneyStore, JourneyRegistry, type Journey } from "@jevitate/journey";
import { PlaywrightBrowserPort } from "@jevitate/playwright";
import { DONE_CHECK_HOOK_OWNER, registerDoneCheckHooks, registerDoneCheckHooksOnce } from "./journey-done-check-hook.js";
import { EVIDENCE_FILE } from "./journey-run-evidence.js";
import { hasRunHookOwner, resetRunHooksForTests } from "./journey-run-hooks.js";
import { buildProgram } from "./program.js";
import { startSkippingTime, stopSkippingTime, useSkippingTime } from "../../explore/src/testkit.js";

useSkippingTime({ per: "all", pageClock: false });

/**
 * #800 served acceptance: `journey run` (in process, real Chromium) reads the linked job's done check
 * in a fresh context before step 1 and after the end state. A Save that shows "Saved" but stores
 * nothing is `not-achieved` (exit 1); a check already true is `unverified`/`already-true`; the flags
 * and `doneCheckPolicy` decide how an unverified pass exits. The item name is a marker that must never
 * reach the output or the evidence.
 */

const MARKER = "MARKER_ITEM-7781";

let server: Server;
let origin: string;
let root: string;
let journeysDir: string;
let projectDir: string;
let logs: string;
/** What the app stores; `broken` answers Save with 200 and stores nothing. */
const app = { broken: true, items: [] as string[] };

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function serve(): Promise<Server> {
  const s = createServer((req, res) => {
    const path = (req.url ?? "/").split("?")[0] ?? "/";
    if (req.method === "POST" && path === "/api/items") {
      let body = "";
      req.on("data", (c: Buffer) => (body += c.toString("utf8")));
      req.on("end", () => {
        if (!app.broken) app.items.push(body);
        res.writeHead(200, { "content-type": "application/json" }).end('{"ok":true}');
      });
      return;
    }
    const html = (b: string) => res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(`<!doctype html><html><body>${b}</body></html>`);
    if (path === "/items") return html(`<ul data-testid="items">${app.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`);
    if (path === "/api/items.json") return res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(app.items));
    // #852: the same list, rendered client-side 300 ms AFTER the page's load event (a SPA). A reading taken
    // at load sees an empty list; only a reading that waits for the page to settle (quiet 500 ms) sees it.
    if (path === "/items-late")
      return html(`<ul data-testid="items"></ul>
<script>
// BROWSER CODE: a SPA that fetches its data a moment after load (in-page time; the page clock is real here).
window.addEventListener("load", () => setTimeout(async () => {
  const items = await (await fetch("/api/items.json")).json();
  const ul = document.querySelector("[data-testid=items]");
  for (const i of items) { const li = document.createElement("li"); li.textContent = i; ul.appendChild(li); }
}, 300));
</script>`);
    if (path === "/new")
      return html(`<input data-testid="name" aria-label="Name"><button data-testid="save" type="button">Save</button><p data-testid="status"></p>
<script>
document.querySelector("[data-testid=save]").addEventListener("click", async () => {
  await fetch("/api/items", { method: "POST", body: document.querySelector("[data-testid=name]").value });
  document.querySelector("[data-testid=status]").textContent = "Saved";
});
</script>`);
    res.writeHead(404).end();
  });
  return new Promise((r) => s.listen(0, "127.0.0.1", () => r(s)));
}

function journey(id: string, job: string): Journey {
  return {
    metadata: { id, name: id, promoted: true, params: ["item"], job, createdAtIso: "2026-11-08T00:00:00.000Z" },
    recording: {
      version: "1",
      site: origin,
      pages: [
        {
          url: "/new",
          steps: [
            { step: { kind: "navigate", url: "/new", expect: { kind: "visible", target: { testId: "name" } } } },
            { step: { kind: "fill", target: { testId: "name" }, value: { var: "item" }, expect: { kind: "visible", target: { testId: "name" } } } },
            { step: { kind: "click", target: { testId: "save" }, expect: { kind: "textIncludes", target: { testId: "status" }, text: "Saved" } } },
          ],
        },
      ],
    },
  } as unknown as Journey;
}

const story = { trigger: "When I have a new item", motivation: "I want to save it", outcome: "I can find it later" };

function writeProject(policy?: "require" | "advisory"): void {
  writeFileSync(join(projectDir, "project.json"), JSON.stringify(policy === undefined ? {} : { doneCheckPolicy: policy }));
}

beforeAll(async () => {
  server = await serve();
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  root = mkdtempSync(join(tmpdir(), "jev-done-check-served-"));
  journeysDir = join(root, "journeys");
  projectDir = join(root, ".jevitate");
  logs = join(root, "logs");
  mkdirSync(projectDir, { recursive: true });
  writeFileSync(
    join(projectDir, "jobs.json"),
    JSON.stringify({
      jobs: [
        { id: "save-item", ...story, done: { version: 1, at: "/items", check: "textIncludes:testId=items|${item}", distinguishedBy: ["item"] } },
        { id: "no-check", ...story },
        { id: "save-item-late", ...story, done: { version: 1, at: "/items-late", check: "textIncludes:testId=items|${item}", distinguishedBy: ["item"] } },
      ],
    }),
  );
  const registry = new JourneyRegistry(new FsJourneyStore(journeysDir));
  await registry.put(journey("save-item", "save-item"));
  await registry.put(journey("save-unchecked", "no-check"));
  await registry.put(journey("save-item-late", "save-item-late"));
});

afterAll(async () => {
  server.closeAllConnections();
  await new Promise<void>((r) => server.close(() => r()));
  rmSync(root, { recursive: true, force: true });
});

beforeEach(() => {
  vi.stubEnv("JEVITATE_RUN_RECORD", "");
  rmSync(logs, { recursive: true, force: true });
  app.broken = true;
  app.items = [];
  writeProject();
  registerDoneCheckHooks();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetRunHooksForTests();
});

interface Run {
  readonly data: { outcome?: string; job?: { attainment: string; basis: string }; failure?: { kind: string }; timings?: unknown };
  readonly code: number;
  /** Everything the run wrote (stdout and stderr), less the replay's own `output` (see `noMarker`). */
  readonly text: string;
}

async function run(id: string, ...flags: string[]): Promise<Run> {
  const out: string[] = [];
  const err: string[] = [];
  const program = buildProgram({
    profiles: new ProfileManager("/unused"),
    dbPath: join(root, "db.sqlite"),
    catalogDir: projectDir,
    logs: { autoPrune: false, logsRoot: logs },
    explore: { browserPortFactory: () => new PlaywrightBrowserPort(), targetsConfigPath: join(root, "targets.json") },
  });
  program.configureOutput({ writeOut: (s) => out.push(s), writeErr: (s) => err.push(s) });
  program.exitOverride();
  process.exitCode = undefined;
  await program.parseAsync(["journey", "run", id, "--journeys-dir", journeysDir, "--param", `item=${MARKER}`, "--json", ...flags], { from: "user" });
  const code = process.exitCode === undefined ? 0 : Number(process.exitCode);
  process.exitCode = undefined;
  const envelope = JSON.parse(out.join("")) as { data?: Run["data"] & { output?: unknown } };
  // The replay's `output` echoes the bound variables, as every `journey run` has since before 0.30.0:
  // not this deliverable's to change, so it is set aside; everything else must be value-free.
  const { output: _output, ...data } = envelope.data ?? {};
  return { data, code, text: [JSON.stringify({ ...envelope, data }), ...err].join("") };
}

function evidenceFiles(): string[] {
  if (!existsSync(logs)) return [];
  return readdirSync(logs).flatMap((date) =>
    readdirSync(join(logs, date))
      .filter((f) => f.startsWith("journey-evidence-") && statSync(join(logs, date, f)).isDirectory())
      .map((f) => join(logs, date, f, EVIDENCE_FILE)),
  );
}

/** The marker check: the param value is in no output field the done check adds, in no stderr line, and in no evidence file. */
function noMarker(r: Run): void {
  expect(r.text).not.toContain(MARKER);
  const files = evidenceFiles();
  expect(files.length).toBeGreaterThan(0);
  for (const f of files) expect(readFileSync(f, "utf8")).not.toContain(MARKER);
}

describe("#800 journey run reads the job's done check in fresh sessions (real Chromium)", () => {
  it("a Save that shows 'Saved' but stores nothing is not-achieved, done-check-failed, exit 1; fresh before and after in evidence.json", async () => {
    const r = await run("save-item");
    expect(r.data.outcome, r.text).toBe("ok");
    expect(r.data.job).toEqual({ attainment: "not-achieved", basis: "done-check" });
    expect(r.data.failure).toMatchObject({ kind: "done-check-failed" });
    expect(r.code).toBe(1);

    const [file, ...more] = evidenceFiles();
    expect(more).toEqual([]);
    const evidence = RunEvidenceSchema.parse(JSON.parse(readFileSync(file!, "utf8")));
    expect(evidence.doneCheck?.spec).toEqual({ version: 1, at: "/items", check: "textIncludes:testId=items|${item}", distinguishedBy: ["item"] });
    expect(evidence.doneCheck?.before).toMatchObject({ session: "fresh", at: "pre", value: { known: true, value: false } });
    expect(evidence.doneCheck?.after).toMatchObject({ session: "fresh", at: "post", value: { known: true, value: false } });
    noMarker(r);
  }, 120_000);

  it("the same Journey on an app that stores the item is achieved, exit 0", async () => {
    app.broken = false;
    const r = await run("save-item");
    expect(r.data.job, r.text).toEqual({ attainment: "achieved", basis: "done-check" });
    expect(r.data).not.toHaveProperty("failure");
    expect(r.code).toBe(0);
    const evidence = RunEvidenceSchema.parse(JSON.parse(readFileSync(evidenceFiles()[0]!, "utf8")));
    expect(evidence.doneCheck?.before.session).toBe("fresh");
    expect(evidence.doneCheck?.after).toMatchObject({ session: "fresh", value: { known: true, value: true } });
    noMarker(r);
  }, 120_000);

  it("seeded so the check is true before step 1: unverified, already-true; exit 2 under the default policy require, 0 under advisory", async () => {
    app.items = [MARKER];
    const r = await run("save-item");
    expect(r.data.outcome, r.text).toBe("ok");
    expect(r.data.job).toEqual({ attainment: "unverified", basis: "already-true" });
    // Owner decision 3: an unverified pass exits 2 under `require` (journeyExitCode makes no exception for already-true).
    expect(r.code).toBe(2);
    noMarker(r);

    writeProject("advisory");
    const advisory = await run("save-item");
    expect(advisory.data.job).toEqual({ attainment: "unverified", basis: "already-true" });
    expect(advisory.code).toBe(0);
    noMarker(advisory);
  }, 180_000);

  it("--no-done-check reads nothing: unverified, no-check; no doneCheck in the evidence", async () => {
    writeProject("advisory");
    const r = await run("save-item", "--no-done-check");
    expect(r.data.job, r.text).toEqual({ attainment: "unverified", basis: "no-check" });
    expect(r.code).toBe(0);
    const evidence = RunEvidenceSchema.parse(JSON.parse(readFileSync(evidenceFiles()[0]!, "utf8")));
    expect(evidence.doneCheck).toBeUndefined();
    noMarker(r);
  }, 120_000);

  it("--require-done-check on a job without a check exits 2, even under advisory; advisory alone keeps 0", async () => {
    writeProject("advisory");
    const advisory = await run("save-unchecked");
    expect(advisory.data.job, advisory.text).toEqual({ attainment: "unverified", basis: "no-check" });
    expect(advisory.code).toBe(0);

    const r = await run("save-unchecked", "--require-done-check");
    expect(r.data.job).toEqual({ attainment: "unverified", basis: "no-check" });
    expect(r.code).toBe(2);
    noMarker(r);
  }, 180_000);

  it("--no-done-check with --require-done-check is a usage error before any browser", async () => {
    const r = await run("save-item", "--no-done-check", "--require-done-check");
    expect(r.data.outcome).toBeUndefined();
    expect(r.text).toContain("E_JOURNEY_RUN_ARGS");
    expect(r.code).toBe(64);
    expect(evidenceFiles()).toEqual([]);
  }, 30_000);
});

describe("GAPS 21: the real entry registers the done check (real Chromium)", () => {
  it("buildProgram registers it once, with no manual registration, and `journey run --json` returns job {attainment, basis}", async () => {
    resetRunHooksForTests(); // undo this file's beforeEach registration: only buildProgram registers now
    expect(hasRunHookOwner(DONE_CHECK_HOOK_OWNER)).toBe(false);
    app.broken = false;
    const r = await run("save-item");
    expect(hasRunHookOwner(DONE_CHECK_HOOK_OWNER)).toBe(true);
    expect(registerDoneCheckHooksOnce()).toBeUndefined();
    expect(r.data.job, r.text).toEqual({ attainment: "achieved", basis: "done-check" });
    expect(r.code).toBe(0);
    noMarker(r);
  }, 120_000);
});

// #852: the before reading's settle waits on real page activity (a timer the SPA schedules after load), so
// it runs on the real clock: under skipping time its settle ceiling would elapse before the page acts.
describe("[realtime] #852 the before reading of a client-rendered done page reads it settled (real Chromium)", () => {
  beforeAll(() => stopSkippingTime());
  afterAll(() => void startSkippingTime({ pageClock: false }));

  it("#852: the before reading of a client-rendered done state reads the SETTLED page: already-true is still seen", async () => {
    // The item is stored before step 1, but the done page renders it only after its load event. The before
    // reading is one read (no poll); it must come after the page settles, or it would read "not done yet"
    // and the run would claim to have achieved a job that was already done.
    app.broken = false;
    app.items = [MARKER];
    writeProject("advisory");
    const r = await run("save-item-late");
    expect(r.data.job).toEqual({ attainment: "unverified", basis: "already-true" });
    expect(r.code).toBe(0);
  });

  it("#852: the result's timings account for the run: phases plus unattributed equal the total, and no phase claims more", async () => {
    app.broken = false;
    const r = await run("save-item-late");
    const t = (r.data as { timings?: { totalMs: number; phases: Record<string, number>; unattributedMs: number } }).timings;
    expect(t).toBeDefined();
    const claimed = Object.values(t!.phases).reduce((a, b) => a + b, 0);
    // Rounding is per phase, so allow 1 ms per phase.
    expect(Math.abs(claimed + t!.unattributedMs - t!.totalMs)).toBeLessThanOrEqual(Object.keys(t!.phases).length + 1);
    expect(claimed).toBeLessThanOrEqual(t!.totalMs + Object.keys(t!.phases).length);
    expect(t!.phases["contextStart"], "contextStart").toBeGreaterThan(0);
    for (const phase of ["stepAction", "stepCheck", "doneCheck", "teardown"]) expect(t!.phases[phase], phase).toBeGreaterThan(0);
  });

  it("#852: a client-rendered done state that becomes true during the run is achieved", async () => {
    app.broken = false;
    const r = await run("save-item-late");
    expect(r.data.job).toEqual({ attainment: "achieved", basis: "done-check" });
    expect(r.code).toBe(0);
  });

});
