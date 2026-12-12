import { z } from "zod";

/**
 * AX resistance and independently verified outcome evaluation (shared UX/AX contract v1.0,
 * "Guidance, resistance and tickets").
 *
 * The contract fixes a correlation join and an event vocabulary, and asks for comparisons that
 * record their denominator, separate a required consent step from an avoidable retry, and keep an
 * externally verified outcome distinct from a tool call that merely succeeded. This module is the
 * pure contract and arithmetic for that: it parses events, derives one summary per run, summarizes
 * a cohort, groups a cohort for a human/agent, guided/unguided or cross-harness comparison, and
 * evaluates thresholds only after a baseline cohort has been recorded.
 *
 * Value-free by construction: fields are ids, enums, counts and bounded numbers; there is no field
 * for a parameter value, a secret, page text or a raw observation. Absence is explicit: a join key
 * that a run could not supply is `null`, never omitted, so a failed discovery before a journey is
 * distinguishable from a malformed event.
 */

/** The pinned AX contract version the join and the event vocabulary belong to. */
export const AX_CONTRACT_VERSION = "1.0" as const;

/** Who acted: a person, an agent, or a run that mixed both. */
export const AX_ACTOR_KINDS = ["human", "agent", "mixed"] as const;
export type AxActorKind = (typeof AX_ACTOR_KINDS)[number];

/** The surface a call arrived on: browser, MCP, CLI or a direct API. */
export const AX_SURFACES = ["react", "mcp", "cli", "api"] as const;
export type AxSurface = (typeof AX_SURFACES)[number];

/** Whether the observation came from a real run or a synthetic one. Kept apart in any comparison. */
export const AX_SOURCE_KINDS = ["real", "synthetic"] as const;
export type AxSourceKind = (typeof AX_SOURCE_KINDS)[number];

/** Whether approved guidance was available to the run. `null` on an event records that it was unknown there. */
export const AX_GUIDANCE = ["guided", "unguided"] as const;
export type AxGuidance = (typeof AX_GUIDANCE)[number];

/** How a comparison may be grouped. */
export const AX_COMPARISON_DIMENSIONS = ["actor_kind", "surface", "guidance", "source_kind"] as const;
export type AxComparisonDimension = (typeof AX_COMPARISON_DIMENSIONS)[number];

export const AX_EVENT_KINDS = [
  "failed-discovery",
  "invalid-input",
  "unresolved-guidance",
  "authority-denied",
  "approval-required",
  "approval-granted",
  "retry",
  "recovery",
  "human-escalation",
  "owner-interruption",
  "tool-call",
  "tool-result",
  "outcome-verified",
  "abandonment",
  "success",
] as const;
export type AxEventKind = (typeof AX_EVENT_KINDS)[number];

/** A stable id (an event, run, tenant, operation, …): never free text. */
const ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/;
/** A stable machine code such as `E_STALE_STATE`. */
const CODE = /^E_[A-Z0-9_]+$/;
/** ISO 8601 date-time, as `clock` produces it. */
const ISO_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,9})?(Z|[+-]\d{2}:\d{2})$/;

const id = z.string().regex(ID, "a stable id");
export { id as AxEvidenceIdSchema };
const code = z.string().regex(CODE, "a stable machine code");
const count = z.number().int().nonnegative();
const cost = z.number().nonnegative();

/** Usage an event may carry; a run's total is the sum over its events. */
const usage = {
  tokens: count.optional(),
  cost_usd: cost.optional(),
  duration_ms: count.optional(),
};

/**
 * The correlation join and identity fields every event carries. `journey_id`, `step_id`, `outcome_id`
 * and `operation_id` are nullable so an event before a journey or an operation records that absence
 * explicitly; `guidance` is nullable because some events happen before guidance applies.
 */
const eventBase = {
  event_id: id,
  recorded_at: z.string().regex(ISO_DATETIME, "an ISO 8601 date-time"),
  contract_version: z.literal(AX_CONTRACT_VERSION),
  tenant_id: id,
  product_id: id,
  job_id: id,
  journey_id: id.nullable(),
  step_id: id.nullable(),
  outcome_id: id.nullable(),
  operation_id: id.nullable(),
  run_id: id,
  actor_kind: z.enum(AX_ACTOR_KINDS),
  surface: z.enum(AX_SURFACES),
  source_kind: z.enum(AX_SOURCE_KINDS),
  guidance: z.enum(AX_GUIDANCE).nullable(),
};

