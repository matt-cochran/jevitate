import { z } from "zod";
import { clock } from "@jevitate/domain";
import { isSecretName } from "@jevitate/recording";

/**
 * Shared AX replay boundary (contract v1): MCP/CLI/API and mixed-surface execution and recording
 * over ONE host-agnostic seam. A surface adapter (the MCP server, a CLI command, an API route)
 * translates its wire request into an `AxExecutionDescriptor` and injects the ports below; this
 * module owns the surface-independent rules:
 *
 *  - the run is BOUNDED (a retry policy inside `AX_MAX_ATTEMPTS`, a fixture allowlist) and TYPED
 *    (`validateAxExecutionDescriptor`);
 *  - parameters are typed inputs; a credential is a SECRET-STORE REFERENCE, never a parameter value
 *    or a telemetry value (`isSecretName` refuses a literal that reads as a credential, and a
 *    reference is preflighted through the credential port before anything runs);
 *  - the outcome is decided by an INDEPENDENT done predicate, never by the execution port's
 *    self-report;
 *  - only an EXPLICITLY AUTHORIZED fixture runs (both its id and its surface);
 *  - every observation, retry, done-check and outcome is recorded through the recording port using
 *    the contract's correlation join, with a stable event id so a replay dedupes to the original.
 *
 * This module never resolves a secret value itself, never explores, and never bypasses authority:
 * it composes the ports it is given. Wiring a concrete execution/credential/recording adapter is a
 * host concern (see the package report).
 */

export const AX_REPLAY_CONTRACT_VERSION = 1;

/** Where the run was exercised. `react` is the browser surface; the rest are headless surfaces. */
export const AX_SURFACES = ["react", "mcp", "cli", "api"] as const;
export type AxSurface = (typeof AX_SURFACES)[number];

/** Who drove the run. `mixed` is a human and an agent sharing one execution. */
export const AX_ACTOR_KINDS = ["human", "agent", "mixed"] as const;
export type AxActorKind = (typeof AX_ACTOR_KINDS)[number];

/** Whether the run exercised the real product or a synthetic fixture. */
export const AX_SOURCE_KINDS = ["synthetic", "real"] as const;
export type AxSourceKind = (typeof AX_SOURCE_KINDS)[number];

/** The event kinds the boundary records (the contract's `event_kind`, narrowed to replay). */
export const AX_EVENT_KINDS = ["attempt", "retry", "done-check", "outcome"] as const;
export type AxEventKind = (typeof AX_EVENT_KINDS)[number];

/** The bounded attempts one run may make; a larger `retry.maxAttempts` is refused, not clamped. */
export const AX_MAX_ATTEMPTS = 5;
/** The bounded number of inputs one run may bind. */
export const AX_MAX_INPUTS = 64;

// ── Inputs and credentials ────────────────────────────────────────────────────────────────────

/** A secret-store reference (structurally `@jevitate/secrets`' `SecretRef`): a pointer, never a value. */
export interface AxCredentialRef {
  readonly manager: string;
  readonly key: string;
  readonly origin: string;
  readonly field: string;
}

/**
 * One typed input binding. A non-secret value is a literal string; anything credential-like is a
 * reference resolved on demand by the execution boundary. There is no third form that carries a
 * secret value.
 */
export type AxInputBinding =
  | { readonly name: string; readonly value: string }
  | { readonly name: string; readonly secretRef: AxCredentialRef };

const nonEmpty = z.string().min(1);

export const AxCredentialRefSchema = z
  .object({ manager: nonEmpty, key: nonEmpty, origin: nonEmpty, field: nonEmpty })
  .strict();

export const AxInputBindingSchema = z.union([
  z.object({ name: nonEmpty, value: z.string() }).strict(),
  z.object({ name: nonEmpty, secretRef: AxCredentialRefSchema }).strict(),
]);

/** Bounded retries: total execution attempts, `1..AX_MAX_ATTEMPTS`. */
export const AxRetryPolicySchema = z.object({ maxAttempts: z.number().int().min(1).max(AX_MAX_ATTEMPTS) }).strict();

// ── The execution descriptor ──────────────────────────────────────────────────────────────────

/**
 * The versioned execution descriptor the contract requires: a catalog job/journey/step/outcome id,
 * the actor kind and surface, an authority reference, required input bindings and an independently
 * observable done-check reference. `sourceKind` separates synthetic fixtures from real runs.
 */
