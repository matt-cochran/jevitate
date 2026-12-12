import { describe, expect, it } from "vitest";
import { AxEventSchema, baselineBeforeThresholds, compareAx, deriveRunSummaries } from "./ax-evaluation.js";

const base = {
  recorded_at: "2026-12-11T00:00:00Z",
  contract_version: "1.0",
  tenant_id: "tenant",
  product_id: "product",
  job_id: "job",
  journey_id: "journey",
  step_id: null,
  outcome_id: "outcome",
  operation_id: "work_get_work_item",
  run_id: "run",
  actor_kind: "agent",
  surface: "mcp",
  source_kind: "synthetic",
  guidance: null,
};

function event(event_id: string, event_kind: string, fields: Record<string, unknown> = {}) {
  return AxEventSchema.parse({ ...base, event_id, event_kind, ...fields });
}

describe("AX run evaluation", () => {
  it("counts approvals separately and does not treat tool success as outcome verification", () => {
    const input = [
      event("approval", "approval-required"),
      event("first", "tool-call", { valid: true, tool: "work_get_work_item" }),
      event("retry", "retry", { reason: "E_RETRY" }),
      event("result", "tool-result", { success: true }),
    ];
    const [group] = compareAx([...input, input[2]!], "surface").groups;
    expect(group).toMatchObject({
      key: "mcp",
      runs: 1,
      resistance: { consent_interruptions: 1, avoidable_retries: 1, first_valid_call_rate: 1 },
      outcome: { tool_successes: 1, verified_achieved: 0, unverified: 1 },
    });
  });

  it("uses an independent outcome reading and retains different sources and projects", () => {
    const checks = [
      event("same-event", "outcome-verified", { verified: true }),
      event("same-event", "outcome-verified", { verified: false, source_kind: "real" }),
      event("same-event", "outcome-verified", { verified: false, product_id: "other" }),
    ];
    expect(deriveRunSummaries(checks).map(({ verified_outcome }) => verified_outcome))
      .toEqual(["achieved", "not-achieved", "not-achieved"]);
  });

  it("does not judge a threshold without a baseline cohort", () => {
    const report = baselineBeforeThresholds([], [event("run-outcome", "outcome-verified", { verified: true })], [
      { metric: "verified_outcome_rate", comparator: "at-least", value: 1 },
    ]);
    expect(report.thresholds).toMatchObject([{ baseline: 0, current: 1, verdict: "insufficient-baseline" }]);
  });
});
