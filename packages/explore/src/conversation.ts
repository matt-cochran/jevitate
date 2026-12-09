import type { Page } from "playwright";
import type { Control } from "./snapshot.js";
import { monitorFor } from "./page-monitor.js";
import { visibleBusyIndicator } from "./hang.js";
import { redactPageText } from "./redact.js";
import { backgroundEndpoints, endpointKey } from "./stuck-actions.js";
import { clock, type JobAttainment, type JobBasis, type JobVerdict } from "@jevitate/domain";
import { clockBounded } from "./clock-bound.js";
import { SUBMIT_NAME } from "./composer-evidence.js";
import { writesAllSucceeded, type WriteEvidence } from "./write-evidence.js";

/**
 * Conversational pages (chat composers, assistants, interview flows): the independent-code side of
 * the explore loop's multi-turn behaviour. Everything here is deterministic — the model proposes
 * actions, this code decides whether a composer was actually submitted, whether a reply arrived,
 * whether the loop is re-typing without sending, and whether a proposed `done` is grounded.
 *
 * Dogfood evidence (Preveti J2, 2026-09-23): the loop typed into "Type a reply" five times in a row,
 * each overwrite discarding the last, and never pressed Enter or Send — the app never received a
 * message — then proposed `done`.
 */

/**
 * Default IDLE patience (ms) of a reply wait: how long it keeps waiting while the page shows no sign
 * of working on a reply (no request in flight, no busy indicator, no reply text growing). While the
 * page IS working, the wait continues up to `REPLY_CEILING_MS` (#93: LLM turns routinely take 60–100s).
 */
export const REPLY_WAIT_MS = 60_000;
/** Default hard ceiling (ms) on one reply wait, however busy the page stays. */
export const REPLY_CEILING_MS = 180_000;
/** A request that started this long before the reply wait began still counts as the send's own. */
const SEND_REQUEST_SLACK_MS = 5_000;
/** A reply is complete once the page has been quiet (no DOM mutation, no request) this long. */
export const REPLY_QUIET_MS = 1_000;
/** New text shorter than this (after filtering the echoed message and busy text) is not a reply. */
export const MIN_REPLY_CHARS = 12;
/** How much reply text is kept for the transcript / the next prompts. */
export const REPLY_KEEP_CHARS = 1_500;

/** Names of controls that submit a composer (a chat Send button, a form's submit). */
export { SUBMIT_NAME };

/** Transient "the assistant is working" text — never a reply. */
const BUSY_TEXT =
  /^(thinking|typing|loading|generating|sending|working|searching|preparing|processing|analy[sz]ing|drafting|please wait|one moment)\b.{0,60}$/i;
/**
 * A status line saying a reply is still on its way ("Waiting for the server to confirm your message…",
 * "Confirmation pending", "This may take a few minutes") — the reply has NOT arrived yet.
 */
const PENDING_STATUS =
  /\b(waiting for|confirmation pending|pending confirmation|may take (a few |several )?(seconds|minutes|a moment)|in progress|still working|hang tight|please wait)\b/i;
/** A short status line that trails off ("Preparing your conversation…") — transient, never a reply. */
const TRAILING_STATUS = /^.{0,60}(…|\.\.\.)$/;

const norm = (s: string): string => s.replace(/\s+/g, " ").trim();
/** A line with its numbers blanked (to recognise a counter that ticked). */
const shape = (s: string): string => s.replace(/\d+(?:[.,]\d+)*/g, "#");

/**
 * The text that appeared on the page since `baseline`, excluding the user's own (echoed) message
 * and transient busy text. Line-based multiset difference: a line already present before the send
 * is not new, however many times the page re-renders it.
 */
export function newPageText(baseline: string, current: string, sent: string): string {
  const before = new Map<string, number>();
  for (const l of baseline.split("\n").map(norm).filter((l) => l.length > 0)) {
    before.set(l, (before.get(l) ?? 0) + 1);
  }
  const sentN = norm(sent);
  const fresh: string[] = [];
  for (const l of current.split("\n").map(norm).filter((l) => l.length > 0)) {
    const n = before.get(l) ?? 0;
    if (n > 0) {
      before.set(l, n - 1);
      continue;
    }
    if (sentN.length > 0 && (sentN.includes(l) || (l.includes(sentN) && l.length - sentN.length < 24))) continue;
    if (BUSY_TEXT.test(l) || TRAILING_STATUS.test(l) || PENDING_STATUS.test(l)) continue;
    fresh.push(l);
  }
  // A line that merely UPDATED a number in place ("400.00 credits" → "399.76 credits") is a
  // counter ticking, not something said: its digit-free shape matches a line that went away.
  const gone = new Set<string>();
  for (const [l, n] of before) if (n > 0) gone.add(shape(l));
  return fresh.filter((l) => !(/\d/.test(l) && gone.has(shape(l)))).join("\n");
}