export interface AxExecutionDescriptor {
  readonly contractVersion: number;
  readonly operationId: string;
  readonly runId: string;
  readonly actorKind: AxActorKind;
  readonly surface: AxSurface;
  readonly authorityRef: string;
  readonly inputs: readonly AxInputBinding[];
  readonly doneCheckRef: string;
  readonly sourceKind?: AxSourceKind;
  readonly tenantId?: string;
  readonly productId?: string;
  readonly jobId?: string;
  readonly journeyId?: string;
  readonly stepId?: string;
  readonly outcomeId?: string;
  readonly retry?: AxRetryPolicy;
}

export interface AxRetryPolicy {
  readonly maxAttempts: number;
}

export const AxExecutionDescriptorSchema = z
  .object({
    contractVersion: z.literal(AX_REPLAY_CONTRACT_VERSION),
    operationId: nonEmpty,
    runId: nonEmpty,
    actorKind: z.enum(AX_ACTOR_KINDS),
    surface: z.enum(AX_SURFACES),
    authorityRef: nonEmpty,
    sourceKind: z.enum(AX_SOURCE_KINDS).optional(),
    tenantId: nonEmpty.optional(),
    productId: nonEmpty.optional(),
    jobId: nonEmpty.optional(),
    journeyId: nonEmpty.optional(),
    stepId: nonEmpty.optional(),
    outcomeId: nonEmpty.optional(),
    inputs: z.array(AxInputBindingSchema).max(AX_MAX_INPUTS),
    doneCheckRef: nonEmpty,
    retry: AxRetryPolicySchema.optional(),
  })
  .strict();

/** One descriptor problem. `code` is stable; `message` names a field, never a value. */
export interface AxValidationIssue {
  readonly code: string;
  readonly field: string;
  readonly message: string;
}

/** Map a failed field path to a stable, field-specific code (never a raw zod code). */
function issueCodeFor(path: readonly (string | number | symbol)[]): string {
  const head = typeof path[0] === "string" ? path[0] : "";
  switch (head) {
    case "contractVersion":
      return "E_AX_CONTRACT_VERSION";
    case "surface":
      return "E_AX_SURFACE";
    case "actorKind":
      return "E_AX_ACTOR_KIND";
    case "operationId":
      return "E_AX_OPERATION_ID";
    case "runId":
      return "E_AX_RUN_ID";
    case "authorityRef":
      return "E_AX_AUTHORITY_REF";
    case "doneCheckRef":
      return "E_AX_DONE_CHECK_REF";
    case "inputs":
      return "E_AX_INPUT";
    case "retry":
      return "E_AX_RETRY_UNBOUNDED";
    default:
      return "E_AX_SHAPE";
  }
}

/** Validate a descriptor. Returns every issue; an empty array means it may run. */
export function validateAxExecutionDescriptor(input: unknown): AxValidationIssue[] {
  const parsed = AxExecutionDescriptorSchema.safeParse(input);
  if (parsed.success) return [];
  return parsed.error.issues.map((i) => ({
    code: issueCodeFor(i.path),
    field: i.path.join(".") || "descriptor",
    message: i.path.join(".") || "descriptor",
  }));
}

// ── Ports ─────────────────────────────────────────────────────────────────────────────────────

/** One execution attempt's typed result. `retryable` is worth another bounded attempt; `terminal` is not. */
export type AxExecutionAttempt =
  | { readonly status: "ok"; readonly evidenceRef?: string }
  | { readonly status: "retryable"; readonly code: string }
  | { readonly status: "terminal"; readonly code: string };

export interface AxExecContext {
  readonly descriptor: AxExecutionDescriptor;
  /** Resolved NON-SECRET parameters only; credentials stay references on `descriptor.inputs`. */
  readonly params: Readonly<Record<string, string>>;
  readonly attempt: number;
}

/** The single execution seam every surface adapts to. It resolves its own credentials on demand. */
export interface AxExecutionPort {
  execute(ctx: AxExecContext): Promise<AxExecutionAttempt>;
}

export interface AxDoneCheckContext {
  readonly descriptor: AxExecutionDescriptor;
  readonly params: Readonly<Record<string, string>>;
}

/** The independent done predicate: a reading of state, never the execution port's self-report. */
export interface AxDoneCheckResult {
  readonly done: boolean;
  readonly code?: string;
}

export interface AxDoneCheckPort {
  check(ctx: AxDoneCheckContext): Promise<AxDoneCheckResult>;
}

/** Fail-fast preflight over secret-store references; never caches or returns a value here. */
export interface AxCredentialPort {
  assertResolvable(ref: AxCredentialRef): Promise<void>;
  fetch(ref: AxCredentialRef): Promise<string>;
}