const kind = <K extends AxEventKind>(k: K) => z.literal(k);

/**
 * One AX event: a strict discriminated union on `event_kind`. Each arm adds exactly the payload its
 * kind needs, so a `tool-call` cannot be recorded without its validity and a retry cannot be recorded
 * without a stable reason code.
 */
export const AxEventSchema = z.discriminatedUnion("event_kind", [
  z.object({ ...eventBase, event_kind: kind("failed-discovery") }).strict(),
  z.object({ ...eventBase, event_kind: kind("invalid-input"), field: id }).strict(),
  z.object({ ...eventBase, event_kind: kind("unresolved-guidance"), guidance_ref: id }).strict(),
  z.object({ ...eventBase, event_kind: kind("authority-denied"), reason: code }).strict(),
  z.object({ ...eventBase, event_kind: kind("approval-required") }).strict(),
  z.object({ ...eventBase, event_kind: kind("approval-granted") }).strict(),
  z.object({ ...eventBase, event_kind: kind("retry"), reason: code }).strict(),
  z.object({ ...eventBase, event_kind: kind("recovery"), reason: code }).strict(),
  z.object({ ...eventBase, event_kind: kind("human-escalation"), reason: code }).strict(),
  z.object({ ...eventBase, event_kind: kind("owner-interruption"), reason: code }).strict(),
  z.object({ ...eventBase, event_kind: kind("tool-call"), valid: z.boolean(), tool: id, ...usage }).strict(),
  z.object({ ...eventBase, event_kind: kind("tool-result"), success: z.boolean(), ...usage }).strict(),
  z.object({ ...eventBase, event_kind: kind("outcome-verified"), verified: z.boolean() }).strict(),
  z.object({ ...eventBase, event_kind: kind("abandonment"), reason: code }).strict(),
  z.object({ ...eventBase, event_kind: kind("success") }).strict(),
]);

export type AxEvent = z.infer<typeof AxEventSchema>;

export const AX_VERIFIED_OUTCOMES = ["achieved", "not-achieved", "unverified"] as const;
export type AxVerifiedOutcome = (typeof AX_VERIFIED_OUTCOMES)[number];

export interface AxRunSummary {
  readonly run_id: string;
  readonly actor_kind: AxActorKind;
  readonly surface: AxSurface;
  readonly source_kind: AxSourceKind;
  readonly guidance: AxGuidance | "unknown";
  readonly first_valid_call: boolean | null;
  readonly avoidable_retries: number;
  readonly consent_interruptions: number;
  readonly owner_interruptions: number;
  readonly recoveries: number;
  readonly tool_calls: number;
  readonly tokens: number;
  readonly cost_usd: number;
  readonly duration_ms: number;
  readonly tool_success: boolean | null;
  readonly verified_outcome: AxVerifiedOutcome;
  readonly abandoned: boolean;
}

