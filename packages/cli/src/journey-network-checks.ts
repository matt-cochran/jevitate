/**
 * A Journey's outcome checks, judged over its replay (#322, #400): the end state
 * (`metadata.endState`, plus an older Journey's `metadata.networkChecks`) after the last step, and
 * each step's `expectRequests` over the requests THAT step sent (#526: from the moment it began until
 * it ended — a later step's request to the same endpoint is never the step's), judged as the step
 * ends, once its own requests were answered (bounded), so the next step (a navigation) cannot
 * abandon a write before its response is seen. The SAME
 * evaluator a live goal mission's verdict uses (`evaluateOutcomeChecks`: page checks on the final
 * page, one reload for the `reloadThen` checks, network checks over the page-monitor capture). A
 * replay whose steps all passed but whose outcome is absent is a failed run, never `ok`.
 */
import type { Page } from "playwright";
import { isLoadRefusedName, journeyEndState, needsFinalNetworkObservation, type Journey } from "@jevitate/journey";
import type { NetworkCheck } from "@jevitate/recording";
import type { JourneyRunResult } from "@jevitate/runtime";
import type { Actor } from "@jevitate/screenplay";
import { installFlashRecorder, type StepObserver } from "@jevitate/interpreter";
import { describeStep } from "@jevitate/journey";
import { clock } from "@jevitate/domain";
import { DEFAULT_STEP_RESPONSE_TIMEOUT_MS, evaluateNetworkCheck, evaluateNetworkCheckAwaiting, evaluateOutcomeChecks, matchGlob, type CapturedRequest, type HttpCheckRefResolver, type HttpProbe, type SlowStepFinding, monitorFor, type RequestCapture, type SuccessCheckResult } from "@jevitate/explore";

/** #486/L2: the largest `--step-response-timeout` / `stepResponseTimeoutMs` accepted (5 minutes): a step never waits longer. */
export const MAX_STEP_RESPONSE_TIMEOUT_MS = 300_000;

/** How long the network may take to go idle after the last step before the checks read it. */
const SETTLE_CEILING_MS = 5_000;
const FINAL_RESPONSE_POLL_MS = 100;

function awaitsStatus(check: NetworkCheck, request: CapturedRequest): boolean {
  const method = check.method.toUpperCase();
  return check.kind === "responseStatus" && request.pending === true &&
    (method === "*" || request.method === method) && matchGlob(check.pathGlob, request.path);
}

function judgeFinalNetwork(check: NetworkCheck, requests: readonly CapturedRequest[], truncated: boolean): SuccessCheckResult {
  const result = evaluateNetworkCheck(check, requests, truncated);
  if (!result.passed || !requests.some((request) => awaitsStatus(check, request))) return result;
  return { check: result.check, passed: false, unevaluable: true, detail: "not every matching request finished before the response deadline" };
}


/**
 * #402: one failed assertion site from the last `run`, as structured data. The same sites the joined
 * `reason` string names, so a mutation proof can see WHICH expectation a mutation broke.
 *
 * `step` is 1-based (`s.index + 1`); `checkIndex` is the check's position in that step's
 * `expectRequests`. `index` is the position in the end-state list the class was constructed with —
 * `journeyEndState(journey)` order: `metadata.endState` first, then a legacy `metadata.networkChecks`.
 */
export type OutcomeCheckFailure =
  | { readonly where: "step-request"; readonly step: number; readonly checkIndex: number; readonly detail: string; readonly evaluated?: true }
  | { readonly where: "end-state"; readonly index: number; readonly detail: string }
  | { readonly where: "unevaluable"; readonly detail: string };

/** #486: an advisory `slow-step` finding — a step's response was late but 2xx (never a quarantine). */
export interface SlowStep extends SlowStepFinding {
  /** 1-based step number. */
  readonly step: number;
}