/**
 * One recorded event. Correlation join: `tenantId`, `productId`, `jobId`, `journeyId`, `stepId`,
 * `outcomeId`, `operationId`, `runId`, `contractVersion`. `eventId` is stable across replays.
 */
export interface AxReplayEvent {
  readonly eventId: string;
  readonly contractVersion: number;
  readonly eventKind: AxEventKind;
  readonly recordedAt: string;
  readonly sourceKind: AxSourceKind;
  readonly operationId: string;
  readonly runId: string;
  readonly actorKind: AxActorKind;
  readonly surface: AxSurface;
  readonly attempt: number;
  readonly code?: string;
  readonly tenantId: string | null;
  readonly productId: string | null;
  readonly jobId: string | null;
  readonly journeyId: string | null;
  readonly stepId: string | null;
  readonly outcomeId: string | null;
}

/** Per-event ingestion receipt: a bulk retry need only resend what is not `accepted`/`duplicate`. */
export interface AxRecordReceipt {
  readonly status: "accepted" | "duplicate" | "rejected";
  readonly eventId: string;
  readonly code?: string;
}

export interface AxRecordingPort {
  record(event: AxReplayEvent): Promise<AxRecordReceipt>;
}

// ── Fixtures, authorization and outcomes ──────────────────────────────────────────────────────

/** An approved fixture: what may replay, where, and which approved recording it stands for. */
export interface AxFixture {
  readonly fixtureId: string;
  readonly contractVersion: number;
  readonly surfaces: readonly AxSurface[];
  readonly recordingRef: string;
}

/** An explicit grant. A fixture not listed here never runs, whatever its own flags say. */
export interface AxAuthorization {
  readonly authorityRef: string;
  readonly fixtureIds: readonly string[];
}

export const AX_OUTCOME_STATES = ["completed", "recovered", "negative", "refused"] as const;
export type AxOutcomeState = (typeof AX_OUTCOME_STATES)[number];

export interface AxReplayOutcome {
  readonly state: AxOutcomeState;
  readonly operationId: string;
  readonly runId: string;
  readonly attempts: number;
  readonly doneCheck: "passed" | "failed" | "not-run";
  readonly code?: string;
  readonly events: readonly AxReplayEvent[];
  readonly recorded: readonly AxRecordReceipt[];
}

export interface AxReplayDeps {
  readonly authorization: AxAuthorization;
  readonly fixture: AxFixture;
  readonly execution: AxExecutionPort;
  readonly doneCheck: AxDoneCheckPort;
  readonly credentials: AxCredentialPort;
  readonly recording: AxRecordingPort;
  /** Deterministic clock for tests; defaults to `new Date().toISOString()`. */
  readonly clock?: () => string;
}

// ── Execution ─────────────────────────────────────────────────────────────────────────────────

function isLiteral(b: AxInputBinding): b is { readonly name: string; readonly value: string } {
  return "value" in b;
}

function makeEvent(
  descriptor: AxExecutionDescriptor,
  sourceKind: AxSourceKind,
  recordedAt: string,
  eventKind: AxEventKind,
  attempt: number,
  code?: string,
): AxReplayEvent {
  return {
    eventId: `${descriptor.runId}:${eventKind}:${attempt}`,
    contractVersion: descriptor.contractVersion,
    eventKind,
    recordedAt,
    sourceKind,
    operationId: descriptor.operationId,
    runId: descriptor.runId,
    actorKind: descriptor.actorKind,
    surface: descriptor.surface,
    attempt,
    ...(code === undefined ? {} : { code }),
    tenantId: descriptor.tenantId ?? null,
    productId: descriptor.productId ?? null,
    jobId: descriptor.jobId ?? null,
    journeyId: descriptor.journeyId ?? null,
    stepId: descriptor.stepId ?? null,
    outcomeId: descriptor.outcomeId ?? null,
  };
}

/**
 * Run one descriptor through the shared boundary. Returns a typed outcome and never throws for an
 * expected refusal/failure: malformed descriptors, unauthorized fixtures, credential-like literals
 * and unavailable credentials are `refused`; a terminal execution failure, an unmet done predicate
 * or exhausted retries are `negative`; success is `completed` (first attempt) or `recovered`.
 */