/**
 * The NEW assistant turn only (#122): `newPageText` is every line that changed anywhere on the page
 * — a sidebar that re-rendered its inquiry titles, a header counter, a whole page after navigation —
 * so the "reply" was often the whole page. When the sent message is echoed on the page, the turn is
 * the first run of new lines AFTER the message's last occurrence (a transcript renders the reply
 * below the message it answers); new text elsewhere on the page is not part of the turn, and when
 * nothing new follows the message there is no reply yet. Without an echo, every new line counts
 * (`newPageText`).
 */
export function newTurnText(baseline: string, current: string, sent: string): string {
  const all = newPageText(baseline, current, sent);
  const sentN = norm(sent);
  if (sentN.length === 0 || all === "") return all;
  const lines = current.split("\n").map(norm).filter((l) => l.length > 0);
  const isSent = (l: string): boolean =>
    (sentN.includes(l) && l.length >= Math.min(sentN.length, AUTHORED_FRAGMENT_CHARS)) || (l.includes(sentN) && l.length - sentN.length < 24);
  let anchor = -1;
  lines.forEach((l, i) => {
    if (isSent(l)) anchor = i;
  });
  if (anchor === -1) return all;
  // Which lines are new: the same multiset difference as `newPageText`, in document order.
  const before = new Map<string, number>();
  for (const l of baseline.split("\n").map(norm).filter((l) => l.length > 0)) before.set(l, (before.get(l) ?? 0) + 1);
  const fresh = new Set(all.split("\n"));
  const isNew = lines.map((l) => {
    const n = before.get(l) ?? 0;
    if (n > 0) {
      before.set(l, n - 1);
      return false;
    }
    return true;
  });
  const turn: string[] = [];
  for (let i = anchor + 1; i < lines.length; i++) {
    const l = lines[i]!;
    if (isNew[i] && fresh.has(l)) turn.push(l);
    // Filtered new text (busy text, the echo) neither belongs to the turn nor ends it.
    else if (isNew[i]) continue;
    else if (turn.length > 0) break;
  }
  return turn.join("\n");
}

/**
 * The assistant's last question in a reply (#122): the last sentence ending in `?`, bounded — what
 * the next user turn must answer. null when the reply asks nothing.
 */
export function lastQuestion(reply: string | null): string | null {
  if (reply === null) return null;
  const sentences = norm(reply).match(/[^.!?\n]*\?/g);
  const q = sentences?.map((s) => s.trim()).filter((s) => s.length >= 3).pop();
  return q === undefined ? null : q.slice(-300);
}

/** Consecutive user turns that make the conversation stuck (#122). */
export const STUCK_TURNS = 3;
/** Word overlap (Jaccard) above which two user turns say the same thing (#122). */
export const STUCK_TURN_OVERLAP = 0.6;

