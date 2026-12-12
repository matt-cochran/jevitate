import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runAsMcpInvocation } from "./approval-provenance.js";
import { registerReportCommands } from "./report-cli.js";

let dir: string;
let previousExitCode: typeof process.exitCode;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "jevitate-ax-report-"));
  previousExitCode = process.exitCode;
});
afterEach(() => {
  process.exitCode = previousExitCode;
  rmSync(dir, { recursive: true, force: true });
});

const selection = ["--tenant", "tenant", "--product", "product", "--job", "job", "--outcome", "done"];
const event = (event_id: string, changes: Record<string, unknown> = {}) => ({
  contract_version: "1.0", event_id, run_id: "same-run-id", recorded_at: "2026-12-11T00:00:00Z",
  tenant_id: "tenant", product_id: "product", job_id: "job", outcome_id: "done",
  journey_id: "journey", step_id: null, operation_id: null, actor_kind: "agent",
  surface: "mcp", source_kind: "real", guidance: "guided", event_kind: "success", ...changes,
});

function save(name: string, observations: unknown): string {
  const file = join(dir, name);
  writeFileSync(file, JSON.stringify(observations), "utf8");
  return file;
}

function cli() {
  const program = new Command();
  let stdout = "";
  program.configureOutput({ writeOut: (text) => { stdout += text; } });
  registerReportCommands(program, { missionTargetsDir: dir });
  return {
    async run(file: string, ...options: string[]) {
      await program.parseAsync(["ax-report", file, ...selection, "--json", ...options], { from: "user" });
      return JSON.parse(stdout) as unknown;
    },
  };
}

describe("ax-report", () => {
  it("compares exact cohorts without mixing identical real and synthetic run IDs", async () => {
    const current = save("current.json", [
      event("real-done", { event_kind: "outcome-verified", verified: true }),
      event("synthetic-retry", { source_kind: "synthetic", event_kind: "retry", reason: "E_RETRY" }),
      event("other-outcome", { outcome_id: "other", event_kind: "retry", reason: "E_RETRY" }),
      event("other-job", { job_id: "other", event_kind: "retry", reason: "E_RETRY" }),
      event("other-tenant", { tenant_id: "other", event_kind: "retry", reason: "E_RETRY" }),
      event("other-product", { product_id: "other", event_kind: "retry", reason: "E_RETRY" }),
    ]);
    const baseline = save("baseline.json", [
      event("historical", { event_kind: "retry", reason: "E_RETRY" }),
    ]);
    expect(await cli().run(current, "--baseline", baseline, "--by", "actor_kind")).toMatchObject({
      ok: true,
      data: { matched: true, cohorts: [
        { source: "real", comparison: { denominator: 1, dimension: "actor_kind", groups: [{
          key: "agent", resistance: { avoidable_retries: 0 }, outcome: { verified_achieved: 1 },
        }] }, baseline: { baseline: { resistance: { avoidable_retries: 1 } }, thresholds: [] } },
        { source: "synthetic", comparison: { denominator: 1, groups: [{
          resistance: { avoidable_retries: 1 }, outcome: { verified_achieved: 0, unverified: 1 },
        }] }, baseline: { baseline: { resistance: { runs: 0 } }, thresholds: [] } },
      ] },
    });
    expect(process.exitCode).toBe(0);
  });

  it("reports an empty exact cohort as inconclusive", async () => {
    const file = save("other.json", [event("elsewhere", { outcome_id: null })]);
    expect(await cli().run(file)).toMatchObject({ ok: true, data: { matched: false } });
    expect(process.exitCode).toBe(2);
  });

  it("refuses invalid evidence and refuses to read host paths over MCP", async () => {
    const file = save("bad.json", [event("invalid", { content: "not an AX event field" })]);
    expect(await cli().run(file)).toMatchObject({ ok: false, error: { code: "E_AX_REPORT_INPUT" } });
    expect(await runAsMcpInvocation(() => cli().run(file))).toMatchObject({
      ok: false, error: { code: "E_AX_REPORT_HOST_ONLY" },
    });
  });
});