export async function executeAxReplay(descriptor: AxExecutionDescriptor, deps: AxReplayDeps): Promise<AxReplayOutcome> {
  const recordedAt = deps.clock?.() ?? clock.nowIso();
  const sourceKind: AxSourceKind = descriptor.sourceKind ?? "synthetic";
  const events: AxReplayEvent[] = [];
  const recorded: AxRecordReceipt[] = [];

  const record = async (event: AxReplayEvent): Promise<void> => {
    events.push(event);
    try {
      recorded.push(await deps.recording.record(event));
    } catch {
      // Local work continues through a recording outage; the gap is reported, never swallowed silently.
      recorded.push({ status: "rejected", eventId: event.eventId, code: "E_AX_RECORDING_FAILED" });
    }
  };

  const finish = async (
    state: AxOutcomeState,
    attempts: number,
    doneCheck: AxReplayOutcome["doneCheck"],
    code?: string,
  ): Promise<AxReplayOutcome> => {
    await record(makeEvent(descriptor, sourceKind, recordedAt, "outcome", attempts, code));
    return {
      state,
      operationId: descriptor.operationId,
      runId: descriptor.runId,
      attempts,
      doneCheck,
      ...(code === undefined ? {} : { code }),
      events,
      recorded,
    };
  };

  const issues = validateAxExecutionDescriptor(descriptor);
  if (issues.length > 0) return finish("refused", 0, "not-run", issues[0]!.code);

  if (deps.authorization.authorityRef !== descriptor.authorityRef) return finish("refused", 0, "not-run", "E_AX_AUTHORITY_MISMATCH");
  if (deps.fixture.contractVersion !== descriptor.contractVersion) return finish("refused", 0, "not-run", "E_AX_FIXTURE_VERSION");
  if (!deps.authorization.fixtureIds.includes(deps.fixture.fixtureId)) return finish("refused", 0, "not-run", "E_AX_FIXTURE_UNAUTHORIZED");
  if (!deps.fixture.surfaces.includes(descriptor.surface)) return finish("refused", 0, "not-run", "E_AX_SURFACE_UNAUTHORIZED");

  for (const b of descriptor.inputs) {
    if (isLiteral(b) && isSecretName(b.name)) return finish("refused", 0, "not-run", "E_AX_SECRET_LITERAL");
  }
  for (const b of descriptor.inputs) {
    if (!isLiteral(b)) {
      try {
        await deps.credentials.assertResolvable(b.secretRef);
      } catch {
        return finish("refused", 0, "not-run", "E_AX_CREDENTIAL_UNRESOLVABLE");
      }
    }
  }

  const params: Record<string, string> = {};
  for (const b of descriptor.inputs) if (isLiteral(b)) params[b.name] = b.value;

  const maxAttempts = descriptor.retry?.maxAttempts ?? 1;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const result = await deps.execution.execute({ descriptor, params, attempt });
    await record(makeEvent(descriptor, sourceKind, recordedAt, "attempt", attempt, result.status === "ok" ? undefined : result.code));

    if (result.status === "ok") {
      const done = await deps.doneCheck.check({ descriptor, params });
      await record(makeEvent(descriptor, sourceKind, recordedAt, "done-check", attempt, done.code));
      if (!done.done) return finish("negative", attempt, "failed", done.code ?? "E_AX_DONE_NOT_MET");
      return finish(attempt > 1 ? "recovered" : "completed", attempt, "passed");
    }

    if (result.status === "retryable") {
      await record(makeEvent(descriptor, sourceKind, recordedAt, "retry", attempt, result.code));
      if (attempt === maxAttempts) return finish("negative", attempt, "not-run", "E_AX_RETRY_EXHAUSTED");
      continue;
    }

    return finish("negative", attempt, "not-run", result.code);
  }

  // Unreachable: the loop always returns at attempt === maxAttempts.
  return finish("negative", maxAttempts, "not-run", "E_AX_RETRY_EXHAUSTED");
}

// ── Regression cases ──────────────────────────────────────────────────────────────────────────

/**
 * A committed regression case: the descriptor to replay and the outcome it must produce. `negative`
 * and `recovered` cases pin the boundary's classification of non-happy outcomes.
 */
export interface AxRegressionCase {
  readonly id: string;
  readonly descriptor: AxExecutionDescriptor;
  readonly expected: AxOutcomeState;
}

export interface AxRegressionResult {
  readonly id: string;
  readonly expected: AxOutcomeState;
  readonly actual: AxOutcomeState;
  readonly passed: boolean;
  readonly outcome: AxReplayOutcome;
}

export async function runAxRegressionCase(c: AxRegressionCase, deps: AxReplayDeps): Promise<AxRegressionResult> {
  const outcome = await executeAxReplay(c.descriptor, deps);
  return { id: c.id, expected: c.expected, actual: outcome.state, passed: c.expected === outcome.state, outcome };
}