export function deriveRunSummaries(events: readonly AxEvent[]): AxRunSummary[] {
  const runs = new Map<string, AxEvent[]>();
  const seen = new Set<string>();
  for (const event of events) {
    const runKey = JSON.stringify([event.tenant_id, event.product_id, event.job_id, event.outcome_id, event.source_kind, event.run_id]);
    const key = JSON.stringify([runKey, event.event_id]);
    if (seen.has(key)) continue;
    seen.add(key);
    const run = runs.get(runKey);
    if (run) run.push(event);
    else runs.set(runKey, [event]);
  }
  return [...runs.values()].flatMap((run) => {
    const ordered = [...run].sort((a, b) => Date.parse(a.recorded_at) - Date.parse(b.recorded_at));
    const first = ordered[0];
    if (!first) return [];
    const calls = ordered.filter((event) => event.event_kind === "tool-call");
    const results = ordered.filter((event) => event.event_kind === "tool-result");
    const verified = ordered.filter((event) => event.event_kind === "outcome-verified").at(-1);
    const usage = [...calls, ...results];
    return [{
      run_id: first.run_id,
      actor_kind: first.actor_kind,
      surface: first.surface,
      source_kind: first.source_kind,
      guidance: ordered.find((event) => event.guidance !== null)?.guidance ?? "unknown",
      first_valid_call: calls[0]?.valid ?? null,
      avoidable_retries: ordered.filter((event) => event.event_kind === "retry").length,
      consent_interruptions: ordered.filter((event) => event.event_kind === "approval-required").length,
      owner_interruptions: ordered.filter((event) => event.event_kind === "owner-interruption").length,
      recoveries: ordered.filter((event) => event.event_kind === "recovery").length,
      tool_calls: calls.length,
      tokens: usage.reduce((sum, event) => sum + (event.tokens ?? 0), 0),
      cost_usd: usage.reduce((sum, event) => sum + (event.cost_usd ?? 0), 0),
      duration_ms: usage.reduce((sum, event) => sum + (event.duration_ms ?? 0), 0),
      tool_success: results.at(-1)?.success ?? null,
      verified_outcome: verified === undefined ? "unverified" : verified.verified ? "achieved" : "not-achieved",
      abandoned: ordered.some((event) => event.event_kind === "abandonment"),
    }];
  });
}

export interface AxResistanceMetrics {
  readonly runs: number;
  readonly first_valid_call_rate: number;
  readonly avoidable_retries: number;
  readonly consent_interruptions: number;
  readonly owner_interruptions: number;
  readonly recoveries: number;
  readonly tool_calls: number;
  readonly tokens: number;
  readonly cost_usd: number;
  readonly duration_ms: number;
}

export interface AxOutcomeMetrics {
  readonly verified_achieved: number;
  readonly verified_not_achieved: number;
  readonly unverified: number;
  readonly tool_successes: number;
  readonly abandoned: number;
}

export interface AxMetrics {
  readonly resistance: AxResistanceMetrics;
  readonly outcome: AxOutcomeMetrics;
}

function ratio(numerator: number, denominator: number): number {
  return denominator === 0 ? 0 : numerator / denominator;
}

export function summarizeRuns(runs: readonly AxRunSummary[]): AxMetrics {
  const withCall = runs.filter((run) => run.first_valid_call !== null);
  const count = (check: (run: AxRunSummary) => boolean) => runs.filter(check).length;
  const sum = (key: "avoidable_retries" | "consent_interruptions" | "owner_interruptions" | "recoveries" |
    "tool_calls" | "tokens" | "cost_usd" | "duration_ms") => runs.reduce((total, run) => total + run[key], 0);
  return {
    resistance: {
      runs: runs.length,
      first_valid_call_rate: ratio(count((run) => run.first_valid_call === true), withCall.length),
      avoidable_retries: sum("avoidable_retries"),
      consent_interruptions: sum("consent_interruptions"),
      owner_interruptions: sum("owner_interruptions"),
      recoveries: sum("recoveries"),
      tool_calls: sum("tool_calls"),
      tokens: sum("tokens"),
      cost_usd: sum("cost_usd"),
      duration_ms: sum("duration_ms"),
    },
    outcome: {
      verified_achieved: count((run) => run.verified_outcome === "achieved"),
      verified_not_achieved: count((run) => run.verified_outcome === "not-achieved"),
      unverified: count((run) => run.verified_outcome === "unverified"),
      tool_successes: count((run) => run.tool_success === true),
      abandoned: count((run) => run.abandoned),
    },
  };
}

export interface AxComparisonGroup extends AxMetrics {
  readonly key: string;
  readonly runs: number;
}

export interface AxComparison {
  readonly dimension: AxComparisonDimension;
  readonly denominator: number;
  readonly groups: readonly AxComparisonGroup[];
}

function groupKey(run: AxRunSummary, dimension: AxComparisonDimension): string {
  switch (dimension) {
    case "actor_kind":
      return run.actor_kind;
    case "surface":
      return run.surface;
    case "guidance":
      return run.guidance;
    case "source_kind":
      return run.source_kind;
  }
}

/**
 * Group a cohort's runs by `dimension` and summarize each group. A comparison always records the
 * denominator it was taken over, so a rate from two runs is never read like one from two hundred.
 * Groups are ordered by key for a stable review.
 */