/** One step's request expectations and the capture started when it began. */
interface StepWindow {
  readonly index: number;
  readonly label: string;
  readonly checks: readonly NetworkCheck[];
  /** #486: the step's own response bound (ms), when it sets one. */
  readonly responseTimeoutMs?: number;
  capture?: RequestCapture;
  /** When the step began (the page monitor's clock): a request started earlier is not the step's. */
  startedAt?: number;
  /** #526: when the step's window closed (it ended, or the next step began): a request started later is not the step's. */
  until?: number;
  /** #526: the step's checks, judged as it ended (absent when no step end was reported). */
  judged?: readonly JudgedCheck[];
}

/** #526: one check of a step, judged as the step ended. */
interface JudgedCheck {
  readonly result: SuccessCheckResult;
  readonly slowStep?: SlowStepFinding;
  readonly evaluated?: true;
}

export class JourneyOutcomeChecks {
  readonly #page: Page;
  readonly #beforeFinalNetworkCaptureClose: (() => Promise<void>) | undefined;
  readonly #end;
  readonly #steps: StepWindow[];
  readonly #secrets: readonly string[];
  readonly #responseTimeoutMs: number;
  readonly #httpProbe: HttpProbe | undefined;
  readonly #resolveRef: HttpCheckRefResolver | undefined;
  readonly #relaxedStepRequests: ReadonlySet<string>;
  #lastFailures: readonly OutcomeCheckFailure[] = [];
  #slowSteps: SlowStep[] = [];

  /** `journey` undefined (an anchored prefix run): nothing is judged. */
  constructor(
    page: Page,
    journey: Journey | undefined,
    opts: {
      readonly beforeFinalNetworkCaptureClose?: () => Promise<void>;
      readonly relaxedStepRequests?: readonly string[];
      readonly secrets?: readonly string[];
      readonly stepResponseTimeoutMs?: number;
      /** #543: makes the end state's `http` checks' requests; absent, they fail closed (unevaluable). */
      readonly httpProbe?: HttpProbe;
      /**
       * #543: resolves an `http` check's `${name}` (a param, `setup.x`); a secret one is refused.
       * #562/#565: page / `reloadThen` checks resolve their `${name}` / `{ var }` operands from it too
       * (plus the replay's `extract` outputs).
       */
      readonly resolveRef?: HttpCheckRefResolver;
    } = {},
  ) {
    this.#page = page;
    this.#beforeFinalNetworkCaptureClose = journey !== undefined && needsFinalNetworkObservation(journey) ? opts.beforeFinalNetworkCaptureClose : undefined;
    this.#relaxedStepRequests = new Set(opts.relaxedStepRequests ?? []);
    this.#httpProbe = opts.httpProbe;
    this.#resolveRef = opts.resolveRef;
    this.#responseTimeoutMs = opts.stepResponseTimeoutMs ?? DEFAULT_STEP_RESPONSE_TIMEOUT_MS;
    this.#secrets = opts.secrets ?? [];
    this.#end = journey === undefined ? [] : journeyEndState(journey);
    this.#steps = [];
    let i = 0;
    for (const p of journey?.recording.pages ?? []) {
      for (const r of p.steps) {
        if ((r.expectRequests ?? []).length > 0) this.#steps.push({ index: i, label: describeStep(r.step), checks: r.expectRequests ?? [], ...(r.responseTimeoutMs === undefined ? {} : { responseTimeoutMs: r.responseTimeoutMs }) });
        i += 1;
      }
    }
  }

  get active(): boolean {
    return this.#end.length > 0 || this.#steps.length > 0;
  }

  /** #486: advisory `slow-step` findings of the last `run` (empty when every response came promptly). */
  get slowSteps(): readonly SlowStep[] {
    return this.#slowSteps;
  }

  /** #402: the failed assertion sites of the last `run` (empty when every check held, or none ran). */
  get lastFailures(): readonly OutcomeCheckFailure[] {
    return this.#lastFailures;
  }