const STOP_WORDS = new Set(
  "a an the and or but to of in on for with at by from as is are was were be been it its this that these those i i'll i'm we we'll you your my our me us let's will can so then just".split(
    " ",
  ),
);
const contentWords = (s: string): Set<string> =>
  new Set((s.toLowerCase().match(/[\p{L}\p{N}$]+(?:['’][\p{L}]+)?/gu) ?? []).filter((w) => !STOP_WORDS.has(w.replace("’", "'"))));

/** Word-set Jaccard overlap of two messages (stop words aside): 1 = the same words. */
export function turnSimilarity(a: string, b: string): number {
  const x = contentWords(a);
  const y = contentWords(b);
  if (x.size === 0 && y.size === 0) return 1;
  const shared = [...x].filter((w) => y.has(w)).length;
  return shared / (x.size + y.size - shared);
}

/** An acknowledgement opener ("That makes sense", "I appreciate…", "Sounds good"). */
const ACKNOWLEDGE =
  /^(?:ok(?:ay)?|sure|great|perfect|thanks?|thank you|got it|understood|sounds good|(?:that )?makes sense|that['’]s helpful|i appreciate|i see|noted|right|alright|absolutely|of course|agreed)\b/i;
/** A deferral: promising to do the work later instead of answering ("I'll pull the data…"). */
const DEFER =
  /\b(?:i['’]?ll|i will|i['’]m going to|i am going to|let me|let['’]s|let us|we['’]ll|we will)\s+(?:\w+\s+){0,2}?(?:start|begin|pull|compil\w*|gather|get|look|check|prioriti[sz]e|focus|work|follow|circle|put|collect|dig|review|find|reach|send|prepare|think)\b/i;
/** Substance: a number, an amount, a date, or an explicit choice. */
const SUBSTANCE = /\d|\$|€|£|\b(?:go with|choose|chose|pick|picked|prefer|option|yes|no)\b/i;

/**
 * A content-free user turn (#122): an acknowledgement or a promise to do something later, with no
 * fact (number, amount, date) and no choice in it — it answers nothing the assistant asked.
 */
export function contentFreeTurn(message: string): boolean {
  const m = norm(message);
  return (ACKNOWLEDGE.test(m) || DEFER.test(m)) && !SUBSTANCE.test(m);
}

/**
 * Stuck detection (independent code, #122): the last `STUCK_TURNS` user turns each either say
 * nothing (`contentFreeTurn`) or repeat an adjacent turn (word overlap above `STUCK_TURN_OVERLAP`).
 */
export function repetitiveTurns(sent: readonly string[], n = STUCK_TURNS): boolean {
  if (sent.length < n) return false;
  const last = sent.slice(-n);
  const similar = (i: number, j: number): boolean =>
    j >= 0 && j < last.length && turnSimilarity(last[i]!, last[j]!) > STUCK_TURN_OVERLAP;
  return last.every((m, i) => contentFreeTurn(m) || similar(i, i - 1) || similar(i, i + 1));
}

/**
 * The page's visible call to action toward the goal (#122), when a stuck conversation should take it
 * instead: an enabled button/link whose name points onward (`→`, `›`, `»`) or shares a content word
 * with the goal — the arrow-marked first. null when there is none.
 */
export function goalCallToAction(controls: readonly Control[], goal: string): Control | null {
  const goalWords = new Set([...contentWords(goal)].filter((w) => w.length >= 3));
  const clickable = controls.filter(
    (c) => c.enabled && (c.role === "button" || c.role === "link" || c.tag === "button" || c.tag === "a") && c.name.length > 0 && c.name.length <= 80,
  );
  const onward = clickable.filter((c) => /[→›»]\s*$/.test(c.name));
  const related = (c: Control): boolean => [...contentWords(c.name)].some((w) => goalWords.has(w));
  return onward.find(related) ?? onward[0] ?? clickable.find((c) => related(c) && !SUBMIT_NAME.test(c.name)) ?? null;
}

/** A page line this long (or the whole message) found inside a sent message is the message echoed. */
const AUTHORED_FRAGMENT_CHARS = 24;

/**
 * The page text minus every line the run itself authored (messages it sent) — so a goal judgment is
 * never grounded on the user's own words echoed back (dogfood J-11: "Next steps…" typed by jevitate
 * read as the app's answer).
 *
 * Only the message itself (or a substantial fragment of it, a wrapped paragraph) is removed: a short
 * app line that merely OCCURS inside a message — a status badge "Approved", "Bet saved", a tab name —
 * is the app's own evidence and stays (#91: the completion evidence was being stripped).
 */
export function withoutAuthored(text: string, sent: readonly string[]): string {
  const mine = sent.map(norm).filter((m) => m.length > 0);
  return text
    .split("\n")
    .filter((l) => {
      const n = norm(l);
      return (
        n.length === 0 ||
        !mine.some(
          (m) =>
            (m.includes(n) && n.length >= Math.min(m.length, AUTHORED_FRAGMENT_CHARS)) ||
            (n.includes(m) && n.length - m.length < 24),
        )
      );
    })
    .join("\n");
}

/** Normalized form used to compare messages (repeat detection). */
export function sameMessage(a: string, b: string): boolean {
  return norm(a).toLowerCase() === norm(b).toLowerCase();
}

/** True when a line added since `baseline` says the reply is still pending (see `PENDING_STATUS`). */
export function pendingStatusShown(baseline: string, current: string): boolean {
  const before = new Set(baseline.split("\n").map(norm));
  return current
    .split("\n")
    .map(norm)
    .some((l) => l.length > 0 && !before.has(l) && PENDING_STATUS.test(l));
}

/** True when `text` is substantial enough to be a reply (not a timestamp or a status chip). */
export function isReply(text: string): boolean {
  return norm(text).length >= MIN_REPLY_CHARS;
}

export interface ReplyResult {
  /** True when new, stable reply text appeared within the ceiling. */
  readonly received: boolean;
  /** The reply text (bounded); partial text when the ceiling passed mid-reply, "" when none. */
  readonly text: string;
  readonly waitedMs: number;
  /**
   * Why the wait ended: the reply arrived and held still, the page went idle for the idle patience
   * with no reply, or the hard ceiling passed while the page was still working.
   */
  readonly endedBy?: "reply" | "idle" | "ceiling";
}

/** BROWSER CODE — the page's visible text. */
function bodyText(): string {
  return typeof document !== "undefined" && document.body ? document.body.innerText : "";
}

/**
 * The page's visible text (empty when unreadable — never a throw), redacted of the run's registered
 * `secrets` as it is read (#219, `redactPageText`).
 */
export async function readPageText(page: Page, secrets: readonly string[] = []): Promise<string> {
  return redactPageText(await page.evaluate(bodyText).catch(() => ""), secrets);
}

/** BROWSER CODE — the page's main heading (its first `<h1>`) and document title. */
function headings(): { heading: string; title: string } {
  if (typeof document === "undefined") return { heading: "", title: "" };
  const h1 = document.querySelector("h1");
  return { heading: (h1 as HTMLElement | null)?.innerText ?? h1?.textContent ?? "", title: document.title ?? "" };
}

/** #216: the page's main heading and document title (empty when unreadable — never a throw). */
export async function readPageHeadings(page: Page, secrets: readonly string[] = []): Promise<{ heading: string; title: string }> {
  const h = await page.evaluate(headings).catch(() => ({ heading: "", title: "" }));
  // #219: headings are page content — redacted like visible text before anything can see them.
  return { heading: redactPageText(h.heading, secrets), title: redactPageText(h.title, secrets) };
}

/** The options of one `waitForReply`. */
interface ReplyWaitOptions {
  /** A redacted, conversation-scoped reader for local composer submissions. */
  readonly readReplyText?: () => Promise<string>;
  readonly baseline: string;
  readonly sent: string;
  /** #219: registered secrets — the page text is read redacted (`baseline` must be read the same way). */
  readonly secrets?: readonly string[];
  /** Idle patience (ms): give up after this long with no sign of activity. Default `REPLY_WAIT_MS`. */
  readonly timeoutMs?: number;
  /** Hard ceiling (ms), however busy the page stays. Default `REPLY_CEILING_MS` (never below `timeoutMs`). */
  readonly ceilingMs?: number;
  readonly quietMs?: number;
  readonly pollMs?: number;
  /**
   * When the message was sent (ms), and the endpoints the page was already requesting before it
   * (`backgroundEndpoints` at the send, without the run's own earlier writes). Given, a request the
   * send started counts as its work however long ago that was — a later `wait` on the same turn
   * still sees the send's own write in flight (#241 × #283). Omitted: requests started from
   * `SEND_REQUEST_SLACK_MS` before this wait, against the endpoints requested before then.
   */
  readonly sentAt?: number;
  readonly background?: ReadonlySet<string>;
}

/**
 * Waits for the conversational reply to a message just sent: new page text (not the echoed message,
 * not busy text) that then holds still for the quiet window with no request in flight and no busy
 * indicator. Never throws; a missing reply is reported, not guessed.
 *
 * ADAPTIVE (#93) — observe until idle, not a fixed wall clock: the wait continues while the page is
 * visibly working on the reply — a request the send started still in flight, a busy indicator or
 * "pending" status, or the reply text still growing (streaming) — up to the hard `ceilingMs`. It
 * ends early, with no reply, once the page has shown NO such activity for `timeoutMs` (the idle
 * patience). A slow LLM turn (60–100s) is therefore awaited in full, while a page that is doing
 * nothing is not waited on for minutes.
 */
export async function waitForReply(page: Page, opts: ReplyWaitOptions): Promise<ReplyResult> {
  // #368: the reply wait is the run's own wait on the backend, never the page's render time.
  return monitorFor(page).explicitWait(() => listenForReply(page, opts));
}

async function listenForReply(page: Page, opts: ReplyWaitOptions): Promise<ReplyResult> {
  const idleMs = opts.timeoutMs ?? REPLY_WAIT_MS;
  const ceilingMs = Math.max(idleMs, opts.ceilingMs ?? REPLY_CEILING_MS);
  const quietMs = opts.quietMs ?? REPLY_QUIET_MS;
  const pollMs = opts.pollMs ?? 250;
  const secrets = opts.secrets ?? [];
  // The page text is read redacted, so the sent message is compared in the same (redacted) form.
  const sent = redactPageText(opts.sent, secrets);
  const readReplyText = opts.readReplyText ?? (() => readPageText(page, secrets));
  const monitor = monitorFor(page);
  const started = clock.now();
  const remaining = (): number => ceilingMs - (clock.now() - started);
  // #241: endpoints the page was already requesting before the send (a balance poll) are background
  // traffic — their requests never count as the reply being worked on.
  const since = opts.sentAt ?? started - SEND_REQUEST_SLACK_MS;
  const background = opts.background ?? backgroundEndpoints(monitor, since);
  let lastActivity = started;
  /** The new text as last read, and since when it has held still (a streaming reply keeps growing). */
  let latest = "";
  let latestSince = started;
  const result = (received: boolean, endedBy: ReplyResult["endedBy"]): ReplyResult => ({
    received,
    text: latest.slice(0, REPLY_KEEP_CHARS),
    waitedMs: clock.now() - started,
    endedBy,
  });
  for (;;) {
    // #373: a ceiling reached with no sign of work for the idle patience is idle, not "still busy"
    // (a listen whose idle patience equals its ceiling would otherwise never read as idle).
    if (remaining() <= 0) return result(false, clock.now() - lastActivity >= idleMs ? "idle" : "ceiling");
    const text = await readReplyText();
    const fresh = newTurnText(opts.baseline, text, sent);
    const t = clock.now();
    if (fresh !== latest) {
      latest = fresh;
      latestSince = t;
      lastActivity = t;
    }
    const busy =
      (await page.evaluate(visibleBusyIndicator).catch(() => null)) ??
      (pendingStatusShown(opts.baseline, text) ? "pending status" : null);
    // The send's own work still in flight (the LLM call, a job it started) — not an unrelated
    // long-poll the page had open before the message was sent.
    // #283: a write held open past the long-poll threshold is demoted to background for SETTLING
    // only — the send's own request is still its work until it ends (a slow LLM turn).
    const unfinished = [...monitor.pending(), ...monitor.background().filter((r) => r.why === "long-poll")];
    const inFlight = unfinished.some((r) => r.startedAt >= since && !background.has(endpointKey(r)));
    if (busy !== null || inFlight) lastActivity = clock.now();
    if (isReply(latest) && busy === null) {
      // Streaming replies keep mutating: wait for the page to settle, then confirm it held still.
      // The page's background polling (a balance poll) never holds the reply's settle open (#241).
      await monitor
        .waitSettled({ quietMs, ceilingMs: Math.max(1, Math.min(remaining(), 15_000)), ignoreRequest: (r) => background.has(endpointKey(r)) })
        .catch(() => undefined);
      const againText = await readReplyText();
      const again = newTurnText(opts.baseline, againText, sent);
      const stillBusy =
        (await page.evaluate(visibleBusyIndicator).catch(() => null)) ??
        (pendingStatusShown(opts.baseline, againText) ? "pending status" : null);
      if (again === latest && stillBusy === null && clock.now() - latestSince >= quietMs) return result(true, "reply");
      if (again !== latest) {
        latest = again;
        latestSince = clock.now();
        lastActivity = latestSince;
      }
      if (stillBusy !== null) lastActivity = clock.now();
      // Text-only streaming does not hold the settle wait open: pace the re-reads, never spin.
      await clock.sleep(Math.max(1, Math.min(pollMs, remaining()))).catch(() => undefined);
      continue;
    }
    if (clock.now() - lastActivity >= idleMs) return result(false, "idle");
    const nap = Math.min(pollMs, remaining(), idleMs - (clock.now() - lastActivity));
    await clock.sleep(Math.max(1, nap)).catch(() => undefined);
  }
}

/**
 * Waits (bounded) for the page's visible text to change — what a `wait` decision means in the goal
 * loop: give an async update the chance to land, instead of a fixed 250ms nap the model repeats.
 */
export async function waitForChange(page: Page, timeoutMs: number): Promise<boolean> {
  // #368: a `wait` is the run's chosen patience, never the page's render time.
  return monitorFor(page).explicitWait(() => watchForChange(page, timeoutMs));
}

async function watchForChange(page: Page, timeoutMs: number): Promise<boolean> {
  const before = await readPageText(page);
  const changed = page
    .waitForFunction((b) => (document.body ? document.body.innerText : "") !== b, before, {
      timeout: Math.max(1, timeoutMs),
      polling: 250,
    })
    .then(
      async (h) => {
        await h.dispose().catch(() => undefined);
        return true;
      },
      () => false,
    );
  return clockBounded(changed, Math.max(1, timeoutMs), false);
}

/**
 * Is the page still working on something (a request in flight, or a visible busy indicator)? A
 * `wait` that saw no change while the app is still busy is patience, not idleness.
 */
export async function stillBusy(page: Page): Promise<boolean> {
  // #383: the page's own periodic poll in flight is not the app working (#241) — only other pending work.
  if (monitorFor(page).pendingWork().length > 0) return true;
  return (await page.evaluate(visibleBusyIndicator).catch(() => null)) !== null;
}

/** True when a control reads as the submit of a composer or form (Send, Submit, Reply, →). */
export function isSubmitControl(c: Pick<Control, "role" | "name" | "tag" | "inputType">): boolean {
  const clickable = c.role === "button" || c.tag === "button" || (c.tag === "input" && c.inputType === "submit");
  return clickable && SUBMIT_NAME.test(c.name);
}

/** Text typed into a field and not yet submitted. `message`: typed as a conversation turn. */
export interface PendingText {
  readonly label: string;
  readonly text: string;
  readonly message: boolean;
}

/**
 * The anti-pattern detector: a `type` into a field that already holds text this run typed and never
 * submitted (no Enter/Send, no navigation in between). Each type overwrites the last, so the app
 * never receives anything. Independent code: it keys on the field, not on anything the model says.
 */
export class UnsubmittedTypeTracker {
  readonly #pending = new Map<string, PendingText>();
  #stuck = 0;

  /** Fields (by key) holding typed-but-unsubmitted text: their labels and the text typed. */
  pending(): ReadonlyMap<string, PendingText> {
    return this.#pending;
  }

  /** How many repeated-type attempts were caught (the loop's stuck signal). */
  get stuckSignals(): number {
    return this.#stuck;
  }

  /** True when typing into `field` now would overwrite unsubmitted text (the anti-pattern). */
  wouldRepeat(field: string): boolean {
    return this.#pending.has(field);
  }

  /** Count one caught repeat; returns the running total. */
  noteRepeat(): number {
    this.#stuck += 1;
    return this.#stuck;
  }

  /** A successful plain `type` into `field` (text now waiting to be submitted). */
  typed(field: string, label: string, text: string, message = false): void {
    this.#pending.set(field, { label, text, message });
  }

  /** The composer/form was submitted, or the page navigated: nothing is pending any more. */
  submitted(): void {
    this.#pending.clear();
  }

  /** Forget fields no longer on the page (their text went with them). */
  retain(present: ReadonlySet<string>): void {
    for (const k of [...this.#pending.keys()]) if (!present.has(k)) this.#pending.delete(k);
  }
}

/** Completion of a run: the goal's success condition observably met, or why not. */
export type RunOutcome =
  | {
      readonly status: "completed";
      /**
       * What proved it: the mission's success condition, the grounded goal judgment, or (a find-out
       * goal, #101) a reported answer whose every claim code found on an observed page, or (a sign-in
       * goal, #188) the sign-in completion code observed after the run's own sign-in steps, or (#514)
       * the job's own writes, every one of which succeeded, on a page that shows no change.
       */
      readonly verifiedBy: "success-condition" | "grounded-judgment" | "grounded-answer" | "sign-in-signals" | "save-signals" | "succeeded-writes";
      /** #514: what the proof leaves open, for the result and the transcript (`WRITES_DONE_NOTE`). */
      readonly note?: string;
      /** 0.30.0: the job verdict, present only when a job done check was configured (`cfg.doneCheck`). */
      readonly job?: JobVerdict;
    }
  | { readonly status: "incomplete"; readonly reason: string };

/** A proposed `done`, weighed by code. */
export type DoneVerdict =
  | { readonly accept: true; readonly outcome: RunOutcome; readonly attainment: JobAttainment; readonly basis: JobBasis }
  // A rejection carries job fields only when the done check itself rejected it (`not-achieved`).
  | { readonly accept: false; readonly reason: string; readonly attainment?: JobAttainment; readonly basis?: JobBasis };

/** 0.30.0: a verdict code accepted without a job done check proves nothing about the job. */
const NO_CHECK = { attainment: "unverified", basis: "no-check" } as const;

/**
 * Probability the advisory goal judgment must reach before code accepts an un-oracled `done`
 * (inclusive: p ≥ threshold is accepted). A coin-flip p=0.50 is NOT evidence of completion — the
 * fix for a genuinely completed state judged at 0.50 (#91) is to give the judgment the evidence
 * (a real question, the app's own status text, what the run did), never to lower this bar.
 */
export const GOAL_MET_THRESHOLD = 0.75;

/**
 * The decision's advisory "is the goal already met here?" signal at or above which code runs the
 * grounded goal check BEFORE acting (#91: the loop kept acting after the goal was met). Only a
 * trigger: the grounded check (`groundDone`, same threshold as a proposed `done`) is the verdict.
 */
export const GOAL_CHECK_TRIGGER = 0.5;

/** #514: the note an outcome accepted on the job's succeeded writes carries (result and transcript). */
export const WRITES_DONE_NOTE = "the job's writes succeeded; the page shows no change (repeat data?)";

/** #645: the note an outcome accepted on writes the app was seen to keep carries. */
export const READ_BACK_DONE_NOTE = "the job's writes succeeded and a page loaded from the server shows what they sent";

export interface DoneEvidence {
  /** Fields holding typed text that was never submitted (labels). */
  readonly unsubmitted: readonly string[];
  /** The independent success condition, when the mission has one: true/false; undefined = none. */
  readonly successCheck?: boolean;
  /**
   * The advisory model judgment "is the goal observably achieved on this page" (probability), asked
   * only when no success condition exists. `null` = the judgment was unavailable.
   */
  readonly goalMetProbability?: number | null;
  /**
   * Sign-in completion (#188), present only when the run itself typed sign-in credentials:
   * `completed` is CODE-observed (./auth-completion.ts — left the sign-in page, no credential field or
   * sign-in control, signed-in chrome shown); `goalIsSignIn` is the advisory P("the whole goal is to
   * sign in"), `null` when unavailable. Weighed only without a success condition.
   */
  readonly signIn?: { readonly completed: boolean; readonly goalIsSignIn: number | null };
  /**
   * Save completion (#225), present only when the run itself submitted typed form values:
   * `completed` is CODE-observed (./save-completion.ts — every write the submit fired finished 2xx, a
   * success notice and no failure shows, the page still displays the saved values); `goalIsSave` is
   * the advisory P("the whole goal is saving this form"), `null` when unavailable. Weighed only
   * without a success condition — and preferred over the goal judgment's probability.
   */
  readonly save?: { readonly completed: boolean; readonly goalIsSave: number | null };
  /**
   * #514: the writes the run's own actions made since the mission started (./write-evidence.ts),
   * present only for a model-proposed `done`; `goalIsWrites` is the advisory P("the whole goal is
   * what these writes did"), `null` when unavailable (or not asked). Weighed only without a success
   * condition, and only after the page judgment ran and said the goal is not observably met.
   */
  readonly writes?: WriteEvidence & { readonly goalIsWrites: number | null };
  /**
   * #645: every value the run's writes sent was read back on a page loaded from the server since
   * (#647/#649) — code saw the app keep them. Weighed only with `writes`, all succeeded.
   */
  readonly readBack?: boolean;
}

/**
 * Grounds a model-proposed `done` (the model's word is a proposal, never the verdict):
 *  - typed text still unsubmitted → not done (the app never received it);
 *  - an independent success condition decides when present;
 *  - otherwise the advisory goal judgment must clear `GOAL_MET_THRESHOLD`;
 *  - or (#188) code observed the run's own sign-in complete AND the advisory scope judgment says the
 *    whole goal is signing in, at the same threshold: code proves the sign-in, the model only scopes
 *    the goal — a goal asking for more than signing in still needs the goal judgment;
 *  - (#225, checked BEFORE the goal judgment: code evidence is preferred) code observed the run's own
 *    save go through and stay displayed AND the advisory scope judgment says the whole goal is that
 *    save — same split: code proves the save, the model only scopes the goal;
 *  - (#514, last, only after the page judgment ran) code observed the job's own actions make at
 *    least one write and EVERY one succeed (2xx; none failed, blocked, unanswered or unlisted) AND
 *    the advisory scope judgment says the whole goal is what those writes did, at the same threshold
 *    — same split: code proves the writes, the model only scopes the goal (a multi-step job writes
 *    2xx halfway through). Accepted with a note: the page shows no change (repeat data?);
 *  - (#645) the same writes all succeeded AND what they sent was read back from the app (`readBack`)
 *    AND the page judgment finds the goal more likely met than not (`GOAL_CHECK_TRIGGER`).
 */
export function groundDone(e: DoneEvidence): DoneVerdict {
  if (e.unsubmitted.length > 0) {
    return { accept: false, reason: `typed text in ${e.unsubmitted.map((l) => `"${l}"`).join(", ")} was never submitted` };
  }
  if (e.successCheck !== undefined) {
    return e.successCheck
      ? { accept: true, outcome: { status: "completed", verifiedBy: "success-condition" }, ...NO_CHECK }
      : { accept: false, reason: "the success condition is not met on this page" };
  }
  // #225: code evidence first — the save went through, visibly — when the goal is only that save.
  const sv = e.save;
  if (sv !== undefined && sv.completed && sv.goalIsSave !== null && sv.goalIsSave >= GOAL_MET_THRESHOLD) {
    return { accept: true, outcome: { status: "completed", verifiedBy: "save-signals" }, ...NO_CHECK };
  }
  const p = e.goalMetProbability;
  if (p !== undefined && p !== null && p >= GOAL_MET_THRESHOLD) {
    return { accept: true, outcome: { status: "completed", verifiedBy: "grounded-judgment" }, ...NO_CHECK };
  }
  const s = e.signIn;
  if (s !== undefined && s.completed && s.goalIsSignIn !== null && s.goalIsSignIn >= GOAL_MET_THRESHOLD) {
    return { accept: true, outcome: { status: "completed", verifiedBy: "sign-in-signals" }, ...NO_CHECK };
  }
  if (p === undefined || p === null) return { accept: false, reason: "goal completion could not be judged on this page" };
  const w = e.writes;
  if (w !== undefined && writesAllSucceeded(w) && w.goalIsWrites !== null && w.goalIsWrites >= GOAL_MET_THRESHOLD) {
    return { accept: true, outcome: { status: "completed", verifiedBy: "succeeded-writes", note: WRITES_DONE_NOTE }, ...NO_CHECK };
  }
  // #645: the writes went through AND code read back what they sent from the app — a phantom write
  // (2xx, nothing kept) cannot get here. The page judgment then only has to find the goal more likely
  // met than not: on the accuracy lab it scored complete jobs 0.57–0.74 and phantoms up to 0.95, so
  // the threshold alone could not separate them; the read-back does.
  if (w !== undefined && writesAllSucceeded(w) && e.readBack === true && p >= GOAL_CHECK_TRIGGER) {
    return { accept: true, outcome: { status: "completed", verifiedBy: "succeeded-writes", note: READ_BACK_DONE_NOTE }, ...NO_CHECK };
  }
  const notMet = `the goal is not observably achieved on this page (p=${p.toFixed(2)})`;
  // #514: the writes went through but the scope judgment won't vouch for them — say so, so the reader
  // checks the goal (or repeat test data) instead of hunting an app defect.
  if (w !== undefined && writesAllSucceeded(w) && w.goalIsWrites !== null) {
    return { accept: false, reason: `${notMet}; the job's writes succeeded, but they are not judged to be the whole goal (p=${w.goalIsWrites.toFixed(2)})` };
  }
  return { accept: false, reason: notMet };
}