export function compareAx(events: readonly AxEvent[], dimension: AxComparisonDimension): AxComparison {
  const runs = deriveRunSummaries(events);
  const groups = new Map<string, AxRunSummary[]>();
  for (const run of runs) {
    const key = groupKey(run, dimension);
    const list = groups.get(key);
    if (list === undefined) groups.set(key, [run]);
    else list.push(run);
  }
  return {
    dimension,
    denominator: runs.length,
    groups: [...groups.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, groupRuns]) => ({ key, runs: groupRuns.length, ...summarizeRuns(groupRuns) })),
  };
}

/** The metrics a threshold may gate. Per-run rates normalize for unequal cohort sizes. */
export const AX_THRESHOLD_METRICS = [
  "first_valid_call_rate",
  "avoidable_retries_per_run",
  "consent_interruptions_per_run",
  "owner_interruptions_per_run",
  "recovery_rate",
  "verified_outcome_rate",
  "tool_success_rate",
] as const;
export type AxThresholdMetric = (typeof AX_THRESHOLD_METRICS)[number];

/** One gate: `at-least`/`at-most` `value` over `metric`. */
export interface AxThreshold {
  readonly metric: AxThresholdMetric;
  readonly comparator: "at-least" | "at-most";
  readonly value: number;
}

/** The value of one metric for a cohort. */
export function metricValue(metrics: AxMetrics, metric: AxThresholdMetric): number {
  const runs = metrics.resistance.runs;
  switch (metric) {
    case "first_valid_call_rate":
      return metrics.resistance.first_valid_call_rate;
    case "avoidable_retries_per_run":
      return ratio(metrics.resistance.avoidable_retries, runs);
    case "consent_interruptions_per_run":
      return ratio(metrics.resistance.consent_interruptions, runs);
    case "owner_interruptions_per_run":
      return ratio(metrics.resistance.owner_interruptions, runs);
    case "recovery_rate":
      return ratio(metrics.resistance.recoveries, runs);
    case "verified_outcome_rate":
      return ratio(metrics.outcome.verified_achieved, runs);
    case "tool_success_rate":
      return ratio(metrics.outcome.tool_successes, runs);
  }
}

/** One threshold's reading, with the baseline value it was measured against. */
export interface AxThresholdResult {
  readonly metric: AxThresholdMetric;
  readonly comparator: "at-least" | "at-most";
  readonly threshold: number;
  readonly baseline: number;
  readonly current: number;
  readonly verdict: "pass" | "fail" | "insufficient-baseline";
}

/** A baseline-before-thresholds evaluation. */
export interface AxBaselineThresholds {
  readonly baseline: AxMetrics;
  readonly current: AxMetrics;
  readonly thresholds: readonly AxThresholdResult[];
}

/** How many baseline runs a threshold needs before it may be judged. */
export interface AxBaselineOptions {
  readonly minBaselineRuns?: number;
}

/**
 * Record the baseline cohort's metrics first, then judge each threshold against the current cohort.
 * A threshold is never judged without enough baseline runs to place the current number in context:
 * it reads `insufficient-baseline`, and the baseline value is recorded beside it either way.
 */
export function baselineBeforeThresholds(
  baselineEvents: readonly AxEvent[],
  currentEvents: readonly AxEvent[],
  thresholds: readonly AxThreshold[],
  options: AxBaselineOptions = {},
): AxBaselineThresholds {
  const baseline = summarizeRuns(deriveRunSummaries(baselineEvents));
  const current = summarizeRuns(deriveRunSummaries(currentEvents));
  const enough = baseline.resistance.runs >= (options.minBaselineRuns ?? 1);

  return {
    baseline,
    current,
    thresholds: thresholds.map((t) => {
      const baselineValue = metricValue(baseline, t.metric);
      const currentValue = metricValue(current, t.metric);
      const met = t.comparator === "at-least" ? currentValue >= t.value : currentValue <= t.value;
      return {
        metric: t.metric,
        comparator: t.comparator,
        threshold: t.value,
        baseline: baselineValue,
        current: currentValue,
        verdict: !enough ? "insufficient-baseline" : met ? "pass" : "fail",
      };
    }),
  };
}