  /**
   * Starts a step's request window as it begins (never changes the replay). #453: the window
   * RESTARTS each time the step runs again — a failed original attempt or a rejected heal probe's
   * requests never satisfy the expectations of the attempt that finally passed.
   *
   * #526: the window CLOSES when the step ends. Its checks are judged then, over the requests it
   * sent: after the network settled (bounded) and, for a request still awaiting its response, after
   * that response (bounded by the step's response timeout, #486) — before the next step acts, so a
   * following navigation or write can neither abandon the step's request nor be counted for it.
   */
  observer(): StepObserver | undefined {
    if (this.#steps.length === 0) return undefined;
    return {
      beforeStep: async ({ index }) => {
        const now = clock.now();
        // A window still open (its step reported no end) closes as the next step begins.
        for (const s of this.#steps) if (s.index !== index && s.startedAt !== undefined && s.until === undefined) s.until = now;
        const w = this.#steps.find((s) => s.index === index);
        if (w === undefined) return;
        const monitor = monitorFor(this.#page);
        if (w.capture !== undefined) monitor.stopCapture(w.capture);
        w.startedAt = now;
        delete w.until;
        delete w.judged;
        w.capture = monitor.startCapture();
      },
      afterStep: async ({ index, outcome }) => {
        const w = this.#steps.find((s) => s.index === index);
        if (w?.capture === undefined || outcome !== "done") return;
        // A step's write can be sent a moment after its action (a lazily loaded handler): let it go out.
        await monitorFor(this.#page).waitSettled({ ceilingMs: SETTLE_CEILING_MS }).catch(() => undefined);
        w.until = clock.now();
        w.judged = await this.#judge(w);
      },
    };
  }

  /** The step's checks over the requests it sent in its window (the capture stays live for their responses). */
  async #judge(s: StepWindow, fallback?: RequestCapture): Promise<JudgedCheck[]> {
    const window = s.capture ?? fallback;
    if (window === undefined) return [];
    // #617: a step with its OWN capture (every started window) is judged by IDENTITY — `sent()`
    // already lists only the requests that capture saw begin, so a request from an earlier attempt
    // (or a previous step) cannot be admitted by a timestamp. `since` is kept only for the
    // fallback path (no step boundary was reported: the whole-replay capture needs the cut).
    const ownCapture = s.capture !== undefined;
    const since = s.startedAt;
    const until = s.until;
    const out: JudgedCheck[] = [];
    for (const [checkIndex, c] of s.checks.entries()) {
      if (this.#relaxedStepRequests.has(`step-request:${s.index + 1}:${checkIndex}`)) {
        out.push({ result: { check: `declared relaxation step-request:${s.index + 1}:${checkIndex}`, passed: true, detail: "not evaluated in this declared targeted proof" } });
        continue;
      }
      // #486: a request still awaiting its response (a cold start) is waited for, up to the bound.
      const judged = await evaluateNetworkCheckAwaiting(
        c,
        () => ({
          requests: window
            .sent()
            .filter((q) => (
              (ownCapture || since === undefined || (q.startedAt !== undefined && q.startedAt >= since)) &&
              (until === undefined || (q.startedAt !== undefined && q.startedAt <= until))
            )),
          truncated: window.truncated,
        }),
        s.responseTimeoutMs ?? this.#responseTimeoutMs,
      );
      // Dropped requests cannot establish a negative request claim. Only a real own-step window
      // supplies the direct-evaluation evidence used alongside a failed DOM postcondition.
      out.push({
        ...judged,
        ...(ownCapture && !window.truncated && judged.result.unevaluable !== true ? { evaluated: true as const } : {}),
        ...(!judged.result.passed && window.truncated ? { result: { ...judged.result, unevaluable: true as const } } : {}),
      });
    }
    return out;
  }

  /**
   * #562/#565: the names an end-state check may refer to — the run's params and `setup.x` (the
   * caller's resolver, which marks secrets), then what the replay bound (`extract` outputs). A value
   * that is one of the run's secrets is a secret whatever its name, so it is refused, never expanded.
   */
  #endStateRefs(result: JourneyRunResult): HttpCheckRefResolver {
    const output = "output" in result && result.output !== null && typeof result.output === "object" ? (result.output as Readonly<Record<string, unknown>>) : {};
    return (name) => {
      const ref = this.#resolveRef?.(name);
      if (ref !== undefined) return ref;
      if (!Object.hasOwn(output, name)) return undefined;
      const value = output[name];
      if (typeof value !== "string") return undefined;
      // #564: an `extract` output named like a credential (`apiKey`) is a secret whatever its value.
      return { value, secret: this.#secrets.includes(value) || isLoadRefusedName(name) };
    };
  }

  async #awaitFinalResponses(capture: RequestCapture, checks: readonly NetworkCheck[]): Promise<void> {
    const deadline = clock.monotonicMs() + this.#responseTimeoutMs;
    while (capture.sent().some((request) => checks.some((check) => awaitsStatus(check, request)))) {
      const remaining = deadline - clock.monotonicMs();
      if (remaining <= 0) return;
      await clock.sleep(Math.min(FINAL_RESPONSE_POLL_MS, remaining));
    }
  }

  #stopCaptures(monitor: ReturnType<typeof monitorFor>, capture: RequestCapture): void {
    monitor.stopCapture(capture);
    for (const s of this.#steps) if (s.capture !== undefined) monitor.stopCapture(s.capture);
  }

  /**
   * Runs `replay` with the page's requests captured, then judges the checks. A replay that already
   * failed keeps its own reason. Without checks it just runs `replay`.
   */
  async run(
    actor: Actor,
    replay: () => Promise<JourneyRunResult>,
    opts: {
      readonly collectStepFailuresOnReplayFailure?: boolean;
      /** Awaited just before the end state's checks start. Never reached by a replay that failed first. */
      readonly beforeEndState?: () => Promise<void>;
      /** Called as the end state's checks end, however they ended. */
      readonly afterEndState?: () => void;
    } = {},
  ): Promise<JourneyRunResult> {
    this.#lastFailures = [];
    this.#slowSteps = [];
    if (!this.active) return replay();
    // A step's window and verdict belong to one run.
    for (const s of this.#steps) {
      if (s.capture !== undefined) monitorFor(this.#page).stopCapture(s.capture);
      delete s.capture;
      delete s.startedAt;
      delete s.until;
      delete s.judged;
    }
    const monitor = monitorFor(this.#page);
    await monitor.instrument();
    if (this.#end.some((c) => (c.kind === "page" || c.kind === "reloadThen") && c.assertion.kind === "flashed")) {
      await installFlashRecorder(this.#page);
    }
    const capture = monitor.startCapture();
    let result: JourneyRunResult;
    try {
      result = await replay();
      const replayFailed = result.outcome === "quarantined" || result.outcome === "heal-exhausted";
      if (replayFailed && opts.collectStepFailuresOnReplayFailure !== true) {
        this.#stopCaptures(monitor, capture);
        return result;
      }
      // A step's postcondition can hold before the write it triggered finished: wait for the network
      // to go idle (bounded) before reading what was sent.
      await monitor.waitSettled({ ceilingMs: SETTLE_CEILING_MS }).catch(() => undefined);
    } catch (e) {
      this.#stopCaptures(monitor, capture);
      throw e;
    }
    // Step windows first (the end state's reload must not count as a step's request).
    const stepFailureSites: OutcomeCheckFailure[] = [];
    const stepFailureReasons: string[] = [];
    for (const s of this.#steps) {
      // A structured mutation replay may stop at a later action. Preserve checks from windows that
      // actually started, but never judge a future step over the whole-replay fallback capture.
      if ((result.outcome === "quarantined" || result.outcome === "heal-exhausted") && s.startedAt === undefined && s.judged === undefined) continue;
      // Judged as the step ended (#526); else now — over the whole replay when the interpreter
      // reported no step boundaries. A request in flight when the step began (the previous step's
      // write) finishes inside its window: only requests SENT within the window count.
      const judged = s.judged ?? (await this.#judge(s, capture));
      for (const [checkIndex, { result: r, slowStep, evaluated }] of judged.entries()) {
        if (slowStep !== undefined) this.#slowSteps.push({ ...slowStep, step: s.index + 1 });
        if (r.passed) continue;
        stepFailureSites.push(r.unevaluable === true
          ? { where: "unevaluable", detail: `${r.check} — ${r.detail}` }
          : { where: "step-request", step: s.index + 1, checkIndex, detail: `${r.check} — ${r.detail}`, ...(evaluated === true ? { evaluated } : {}) });
        stepFailureReasons.push(`step ${s.index + 1} (${s.label}): ${r.check} — ${r.detail}`);
      }
    }
    // Step judgments retain their original membership. Only the still-open final capture extends.
    if (this.#beforeFinalNetworkCaptureClose !== undefined) {
      try { await this.#beforeFinalNetworkCaptureClose(); }
      catch {
        this.#stopCaptures(monitor, capture);
        throw new Error("final-network capture observation failed");
      }
    }
    // RPC status may only be available after the body trailer is read. Keep the final capture
    // live for matching responses, but close it before assertions can issue their own traffic.
    const statusChecks = this.#end.filter((check) => check.kind === "responseStatus");
    if (statusChecks.length > 0 && result.outcome !== "quarantined" && result.outcome !== "heal-exhausted") {
      await this.#awaitFinalResponses(capture, statusChecks);
    }
    this.#stopCaptures(monitor, capture);
    if (result.outcome === "quarantined" || result.outcome === "heal-exhausted") {
      this.#lastFailures = stepFailureSites;
      return result;
    }
    let end: SuccessCheckResult[] = [];
    if (this.#end.length > 0) {
      await opts.beforeEndState?.();
      try {
        end = await evaluateOutcomeChecks(this.#end, {
          actor,
          page: this.#page,
          capture,
          secrets: this.#secrets,
          settleMs: SETTLE_CEILING_MS,
          judgeNetwork: judgeFinalNetwork,
          ...(this.#httpProbe === undefined ? {} : { httpProbe: this.#httpProbe }),
          resolveRef: this.#endStateRefs(result),
        });
      } catch (e) {
        // A check that cannot be evaluated (an unusable target) is never a pass.
        const detail = `success checks could not be evaluated after the last step: ${e instanceof Error ? e.message : String(e)}`;
        this.#lastFailures = [{ where: "unevaluable", detail }];
        return { outcome: "quarantined", reason: detail };
      } finally {
        opts.afterEndState?.();
      }
    }
    // `evaluateOutcomeChecks` keeps the checks' order, which is `journeyEndState`: `endState` then
    // legacy `networkChecks` — so an index here is that list's own position.
    // #543: a check that could not be judged at all (an `http` check's transport error) is
    // `unevaluable` — never proof a mutation broke it (the mutation proof reads it as a cascade).
    const endFailureSites: OutcomeCheckFailure[] = end.flatMap((r, index): OutcomeCheckFailure[] =>
      r.passed ? [] : r.unevaluable === true ? [{ where: "unevaluable", detail: `${r.check} — ${r.detail}` }] : [{ where: "end-state", index, detail: `${r.check} — ${r.detail}` }],
    );
    this.#lastFailures = [...stepFailureSites, ...endFailureSites];
    const endFailures = endFailureSites.map((f) => f.detail);
    const reasons = [
      ...(stepFailureReasons.length === 0 ? [] : [`step request check${stepFailureReasons.length === 1 ? "" : "s"} not met: ${stepFailureReasons.join("; ")}`]),
      ...(endFailures.length === 0 ? [] : [`success check${endFailures.length === 1 ? "" : "s"} not met after the last step: ${endFailures.join("; ")}`]),
    ];
    if (reasons.length === 0) return result;
    // #453: a healed run whose end state does not hold proposes nothing — it is a failure.
    if (result.outcome === "healed-pending-review") {
      return { outcome: "quarantined", reason: `the healed run's end state differs from the Journey's assertions: ${reasons.join("; ")}`, ...(result.heal === undefined ? {} : { heal: result.heal }) };
    }
    return { outcome: "quarantined", reason: reasons.join("; ") };
  }
}
