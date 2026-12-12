# Changelog

All notable changes to this project are documented in this file. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to
[Semantic Versioning](https://semver.org/) (pre-1.0: a minor version bump may include
behaviour changes).

## [0.34.1] – 2026-12-12

### Fixed

- Restore the staging publication receipt on an explicit retry after the packages become available on npm.

## [0.34.0] – 2026-12-12

### Added

- Evaluate human and agent journeys against shared job outcomes, export approved agent playbooks, and use Journeeze Help and Work with independent verification (#898).
- Publish scoped resistance observations while preserving local evidence for retry.

## [0.33.0] – 2026-12-08

### Added

- Configure regional OpenRouter endpoints with `OPENROUTER_BASE_URL` or `ai.openrouter.baseUrl`. The `ai status` command now checks whether the configured key can generate text (#893).

### Fixed

- Keep labelled radio cards actionable in open shadow roots (#889).
- Attribute browser context startup, storage state and screenshot work to named timing phases (#890).
- Submit the message composer’s owning form and recognize local replies (#891).
- Wait for matching gRPC-Web responses before evaluating final Journey status checks (#892).

## [0.32.1] – 2026-11-19

### Added

- **Run-result contract v1 for claim verdicts (#883).** `packages/cli/contracts/jevitate-run-result/v1/` publishes JSON Schemas, fixtures and a SHA-256 manifest for the claim-verdict part of an `explore --job <id> --job-context` result: `jobContext {job, contentHash}` and `claims[]` (`id`, `statement`, `verdict` confirmed|contradicted|not_observed, `basis` check|model|no-evidence|model-error, optional `reason`). It is generated from the runtime schema, for external tools that consume run results.

### Changed

- **Saved results carry claim verdicts (#883).** After claims are evaluated, the saved `<recording>.result.json` gets the same `jobContext` and `claims` as the `--json` envelope, so MCP `get_mission_result` returns them. Runs without `--job-context` are unchanged.

## [0.32.0] – 2026-11-18

### Added

- **`--accept-local-dev-cert <origin>` (#872).** A new repeatable flag on every command that opens a browser. Name an `https` origin on `localhost`, `127.0.0.0/8` or `[::1]`, and jevitate pins the public key that server presents at launch, so only its certificate is accepted; every other host is validated as usual. A non-loopback or plain-`http` origin is a usage error (exit 64) before a browser starts. A run that used it records the accepted origins as `localDevCerts` in its emitted and persisted results.
- **`explore --job <id> --job-context` (#873).** Opt-in: the job's approved story, `context` and `constraints` from `.jevitate/jobs.json` are given to the model with the goal. A draft or stale job is refused before any run (`E_EXPLORE_JOB`), a brief over 2000 characters is refused rather than truncated, and the brief never satisfies `--success` or the done check. The result carries `jobContext: {job, contentHash}`. `--job` alone is unchanged.
- **Catalog contract v4: job `guidance` (#874).** A new optional job field: `aliases` and `expectedStates` (navigation help, told to the model under `--job-context`) and `claims` (statements to check, never told to the model). After a `--job-context` run, the result's `claims[]` gives each claim `confirmed`, `contradicted` or `not_observed` with its basis (`check`, `model`, `no-evidence` or `model-error`). A contradicted claim is a divergence to triage, never a defect or an exit code. Every v3 file stays valid, and a job without `guidance` keeps its approval hash. Contract v4.0.0 is published under `packages/cli/contracts/jevitate-catalog/v4/`.

### Changed

- Passing `--browser-arg --ignore-certificate-errors` now warns that it turns certificate checks off for every host, and points to `--accept-local-dev-cert` (#872).

## [0.31.0] – 2026-11-18

### Added

- **Run timings (#852).** `journey run --json` and every run item in `check.json` report `timings`: the run's wall time by phase (`prepare`, `siteGate`, `fixtures`, `login`, `browserOpen`, `stepAction`, `stepCheck`, `stepPace`, `doneCheck`, `teardown`, `report`). Each phase is charged its own time only, so the phases never double-count. `unattributedMs` is what no phase claimed, under 5% of a 3-step Journey with a done check. See [Run timings](docs/results.md#run-timings-timings-852).
- **`siteThrottles` (#854).** A new optional site policy field with the same shape as `throttles`. It caps a site across all its accounts, so runs split over several accounts no longer each get the full budget. Its activity is kept under the reserved account `*`, and `site policy set --account '*'` is refused.

### Fixed

- **Parallel runs cannot both pass a site's min interval (#854).** The interval is claimed atomically: of two runs that start together, the second waits out a short shortfall or is refused with `min_interval`.

### Changed

- CI deals the real-clock mutation-proof files over five legs (#858, #866). The proofs contended inside one test process, and a proof run alone took a fifth of its pooled time. PR wall time is down from about 24 to about 12 minutes.

## [0.30.2] – 2026-11-17

### Changed

- **Journey runs wait less, with the same verdicts (#852).** A 3-step Journey with a done check went from about 5.6 s to 1.6–2.0 s, and from 2.4 s to 1.2 s without one.
  - The done check's before reading, and the `--retry` reconcile reading, expects the check not to hold. It now reads the page once after the page settles (network and DOM quiet for 500 ms, bounded by 2 s) instead of polling for the full 3 s. A done state that the page renders after `load` is still seen.
  - On the real clock, assertion re-checks wake on page activity: a DOM mutation, a finished request, a navigation. Interval polling remains the fallback, and a page that changes every frame is re-checked at most every 25 ms.
  - A finished command closes the browsers nobody holds, instead of waiting out the pool's 1 s idle timer.
- CI shards the browser test lane four ways and runs one mutation-proof file per leg (#858, #859). PR wall time is down from about 34 to about 24 minutes.

## [0.30.1] – 2026-11-16

### Fixed

- **`journey verify --mutate` proves upload steps (#720).** When an upload checks its own outcome, verify skips that upload and requires the check to fail. Before, a Journey with descriptor-bound uploads (`--upload-fixture`) left each upload's claim unproven. An upload that only restates its own target, or makes no claim, still gets no mutation.

### Changed

- Nine long functions in the CLI, explore and UX packages are split into named phase modules (#845). There is no change in behaviour; the public API snapshot is unchanged.

## [0.30.0] – 2026-11-10

### Behaviour changes

- **A pass with no done check now exits 2.** `journey run`, `run_journey`, queued Journey calls and goal runs without `--success` or `--job` exit `2` (`inconclusive`) when their steps pass; they exited `0`. The default `doneCheckPolicy` is `require`. A find-out goal whose grounded answer was accepted keeps exit `0`, since it claims no end state. **To migrate:** add a `done` check to the job in `.jevitate/jobs.json`, or set `"doneCheckPolicy": "advisory"` in `.jevitate/project.json` to keep exit 0.
- **A boundary run exits 2, not 1 (#807).** A goal run that meets a wall, loses its session, would write off the allowlist or opens a new tab ends `goalOutcome: "boundary"` (`inconclusive`). A CI script that read 1 as "the job is broken" should expect 2 here.
- **A done check that reads false exits 1 (#800).** Steps pass but the job is not done: `defects-found`, `failure.kind: "done-check-failed"`. It exited 0.
- **`proven` is now `sensitive` (#812).** `journey verify --mutate` reports `verdict: "sensitive"`, with `verdictLegacy: "proven"` until 0.32.0. `mutationProofPolicy: "require-sensitive"` replaces `"require-proven"`. **To migrate:** read `verdictLegacy` in a script that tests `"proven"`.
- **Mutation proof is advisory; the job done check is the gate.** `mutationProofPolicy` stays `advisory`. In the witness experiment (accuracy lab, 12 clean cells and 27 seeded-defect cells) the done check caught 27 of 27 defects with no false alarm on the 12 clean cells, where the proof caught 24 of 27 and raised 6 false alarms. The done-check reading took about a quarter of the proof's total time (23.6%).
- **`journey readiness` gates on the job, not on the proof.** Its receipt leads with a `job` check: `not-achieved` exits 1, and `unverified` exits 2 under `doneCheckPolicy: "require"`. Under `advisory` proof policy, a missing, stale, insensitive or unwaived inconclusive proof no longer blocks readiness (it was exit 2 or 1) or fails `journey review --strict`; it is a checks-strength line marked `advisory: true`. A stale approval with fresh evidence is `awaitingHuman` with the owner's hash-bound commands, not a blocker (#808); `journey review --strict` still exits 1 on it. `require-attempt` and `require-sensitive` gate as before, and under `require-sensitive` a receipt that names no engine never counts. **To migrate:** run each Journey once with a done check before `journey readiness`, or set `"doneCheckPolicy": "advisory"`.
- **An MCP promotion authorises test-mode runs only (#792).** Automation runs need an approval typed at a terminal or a reviewed PR (`E_APPROVAL_CHANNEL_FOR_MODE`). Declare a real test target `"trust": "test"`, or run `jevitate journey promote <id>` at a terminal.
- **MCP cannot loosen limits (#799).** `site_policy` only tightens; `mission_targets` cannot promote a target.
- **A target no file declares runs in automation mode.**
- **`explore --job` with an unknown job id exits 64** (`E_EXPLORE_JOB`, a usage error). It exited 2.
- **A missing route is no longer a defect (#807).** A goal run that opened every page it could reach and tried every safe control, with none leading toward the goal, ends `inconclusive` (exit 2), `goalReason: "no-route-found"`, naming the pages it searched; it exited 1 (`defects-found`). A run below that coverage floor ends as before and names the first gap in `noRouteShortfall`; a page with a hidden or unperceived control never reads `no-route-found`.
- **With a done check, the job decides the exit.** A goal run that gave up or ran out of budget while its done check reads achieved exits 0 (`succeeded`); a pass whose done check reads false reports `goalOutcome: "failed"`, `goalReason: "done-check-failed"` (exit 1).

### Added

- **Job done checks and attainment (#800).** `jobs[].done`; every run reports `job: { attainment, basis }`; `explore --job`. A Journey that links no job may carry its own check in `metadata.done`. MCP `run_journey` and `queue_journey` take `noDoneCheck` and `requireDoneCheck` (not both), and `jevitate journey queue` takes `--no-done-check` and `--require-done-check`. A run record gains `job` and `journey.proofHash`.
- **`journey shorten` (#801).** An authoring-time search, with no model, for a shorter path to the same job: it removes steps, replays every candidate in full with the fixtures reset around it, and decides each by the job's done check in a fresh context. It never drops a confirm, agree or accept click. The output is a new unpromoted draft (`<id>-shortest`) and a report; the result is the shortest found within the budget, not an optimum. MCP `shorten_journey` takes draft Journeys only.
- **Run modes and trust (#792)**, **holds and secret steps (#793, #798)**: `jevitate inbox approve|resume`, `targets.json` `secretFields`.
- **`queue_journey` (#797)** and **`shorten_journey` (#801)**, the two tools added to the served set.
- **Secrets off the command line and out of files (#819, #827).** Every replay command takes `--secret-field`; `'param=<name>=env:<VAR>'` binds a secret parameter by its name, a token in a `navigate` URL included, and works in `targets.json` `secretFields`. A bound value goes only to its binding's origin (`E_SECRET_ORIGIN_REFUSED`). A secret value in a `check` suite or campaign spec is refused by name. Over MCP the value comes only from the operator's `targets.json` (`E_SECRET_MODE_UNAVAILABLE` for a URL secret with no binding). `journey readiness --mode replay|prove` takes `--secret-field` too.
- **Full proof report saved first (#818).** `journey verify --mutate` writes its redacted report under `.jevitate/journeys/.verify/reports/` before it prints, and the receipt binds it as `nativeReport`.
- **Adjudicator and evidence (#812).** One value-free `evidence.json` per run and per verify.
- **Reconcile and receipts (#795)**, **typed Journey parameters (#796)** (`E_JOURNEY_PARAM_TYPE`), and **catalog contract v3** (`jobs[].done`, typed parameters).
- **Shadow write sentinel (#794).** `JEVITATE_WRITE_SENTINEL=shadow`; advisory, holds nothing.
- **Harness targets (#802).** A pass on a `trust: "harness"` target, goal runs included, exits 0 and reads `unverified`.
- **`--render-wait-ms` (#837).** Goal exploration and Journey authoring take a bounded settle wait, with the same MCP arguments and suite goal option, for authenticated pages that take longer than the default 15 s to settle before the first action. The default is unchanged, and hang detection, success checks and authorization still apply.

### Fixed

- **A fresh install gets the tested Playwright (#825).** `@jevitate/cli` pins `playwright` 1.63.0 exactly; it declared `^1.49.0`, so an install could float to an untested version. An upgrade that changes it needs `jevitate install-browser` once.
- **`import("@jevitate/cli")` works (#815).** The root export is bundled like the bin; it imported the private `@jevitate/playwright` and failed with `ERR_MODULE_NOT_FOUND`.
- **Exact build checks (#784).** The release pack also proves the root export reports the bin's identity. A tool checking for the published build compares the whole `--version` line and refuses `-source-`.
- **`--allow` under `--env` (#803).** `journey run --allow <origin>` and `journey verify --allow <origin>` let a step navigate to that origin; the `E_ENV_ORIGIN_REFUSED` message lists those origins.
- **Goal runs after a refused `blocked` (#826).** The hint finds a control the goal names in part or by a close variant, and a run that ran out of decisions straight after a refusal says so.
- **Sign-in goals (#810, #807).** A "Sign in with..." goal may type and submit; a goal-typed credential is never stored; return-to-start and new-tab links behave.
- **Proof soundness (#811, #813, #821, #805, #806).** Causal request pairing replaces the last-write rule; waived postconditions; read-only UI transitions no longer need persistence; observation horizons. A sibling end-state check that held while its neighbours failed stays a `cascade` and the refusal says why; `journey verify --plan` flags an absence check that shares mutations (#817). A proof from another engine version is `stale` with a `staleCause` instead of blaming an unchanged Journey (#816).
- **Secrets on argv (#827)** warn by name; **`editText`**, **short-secret masking** and **`extract as` naming** (0.29.0 accepted limits). An adversarial mission's `scope.routeGlobs` no longer holds a prefix's URL secret in plain text.
- **Log pruning** counts a run's evidence folder with its record (#790).
- **Goal-run stalls (#241).** Re-walking a wizard forward to a state it reached before is not a `ui-no-progress` hang, and a background poll after a send that sent nothing no longer keeps the run waiting.

### Limits

- An agent that can write `.jevitate/` or `~/.jevitate/` can forge `trust` and an approval's channel.
- A done check is as good as its author.
- A proof's strength depends on a target you can reset.

## [0.29.1] – 2026-11-09

### Security

- **A credential typed into a credential field is always stored redacted (#829).** Before, redaction
  matched only values registered with `--secret` / `--secret-field`, so a password stated in a goal's text
  was recorded in the clear in the Recording's fill and intent. Now a value typed into a password input, a
  password / one-time-code / card autocomplete field, or a credential-named field is recorded
  `{ redacted: true }` and masked in the intent, transcript, later model calls, result, evidence, issue
  drafts and screenshots. Replaying such a fill fails with `E_REDACTED_FILL`, naming the field and how to
  bind it. If you have Recordings or Journeys made from goals that stated a credential, check them for the
  plaintext value, delete or re-record them, and rotate that credential.

### Known limits

- **A goal without a success check can pass falsely.** A goal run without `--success` ends on the
  model's judgment, and on the navigation lab 8 of 20 such passes were false. Give a goal that matters
  a `--success` check; see docs/exploration.md. The fix (job done checks, `explore --job`) is in 0.30.0.
  This warning was due in the 0.29.0 notes and was missed there.

## [0.29.0] – 2026-11-07

### Behaviour changes

- **A promoted Journey from before 0.29 must be re-promoted for MCP (#788).** Over MCP a Journey runs
  only when promoted with a current approval on record. Older promoted Journeys have none and are refused
  with `E_JOURNEY_APPROVAL_UNKNOWN` until re-promoted. The CLI still runs them, with a warning.
- **MCP-driven replays refuse unsafe writes by default (#789).** Session-ending and destructive clicks,
  writes to origins outside the allowlist, and runs on a `production: true` target are refused before
  anything is sent, unless the target's human-written `mcpRun` settings allow them.
- **Every run leaves a record (#790).** `run_journey` and `journey run` write one value-free record under
  the project's logs.
- **Secrets never pass through the model (#809).** Over MCP a Journey that needs a secret is refused with
  `E_SECRET_PARAM_OVER_MCP`. On the CLI, `journey run --secret-field` supplies one without the command
  line. A secret-bound Journey can't self-heal or be annotated in 0.29.0, and `--secret` is refused on
  the coverage and exploratory strategies. A secret in a `navigate` URL needs CLI `--param` for now (#819).
- **A proof runs a closing replay.** It sends real writes like every replay, so a proof leaves more
  behind on a target you can't reset. A proof's strength depends on a target you can reset.
- **Jevitate is described as automation and testing (#791).** The docs say what does and doesn't guard a run.

### Added

- **`verify-fix` result file (#767).** Over the CLI and MCP, `verify-fix` writes one
  `verify-fix-<stamp>.result.json` per run and names it in its result, inconclusive and internal-error
  endings included. A run from the ledger writes it to the logs directory, not the committed ledger.
- **Progress for long proofs (#766).** `journey verify --mutate` and `verify-fix` print one line per
  replay to stderr, while stdout stays one JSON envelope.
- **Pending drafts in review (#765).** `journey review` shows an annotation draft as current or stale,
  with the command to approve or re-draft it. Draft binding and review hashes are unchanged.

### Fixed

- **False green on a closed pipe.** `verify-fix` with stdout's reader gone exited 0 on a run that still
  reproduced. A closed pipe no longer becomes a command's result.
- **Silent endings (#764, #766, #767).** `journey verify` and `verify-fix` now end with a result on a
  signal, parent death, internal error or a run that stops progressing, including a bound on a stuck
  `verify_journey` over MCP. The caller termination reported in #764 was not reproduced as Jevitate
  signalling its caller: it appears when something outside ends the caller's process group.
- **Refused `blocked` (#769).** Goal exploration takes another decision after a refusal instead of
  ending as no-progress, and the hint ranks a control the goal names first.
- **Discovery and lint (#770, #763).** `journey find` matches a Journey's goal, and `journey lint`
  honours `safety.readRequests`.
- **Redaction on every surface.** `verify-fix` stdout, result file and MCP return come from one redacted
  report, and terminal diagnostics mask URL tokens, cookies and body passwords.
- **Targeted control replays (#785).** A targeted proof's unmutated control keeps the waiting of the
  assertions it relaxes, so a reload-sensitive end state no longer refuses the proof when a slow write
  had not landed. A failed control reports counts and booleans that tell apart action omission,
  browser-context replacement, storage clearing and end-state timing, never storage values.
- **Proofs compare like with like (#785, #766).** A targeted replay and its control now wait the same, so a
  slow write can't read as a sensitive assertion. A replay that moved on early (a wait out of its cap, or a
  skipped step with a write unanswered) is refused. A failed fixture restore makes a proof `inconclusive`.
  Storage diagnostics hold only real counts, and the admission timeout and `jevitate doctor` name a
  non-regular slot file.
- **A sturdier mutation proof (#785, #766).** A `sensitive` reading now stands on a closer experiment.
  A control replay waits exactly as the mutated replay did and must reach the site at about the same time.
  One replay as recorded runs straight after the base, so a job left running can be seen crossing replays.
  When one mutation of a step fails a site and another passes it, the failure must reproduce. A blocked write
  stays blocked for the rest of the replay, and open writes are waited for before anything is judged. Proofs
  of a claim that decays or a write that retries can read differently from earlier versions. Replays that can
  no longer change the verdict are skipped. `docs/outcomes.md` lists what a proof assumes.
- **Empty `.git` directories.** A directory counts as a git root only when `.git` is a file or holds
  `HEAD`, so a sandbox's empty placeholder no longer makes its parent a project.
- **Bystander signals (#764).** Browser teardown signals only processes with this process's exact owner
  marker as a whole argument.

### Changed

- **Proofs keep their browser slot (#766).** `journey verify --mutate` keeps its machine slot between
  replays unless another run is waiting for one, when it yields and competes again. Waiters announce
  themselves with `waiter-*.json` beside the slots; a dead or stale one is ignored.
- **Errored replays are retried once (#766, #778).** A replay that errored before opening a browser, as
  on an admission timeout, runs once more and is listed in `mutations[].retries`. One that opened a
  browser may have changed the app, so it is not retried. A failed replay or a stall is never retried.
- **A proof with an errored replay is not proven (#766).** If any mutated, relaxed or targeted replay
  errored, `journey verify --mutate` reads `inconclusive` (exit 2), even when
  other mutations covered the same assertions. An insensitive assertion still reads `insensitive`.
- **Source builds identify themselves (#784).** An unreleased build reports `x.y.z-source-<commit>` from
  `--version`. Release builds are unchanged.
- **Release plan (#782).** A staging Release run with pending changesets fails rather than concluding
  success without publishing.
- **Slow claims need a progress signal.** A step's own claim whose wait runs out of its cap (35 s by default)
  counts as proof only if an unmutated control with the same cap passes, which adds one replay per such
  mutation. A real job slower than the cap with no `progress` signal reads `cascade`, leaving the proof
  `inconclusive`. A claim paired only with `block-write` whose `maxMs` is above the cap also reads `cascade`;
  a derived `skip` pair can still prove it.
- `verify-fix` and `journey verify` report an unexpected internal error as `E_TERMINAL_INTERNAL` on the
  CLI, and `journey lint` refuses an invalid targets file as `journey review` does.

## [0.28.3] – 2026-11-04

### Fixed

- **Targeted mutation-proof request pairing (#768, #778).** Automatic targeted proofs now
  relax an earlier paired request assertion through the existing bounded request mask when a
  page postcondition still proves the user-visible effect. Journeys no longer remain
  inconclusive solely because that auxiliary request assertion is not a step postcondition.

## [0.28.2] – 2026-11-04

### Fixed

- **Read-only query Journey linting (#763).** Journey lint and strict review now consistently
  honor explicitly configured read-only request endpoints, so browser flows that only query data
  are not incorrectly required to prove persistence.

## [0.28.1] – 2026-11-03

### Fixed

- **Promoted Journey discovery (#770).** `journey find` and the matching MCP capability now find
  promoted Journeys by exact ID and by search terms appearing anywhere across the Journey ID,
  name, or description. Production regression runners no longer lose an approved Journey merely
  because its terms are noncontiguous in the display name.

## [0.28.0] – 2026-11-01

0.28.0 makes recorded create-then-edit Journeys replay, keeps ARIA tab postconditions replayable,
grounds `journey annotate` drafts in evidence, and removes two load-sensitive test flakes.

### Added

- **`reload` step kind (#754).** A Journey step `{ kind: "reload", expect, waitFor? }` re-loads the
  live page (`page.reload()`), keeping its query. Goal runs now record their persistence re-check
  and the model's reload op as `reload`, not a `navigate` to the query-free path, so a
  server-generated id (`?id=<fresh>`) is never baked into the Recording and replay edits the record
  it just created. The catalog contract is regenerated for the new step.

### Fixed

- **Replayable tab postconditions (#756).** Authoring asserts an activated ARIA tab as
  `aria-selected=true`, with or without an action delta, instead of the unreplayable `[selected]`
  text check or a vacuous `count … min=0`. ARIA snapshot state markers (`[selected]`, `[checked]`,
  `[expanded]`) are never serialized as literal text.
- **Grounded `journey annotate` drafts (#755).** The goal brief receives the Journey's existing
  assertions, and code drops any drafted success criterion that neither the final page nor an
  assertion supports, reporting it as `unverifiableCriteria`. If every criterion is unsupported,
  the draft falls back to one criterion derived from an existing assertion.
- **Load-sensitive test flakes (#753).** The persona-login `git check-ignore` check retries once,
  and the #689 job-wait fixture polls a fixed number of times instead of racing wall time.

## [0.27.0] – 2026-10-30

0.27.0 makes sessions workspace-aware, retries flaky first loads within a fixed bound, and lets
network success checks count requests and check request-body shapes without storing values.

### Added

- **Workspace-aware persona sessions (#741).** A persona may declare `context: { organization, role }`.
  `jevitate login` selects it (a `<select>`, a combobox, or a Choose-Your-Workspace card) and asserts
  it before writing the storage state, so the saved state reopens in that workspace. An unavailable
  context fails with `E_LOGIN_CONTEXT` before anything is written. New `--organization-field` /
  `--role-field`.
- **Bounded startup retry and origin readiness (#742).** The first navigation of a goal, feature,
  adversarial or induction run is retried a bounded number of times (default 3 × 15 s, at most 60 s;
  never after the first action). Goal results carry `attempts[]`. `probeOriginReadiness` tells a
  missing host, a refused connect and an HTTP error apart.
- **Counted and body-shape network checks (#743).** `requestMade` / `responseStatus` accept
  `|count=exact:N|min:N|max:N` and `|body=field:predicate,…`. Body shapes are judged on field names
  and JSON types captured at request time; request values are never stored, and credential-named
  fields are refused.
- **Opt-in dev-server settle (#745).** `--dev-server` (or `settle.devServer` in targets.json, MCP,
  check-suite items) stops Vite/HMR asset reads from holding up settle. Writes are always awaited,
  and API prefixes still win.
- **Campaign preflight context and readiness (#746).** `campaign run` refuses a session whose persona
  context disagrees with the Journey's, and a start origin that is down (DNS, connect, or 5xx; a 4xx
  auth wall passes). New `--ignore-host-load` (CLI and MCP). A starved host stays `E_HOST_STARVED`.

### Changed

- **Targeted no-progress recovery (#747).** Beside a unique safe forward control, the last-chance turn
  before a no-progress stop names that control: one model-mediated turn, never an automatic click.
- **Self-correcting `explore-author-journey` errors (#744).** Argument errors name the missing flag
  and print a corrected invocation, with secrets redacted. They now use the command's own
  `E_EXPLORE_AUTHOR_JOURNEY_ARGS` (previously `E_AUTHOR_ARGS` / `E_EXPLORE_ARGS`), exit 64.

## [0.26.0] – 2026-10-27

0.26.0 makes multi-file Journey authoring deterministic and makes mutation-proof
evidence and release verification more explicit.

### Added

- **Descriptor-bound upload fixtures.** Repeatable `--upload-fixture` bindings
  provide only the declared project-confined file to each matching input after
  the model selects upload; CLI and MCP retain filename-only model context and
  reject ambiguous or duplicate bindings.
- **Explicit mutation-proof policy.** Review, readiness, JSON, and MCP now
  distinguish advisory, require-attempt, and require-proven proof policies;
  terminal waivers are bound to the Journey and proof receipts.

### Fixed

- `reloadThen` restores the final same-document hash route when application
  bootstrap drops only the fragment, without masking server redirects.
- Journey lint and strict review reject absolute fixture paths and
  non-replayable assertion targets.
- Mutation verification carries replay viewport, device, and geolocation
  context through its baseline and every replay, and preserves earlier
  request-check evidence when a later action fails.

## [0.25.0] – 2026-10-26

0.25.0 makes Journey verification easier to review before a browser is opened, adds an auditable
acceptance-evidence gate, and preserves a safe, resumable handoff when a goal run is blocked.

### Added

- **Preview a Journey's mutation proof without running it.** `jevitate journey verify <id> --plan` (and MCP `verify_journey` with `plan: true`) reports every planned mutation, its assertion pairings, unpaired assertions and the minimum replay count without opening a browser, target, fixture, hook or session. The promotion and recording skills now require this inexpensive preflight before a potentially long `--mutate` proof.
- **Audit release acceptance evidence without driving a target.** `jevitate acceptance audit` checks the supplied requirements, approval, Journey, verification and review artifacts, then writes deterministic Markdown, JUnit, SARIF and JSON receipts suitable for CI. Its approval proposal is bound to the inspected content hash.
- **Blocked goals retain a safe actionable-control handoff (#688).** When a model stops beside a visible, enabled control that code classifies as safe, it receives one bounded recovery turn restricted to that named control. If it still cannot advance—or every candidate is unsafe—the result records the candidate's observed facts, screenshot and exact resume identity (page URL, state signature and locator) for a manager. Hidden, disabled, ambiguous, destructive, financial and approval controls are never selected or offered for recovery.

### Fixed

- **A request assertion keeps its proof when a later action fails (#701).** In structured mutation verification, a completed step's failed `expectRequests` check is retained even when the missing write makes a later dependent action abort the replay. The exact earlier request failure is sensitive evidence; the later failure remains a cascade for later assertions. Normal Journey runs keep their existing failure result, and checks for steps that never started are not judged.

## [0.24.2] – 2026-10-25

0.24.1 was versioned on `dev` but never published; 0.24.2 combines its #680 correction with #687 and #689.

### Fixed

- **An explicit job-wait budget owns a busy state the app declares (#687).** With `--job-wait-ms`, a busy region the page marks `aria-busy="true"` was still cut off by the generic 15 s `ui-no-progress` ceiling when nothing else showed the job running: no request pending, none completing, static text. A server-side approval job over "Approving… Working for 0:00" ended as a hang 15 s in, with most of a 900 s budget left. That state is now waited out within the budget. An undeclared spinner over a silent page, and any busy state without the flag, still end at the ceiling. `docs/exploration.md` lists which states the budget governs.
- **A hang inside the job-wait budget says so (#687, #689).** A hang that stood after earlier waits always said "past the N s job-wait budget", even when the page had merely stopped showing work it recognized at 376 s of 900 s. The detail now says which happened. It gives the budget used, the wall-clock time since the first deferral, and how long ago the app last completed a request, so a stalled app or relay can be told apart from the runner's accounting.
- **`--ignore-no-progress` matches what the indicator says (#687).** A busy indicator with a test id is described by it (`[data-testid=taste-busy]`), so a pattern on its words (`Approving*`) never matched. A pattern now matches either the description or the visible words.

- **A write goal that stalls before anything was sent is told so (#680).** Since #667, a rejected `done` on a write goal before any write succeeded says so and points back to the control that submits the change. The same steer now reaches the run in two more places. One is a rejected `report`. The other is the no-progress last chance, whose note used to invite a report. A run that clicked through an import wizard to Contacts without pressing Import used to spend its last turn on a report that had to be rejected, then stop blocked; it is now sent back to the import page. On the accuracy lab's interleaved A/B (`j3-effort` goal, 14 runs per arm), goal false alarms were 1 of 14, against 5 of 28 on 0.24.0. Every phantom and dead-end was still caught, and clean J3 stayed clean. Most of that difference is how often a run wanders to Contacts at all. The one fixed run that wandered did return to Import, but did not redo the wizard, which had reset.

## [0.24.0] – 2026-10-24

0.24.0 removes the usability false alarms 0.23.0 showed on import wizards, closes a silent-data-loss gap where retyping a sent message counted as the app keeping it, and ships Jevitate's repository-catalog contract with the CLI. On the accuracy lab at 6 replicates per cell (twice the usual), usability precision is 100% (83.3% on 0.23.0), goal precision is 96.2%, and all 24 phantom runs are caught. `docs/accuracy.md` has the measurements.

### Added

- **The repository-catalog contract ships with the CLI (#669, #668).** `@jevitate/cli` includes `contracts/jevitate-catalog/v2/` (current) and the immutable `v1/` (v1.0.0, for previous-major consumers). Each holds JSON Schemas for `.jevitate/personas.json`, `.jevitate/jobs.json` and Journey files, generated from the runtime schemas, plus approval-hash vectors, conformance fixtures and a SHA-256 manifest. Consumers vendor one released package and verify its manifest; `docs/catalog.md` states the compatibility policy. The catalog bundle is now v1 minor 2, adding `catalogContract`, which pins the exact v2 manifest its producer used.

### Behaviour changes

- **Approval hashes are portable (#668).** Canonical JSON for content and approval hashes now orders object keys by unsigned UTF-16 code unit instead of the host's `localeCompare`, so every platform and language computes the same hash. Approvals recorded by earlier versions are still recognized through their legacy hash; new approvals are written with the portable one.
- **The done judgment sees the read-back (#667).** When every value the run's writes sent was shown again on a page loaded from the server, the advisory page judgment is given that as a trusted code fact, with how many of those values the current page shows. A completed import listed on Contacts no longer scores just under the even-odds bar.
- **More goals count as writes, and a premature done is told why (#667).** A goal that asks to import, upload, update, change, edit, rename, delete or remove is now a write goal, joining record, save, create, add, invite, submit, send, post, publish, register, book and schedule. The read-back and report rules for writes apply to it. A rejected `done` on a write goal before any write succeeded now says no write was made yet, so a run that wandered past a wizard's final Import is steered back to it. On the accuracy lab's interleaved A/B (#670), j3-effort usability false alarms fell from 5 of 31 runs to 1 of 20, with every phantom and dead-end still caught.

### Fixed

- **A field the run typed into is not a read-back (#671).** After a write, a sent value counts as kept only when a page loaded from the server shows it again. A form field holding what the run itself typed on that page load no longer counts: retyping a sent message into its composer after a reload had let a send that stored nothing be reported as done through a grounded report.

### Upgrade notes

- Existing approvals stay valid; nothing needs re-approving. An approval Jevitate writes from 0.24.0 on uses the portable hash, which a consumer pinned to catalog contract v1 cannot reproduce: move such consumers to contract v2.
- A goal that asks to import, upload, update, change, edit, rename, delete or remove now follows the write rules: a `report` or `done` resting on what the run sent needs a page loaded from the server to show it again.

## [0.23.0] – 2026-10-23

0.23.0 closes the silent-data-loss gap that 0.22.0 left open: an import that answers success but keeps nothing is now caught, and catching it no longer costs false alarms on imports that work. On the accuracy lab, the phantom import is caught on 4 of 4 runs (1 of 6 on 0.22.0) and the phantom message on 4 of 4, and all 20 clean goal and usability runs stay clean.

### Changed

- **What a write sent is read back, whoever typed it (#649).** After a 2xx write, the values in its request body that the page then lists, such as an import's rows from a prefilled CSV, must show again on a page loaded from the server before a `report` or `done` can rest on them. Values are held in memory only, never persisted, and values under credential-named keys are skipped. A form's untouched prefilled fields are not held. When a page loaded from the server shows the held values, the run is told so.
- **A done whose writes the app was seen to keep needs only even odds (#645).** When every write succeeded and code read back what they sent, the advisory page judgment needs 0.5 instead of 0.75. A write that answers success but keeps nothing cannot pass a read-back, which is the separation the threshold alone could not make. `docs/accuracy.md` has the measurements.

### Fixed

- **A `waitFor` step's documented result no longer warns `intent-uncovered` (#659).** Its target and state are enforced when it runs, so they count as its checked outcome in `journey lint`, strict review and linked readiness.
- **Backend log lines stay on the step that caused them (#653).** A line a click's request logs just after the step settles is no longer moved to a following `done` or `blocked` step.
- **An adversarial submit is not "blocked by validation" when nothing is invalid (#657).** It waits up to a second for a request Playwright reports late.

## [0.22.0] – 2026-10-23

0.22.0 makes Jevitate's verdicts more often right, and measures it: a seeded-defect lab with known ground truth now ships with the repo. On its 42 runs, goal-run precision rose from 64% to 90% and usability precision from 60% to 90%, every planted defect is still found, and no run ends without a verdict.

### Added

- **Accuracy lab (#644).** `test/fixtures/accuracy-lab` is a small app with a clean variant and variants with one planted defect each; `scripts/accuracy-lab/run-matrix.mjs` runs every cell against the global or a built CLI (`JEVITATE_BIN`), and `score.mjs` reports precision, recall, cross-strategy agreement and effort. `docs/accuracy.md` has the current rates and the remaining failure modes. The lab makes real model calls, so it is not part of CI.
- **`signal-repeated-advance` (#642).** A usability run that needed the same Continue / Next / Confirm 3 or more times in a row on one route, with nothing entered between, reports a grounded "slowed" finding citing the steps. It is never a defect.
- **Desired-outcome target misses in `check.json` (#643).** A clean Journey item whose job declares duration targets carries `outcomeTargets`: a target the replay's floor already breaks is a definite miss; the rest is left to real-user measurement. Advisory: a miss never fails the check.

### Fixed

- **A message form addressed to a person is not a chat (#638).** A Message box with a To or Contact field and a Send button was driven as a chat with the app: the goal prompt was typed as the message and each send waited 60s for a reply. It is now a form field.
- **Selecting the option already selected (#639).** A page default the run did not set is accepted once as a no-op instead of a refusal that derailed the run. Re-choosing an option the run set itself, or a placeholder, is still refused (#273).
- **Wizards whose steps share the same buttons (#640).** A step that changes only its progress indicator ("Confirmation 1 of 3" to "2 of 3") is told to the model as new text, so goal runs no longer abandon working wizards.
- **A completed write on a reusable form is not a stuck job (#641)**, unless the page stays busy to the end.
- **Silent data loss is no longer reported clean (#647).** After a 2xx write, what the run typed counts as evidence for a report or a `done` only once a page loaded from the server shows it again. Before such an ending rests on a page showing it, Jevitate reloads that page once and checks (a verification read, not recorded as a Journey step). Content the run did not type, such as a prefilled import, is not covered yet (#649).

## [0.21.1] – 2026-10-22

0.21.1 carries a CI fix to production; the CLI is unchanged from 0.21.0.

### Fixed

- **CI Chromium install (#627).** A timed-out `playwright install --with-deps` attempt left its root `apt-get` holding the dpkg lock, so the retry failed at once. On Linux runners apt now waits for the lock.

## [0.21.0] – 2026-10-22

0.21.0 makes a typed chain fail closed when it could not run an approved request, and lets a reference URL be handed off as data without widening where a run may browse.

### Added

- **Data origins for `url` handoff fields (#624).** An output or request field `{ "type": "url", "origins": ["https://example.com"] }` is validated against those exact origins as **data**, not against the browser origins, so a localhost-only run can carry an external reference URL without being allowed to visit it. Entries are exact origins (`https://…`, or `http://` only for a loopback host; no path or wildcard); `origins` on any other type is refused at load. The list lives in the Journey file, so it is reviewed and approved with the Journey. A binding that passes the value to a navigating step is still held to the run's own origin guard.
- **`requests: { total, ran }` in the `journey chain` result (#624).** `total` counts the valid and rejected request lines, `ran` the `--to` runs.

### Behaviour changes

- **`journey chain` fails closed on rejections (#624).** A request whose matching record (or the request itself) was rejected is not run and now fails the chain: exit 1, and MCP `chain_journeys` reports an error. Before, `runs: []` plus a non-empty `rejected` exited 0. Only an intentionally empty request batch succeeds with no runs.
- **Linked `journey readiness` names the rejection (#624).** `replay` fails with a detail that counts unmatched, rejected and failed runs and names the first rejection as `<key>: <field> <code>`; in `prove`, the consumer proof hint names that rejection instead of asking for a matching `--requests` line. Only keys, field names and codes are shown, never values.

### Upgrade notes

- A chain that previously exited 0 while rejecting its records now exits 1. Fix the records, or, for a `url` field that carries an external reference as data, declare its `origins` (and re-approve the Journey).

## [0.20.0] – 2026-10-19

0.20.0 lets a Journey with layered pre-fill defenses prove its late assertions through a declared, human-reviewed targeted-proof plan, and keeps a previous attempt's late request from satisfying a restarted step.

### Added

- **Declared targeted-proof plans (#616).** `metadata.targetedProofs` (`[{ "check", "mustFailWhen", "relax" }]`, at most 8 earlier `step:<n>` page postconditions) tells `journey verify --mutate` which earlier defenses it may relax to prove a target the automatic proof (still bounded at 4) cannot reach. A declared plan runs exactly one targeted replay plus one unmutated control replay that must pass. Every relaxed site must be paired with the mutation and itself proven sensitive to it (transitively). Otherwise the target stays a cascade with a named refusal: `<key> blocked the declared proof (not in relax)`, `<key> is not paired with <m>` or `relaxed site <key> is not itself proven sensitive to <m>`. A relax entry before the mutated step is refused at load. A proof the automatic bound stopped reports `suggestedTargetedProofs`. `journey readiness --mode prove` prints that entry as the fix instead of suggesting fewer checks. The plan is part of the proof and review hashes, so declaring one needs re-approval. `journey review` lists the plans under "Proves at the end" (JSON `proof.targetedProofs`), and the change-since-approval diff shows mutation-pair and targeted-proof changes. A declared proof's line reads "declared plan relaxed …" with `declaredProof: true`. Production replay is unchanged.

### Changed

- **Sounder targeted proofs (#616).** A targeted proof (declared or automatic) now counts as sensitive only when each site it relaxed is itself proven sensitive to the same mutation. If no paired mutation gives a sound sensitive verdict, the site is judged insensitive when another mutation passed, and a cascade otherwise. A Journey proven in 0.19.0 can become inconclusive when a relaxed site's own proof did not hold.

### Fixed

- **Request checks count requests by identity (#617).** A capture's `sent()` lists only requests whose start it saw, so a late response from an earlier attempt (a heal probe or retried step) no longer satisfies a restarted step's `requestMade` check, even within the same clock tick. `requests()` keeps the full completion history, and a valid request sent in the same tick as its window still counts.

## [0.19.0] – 2026-10-19

0.19.0 lets one discover Journey serve any account or thread through producer params, and lets `journey verify --mutate` prove an assertion that an earlier intentional defense used to mask.

### Added

- **`journey chain` takes producer params (#608).** `--param name=value` (repeatable; MCP `params` object) supplies the discover Journey's params. They are validated against its param schema before anything runs: a missing or unknown param is refused with `E_CHAIN_PARAMS` and no browser opens, and the values are redacted from reasons. `journey readiness --with` in `replay`/`prove` passes `--param` values to the producer through the chain and refuses unknown params (`E_READINESS_PARAMS`) before any browser. In `prove` the consumer's mutation proof runs with the params the chain bound for the first matched request; with no matched request the consumer proof is not-verified with a hint.
- **Targeted mutation proof in `journey verify --mutate` (#609).** When a later assertion is a cascade only because an earlier intentional defense caught the same mutation first, verify relaxes those earlier step postconditions one at a time in a copy (at most 4; the target is never relaxed) and judges the target on its own. The report records `targeted` runs, `relaxedSites`, `targetedRefusal` and a summary `targeted` count; the line reads "(proved by X, relaxed step:2)". A targeted failure counts only after an unmutated control replay with the same relaxations passes. A refused targeted proof stays a cascade and the verdict inconclusive. To let an unpaired earlier check be relaxed, declare it a defense with `metadata.mutationPairs`. `journey readiness` reports how many assertions were proven this way and, for an inconclusive proof, a blocker with this guidance.

### Fixed

- **Unvetted catalog links no longer block readiness twice (#608).** A draft or stale job/persona link was listed as awaiting a person by the catalog check and also failed the strict review, so a draft workflow could never be `technically-ready`. It is now only awaiting a person; `journey promote` still refuses it without approval or `--accept-unvetted`.

## [0.18.1] – 2026-10-18

### Fixed

- **The review bundle lists only what a person still has to do (#584).** It repeated approve and promote commands for links and Journeys that already had a current approval (and listed a persona or job once per Journey). It now lists each pending step once and says when nothing is waiting for a person.
- **Readiness passes a read-only Journey with nothing to mutate (#581).** A Journey that writes nothing and takes no input has no mutation that could break it, so its proof (which can never conclude) no longer keeps a linked pair from `technically-ready`. Any other inconclusive proof still does.
- **Journey commands read the catalog of `--project` (#585).** `journey review`, `promote`, `lint`, `migrate`, `readiness` and `bundle` took the Journey store from `--project` but read the catalog from the working directory's project, so links to a declared job or persona looked undeclared. They now read the catalog `--project` (or a project `--dir`) names; without one, the host's catalog and discovery apply as before.
- **`publish journeeze` honours the server's upload limit (#596).** The limit is read from `whoami`'s `limits.maxUploadBytes` on every publish (one extra key check for a saved connection), with a 95,000,000-byte default when the server reports none (Journeeze lowered its limit from 256 MiB to stay under Cloudflare's 100 MB body cap). An oversized bundle, JSON or ZIP, is refused with `E_JOURNEEZE_BUNDLE` before anything is sent.
- **`handback.evidence.failedAt` names the step a person counts (#583).** It reported the 0-based step index, one less than the step that failed (`journey run`'s line read "at step 1" for a failure at step 2).

## [0.18.0] – 2026-10-18

0.18.0 makes a linked pair of Journeys easy to check and hand over: one location model, typed handoffs between Journeys, a verified prepare-only handback, one readiness receipt and a local review bundle. Nothing here approves, promotes or sends: every human step stays a person's.

### Added

- **`jevitate journey readiness` and MCP `journey_readiness` (#581).** One receipt for a Journey or a linked pair: lint, schema, handoff, boundary, strict review, annotations, catalog links and approvals, proof freshness, replay and promotion, each `pass`/`fail`/`inconclusive`/`stale`/`not-run`/`awaiting-human`. `report` mode opens no browser; `replay` and `prove` require a non-production target and the required params before anything runs. The verdict never lets a passing replay hide an inconclusive proof.
- **Typed handoffs (#582).** Optional `metadata.outputs` (the record a Journey produces) and `metadata.inputs` (the contract it accepts, the caller's request fields, and bindings to its params). `journey chain` validates contracts, records and requests before any reply run, never runs an invalid, ambiguous or malformed one, and stamps each run with the contract, a record fingerprint and the capture time.
- **Prepare-only boundary and typed handback (#583).** Optional `metadata.boundary`: load-time rules refuse steps that could submit, self-heal is refused, first-party writes are observed (or blocked) for the whole run, and `journey run` reports `handback.state` (`prepared`, `verification-failed`, `incomplete`, `inconclusive`, `submitted`) with the person's next step. A run that sent a write never exits 0.
- **`jevitate journey bundle` and MCP `journey_bundle` (#584).** A local `bundle.md` + `manifest.json` for human sign-off; `--check` fails closed (`E_BUNDLE_STALE`) when a Journey or catalog entry changed. Promotion commands carry a review hash only when the workflow is technically ready.
- **`--project` / `--journeys-dir` and `jevitate where` (#585).** One resolver for every Journey and catalog command; typed refusals with next actions; no silent fallback to `~/.jevitate` for the catalog.

### Changed

- **`--dir` is deprecated (#585)** on the Journey and catalog commands. It keeps its meaning and prints one stderr notice; use `--journeys-dir` (Journey commands) or `--project` (catalog, persona, job, journey link).


## [0.17.0] – 2026-10-18

0.17.0 makes a two-Journey workflow (discover records, then prepare an approved reply without sending it) runnable end to end and provable: select mutations pick real options, input guards are proven, and one command chains the Journeys over CLI and MCP.

### Added

- **`jevitate journey chain` and MCP `chain_journeys` (#580).** Runs a discover Journey once and a prepare-only Journey once per approved request (JSON Lines `{commentId, account, replyText}`) matched to a discovered record by comment id **and** account. Unmatched requests never run, an empty discovery stops the chain, only the params the reply Journey declares are passed, and the result names ids and outcomes only (reply and source text are redacted from failure reasons). Promoted Journeys only, unless `--allow-draft` (CLI only).
- **Indexed `forEach` outputs (#580).** A `forEach` child `extract` also binds `<as>.<i>.<field>`, and `<as>.count` after the loop, so a run returns every row. The row-scoped binding is unchanged.
- **Reviewed `mutationValues` on a parameter (#579).** Up to 20 distinct values a person reviewed as valid but wrong; `verify --mutate` uses the first that differs from the supplied value. Refused on a secret parameter (`E_MUTATION_VALUES_SECRET`).
- **`guard-param` mutations (#580).** A check that compares the page with an input before any action reads it, or with an assertion-only input (`expected_*`), is proven by giving the whole run a wrong input. `swap-param` now pairs only with checks at or after the action.
- **Bizops reference workflow (#580).** An offline fixture app, both Journeys, draft catalog entries, acceptance and proof suites, and [docs/bizops-workflow.md](docs/bizops-workflow.md).

### Fixed

- **Select mutations use real options (#579).** `swap-param` on a select-fed parameter picks another enabled option of the live `<select>` instead of a value that is not an option (which timed out and read as cascade); with no other enabled option it is `not-applied` (`no-alternative`). `truncate-param` is no longer planned for a parameter only selects read. Reports name the swap's source (`reviewed`, `option`, `generated`).
- **Action `{var}` reads are run inputs (#580).** A declared parameter an action reads through `{ var }` without a `variableName` tag is accepted and required by `journey run`, so a mutated replay no longer refuses it as unknown.

## [0.16.2] – 2026-10-18

### Changed

- **Package documentation:** expanded the npm quick start and next steps, linked the public websites, and documented Jevitate's open-source journey foundation for Journeeze's hosted help and feedback service.

## [0.16.1] – 2026-10-18

### Fixed

- **Assertion-only parameters are run inputs (#573).** A parameter declared in `metadata.params` / `parameters` that only an assertion names (`{ "var": "name" }` or `${name}`, in a step expectation or an end-state check) is now accepted by `journey run` and the other run surfaces (verify, prefix runs, campaigns, load tests, `source run`), and required when missing; an undeclared `--param` is still refused. Before, run validation saw only fills and navigate placeholders and refused it with `E_INVALID_PARAMS`.

## [0.16.0] – 2026-10-17

0.16.0 makes create-style and parameterized Journeys repeatable and provable: assertions can check the values a run was given or read, fixtures can undo what a Journey created, environments move split-origin Journeys, and manual recordings flow into a reviewable binding proposal.

### Added

- **Parameter-relative assertions (#562, #565).** `textIncludes.text`, `valueEquals.value` and `attr.value` accept `{ "var": "name" }`, and any assertion string may carry `${name}`. A name is a declared param, an extract output of an earlier step (any extract output in the end state) or a fixture `setup.x` output. Step expects and page end-state checks resolve them at run time, as `http:` checks already did. An unbound name fails closed (`E_ASSERTION_REF_UNBOUND`); a secret param is refused at load and at run (`E_ASSERTION_REF_SECRET`); a non-string value is `E_ASSERTION_REF_TYPE`. Results keep the template, never the resolved value. Authored Journeys give a non-secret `{var}` fill an exact `valueEquals {var}` postcondition, and lint and `journey review` count a check on a declared non-secret name as strong.
- **`verify --mutate` proves parameter-relative checks (#565).** Each non-secret `--param` that a fill or navigate URL reads and an assertion names gets `swap-param:<name>` (another plausible value) and `truncate-param:<name>` mutations, paired with every assertion that names it; a `{var}` fill's `stale-value` mutation types an altered value. Secret params are never mutated, and reports name params only.
- **Fixture restore outputs (#560).** A `restore` step may bind `outputs`, which later restore steps use as `${restore.<name>}` (find the item a Journey created, then delete it). They are cleared before every restore pass, so each replay of `verify --mutate`, a regression or a check suite looks the resource up again. They never join setup bindings, are never persisted, and cannot choose a URL origin; a lookup that matches nothing sends no request.
- **Named origins in environments (#561).** An environment may declare `"origins": { "api": "http://127.0.0.1:26310" }`. Under `--env`, each named origin of the Journey's source environment (the one whose `baseUrl` is the recorded site, else a declared `default`) moves to the target's same-named origin, in end-state `http:` checks, recording URLs and fixture step URLs; the target's named origins join the allowed origins. `--base-url` alone maps nothing.
- **Per-run unique suite params (#563).** A check suite's Journey param may be `{ "unique": "inv-{run}@example.test" }`; each run substitutes a fresh token per entry, passes it to the run and records it in the result. The suite's identity keeps the template.
- **`jevitate recording propose <take...>` and the MCP `recordings` `propose` action (#566).** From two or more take files it proposes named params, constants, handbacks (credentials are never constants), extract outputs, pre-write identity checks and post-write exact-text checks, citing step ids, and lists every ambiguity for human review. Its draft is an unpromoted Journey that stops before the first submit step; it still needs `journey review --strict` and `verify --mutate`. Evidence is redacted, typed text never appears, and no model is called.

### Changed

- **`jevitate record` writes a take file `{ recording, values }` (#564)** that `recording diff`, `postdoc`, `promote` and `fit` accept directly. `values` holds the non-secret text and select values the take captured (secret, credential and one-time-code fields never get one) and stays local; `promote` and `fit` also still accept a bare Recording.
- **A literal `${...}` in assertion text, including `urlIncludes`, is now a reference (#562, #566).** Journeys whose expected text contained `${` must declare that name or reword the text. `urlIncludes` encodes the value the way navigate URLs do, so a proposed draft checks the templated page URL before its first write.
- **Wider secret-field detection (#564).** A field is secret when its type or autocomplete says so (now including `cc-number`/`cc-csc`) or when its name, id, label, aria-label or placeholder names a credential (password, token, API key, secret, PIN, OTP, CVV, card number, SSN, security code; whole words, so `pinned` or `spinner` do not match). Such fields are recorded as handbacks, never get a take value, never contribute a value to an exploration snapshot, and are handbacks in a binding proposal.

### Security

- **A revealed password never reaches the take file (#564).** A password field switched to `type=text` by a "show password" toggle (with no `autocomplete`) stays a handback for the rest of the take, and a field that becomes secret mid-take loses its value; secrecy is sticky per element in the page.
- **MCP `recordings diff`/`postdoc` return value hints, not values (#564).** Through MCP a take value is a length/shape hint and postdoc constants are redacted, so typed text never reaches the model; the CLI still shows values to the person running it.
- **Secret-named extract outputs are secrets (#565).** An `extract` whose output name looks like a credential (`apiKey`, `token`, …) cannot be referenced by an assertion (`E_ASSERTION_REF_SECRET`, at load and at run), and its value joins the run's redaction set.

### Fixed

- **Relaxed mutation replays stay schema-valid (#567).** The relaxed replay added in 0.15.1 deleted the mutated step's required `expect`, so it failed schema validation and later checks came out as errors (`inconclusive`). The step now keeps a weak `visible` postcondition on its own target (`urlIncludes ""` for a step without one).

## [0.15.1] – 2026-10-16

### Fixed

- **`journey verify --mutate` proves a write step that asserts its own outcome (#554).** When a mutated replay first fails at the mutated step's own postcondition (a save step that expects its redirect or status line), the mutation is replayed once more with that postcondition left out, so the step's `expectRequests` and the end-state checks (including `http:` checks) are judged on their own instead of as `cascade`. The report carries it as `mutations[].relaxed`. Such Journeys were `inconclusive` (exit 2); they now come out `proven` when every check breaks.

## [0.15.0] – 2026-10-15

0.15.0 makes split-origin apps and off-UI side effects first-class: a Journey can be replayed and mutation-proved across origins, an `http:` end-state check proves a write whose effect shows up outside the page (a dev mail outbox), and authored Journeys remember the fixtures they were authored under. Releases now build and test once per tree, publish `next` from staging, and reach `latest` only when the `vX.Y.Z` tag is pushed.

### Added

- **`http:` end-state check (#543).** `--success 'http:GET <url>|jsonPath=<expr>|includes=<text>'` (also `status=`, `equals=`, `exists`, `textIncludes=`, `within=`) on `explore`, `explore-author-journey` and MCP success strings proves a write whose effect is off the UI. It is a polled GET to an origin in the run's allowlist, with no credentials and no redirects; the body is capped at 1 MiB and never saved. It satisfies `no-persistence-check`, and `journey run` and `verify --mutate` judge it. A transport error is unevaluable, never mutation proof. See docs/success-checks.md.
- **`journey run|verify --allow <origin>` (#542).** Journeys record `metadata.allowedOrigins` when authored. A replay's allowlist is the recorded site (or `--env` origins), plus `metadata.allowedOrigins`, plus `--allow`, so `verify --mutate` can block a cross-origin write and a split-origin Journey can reach a conclusive proof. MCP `run_journey` and `verify` take no `allow` argument; they use the recorded origins.
- **Recorded fixtures (#544).** `explore-author-journey --fixtures` (and `--before`, `--after`, `--fixture-identity`) sets up before and restores after every take. The Journey records `metadata.fixtures` (`{ file, specHash }`); `journey run`, `verify` and `annotate` reuse it with no flag. Precedence is `--fixtures`, then the recorded file, then the environment's. A missing recorded file is refused with `E_FIXTURE_SPEC` before any browser opens; a changed spec runs with a warning and `fixtureDrift` in the result. MCP `author_journey` takes `fixtures` and `fixtureIdentity`.
- **`explore-author-journey` takes the backend-log flags and `--allow-writes` (#544).** MCP `author_journey` maps `allowWrites` and omits the log flags, like `run_exploration`.
- **Lint rules `http-check-off-allowlist` (error) and `http-check-without-reset` (warning)** for Journeys with an `http` check (#543).

### Changed

- **Build and test once per tree; staging publishes `next`; the tag push moves `latest` (#534).** A push to `dev` that passes the full suite uploads both packages as a release-candidate artifact named after the git tree. Promotion PRs into `staging` and `main` pass by reusing that run when their merge tree matches, and run the full suite otherwise. A merge to `staging` publishes the tested tarballs as `next`. A merge to `main` only reports "ready: push the tag"; prod is an explicit act. Pushing `vX.Y.Z` on `main` moves `latest` to the already-published version (no rebuild, no republish), pushes the package tags and creates the GitHub release. `staging` and `main` pushes no longer rerun CI. See RELEASING.md.
- **`jevitate --version` prints the git tree hash** (`x.y.z (commit <sha>, tree <tree>, built <time>)`), so a build packed from a `dev` commit matches the `main` merge commit that released it (#534).

### Fixed

- **The pixel mask can't be fooled by a replaced `requestAnimationFrame` (#547).** It captures the browser's own `requestAnimationFrame`, `MutationObserver`, `getBoundingClientRect` and `Range.getClientRects` before any page script and uses only those, so a page that later swaps them (a polyfill, an animation library, its own test hooks) can't make a recorded frame show a secret unmasked. If a primitive was already replaced before the mask loaded, masking fails closed: the viewport is painted over, and screenshots and capture sessions are refused with `E_PIXEL_MASK` (reason `untrusted-primitive`).

### Internal

- Opt-in live smoke tests now call the production OpenRouter and Jev clients (#531). `docs/testing.md` lists every opt-in live suite, and `pnpm test:live` runs them (#532). The pixel-mask video test checks every recorded frame on the real clock (#540).

### Upgrade notes

- The npm trusted publisher for `@jevitate/cli` and `jevitate` needs the "manage dist-tags" permission, or the `latest` move fails.
- `journey lint` has new rules `http-check-off-allowlist` (error) and `http-check-without-reset` (warning); an `http:` check on an origin outside the Journey's allowed origins is refused with `E_HTTP_CHECK_OFF_ALLOWLIST` (exit 64).
- Recorded fixtures now run on replay automatically. Pass `--fixtures <file>` to override them.

## [0.14.1] – 2026-10-15

0.14.1 is the first release published by the Release workflow through npm Trusted Publishing, so both packages carry a provenance attestation. The CLI is unchanged from 0.14.0.

### Changed

- **Releases publish when a `vX.Y.Z` tag is pushed (#535).** The Release workflow checks the tag against both package versions, that it is on `main` and that no changesets are pending. It then builds, publishes `@jevitate/cli` and `jevitate` over OIDC with provenance, pushes the package tags and creates the GitHub release from this file. `scripts/release.sh` stays as the manual fallback.
- **The root `release` script builds with `pnpm -r build`,** so the cli's build-info step runs on a clean checkout.

## [0.14.0] – 2026-10-15

0.14.0 lets a mission measure the part of the page it was sent to attack, adds an opt-in browser guard for off-allowlist navigations, and makes "promotion-ready" machine-checkable, so an agent hands a Journey over only when the owner's review sheet is clean. Journey request checks now see the response to every request their own step sent. It also consolidates helpers, tightens store ids and adds knip.

### Behaviour changes

- **Store ids (#520).** Recording, mission, mission-target and publish ids go through the shared safe-name rule:
  - letters, digits, `.`, `_` and `-`;
  - starting with a letter or digit;
  - at most 128 characters.

  Anything else (empty, `..`, a slash or backslash, NUL, `:` or a drive prefix) is refused with `E_INVALID_NAME` (exit 64), replacing the old "path traversal risk" error. Source-trust ids keep their wider rule, now also refusing empty, NUL and `:`. Every id jevitate generates already fits.
- **Mutation proofs go stale only when executable content changes (#523).** `journey verify --mutate` records a `proofHash`, so rewording the goal, success criteria, objectives or expected results (what `journey annotate --approve` writes) no longer stales the proof. An approval still goes stale on any content change. Older proof records without a `proofHash` keep the old rule.

### Added

- **Scope regions (#519).**
  - `--scope-region <descriptor>` (repeatable; the `--success` syntax) for adversarial, coverage and exploratory runs. Only controls inside the region count toward coverage and are hunted or enqueued; the rest stay reachable.
  - A Journey anchor can carry its own `region` (`journey anchor add --region`). `--at-step <anchor>` uses it, and `--scope-region` cannot override it.
  - Results show `coverage.controls` (the region) beside `coverage.pageControls` (the whole route). Two steps in a row without the region send the run back to its start. A region that never appears ends `inconclusive` (`scope-unreachable`), never `clean`.
  - MCP `run_exploration.scopeRegion` and `journey_anchor_add.region`; suite option `scopeRegion`.
  - Don't lower `--min-control-coverage` for an in-place sub-flow; declare its region.
- **Opt-in navigation guard (#521).** `--block-off-allowlist-navigation` (MCP `run_exploration.blockOffAllowlistNavigation`, suite option `blockOffAllowlistNavigation`) for mission runs.
  - An off-allowlist page navigation is answered 204, the page stays put, and the run treats it as a departure.
  - Server redirects still pass, so the after-settle check remains the guard. Subresources load as usual, and the HTTP cache is off for a guarded run.
  - It never applies to login, `journey run`, `source run`, `load`, `record` or `demo` sessions.
  - `allowedOrigins` is documented as what it is (docs/design/allowed-origins.md).
- **Promotion-ready workflow (#523).**
  - `journey review --strict` exits 1 on any ⚠ item and on missing job/persona links (MCP `review_journey.strict`).
  - `journey link <id> --job|--persona` (MCP `journey_link`).
  - `catalog draft persona|job` (MCP `catalog_draft`).
  - `catalog status --strict` (MCP `catalog_status.strict`).
  - `missing-job` / `missing-persona` warnings in `journey lint` and author results.
  - The new `jevitate-promotion-ready` skill.

### Fixed

- **A step's request checks see their own responses (#526).** A second POST to the same endpoint on one page, or a Save followed by a navigation, no longer leaves a 2xx "still awaiting a response" and quarantines the Journey. Each step's request window closes when the step ends, and the step's checks are judged on the requests it sent, before the next step acts.
- A guarded page that redirects by script while loading no longer stalls `page.goto` until its timeout (#521).
- `catalog analyze` proof advice uses the new proof hash (#523).

### Internal

- One copy of the shared guards (`isRecord`, `isPlainObject`, `isNodeError`, `sha256`) in `@jevitate/domain`, replacing about 35 private copies (#520).
- No `any` types left; `knip` runs in `pnpm lint`, and 9 dead exports and 10 unused dependencies are removed (#522).

## [0.13.0] – 2026-10-12

0.13.0 fixes what Journeeze hit upgrading to 0.12: anchors on promoted Journeys, `--suggest` on older recordings, the allow-list hint, and sweep browser flags, fixtures and exit. Missions now count a job's own succeeded writes, and the largest wiring and mission-loop functions are split into modules (no behaviour change).

### Behaviour changes

- **Anchors on a promoted Journey (#507).** `journey anchor add|remove` and `journey lint --fix` work on a promoted Journey, from the CLI and over MCP.
  - The approval goes stale. The Journey stays promoted, and its old approval is kept for the review diff.
  - `journey review --stale` lists it, and `check --require-approvals` fails it until a person re-approves.
  - The result carries `needsReapproval` and `reapproveCommand`.
- **A job whose writes succeeded is done, even when the page looks unchanged (#514).** In goal and usability missions, a rejected `done` is accepted when:
  - the job's own actions made at least one write;
  - every write succeeded (2xx, none blocked);
  - the scope judgment says those writes are the whole goal. It is asked in the same judgment call, at the threshold the sign-in and save rules use.

  Otherwise the rejection stands. When the writes succeeded but scope is low, the reason now says so.
- **`journey anchors --suggest` on older recordings (#506).**
  - Writes come from recorded request timings and end-state checks.
  - A new page goes on the click that navigated.
  - A job-linked Journey with nothing else to suggest gets its last step proposed.
- **Allow-list hint (#508).** The blocked-write hint prints the full `--allow` list to set, start origin included. `E_UNAUTHORIZED_EXPLORE_TARGET` says the start URL's origin must be in it. The list itself stays exact.

### Added

- `sweep` takes the browser launch flags (`--browser-arg`, `--browser-executable`, `--browser-channel`, `--extension`, `--max-browsers`, `--max-browser-memory`, `--ignore-host-load`) and forwards them to every run (#509).
- `sweep` targets can carry their own upload fixture: `options.fixture`, or a sweep-wide `--fixture`. It is confined like every upload fixture and checked when the spec loads. MCP `run_sweep` takes `fixture` (#513).

### Fixed

- A run ends after writing its result again: a `cmd:`/`docker:` log source's pipes are destroyed on close (#511).
- `journey lint`'s `job-anchors` hint suggests an anchor name the 0.11 rule accepts (#505).

### Internal

- The `explore` and `journey` command wiring, the MCP tool definitions, the review-sheet renderer and the mission loops are split from large functions into orchestrators plus modules (#499, #500). There is no behaviour change. It is guarded by byte-identical `--help`, MCP-parity, allowlist and API-surface snapshots, and by a real-model dogfood comparison.

## [0.12.0] – 2026-10-11

0.12.0 makes Journey sign-off readable and closes an upload exfiltration path.
- **A review sheet built for sign-off:** what needs your decision comes first. Every check is in plain English, steps read by what a person saw (`click "Import"`), and the noise is gone.
- **Step labels:** recordings keep each step's visible label.
- **Upload fixtures stay inside the project.**

### Behaviour changes

- **The review sheet has a new layout (#496).** `journey review`, and the sheet `journey promote` shows first, read top to bottom as:
  - NEEDS YOUR ATTENTION;
  - WHAT IT DOES (the recording's intent, sign-in, origins, uploaded files);
  - STEPS, each with its checks in plain English, its writes, its anchors, and the exact locator beside a recorded label;
  - PROVES AT THE END;
  - WRITES;
  - a one-line CLEAR summary;
  - APPROVE.

  Empty sections are left out, lines wrap to the terminal width, and colour appears only on a terminal (`NO_COLOR` turns it off). `--full` brings back every detail section. The sheet still carries one `Content hash:` line, so `--review-sheet` binding is unchanged. The JSON only gains fields.
- **Upload fixtures must stay inside the project root (#498, security).**
  - **The rule:** after following symlinks, a Journey's or mission's upload file must be inside the folder holding `.jevitate/`. That folder is never the working directory, the git root, your home folder or `/`.
  - **Refused:** a dot-file or dot-folder (`.env`, `.git`, `.jevitate`), a key or certificate, a HAR or trace, a storage-state file.
  - **Where:** everywhere a Journey or mission runs (`fixture-outside-project`, `fixture-sensitive`, `fixture-no-root`). `journey lint` reports `upload-outside-project` / `upload-sensitive-file`, and promote refuses them; `--accept-weak` does not waive it.
  - There is no override.
- **Step descriptions use the recorded label (#497):** `click "Import"`. A step recorded before 0.12 reads `click [action import] (no recorded label)` until its labels are backfilled.

### Added

- Recordings store each step target's visible label and role as `display` (#497). This is display metadata only, never used to find an element. Credential fields, labels holding a secret, and the typed text of an editable field are never stored.
- `journey migrate --labels [--id …] [--dry-run]`: backfills labels by replaying the Journey (the app must be running). Promoted Journeys it changes need re-approval (#497).
- `journey review --full` / `journey promote --full` (#496).
- The typed promote confirmation repeats the sheet's attention items (#496).
- Review JSON: `attention`, per-step `checks`, `file`, `anchors` and `locator`, `summary.intent`, `proof.endStateText` (#496).

### Fixed

- A self-heal proposal's steps show their exact locator, so a retarget is visible even when the label is unchanged.

## [0.11.0] – 2026-10-11

0.11.0 makes campaigns trustworthy on a misconfigured environment, finishes the Journeeze catalog integration, and makes anchors easy to author.
- **Environment faults, not app defects:** a write jevitate itself blocked is filed under Environment faults, with everything it caused linked to it. jevitate warns about `localhost`/`127.0.0.1` allow-list slips, and `campaign run` refuses to start on a signed-out session, an unreachable start URL or an origin missing from the allow list.
- **Slow is not broken:** a late 2xx response is an advisory slow step, never a quarantine, and a cold start after a deploy is reported as such.
- **Journeeze:** approved demos travel with masked media (`jz-mask-v1`); brittle locators export as findings; checks carry the app's release label; filed issues de-duplicate against Journeeze's; `publish journeeze` names the connected product.
- **Anchors:** `journey anchor add|remove`, `journey lint --fix` and `journey anchors --suggest`.
- **Fixes:** upload fixtures resolve against the project root, the AI SDK deprecation warning is gone, the Windows browser-crash smoke no longer stalls, and a busy spinner on a page with a strict CSP is no longer a false hang.
- **MCP parity:** new tools `journey_anchor_add` / `journey_anchor_remove`, and arguments `lint_journey fix`, `journey_anchors suggest`, `run_journey stepResponseTimeoutMs`, `run_campaign skipPreflight` and `verify_fix env`.

### Behaviour changes

- **Anchor names follow catalog bundle v1 (#478).** A name is 1-64 of lowercase a-z, 0-9, `.`, `_`, `-`, starting with a letter or digit. `:` is no longer allowed. `journey lint` and promote report a name outside the rule, and `suggestAnchorName` proposes a compliant one. Existing Journeys still load.
- **`catalog export` refuses a promoted Journey it cannot carry (#478).** It exits 64 and names the fix, instead of leaving the Journey and its baselines out with only a warning. Draft Journeys and checks the bundle cannot carry are still left out with a warning. `publish journeeze` refuses the same way.
- **`campaign run` preflights (#485).** Before any mission it refuses (exit 64, `E_CAMPAIGN_PREFLIGHT`), listing every problem: an unreachable start URL, a job `storageState` that is no longer signed in, or a discovery replay that wrote to an origin the environment's `allow` list misspells or leaves out (naming the exact origin to add). `--skip-preflight` runs without it.
- **Blocked writes are environment faults (#484).** A request jevitate refused to send (its origin is not in `--allow`) and what it provably caused within that action's window (the same step or the next one) are no longer app defects: a console/page error naming the blocked URL, a failed request with its exact method, origin and path, or a busy indicator that appeared with the write and never cleared. They are linked to that write (`causedBy`) and grouped under Environment faults; anything less certain (a generic "Failed to fetch", a later step) stays an app defect. A run that only had such findings may now exit clean.
- **`journey run` waits for an in-flight request (#486).** A `responseStatus` check whose request has no response yet waits up to `--step-response-timeout` (default 15000 ms, or the step's `responseTimeoutMs`). A late 2xx passes as an advisory slow step.
- **Upload fixtures resolve against the project root (#488).** A relative path in a Journey's upload step resolves against the folder holding `.jevitate/`, not the working directory. `journey lint` reports a missing fixture as `upload-file-missing` (error) with the resolved path.
- **`publish journeeze` sends the connected product's name (#477),** not `package.json`'s. `--dry-run` checks the key with `whoami` and refuses a mismatch (`E_JOURNEEZE_PRODUCT_MISMATCH`).

### Added

- `journey anchor add <journeyId> --name <n> --step <n|stepId>` and `journey anchor remove`: edit a draft Journey's anchors with the step id written at once. A promoted Journey is refused; edit it as a draft and re-promote (#487).
- `journey lint --fix` stamps number-only anchors with their step id (#487).
- `journey anchors <id> --suggest`: proposes anchors where the recorded flow changes state (a new page, a form that became valid, a completed write), with default probes and the `anchor add` command for each. Advisory; writes nothing (#487).
- `verify-fix --allow <origin...>` / `--env <name>`: replay under a corrected allow list. The stored list is kept unless one is given; both together are refused; the report records the override (#484).
- A warning when a blocked loopback origin differs from an allowed one only by `localhost`/`127.0.0.1` spelling or by port (#484).
- Cold-start notes: `jevitate check` and `campaign run` report a step slow on a Journey's first replay and fast on later ones (`slowness.coldStarts`); advisory, never an exit code (#486).
- Demo media in the Journeeze bundle, masked under `jz-mask-v1` and proven before and after capture; an environment declares `"synthetic": true` (#471).
- Locator findings in the Journeeze bundle (catalog bundle v1 minor 1): one per brittle element (#479).
- `jevitate check --app-version <label>` (or `JEVITATE_APP_VERSION`), exported as `check.appVersion` (#479).
- Filed issues carry both the Jevitate and the Journeeze fingerprint markers, and filing searches both first (#479).
- `publish journeeze --product-name` / MCP `productName` (#477).
- MCP: `journey_anchor_add` and `journey_anchor_remove` tools; `lint_journey` `fix`, `journey_anchors` `suggest`, `run_journey` `stepResponseTimeoutMs`, `run_campaign` `skipPreflight` (recorded as `preflight.skipped`), and `verify_fix` `env`. `verify_fix` refuses `allow`: an MCP caller never names origins, so `verify-fix --allow` stays CLI-only.
- `.github/workflows/windows-repeat.yml`: run one test file N times on fresh Windows runners (#475).

### Fixed

- Missions no longer print the AI SDK `generateObject` deprecation warning: structured output uses `generateText` with an output setting (#489).
- The Windows browser-crash smoke no longer stalls: the browser's pid comes from CDP instead of an unbounded process query, and each step is bounded and timed (#475).
- A busy indicator that clears on a page whose CSP has no `'unsafe-eval'` is no longer reported as a `ui-no-progress` hang (and `verify-fix` no longer reads it as still reproducing). The wait passes a function predicate instead of a source string, and a wait that fails without timing out is no evidence of a stuck indicator (#491).

## [0.10.0] – 2026-10-09

0.10.0 connects jevitate's catalog to Journeeze and makes Journeys sturdier as the app under test improves.
- **Journeeze:** `jevitate catalog export` writes the Journeeze catalog bundle v1, and `jevitate connect journeeze` / `publish journeeze` upload it with a protected product key.
- **Jobs:** desired outcomes, job steps and metrics, with reference checks and AI-drafted outcomes for the team to approve.
- **Anchors and baselines:** anchors mark job-step boundaries, and clean replays export a machine baseline per anchor.
- **Approvals:** an approval can come from a reviewed, merged pull request, verified through the GitHub API.
- **Step ids:** every step has a stable id, and `journey migrate --step-ids` adds them to existing recordings.
- **Locator health:** reports every step that needs a brittle locator, with the `data-testid` to add to the app.
- **Fixes:** strict-mode providers such as Azure work again, quoted goal values and loose select options are read correctly, and returning to the starting tab is no longer reported as a hang.

### Breaking changes

- **Node 22 or later is required (#459).** jevitate now uses better-sqlite3 13, which no longer pulls in the deprecated `prebuild-install`, so installs no longer warn. Node 20 is end-of-life.
- **Promoted Journeys need re-approval after the step-id backfill (#467).**
  - `jevitate journey migrate --step-ids` adds a stable id to every step of every local Journey and regression capture. `--dry-run` previews the changes, and a second run changes nothing.
  - Adding ids changes each Journey's content hash, so its approval becomes stale. Any later save of an older Journey does the same.
  - `jevitate journey review --stale` lists the affected Journeys, labelled "ids added only (warn path)", and prints the command to re-approve each one.
  - Re-approving an ids-only change uses the warning path; the new anchor rules are not enforced on it.
  - Do the migration in one reviewed pull request.

### Behaviour changes

- **Anchor rules (#466).**
  - New promotions, and re-promotions that change more than step ids, must follow the anchor rules:
    - lowercase anchor names matching `[a-z0-9._:-]{1,64}`;
    - every anchor points at an existing step;
    - a Journey linked to a job has at least one named anchor;
    - `jobStep` and `serves` name the job's own steps and outcomes.
  - Existing Journeys still load and run. `journey lint`, SARIF output and the review sheet show each problem as a warning with its fix.
- **Job approval checks references (#465).** `job approve` refuses a job with structural reference errors (exit 64, `E_JOB_BROKEN_REF`): duplicate step or outcome ids, an outcome pointing at an unknown step, an unknown parent, or a parent cycle. Other reference problems are warnings.
- **Goal values are paired quote by quote (#461).** Quoted values in a goal are paired left to right, so `enter '+14155550199'` types the number, not the text between two quotes. A lone typed value binds to the field the goal names.
- **Selects pick an unambiguous loose match (#462).** When exactly one option contains every wanted word ("own rules" → "Own rules only"), it is chosen. A fail-closed refusal now lists the options it saw.
- **Returning to an earlier tab is not a hang (#463).** A click on a tab, or on a control marked `aria-current`, whose requests settled and which left the page stable is no longer reported as no progress, even when it returns to an earlier state.

### Added

- **Journeeze catalog bundle (#464).**
  - `jevitate catalog export --format journeeze-bundle --out <dir>`, and MCP `export_catalog_bundle`, write `bundle.json` per the Journeeze catalog bundle v1 contract. The bundle carries:
    - personas, jobs and promoted Journeys with their approvals;
    - links from each Journey to its job, persona, anchors and served outcomes;
    - check results, with machine baselines, per target and commit;
    - findings, fingerprinted per the contract.
  - Every exported approval hash can be recomputed by the reader.
  - No session keys, typed values, query strings or personal data are exported.
  - Demo media is not exported in 0.10 (#471).
  - The MCP tool only writes inside the project.
- **Journeeze upload (#464).**
  - `jevitate connect journeeze` (CLI only) verifies a product upload key, then saves only a reference to where the key is held: an environment variable, a secret command, or a password-manager entry. The reference is bound to the Journeeze origin, and the key itself is never written to disk.
  - `jevitate publish journeeze [--dry-run]`, and MCP `publish_to_journeeze`, build the bundle and upload it. CI uses `JOURNEEZE_UPLOAD_KEY`.
  - Each project uses only its own connection.
  - Hosts are pinned, and loopback hosts need `JEVITATE_JOURNEEZE_DEV=1`. Redirects are refused.
  - The key never reaches a model, an MCP argument or result, or a log.
- **Job outcomes and steps (#465).**
  - Jobs gain optional `kind`, `parent`, `context`, `steps` (with job-map stages), `desiredOutcomes` (direction, measure, object, metric, target, guardrail), `constraints`, `provenance`, `revision`, `lastValidated`, and a namespaced `extensions` object.
  - `catalog status`, `catalog analyze` and `job review` show reference checks.
  - All new fields count toward the job's approval hash.
- **AI-drafted outcomes (#465).** `jevitate job draft-outcomes <jobId> [--count 1-3]`, and MCP `draft_job_outcomes`, draft rough desired outcomes for the team to review. The job's provenance becomes `ai_draft`, and the drafted outcome ids are listed under `extensions["jevitate-draft"]`. Drafting never approves, and an approved job becomes stale until it is re-approved.
- **Anchors as job-step boundaries (#466).** Anchors take an optional `stepId`, `jobStep` and `boundary`, and Journey metadata takes `serves` and `extensions`.
- **Stable step ids (#467).**
  - Steps carry a `stepId`. It is assigned when a Journey is saved, never when it is read.
  - The id is kept across edits, splices, heals and proposals.
  - A revision that renames an id is refused.
- **`data-tflow-id` is recorded as `tflowId` (#468).** It is tracking metadata only: it is exported with findings and the bundle, and it is never used to locate an element.
- **Verified pull-request approvals (#469).**
  - In CI, `job approve`, `persona approve` and `journey promote` record the approval channel `pr-review` only after the GitHub API confirms all of the following:
    - the approved content came from a merged pull request into the default branch;
    - the PR has an approving review on its head commit, and the content at that head is exactly the content being approved;
    - the reviewer is a person who is neither the PR's author nor a contributor of any of its commits, and has write access;
    - optionally, the reviewer is a CODEOWNER (`JEVITATE_PR_REVIEW_REQUIRE_CODEOWNER=1`).
  - `check --require-approvals --allow-channels pr-review` re-verifies these approvals. One that does not verify is reported as `unverified`.
  - Successful verifications are cached for 24 hours. The cache is never read on pull-request events, and it is refused when it is tracked by git or reached through a symlink.
  - The token comes only from the CI environment, and no flag or MCP argument can set this channel.
- **Machine baselines per anchor (#469).** A clean replay records the steps taken, the total time, and the time at which each anchor's step completed. They appear in `check.json` and in the bundle.
- **Locator health (#470).**
  - `jevitate locator-health [--journey <id> | --run <result.json>]`, and MCP `locator_health`, report for each step:
    - which locator rung resolved it: test id, role and name, label, text, or CSS;
    - how stable that rung is;
    - why it is brittle;
    - a concrete fix for the app, such as `add data-testid="save-contact" to the "Save" button on /contacts/new`.
  - Fixes are de-duplicated across runs, and `--baseline` reports the trend.
  - `check` shows the results as warnings. `check --max-brittle-steps <n>` makes them a gate.
  - The test-id attributes come from `testIdAttributes` in `.jevitate/project.json`, which defaults to `data-testid` and `data-test`. `data-tflow-id` is never accepted as one.
- **The review sheet** shows anchor warnings with fixes, brittle steps with fixes, and pull-request approval details. `journey review --stale` lists stale Journeys.

### Fixed

- **Strict-mode providers work again (#460).** On Azure and OpenAI strict mode, every goal report failed because the `absent` field (added in 0.9.0) was missing from the response schema's `required` list. A test now checks every model output schema for strict-mode validity.

## [0.9.0] – 2026-10-09

0.9.0 makes self-heal safe to use in CI and fixes everything a pre-ship sweep of a React SPA turned up.
`journey run --self-heal` and `jevitate check --self-heal` now take the code change as input
(`--changes <git-range>`, `--change-note`). A broken step is healed only when the change explains it, and
only by retargeting that step. The result is a proposed Journey revision that a person accepts through the
normal approval path, and until then the run exits with the new code 5. `jevitate login --api` signs in
through an HTTP endpoint. `jevitate install-browser` and `browser-path` give every install one shared,
pinned Chromium. Runs that never acted report `not-started`, and a starved host is reported as
`host-starved` instead of an app failure. Results also carry the target id they covered. The goal loop
now reads inline validation text, types into empty rich-text editors, ignores closed off-canvas drawers,
and no longer reports a hang when a Refresh or Done returns to an earlier page. Answers can state that
something is absent when the observed controls back it.

### Behaviour changes

- **Self-heal needs change context and never passes silently (#453).**
  - `--self-heal hybrid|full` without `--changes` or `--change-note` is refused with exit 64.
  - A heal reports `healed-pending-review` and exits 5. It writes a proposed revision to
    `.proposals/<journeyId>.json` (commit it with the PR) and leaves the stored Journey unchanged.
  - The old `healed` outcome, which exited 0, is gone.
  - A break the change does not explain is reported as a likely regression (exit 1).
  - A heal that runs out of budget ends `heal-exhausted` (exit 1) with a full attempt log.
  - Assertions, checks, invariants and write or irreversible steps are never rewritten. An `assert`
    step could be healed before; it no longer can.
  - The default stays fail-closed.
- **A run with zero actions is `not-started` (#448).**
  - It used to report `succeeded` or `defects-found` as if the journey had been exercised. It now maps
    to `inconclusive` (exit 2) and carries a `goalReason`.
  - A goal accepted with `--allow-vacuous-checks` keeps `succeeded`.
  - `sweep` counts these runs in `summary.notStarted`.
- **Host starvation is `host-starved` (#452).** A run that stalled while the host was starved ends
  `inconclusive` with `failure.kind: "host-starved"` and the measurements. Sweep retries the target
  once (`--no-host-starved-retry` turns this off).
- **`--auth-check auto` needs sign-in-form evidence (#442).** A visible password field alone, such as an
  API-secret form, no longer marks a session as expired.
- **Short credentials are redacted as whole tokens (#454).** A secret shorter than 6 characters no longer
  blanks parts of ordinary words, and no longer trips the model-payload guard on them. Longer secrets
  are matched anywhere, as before.

### Added

- **Change-aware self-heal (#453).**
  - **Change input:** `--changes <range>` (read-only git: only resolved commit SHAs reach `git diff`) and
    `--change-note`.
  - **Heal budgets:** `--heal-max-attempts`, `--heal-max-model-calls`, `--heal-max-ms`,
    `--heal-max-run-attempts`, `--heal-max-run-ms`.
  - **Healer:** proposes candidates from the observed controls and the change facts. It never acts on
    the page, and raw diffs never reach a model.
  - **Guarded click/fill heals:** only for steps whose recorded requests are reads and that match no
    risky control. Mutating requests are blocked during the probe.
  - **Review and accept:** `journey review` shows the proposal. `journey promote <id> --proposal <pid>`
    accepts it and `--reject-proposal <pid> --reason` rejects it, on the CLI and MCP.
  - **CI:** `check --self-heal --changes <base>..HEAD` re-runs a failed Journey once. JUnit and SARIF
    report a pending revision.
- **`jevitate login --api <url>` (#449).**
  - POSTs credentials from the environment as JSON to an authorized endpoint.
  - Keeps the response's cookies and/or writes a token from the body into localStorage
    (`--token-path`, `--storage-key`).
  - Verifies the session, then saves it. Also available as `login.api` in personas.json, which re-login
    uses.
- **One shared pinned browser (#450).**
  - `jevitate install-browser` installs jevitate's Chromium revision without removing other revisions.
  - `jevitate browser-path` prints it (`--json`, `--export`).
  - `doctor` reports a missing pinned browser.
- **`target.id` in results (#451):** set by `explore --target <id>` and by `sweep` for each target. Key
  attribution on it.
- **Absence claims (#447):** an answer can state that something is absent when no observed control, link,
  field, heading or page text matches. It is refused when the page's control inventory was incomplete.

### Fixed

- **Closed off-canvas drawers no longer count as open modals (#441).** A dialog that is inert,
  aria-hidden or off-viewport no longer hides the page's controls.
- **Typing into an empty rich-text editor works (#443).**
- **No false hang on a legitimate return to an earlier page (#444).** This covers a Refresh whose
  requests completed, and Done or Got it.
- **`jevitate login` waits for a sign-in form the page renders after load (#445).**
- **Goal runs read inline validation text that appears in the form they acted on (#446).** If a run can't
  get past it, the message is reported as the outcome reason.

## [0.8.0] – 2026-10-08

0.8.0 makes jevitate easier to run at release scale and its results easier to aggregate. A new
`jevitate sweep` runs many targets × personas from one targets file, with concurrency, resume and one
cross-target deduped result, and `--tag key=value` stamps every run with the feature or journey it
exercised. `jevitate login` mints persona sessions from credentials in the environment, and an
expired session now ends a run at once as `auth-expired` instead of exploring the login page. Results
separate the goal from the defects: `goalOutcome` says whether the goal was reached and why not,
`defectOutcome` counts defects by kind, and server-log defects are structured entries in `defects[]`.
Backend log lines caused by configuration (placeholder keys, unconfigured providers) are classified as
environment faults rather than product defects, and a quiet but attached log source no longer makes a
run inconclusive. Open-ended find-out goals explore to a minimum depth before concluding and return a
grounded partial report when they can't answer. Safety refusals name the rule they matched, and one
benign control can be exempted from the "may cost money" heuristic per run. Jev judgment can now run on
an OpenRouter key, so one key covers generation and judgment.

### Behaviour changes

- **`goalOutcome` is only about the goal (#423).** A defect (an HTTP 5xx, a server-log error, a
  violated invariant) no longer replaces a goal run's `goalOutcome`; defects are reported in the new
  `defectOutcome` (`{status, byKind}`), and a goal that was not reached carries a structured
  `goalReason` (`not-found`, `ungrounded`, `blocked-by-policy`, `budget`, `hang`, …). `missionOutcome`
  is derived from both by one table (docs/outcomes.md) and every exit code is unchanged: a goal that
  was not reached and found no defects still exits 1 — tell it apart by `defectOutcome.status: "none"`.
- **A quiet log source is a working oracle (#420).** A `--log-source` that opened and stayed attached
  but read zero lines no longer turns a completed mission inconclusive; the silence is recorded in
  `serverLogs.quietSources`. Only a source that failed to attach or errored (including a `docker:`/
  `cmd:` tail that exits non-zero on its own) degrades the run, and `serverLogs.oracleReason` names
  each failed source and its error. `--log-quiet-ok` is still accepted but no longer changes anything.
- **Environment faults are not defects (#422).** Backend log lines that match `--log-defect` are
  classified by a per-project `.jevitate/log-classes.json` plus built-in rules: a placeholder or
  invalid API key, an unconfigured provider or a degraded health check is an environment fault, listed
  under `environmentFaults` and once per batch in `jevitate report`, and does not make the run
  `defects-found`. `expected-validation` lines are recorded in `expectedValidation` and never fail the
  run. An invalid classes file is refused before any browser opens.
- **An expired persona session ends the run (#427).** Before a run that starts from a session
  (`--storage-state`, `--persona`, queued missions), `explore` checks it is still signed in; an expired
  one ends the run as `inconclusive` with `failure.kind: "auth-expired"` and the persona's name.
  `--auth-check off|auto|urlExcludes:…|selector:…` configures the check.
- **Open-ended find-outs explore before concluding (#424).** A find-out goal phrased as a survey
  ("use the main features and report what works and every error") gets a budget-scaled minimum of
  actions and distinct states before the model may conclude; an early report or give-up is deferred and
  the run is steered to unvisited tabs, detail views and forms. An early grounded answer is kept.
- **Safety refusal reasons name the rule (#428).** The reason now ends with the rule and the text it
  matched, e.g. `[rule builtin:may-cost-money, matched "Generate"]`; tools that compare refusal reason
  strings exactly need updating.
- **`jevitate init` skips the TypeSafe key prompt when an OpenRouter key is set (#429)**, because
  judgment can already run on it. Add one with `ai setup judgment --jev-provider typesafe`.

- **Approvals need a person at a terminal and record how they were made (#437).** `journey promote`,
  `demo approve`, `persona approve` and `job approve` (and each `--accept-*` waiver) now require an
  interactive terminal and a typed confirmation — the item id or the first 8 characters of its content
  hash; without one they are refused with `E_APPROVAL_NEEDS_HUMAN` (exit 64). Scripted setups can pass
  `--non-interactive-approval "<reason>"`, which is recorded as a non-interactive approval. Every
  approval stores its provenance (terminal, non-interactive, CI or MCP channel, the names of any agent
  markers such as `CLAUDECODE`, and the OS user), shown in review sheets, `catalog status` and
  `journey list`; MCP `promote_journey`/`approve_demo` are always recorded as agent approvals. To
  enforce human sign-off, run `jevitate check --require-approvals` (or `catalog status
  --require-approvals`) in CI and add `jevitate init --codeowners <@team>` with branch protection;
  docs/catalog.md says exactly what each layer guarantees.

### Added

- **`jevitate sweep --targets <file.tsv|file.json>` (#425):** many explore missions (per feature or
  route, optionally per persona) with `--concurrency N`, `--resume`, `--stop-on-env-failure K` and
  `--out`. One `sweep.result.json` holds each target's outcome, depth, defect counts and tags, defects
  deduped by fingerprint across targets (one finding with N sightings), and environment causes grouped.
  Targets may set value options (goal, strategy, `maxActions`, `allowControl`, `minActions`,
  `authCheck`, …); paths and log commands stay on the command line. MCP tool: `run_sweep`. See
  docs/sweeps.md.
- **`--tag key=value` (#426)** on `explore`, `journey run`, `check`, `load run`, `verify-fix`,
  `regression run`, `demo`, `mission run`, `source run`, `campaign run` and `sweep` (and a `tags`
  object on the MCP run tools): stored in `result.tags`, the `--json` envelope, `run.envelope.json` and
  the run index, and filterable with `jevitate report --tag` / `jevitate diff --tag`. Results also
  record `target.startUrl`, `target.strategy` and `target.persona`. Tags are never redacted — never put
  a secret in one.
- **`jevitate login` (#427):** signs a persona in with a username and password read from named
  environment variables (never the command line), and saves the storage state with mode 0600. The login
  session records no trace, video, HAR or screenshot, and no output contains the credentials. A persona
  with `login` parameters in its personas file entry or `.jevitate/personas.json` is signed in again
  once when its session has expired.
- **Structured server-log defects (#421):** every server-log defect in `defects[]` carries `level`,
  `source`, `message`, `firstSeenStep` and `count`, so tools aggregating runs never parse `reason`.
  Every result carries `defectOutcome` with counts by kind.
- **`--min-actions` / `--min-distinct-states` (#424)** on goal runs (`explore`, `mission queue`, MCP
  `minEffort`, suite goals). Every goal result records `depth` (distinct states and pages, actions,
  forms submitted, the minimum and whether it was met); a find-out that can't ground an answer returns
  a grounded `partialReport` (per page: its own text, its controls, what was tried), printed as
  `PARTIAL` lines.
- **`--allow-control <regex>` (#428)** (explore, explore-author-journey, campaign run, sweep targets,
  suite items, MCP `allowControl`, `safety.allowControl` in targets.json) exempts a named benign
  control from the soft "may cost money" heuristic only — never from `--deny`, `--paid`, destructive,
  sign-out, read-only or origin rules. Every use is recorded in the result's `safetyOverrides`. Each
  refusal's transcript entry carries `safety: { ruleId, pattern, control }`, and `jevitate site policy
  rules` lists every rule and whether it can be waived.
- **Jev on an OpenRouter key (#429):** judgment runs on either `TYPESAFE_API_KEY` or
  `OPENROUTER_API_KEY` (OpenRouter serves Jev as `~typesafe/jev-latest`); the TypeSafe key wins when
  both are set. `--jev-provider typesafe|openrouter` (MCP `jevProvider`, env
  `JEVITATE_JEV_PROVIDER`) pins one, and a pinned provider without its key is refused rather than
  switched. `ai status` shows the route, key and model; usage and cost are recorded on both routes.
- **Hang evidence names the indicator's container (#419):** a `ui-no-progress` hang records the stuck
  indicator's nearest landmark (dialog, header, form, …) as `elementContainer`.

- **Managed instruction blocks survive upgrades (#431).** `jevitate init` finds its `AGENTS.md` block by
  any `BEGIN/END JEVITATE SKILLS vN` marker pair and replaces it in place, so a future marker version
  never appends a second block; the BEGIN line names the jevitate version that wrote it. A file whose
  markers are broken (a BEGIN without its END, two blocks) is refused with how to fix it, never
  appended to. `init --uninstall` removes the skill files and marked blocks `init` installed (edited
  ones are skipped unless `--force`), and `--claude-md` opts into a pointer block in the project's
  `CLAUDE.md`. `init` now names every file it skipped or refused.

- **`jevitate journey review <id>` (#432)** (and the read-only MCP tool `review_journey`) produces one
  review sheet for promotion sign-off, as text, Markdown or JSON: the goal and success criteria, each
  step in plain words, side effects (expected write requests, controls that match safety rules, origins
  touched), inputs by name only, the proof (end-state checks, lint, the last `journey verify --mutate`
  verdict), what changed since the last approval, and the Journey's content hash. `journey promote`
  shows the sheet first and accepts `--reviewed-hash` / `--review-sheet` (MCP `reviewedHash`), refusing
  with `E_JOURNEY_REVIEW_STALE` when the Journey changed after review. Every promotion, `demo approve`
  included, records `metadata.approval` and keeps the approved version for the next review's diff.

- **Catalog sign-off for personas and jobs (#433).** Personas and jobs become human-approved catalog
  entries linked to Journeys. A job is a job story — "When [trigger], I want to [motivation], so I can
  [outcome]." — in `.jevitate/jobs.json` (`.jevitate/campaign/jobs.json` is still read); a persona gains a
  description, role and approval in `.jevitate/personas.json`. `jevitate persona|job review` and
  `approve` record an approval bound to the item's content hash, and editing an approved item marks it
  and its linked Journeys as needing re-review. `journey promote` and `demo approve` require the
  linked job and persona to be approved, or a recorded `--accept-unvetted` waiver; every approval shows
  pre-approval findings, and those that need it must be acknowledged with `--accept-findings`.
  `jevitate catalog status` shows jobs × personas coverage, unlinked Journeys and stale approvals. MCP
  gets the read-only `review_persona`, `review_job` and `catalog_status`; approving stays CLI-only.
- **Requirements-quality checks on job stories and personas (#434).** Every job and persona review
  lists findings from rules paraphrasing the INCOSE *Guide to Writing Requirements*: vague terms,
  escape clauses, "and/or", open-ended lists, absolutes, negative outcomes, several outcomes in one
  story, a user-story trigger ("As a …") and an outcome that names a feature, each with its rule id and
  GtWR characteristic.

- **Readiness review before sign-off (#434).** Review sheets for Journeys, jobs and personas show a
  Readiness section (`--readiness`, MCP `readiness: true`), and every approval shows it automatically:
  deterministic checks (links exist and are approved, intent is complete, lint passes, the mutation
  proof is current, INCOSE GtWR findings), each pass/warn/fail with a fix. With `--real` and a judgment
  key, Jev answers a few narrow questions — does the Journey achieve the job's outcome for this persona,
  does its end-state check prove it, is the job story singular and verifiable — each with its
  probability; a low answer reads "not ready because … (GtWR: …)". Jev only advises: its answers never
  block an approval or change an exit code, and they are cached by content hash.
- **Catalog analysis before every approval (#435).** `jevitate catalog analyze` (MCP `analyze_catalog`)
  finds conflicts, duplicates, overlaps, coverage gaps and stale items across the catalog, grouped by
  INCOSE GtWR set characteristic. Code picks the candidate pairs and says why; with `--real`, Jev
  classifies each pair (compatible, duplicate, overlapping, conflicting, dependent) with a probability.
  The same analysis runs before every persona, job, Journey or demo approval for that item's pairs (at
  most 8); a conflicting or duplicate classification at probability 0.7 or higher needs
  `--accept-findings "<reason>"`, recorded with the approval. It never changes catalog files.

### Fixed

- **A toast countdown is not a busy indicator (#419).** Toast libraries render the auto-close
  countdown as an indeterminate `role="progressbar"` and pause it while the window is unfocused —
  always, in headless runs — so runs ended with false `ui-no-progress` hangs. An indeterminate
  progressbar inside a toast/snackbar/notification container, or labelled a timer/countdown, is no
  longer a busy indicator; a "Loading" progressbar in a status region still is.
- **CI jobs can no longer hang for six hours (#417).** Every CI and release job has a
  `timeout-minutes`, and the Playwright browser install is bounded and retried once.

## [0.7.0] – 2026-10-07

0.7.0 makes a Journey prove its outcome. Authored Journeys keep the goal's success checks as their
end state and record what each step is supposed to change. A new `journey lint` command and a
`journey promote` gate flag assertions that can't prove anything, `journey verify --mutate` proves
each assertion fails when its outcome is absent, and `journey run` and `load run` judge those checks
the same way. A `navigate` URL can take declared parameters, including secrets,
so single-use links such as invitations or magic-link sign-ins are supported. The repeat guard no
longer re-fires a write that answered 5xx, and goal runs notice when an action's only effect is new
text. Adversarial runs stay inside their safety boundary: a misuse write to another origin is
blocked and never blamed on the app, a modal form is filled before a submit probe, a page's own
cancelled reads are no longer filed as defects, and a save still in flight makes its invariants
inconclusive rather than wrong. Failed steps are counted 1-based everywhere.

### Behaviour changes

- **The repeat guard treats a 5xx write as unknown (#404).** A write that answered 5xx, or failed
  without any response, may have been committed by the server, so its control is not clicked again
  unless the page offers a retry or shows an error. Only a 4xx is treated as a rejected input that
  may be retried.
- **Adversarial misuse writes to another origin are blocked (#403).** A fetch/XHR or native form
  post that a misuse step fires outside `--allow` is aborted in the browser and listed in the
  result's `blockedWrites` with that origin and how to allow it; it is never reported as a defect of
  the app, while reads and subresources from other origins load as before. `docs/safety.md` now
  states exactly what `--allow` guarantees and what it does not block. If the app refreshes a sign-in
  token on another origin (an identity provider) during an adversarial run, add that origin to
  `--allow`.
- **`journey promote` refuses a weak Journey (#401).** Promotion now runs `journey lint` first and
  refuses a Journey whose assertions cannot prove its outcome until the reviewer accepts it with
  `--accept-weak "<reason>"`, which is recorded as `metadata.acceptedWeak`. Warnings never block
  promotion. Approving a demo (`demo approve`) is the reviewer's approval, so it records the waiver
  instead of refusing.
- **A nameless control is never clicked under `--deny` or `--paid` (#396).** An icon-only control
  named by its `title`, `aria-labelledby` or a nested image's `alt` now shows that name in the
  control list, so the patterns match it; a control that still has no accessible name is not clicked
  when those patterns are declared, since they can't be checked against it.
- **Failed steps are named 1-based (#398).** `journey run`, `check` and a stale `--from-journey`
  prefix now count steps the same way the rest of the output does; before, "step 2 failed" meant the
  third step.
- **`load run` judges each iteration like `journey run` (#400).** A Journey's end-state checks
  (`metadata.endState`, then legacy `networkChecks`) and each step's `expectRequests` are evaluated,
  so an iteration whose checks fail is counted as quarantined, not ok. A Journey without checks
  behaves as before.
- **Adversarial invariants on a slow save are inconclusive (#406).** A misuse step waits up to 5 s
  for the writes it started to end; if one is still pending then, that step's `require`/`always`
  invariants are `inconclusive` — counted as unknown, never a violation and never a pass — and the
  report names the writes it waited on, such as `PUT /api/profile`. Invariants with
  `settle.withinMs` keep their own re-check window.



### Added

- **`journey lint` reports weak assertions (#401).** The command reports the assertions that cannot
  prove a Journey's outcome (writes without an asserted effect, visibility-only claims, nothing
  after the last write, …) as human lines, a `--json` envelope or a `--sarif` log CI can gate on,
  exiting 1 when any error is found. MCP exposes it as the `lint_journey` tool (`promote_journey` applies the gate; only the CLI can
  `--accept-weak`).
- **Authoring keeps the outcome evidence (#400).** Every `--success` check of any kind —
  `textIncludes`, `valueEquals`, `count`, `attr`, `flashed`, `requestMade`, `responseStatus` and now
  `reloadThen` — is saved as the Journey's end state (`metadata.endState`), and `journey run` /
  `source run` judge it after the last step with the goal run's own evaluator (one reload for
  `reloadThen`). A step's `expect` now comes from what it changed: a write becomes
  `expectRequests: responseStatus:<METHOD> <path>=2xx`, a fill asserts its value, and with
  `--action-deltas` a changed page asserts the text or element it added. Older Journeys load and run
  unchanged.
- **`--action-deltas` fills each step's `expectedResult` (#400).** A step with a recorded delta gets
  its `expectedResult` filled by code from that delta, so the reviewer sees what each step is
  supposed to prove; an existing `expectedResult` is never overwritten and steps without a delta are
  unchanged.
- **A `navigate` URL can take declared parameters (#399).** A Journey may use a single-use link
  such as an invitation accept, magic-link sign-in or password reset:
  `"url": "/accept?token=${inviteToken}"` with
  `parameters: [{ "name": "inviteToken", "secret": true }]`, run with
  `journey run --param inviteToken=…` or MCP `run_journey` `params`. A placeholder must name a
  declared parameter and must come after a literal origin; its value is percent-encoded as one URL
  component, the resolved URL must keep the template's origin, and a secret value is redacted from
  output, errors, screenshots and evidence. Steps show it as `<param inviteToken>`.
- **`journey demo` guides end with a Journeeze line.** Every generated Markdown guide ends with one
  line about Journeeze (human comprehension feedback for journeys, coming soon). It is off with
  `JEVITATE_PROMOTIONS=0` or `"promotions": false` in `~/.jevitate/config.json`, and never appears
  in stdout, JSON, subtitles, SARIF, JUnit or `check` output.
- **`journey verify --mutate` proves each assertion can fail (#402).** It replays the Journey once
  as recorded (it must pass), then once per mutation: each write step skipped, its write requests
  aborted, and each fill whose value an assertion checks typed empty. Every assertion is reported
  `sensitive` (its paired mutation broke it), `insensitive` (vacuous: it still passed), `cascade`,
  `not-applied` or `unpaired`; exit `0` when every paired assertion is sensitive, `1` when any is
  insensitive, `2` when nothing could be proven. Mutations only skip a step, type an empty value or
  abort the app's own writes; they never send or answer a request. `metadata.mutationPairs` pins a
  pairing (`{ "check": "end-state:0", "mustFailWhen": "skip:publish" }`). MCP: `verify_journey`.
  Replays share the app's server-side state, so reset it between replays with `--fixtures` or
  `--before` when a blocked save could find the base replay's data.
- **A step can wait for a long-running job (#409).** A step's `expect` (or an `assert` step's
  `check`) may declare `waitFor: { maxMs, until: "held", progress, stallMs, reload, pollMs }`: replay
  polls the expectation until it holds or `maxMs` (at most 30 min) passes, reloading the page between
  polls with `reload: true`. While it waits, a declared `progress` signal must hold or change at
  least once per `stallMs` (default 30 s), otherwise the step fails early as a hang naming the
  signal instead of waiting out the budget. The run result lists each waited step's actual wait
  under `waits`, so a slow job shows up as a number. Under `journey verify --mutate`, the waited
  claim on a skipped or write-blocked step waits at most its hang threshold. Steps without
  `waitFor` behave exactly as before.

### Fixed

- **An extension whose id drifted is diagnosed as such on a slow machine (#410).** When an unpacked
  extension's computed id doesn't match the one Chromium used, the error names the real id instead
  of saying the browser didn't load the extension. The cross-check now waits (up to 10 s) for the
  extension's own service worker rather than 2 s for any worker.

- **Adversarial invariants are judged after the save is answered (#388).** A misuse step waits (up
  to 5 s) for its requests before its declared invariants are checked, so a rejected save is no
  longer reported as a violation because the previous save's "Saved" was still showing. A Save left
  in flight by an act-while-pending sequence is judged once the sequence settles, against the state
  from before it and with the inputs that Save sent, so a page that says "Saved" over an HTTP 500 is
  reported as an invariant violation that verify-fix and `regression capture` can replay.
- **A modal form is submitted with valid values (#394).** Before a submit probe (double-submit,
  boundary-submit, edit-cancel-save, act-while-pending), the other empty text fields get valid
  values, so an adversarial probe reaches the server instead of ending `insufficient-coverage`.
- **A page's own cancelled read is not a defect (#405).** A superseded type-ahead or search read —
  including a read RPC sent as POST — and a document navigation replaced by another are benign
  client-side aborts and no longer produce `failed-request`. An aborted write, and every genuine
  network failure (DNS, connection, SSL, timeout), still produces the signal.
- **A usability run ignores reads its own navigation cancelled (#393).** Reads cancelled
  (`net::ERR_ABORTED`) because the run's own click navigated away, or a gRPC-web/Connect request
  that answered and was then aborted, no longer produce "an error interrupted the task". Requests
  that answered 4xx/5xx, or failed without a navigation, are still reported.
- **A rejected goal report keeps its real reason (#395).** When the first answer was rejected and
  the retry found nothing, the run used to say "no answer was found on the pages seen" even though
  the answer was on the page; it now names the claim that couldn't be grounded and why, so the
  model can correct it instead of sending the same report again.
- **Goal runs notice when an action's only effect is new text (#390).** The model is told what text
  appeared (redacted like other page evidence), and the step counts as progress instead of "the page
  did not change". Text that only changes its digits, like a counter, is ignored.
- **A same-labelled button that sends a different request is no longer refused (#391).** When another control in the same part of
  the page (its section, form, dialog or card) has been used since a button's write, that button may
  be clicked once more even if its own part looks unchanged, because client state may now make it
  send another request. The next click is judged by the request it actually sends; a re-click with
  nothing used in between is still refused, as are paid or destructive controls and writes whose
  outcome is unknown.
- **Missions on a page with an open dialog act on the dialog's controls (#397).** Controls below the
  fold that a fixed backdrop would cover once scrolled into view are left out of the inventory, so a
  `role=dialog` without `aria-modal` no longer ends a run with 0 actions and every step "obscured
  by" the backdrop.
- **A stale `--from-journey` prefix shows what the page showed (#398).** The `journey-stale`
  failure carries the page's URL, title and a short visible-text excerpt (redacted), so "the chat
  said it is unavailable" reads differently from "the click came too early". A lazily mounted panel
  replays green as a prefix, as it does under `journey run`.

## [0.6.0] – 2026-10-05

0.6.0 fixes what a release-gate sweep of goal runs on 0.5.0 found. Runs stop on a click or scroll
loop instead of spending the whole decision budget, and say which action actually blocked them.
Typed-value guards stop refusing values the goal or the field itself asks for. A field is treated
as a chat composer only when the page shows a conversation. A reply wait is no longer mistaken for a
starved host, and a redirecting start page no longer crashes the run. `explore-author-journey` now
runs the same goal run as `explore`, takes its run-shaping flags, and says why a goal wasn't reached.
Reply waits are bounded per message, gRPC-web failures are read from their trailers, busy overlays
are waited out, and links the OS handles are no longer filed as failed requests.

### Behaviour changes

- **Loops end the run (#367).** When the last 8 steps used at most two actions and landed on at most
  two page states, with no write request between them (click ping-pong such as "Show site" ↔ "Back",
  a disclosure toggled open and shut, a scroll back and forth), the run ends `no-progress` naming the
  loop. A page state includes its visible text and scroll position, so real change still counts as
  progress. A scroll that doesn't move the page no longer ends the #323 scroll streak.
- **The no-progress reason names the latest blocker (#371).** Every failed or refused action is
  recorded, and the most recent one is named (`type "Your answer" rejected: …`), not a disabled
  control from many steps earlier.
- **Value guards and what the goal or the field asks for (#366, #371).** The repeat guard refuses a
  value only when it was already submitted into the same live field (a dialog that reopens with an
  empty field starts fresh), and never refuses a value the field's label, dialog or page text asks
  for ("Type REINSTATE to confirm"). The goal-echo guard counts only the goal's instruction words:
  quoted text, `exactly:` literals, parenthesised lists and text after "a short description of",
  "describing", "saying" or "about" are value material, so an answer built from them passes. A
  copied instruction is still refused.
- **Chat composers need a conversation (#370).** A message-named field ("Chat answer", "Message") is
  driven with `send` only when the page shows a transcript (`role=log`, a live region with messages,
  message items) or a Send button next to it. Otherwise it is a form field: typed, then the form's own
  buttons are pressed.
- **A reply wait is not render time (#368).** Time spent in an explicit wait (`--reply-wait-ms`, a
  `wait` step, `--job-wait-ms`) is left out of a step's render timing and reported as `waitedMs`. A
  slow render counts as host starvation only when host load is at least 1 runnable task per core. A
  run that ends still waiting on a reply says `no reply within Ns`.
- **A navigation during a page read is retried (#372).** When a navigation (a server redirect then a
  client `location.replace`) replaces the page while its controls are read, the read waits for the page
  to settle and tries again, up to 3 times. A page that never stops navigating ends the run `blocked`
  ("the page kept navigating"), not `crashed`.
- **Authoring runs the goal run (#369).** Every `explore-author-journey` take is the same goal run as
  `explore --strategy goal`, each in a fresh browser.
- **Reply waits are bounded per message (#373).** The total time a run spends waiting for one sent
  message's reply, across every `wait` and report listen, is capped by `--reply-ceiling-ms`. When
  it's spent, the run ends `no-progress` with "no reply within Ns to the last message sent". A quiet
  wait with nothing in flight ends early again (#241). Before, each `wait` restarted the budget and a
  run could listen for 20 minutes.
- **The repeat guard ignores bookkeeping requests and follows the clicked region (#374, #380).** A
  click that only fired an analytics event, a read marker (`Mark*Read`, `Record*Event`, …), a ping
  or a beacon is not a side effect, so it can be clicked again. A same-labelled control that sent a
  write may fire again once its own part of the page (its section, card, form or dialog) has changed
  since and the earlier write got a response. A change elsewhere on the page, such as a menu or a
  toast, doesn't count. Paid and destructive controls, in-flight writes and true repeats are still
  refused.
- **gRPC-web and Connect status (#378).** An RPC's effective status comes from `grpc-status` (a header,
  or the trailer frame of a gRPC-web or Connect body), not the HTTP 200 it travelled in.
  `responseStatus:` checks, the repeat guard and the HTTP-5xx oracle use it, so `grpc-status 13` is a
  500.
- **A busy overlay is waited out (#379).** A page whose controls are all hidden by a progress overlay
  (a spinner, `role=progressbar`, a "Preparing…" status) is a job in progress, not "no interactive
  controls". It is waited out within the render ceiling and `--job-wait-ms`, and past that the run ends
  `no-progress` naming the overlay. `--ignore-no-progress` patterns also match the indicator's text.
- **Text checks and vacuous checks (#376, #377).** `text=` holds when any visible element whose whole
  text matches is on the page, even when several match (hidden copies never count). With
  `--allow-vacuous-checks`, a check that already held on the start page counts under `held` and
  `each` too, and a `blocked` report while the checks hold is no longer refused as "nothing tried
  yet".
- **Links the OS handles are not failed requests (#375).** A click on an `sms:`, `tel:`, `mailto:` or
  app deep link is no longer filed as a failed request, in adversarial runs or in action deltas.
- **Background requests don't keep a wait busy (#383).** A read the page repeats on a timer (a
  balance or notification poll), or one it starts on its own more than 1.5 s after the run's last
  action, no longer counts as the app working. So after a send that started nothing, quiet waits end
  the run as #241 intended, whatever the poll's timing. Writes, reads the action started, and any
  visible busy indicator still count.

### Upgrade notes

- **Author secrets:** a field `explore-author-journey` typed from a `--secret-field` or `--totp` binding
  becomes a secret Journey param (`secret1`, …). Supply it with `journey run --param secret1=…`. Before,
  authoring such a goal failed (#369).
- **Two-view comparisons:** a run that alternates between two views that never change, with no write
  request, now stops after four round trips (#367). Make the goal's success check observable on one of
  them.
- **Chat widgets with no markup:** a chat whose field has no transcript yet and whose only send
  control is an unlabelled icon button is now typed as a form field (#370). Give the send button an
  accessible name, or a message log a `role=log`.
- **Reply ceiling:** a chat that legitimately answers after more than `--reply-ceiling-ms` (default 3
  min) in total now ends the run; raise it for slow assistants (#373).
- **Hidden text:** a `textIncludes:` check no longer holds on a hidden element alone (#376); check
  what is actually shown.

### Added

- **`explore-author-journey` flag parity (#369):** `--secret`, `--secret-field` (with
  `--allow-secret-cmd` / `--secret-cmd-attempts`), `--totp`, `--type-fixture`, `--fixture`,
  `--success-when`, `--allow-vacuous-checks`, `--action-deltas`, `--dialogs`, `--deny`, `--paid`,
  `--allow-destructive`, `--read-rpc`, the reply and job waits, `--hang-replays`, the settle options,
  `--save-storage-state`, `--viewport` / `--device` / `--geolocation`, `--screenshots` and `--out`.
  MCP `author_journey` takes the same arguments, except the operator-only secret ones.
- **Author diagnostics (#369):** a not-reached result's `reason` is the discovery run's own
  (`discovery mission <outcome>: <reason>`), with a `discovery` block (stop reason, each check's
  verdict, decision and action counts, final URL, and the result, transcript, Recording and screenshots
  paths) and `takes` counts. The human summary prints them.

### Fixed

- `reloadThen:` in `explore-author-journey` is refused before any browser opens with a message that
  names the inner check to author instead (a Journey has no reload step) (#369).
- A field read cut off by a navigation could leave a partial snapshot of the old page (#372).

## [0.5.0] – 2026-10-04

0.5.0 makes goal runs end with the truth more often and gives them the controls real apps need.
Success checks can hold on different pages (`--success-when each`) and match part of a text
(`textContains=`), authored Journeys keep network success checks, and request globs take `{a,b}`.
Runs can accept confirm dialogs (`--dialogs accept`), stand at a fixed location (`--geolocation`),
wait for multi-part chat replies (`--reply-quiet-ms`) and type a code delivered mid-run (a `cmd:`
secret source). A stuck status, an oscillating scroll, a job behind an in-progress status, date and
time inputs and strict-CSP screenshots no longer end a run with the wrong outcome. A `cmd:` secret is now
masked in screenshots and video as well as text, controls in open shadow roots are reachable,
same-labelled controls on different screens are no longer mistaken for a repeat, browsers no longer
outlive a killed CLI, and goal runs stay on the sections the goal names.

### Behaviour changes

- **Security resets are destructive (#333).** "Reset authenticator", "Disable two-factor", "Turn off
  2FA", "Reset password", "Unlink security key", "End all sessions" and similar controls are refused
  without `--allow-destructive` (or a goal that asks for that action), like "Delete" and "Revoke". A
  bare "Reset" or "Reset filters" is unaffected.
- **A stuck status ends the run (#328).** When the same in-progress status is still shown after the
  job-wait budget and no request is in flight, the next `wait` ends the run `no-progress`, naming the
  status and the budget, instead of running until `exhausted`.
- **An oscillating scroll is no progress (#323).** Scrolls that only revisit states the current
  scroll streak has seen count toward the moving-scroll bound, so a back-and-forth scroll stops as
  `no-progress` instead of running to the wall-clock cap.
- **`--job-wait-ms` covers a pending request under an in-progress status (#330).** Such a request is
  waited out within that budget instead of being reported as a `request-pending` hang at 15 s. A
  live region reading "<verb>ing …" now counts as an in-progress status.
- **Native dialogs are logged (#334).** Every dialog an action raises is recorded on the step
  (`dialogs`: type, message, accepted or dismissed, and why) and shown to the model. The default
  policy stays `dismiss`.
- **Date and time inputs (#332).** A value written the way people write it (`8:00 AM`, `10/3/2026`)
  is typed in the input's wire format; one that can't be read is rejected with the format the field
  takes.
- **Browsers never outlive the CLI (#326).** On SIGTERM, SIGINT and SIGHUP (exit 129), jevitate writes
  its partial result, then terminates every browser it launched (their whole process trees, SIGKILL
  after 1 s). A parent-death watchdog ends the run the same way when the process that started it
  dies (Linux and macOS).
- **Same-labelled controls are different actions (#356).** The repeat-side-effect guard identifies a
  click by route, element and context (its form, container, dialog and the heading it sits under),
  not by its label, so a second "Continue" on another screen of a single-page app is no longer
  refused. A true repeat is still refused, and the refusal now names the request the earlier click
  sent (method and templated path).
- **Open shadow roots (#357).** Controls inside a web component's open shadow root are listed,
  named, checked for covering overlays and clickable like any other control. Closed roots stay
  out of reach.
- **`cmd:` command runs are bounded (#359).** One field's command runs at most 3 times per run.
  Past that, typing the field fails with a reason naming the limit, and the command doesn't run
  again.
- **Goal runs stay on the goal (#338).** A value that copies the goal's own instruction (four or more
  words, mostly from the goal's unquoted text, led by an instruction verb) is refused as a typed
  value, and the model is told why. Quoted and `exactly:` values (#281) and text the goal introduces
  as a value ("titled …", "called …", "saying …", ": …") still pass. Once the run reaches the goal's
  area (it opened a section the goal names, or the URL matches a goal word), navigation to sections
  the goal never names is marked off-goal and listed last. It is never removed.

### Upgrade notes

- **MCP `author_journey`:** its `success` argument is now an array of strings (#322).
- **Security-reset flows:** a goal that must reset a credential or security factor needs
  `--allow-destructive`, or a goal that names that action (#333).
- **Exact text checks:** `text=` still matches an element's whole text. Switch to the new
  `textContains=` key where you meant part of it; a failing `text=` check now names that form (#335).
- **Slow jobs:** raise `--job-wait-ms` for a job that legitimately shows its status longer than the
  budget, now that a stuck status ends the run (#328).
- **`nohup` runs:** a run left behind with `nohup … &` now ends when its parent shell exits (#326).
  Set `JEVITATE_PARENT_WATCHDOG=off` for it.
- **Read-the-code commands:** a `cmd:` field's command runs at most 3 times per run (#359); raise it
  with `--secret-cmd-attempts <n>` if a flow legitimately needs more reads.
- **Instruction-like values:** an unquoted value that reads like the goal's own instruction is now
  refused (#338). Quote it in the goal, or introduce it ("titled …", "saying …"), to type it as is.

### Added

- **`--success-when each` (#337):** every page check counts once it went from not holding to holding
  at some settled step, each on its own page and in any order; the run stops as soon as all have held.
  Also `successWhen` in suite items and the MCP `run_exploration` argument.
- **`textContains=` (#335, #327):** a case-insensitive substring key for visible-text checks, including
  below-the-fold content.
- **Network checks in authored Journeys (#322):** `explore-author-journey` takes every success check
  `explore` takes except `reloadThen`; `--success` is repeatable. A network check is stored as
  `metadata.networkChecks`, and `journey run` / `source run` evaluate it over the replay's own requests.
- **`{a,b}` alternation in request path globs (#325):** nested, combinable with `*` and `**`, at most 64
  alternatives; `{id}` with no comma stays literal. Also in `--route` capability scopes.
- **`--dialogs dismiss|accept` (#334):** `accept` confirms a `window.confirm` or `prompt` raised by an
  action; a dialog that names a destructive, session-ending or paid action the run may not take, or
  matches `--deny`, is still dismissed. Also `"dialogs"` in a target's `safety` in targets.json.
- **`--geolocation <lat>,<lng>[,<accuracy m>]` (#329):** a fixed browser position, the permission
  granted only to the allowed origins; wherever `--viewport`/`--device` are, and over MCP.
- **`--reply-quiet-ms <ms>` (#331):** how long a chat reply must hold still before it counts as
  complete (default 1000); goal and usability strategies, suite items, MCP `run_exploration`.
- **`cmd:` secret sources (#324):** `--secret-field 'label=Verification code=cmd:<command>'` with
  `--allow-secret-cmd` runs the command when the field is about to be typed and types its trimmed
  stdout (a one-time code from a test outbox). The model sees only `«secret:CMD_…»`; the value becomes
  a run secret when read; 60 s limit. Operator-only: never an MCP argument or a suite option.
- **`--secret-cmd-attempts <n>` (#359):** the per-field bound on a `cmd:` secret source's command
  runs (default 3). Operator-only, like `--allow-secret-cmd`.

### Fixed

- **A `cmd:` secret is masked in screenshots and video (#360).** A code read mid-run was redacted in
  text but shown in clear in pixels: the pixel mask took its secret list at the start of the run,
  and a short code is below what the mask learns by itself. It now joins the mask in every live
  page and every later document as soon as it is read, before it is typed.
- A usability run can type a `cmd:` field: its command runner was dropped, so the field could never
  be typed (#360).
- Coverage `judgment-flagged-state` defects say what was judged: probability, the action before it
  and the controls shown (`judgment: {probability, after, shown}`), still advisory (#320).
- Screenshots hide the demo overlay without an inline style, so a strict-CSP app no longer logs a CSP
  violation that was filed as an app defect (#336).
- The adversarial markup canary waits (up to 1.5 s) for a submitted canary to render after the submit
  and after the reload, so a stored injection on a loaded host is no longer missed (#319).
- A failed type or select names the value it tried (secrets masked) (#332).

## [0.4.0] – 2026-10-02

0.4.0 makes a finding carry only the evidence that relates to it: with `--log-triage`, a run keeps a
redacted timeline of every backend line and browser signal, code prefilters each defect's candidates,
and Jev scores their relevance, so an issue or a fix session gets a handful of lines instead of the
whole log. Campaigns now take every mission option, a single anchored mission can restore state with
any strategy, and code-split routes no longer end runs `blocked`.

### Behaviour changes

- **Empty-settle grace (#310).** A page that settles before any interactive control has rendered is
  given up to 3 s (scaled on a throttled host, never past the render ceiling) for one to appear
  before it counts as blank. Lazily loaded routes no longer end a run `blocked` with "page settled
  with no interactive controls"; a page with genuinely no controls is judged blank up to 3 s later.

### Upgrade notes

- **Stall watchdogs:** a very short `--stall-timeout` (a few seconds) can now fire on a step onto a
  control-free page, because of the empty-settle grace (#310). The default (120 s) is unaffected.
- **Campaign flags:** `campaign run` now accepts `--allow-destructive`, `--allow-writes`, `--deny`,
  `--paid`, `--invariants`, the backend-log flags, `--evidence-video`, `--record-video`,
  `--screenshots` and `--log-triage` and forwards them to every mission (#311). Drop any workaround
  that ran lifecycle missions one at a time to pass them.
- **Hook timeouts:** `--hook-timeout-ms` now reaches a campaign's and an `--at-step all|anchors`
  sweep's hooks (#311). They used to run with the 60 s default whatever was given.

### Added

- **Signal triage (#313).** `explore --log-source … --log-triage` (every strategy) writes
  `<run>.signals.jsonl` — backend lines at every level, the browser's console (every type), page
  errors and failed requests, redacted and bounded — and attaches to each defect only its related
  lines (`defects[].relatedLogs`, `keptBy: request-id | jev | window`). Code keeps the lines
  correlated to the defect's request and prefilters its step's window; with `--real`, Jev scores each
  candidate against the defect, its step's action and its correlated lines. Each issue draft gets a
  `## Related logs` section; `report` / `get_report` / `report.md` carry each consolidated defect's
  `relatedLogs`; the result gets a `signals` summary. Jev only selects evidence: it never adds or
  drops a defect.
- **`jevitate logs triage --result <r>` (#313):** re-triage a finished run from its saved timeline
  (`--real` for Jev, `--threshold`, `--secret`).
- **Per-target opt-in (#313):** `"logTriage": true` in `~/.jevitate/targets.json` (queued / MCP
  runs) and on `check` suite items and targets. Sending log text to the judgment model is the
  operator's choice per target; `--log-triage` is not an MCP argument, and MCP callers get the
  output in every result.
- **`campaign run` mission options (#311):** see Upgrade notes. MCP `run_campaign` takes the safety
  and media options; log sources, hooks and triage stay operator-only.
- **State restore on one anchored mission (#312):** `explore --from-journey <id> --at-step <anchor|n>`
  accepts `--fixtures`, `--before`/`--after` with any strategy; it runs as a one-stop campaign (the
  envelope has the sweep's shape, `sweep.mode: "step"`).

### Fixed

- `--hook-timeout-ms` was silently dropped for campaigns and sweeps (#311).
- Code-split routes judged blank before their content rendered (#310).

## [0.3.0] – 2026-10-02

0.3.0 lets a mission start from inside a promoted Journey (`--from-journey`/`--at-step`, Journey
anchors, `campaign run`), records what each action changed (`--action-deltas`), loads unpacked
browser extensions, and governs browser count and memory on shared machines. UX findings are now
claims verified by code, and API keys are verified live with their provider. Many goal-loop,
grounding, network, hang and guard fixes make runs end with a truthful outcome instead of a false
defect, a crash or a 15 s hang.

### Behaviour changes

- **Keys are verified live (#291).** `ai status` and `init` check each key with its provider by a
  non-billable auth call (`valid`, `invalid`, `unreachable`, `missing`); `ai status` exits 2 when a
  key is invalid or could not be checked. `ai setup` refuses to store a key that fails the check.
  Live-AI runs check once at startup and stop with `E_AI_SETUP_REQUIRED` (exit 64) on a rejected key.
- **Sign-up identities are unique per run (#271).** A model-invented email or username gets a
  per-run suffix, so a repeated sign-up goal never collides with an earlier run's account.
- **No-destructive mode (#270).** A goal that asks for a change but has no `--success` no longer
  performs a destructive write (e.g. "Remove" → `RemoveMember`) unless `--allow-writes` or
  `--allow-destructive` is passed.
- **Early `blocked` is refused (#237).** A model `blocked` before any action is refused; insisting
  ends `inconclusive` (insufficient coverage), not `defects-found`.
- **Frozen pages are stalls (#296).** A renderer that freezes mid-perception ends `inconclusive`
  with `failure.kind: "stalled"`, never a crash.
- **UX findings redesign (#198).** Far fewer findings: each one is a claim code verified.
  Destructive-action checks need the opt-in `--probe-guards`.
- **Resource governance on by default (#205).** Runs share a machine-wide browser cap and a
  per-run browser-memory ceiling; a starved host refuses new runs with `E_HOST_STARVED`.
- **Own-send tracking (#241).** A chat's reply wait follows the run's own in-flight request;
  background polling no longer keeps a wait alive or holds a landed reply's settle open.
- **Deprecated result fields removed.** As announced in 0.2.0, results, `--json` envelopes and MCP
  outputs no longer carry `serverLogDefects`, `recordingPath`, `usage.usd` or
  `usage.jevPriceSource`. `schemaVersion` stays `1`; a 0.2.0 result that still has them validates,
  and `report`, `ledger` and `verify-fix` still read them from older result files.

### Upgrade notes

- **Keys:** CI and offline use should pass `--no-verify` to `ai status`/`ai setup`/`init` and set
  `JEVITATE_NO_KEY_VERIFY=1` for runs; scripts that treated `ai status` exit 0 as "configured"
  will now see exit 2 for a bad or unverifiable key (#291).
- **Change goals:** add `--success` checks, or pass `--allow-writes`/`--allow-destructive`, for a
  change goal that must perform a destructive write (#270).
- **Outcomes:** expect `inconclusive` (insufficient-coverage) where an early `blocked` used to
  report defects (#237), and `inconclusive` / `failure.kind: "stalled"` where a frozen page used to
  crash (#296).
- **UX findings (#198):** expect fewer findings and different `rubricItemId`s. Tooling that read
  `heuristicAppendix` or `tier: "semantic"` findings should read `findings[].claim`. Destructive-
  action findings need a live run with `--probe-guards` (preferably against staging) or its
  evidence sidecar; otherwise such claims are listed as unverifiable coverage (`coverage.skipped`,
  `claim:destructive-unguarded`), so a page with destructive controls no longer reads as complete
  coverage. Add `.jevitate/product.json` (docs/ux-findings.md) to have prices and next steps checked.
- **Resources (#205):** defaults are `--max-browsers` = `JEVITATE_MAX_BROWSERS`, else cores/4 within
  2..6, and `--max-browser-memory` = `JEVITATE_MAX_BROWSER_MEMORY_MB`, else 4 GiB or half the RAM.
  A run over the ceiling ends `inconclusive` with `failure.kind: "resource-limit"`. A starved host
  refuses with `E_HOST_STARVED` unless `--ignore-host-load`; `JEVITATE_RESOURCE_GOVERNANCE=off`
  turns the automatic parts off. See docs/operations.md.
- **Reply waits (#241):** chat runs that relied on background polling to extend a wait now end
  sooner; a `send` that started no request is a failed send.
- **New log flags (#204, #282):** `--log-correlation-header`, `--log-id-pattern` and `--log-scope`
  are additive; set `--log-scope` when several runs share one backend log.
- **Action deltas are opt-in (#303):** nothing changes without `--action-deltas`.
- **Removed result fields:** read `defects` entries with `kind: "server-log"` instead of
  `serverLogDefects`, `recordingPaths[0]` instead of `recordingPath`, `usage.totalUsd` (check
  `usage.priced`) instead of `usage.usd`, and `usage.priceSource` instead of `usage.jevPriceSource`.
  See docs/results.md "Removed aliases".

### Added

- **Journey-anchored exploration (#293):** `explore --from-journey <id> --at-step <n|anchor>`
  replays a promoted Journey's prefix (fail-closed, never self-healed) and starts any mission on
  the live page; a stale prefix is `inconclusive` / `failure.kind: "journey-stale"` (exit 2).
  `--at-step all|anchors` sweeps every step or anchor in fresh `--fixtures`-restored sessions.
  Results and findings record `branch: {journeyId, step, anchor}`; `verify-fix` and
  `regression capture|run` replay through the prefix.
- **Journey anchors (#293):** optional `metadata.anchors` (`{name, step, description?, probes?}`);
  `journey anchors <id>` lists them.
- **Campaigns (#293):** `campaign run <spec.json>` runs discovery then anchored missions with
  fixture restores and one deduped report (`campaign.json`, `campaign.md`); an invalid spec exits
  64 listing every problem. MCP `journey_anchors` and `run_campaign`; `run_exploration` and suite
  mission items take `fromJourney`/`atStep`/`params`/`env`/`baseUrl`.
- **Action deltas (#303):** opt-in `--action-deltas` (MCP/suite `actionDeltas`) on goal, usability,
  adversarial and coverage runs and on `journey run|annotate|demo` and `verify-fix`. Code records
  each action's redacted page change and a verdict (`no-change`, `relevant-change`,
  `inconclusive`); deltas attach to transcript and Recording steps (`delta`) and the result
  (`actionDeltas`). Goal runs re-check a write after reload (`persisted: yes | no | inconclusive`).
  Cost: ~50–110 ms per action on a small page, 0.35–0.5 s on a 400-row page.
- **Browser extensions (#256):** `--extension <dir>` (repeatable; MCP `extension`) loads an
  unpacked extension; its `chrome-extension://<id>` pages are navigable. Recordings record each
  extension's `{id, name, version}`; `verify-fix` refuses a different build (exit 64). See
  docs/extensions.md.
- **Fixture identities (#243):** a fixture step's `auth` can name an `identity`, bound by
  `--fixture-identity <name>=<storageState>` (MCP `fixtureIdentity`) or a targets.json persona;
  unbound identities are refused. `--url` accepts a root-relative `${setup.*}` path. See
  docs/fixtures.md.
- **Type fixtures (#281):** `explore --type-fixture '<descriptor>=<file>'` (MCP `typeFixture`)
  types a file's exact text into a matching field.
- **Markup-injection probe (#301):** adversarial `boundary-submit` submits inert, per-submission
  canaries and reports a rendered one as a `markup-injection` defect (`stored` or `reflected`);
  boundary values add a ~100 KB value and RTL-override / zero-width characters.
- **Vertical clipping (#302):** viewport runs flag text cut off by a fixed-height
  `overflow: hidden` box or spilled above the page top (`vertical-clipping`); intentional
  truncation is not reported. See docs/exploration.md.
- **UX claims (#198):** usability findings come from a guard probe (opt-in `--probe-guards`;
  fail-safe, aborts every write), product facts or run friction; Jev only categorizes and answers
  two grade questions. See docs/ux-findings.md.
- **Product facts (#198):** `.jevitate/product.json` or `--product <file>` on `ux` and
  `explore --strategy usability` (MCP `ux_review`/`run_exploration`, suite items): wrong prices or
  trials are `fact-conflict`, a missing next step is `next-step-unclear`; an invalid file exits 64
  (`E_UX_PRODUCT_INPUT`).
- **UX screenshots and polish (#198):** live findings get a cropped, secret-masked screenshot with
  the cited control boxed (`finding.screenshot`); opt-in `--polish` rewrites recommendations.
- **Resource governance (#205):** `--max-browsers`, `--max-browser-memory <MiB>`,
  `--ignore-host-load`, `jevitate doctor --cleanup` (closes browsers left by a killed jevitate,
  found by an owner marker), MCP `maxBrowsers`/`maxBrowserMemory`, and `hostHealth.resources` in
  results.
- **Keys (#268):** `init` and `ai status` name each key, its provider and its source and report an
  overriding env var (`--json` adds `sources`); `ai setup <feature> --replace` and
  `init --replace-keys` replace a stored key.
- **Skill (#292):** built-in `jevitate-test-campaign` — plan and run a whole-release test campaign
  (now using anchors and campaigns, #293).

### Changed

- With `--action-deltas`, a `relevant-change` action is progress even with an unchanged control
  set, and an `inconclusive` one does not count toward the no-progress stop (#303).
- UX finding text is templated from verified fields; `heuristicAppendix` is empty; additive
  `finding.claim`, `finding.grade`, `finding.screenshot`, `report.claims`, suppression reasons
  `unverified`/`not-a-problem`, and sidecar `probes` (#198).
- The #298 credential shapes and secret markers moved to `@jevitate/ai-core` (shared by the pixel
  mask and action deltas); behaviour unchanged.

### Fixed

#### Goal loop

- Controls behind an open modal or unreachable by scroll are not offered; a twice-covered target
  is withheld, and five failed actions in a row end the run naming the overlay (#272, #294).
- `select` never re-chooses the selected option or a placeholder; dash spellings map (#273).
- Retyping a field that changed only its own value is no progress (#242).
- A `send` that started no request and changed nothing is a failed send (#241).
- A model `blocked` before any action is refused (#237).
- `<details>` summaries are controls; goal-named controls survive the candidate cap (#287).
- Refusals and app-answered scrolls never produce a `ui-no-progress` hang (#276).
- "Send invite" is goal-asked when the goal orders the thing itself; `reloadThen`-only checks no
  longer turn `blocked` into "goal already met" (#235).
- A goal's quoted passage is typed verbatim into a textarea, line breaks kept (#281).

#### Answers & success checks

- Numbered-list markers are not stated figures; inflected claim words are said by their quote (#236).
- List answers may quote entries one per line when each is on an observed page, in order (#234).
- "None exists" is a first-class answer once half the top-level navigation was seen, else
  `inconclusive` (#238).
- Reports never ground on the run's own unsaved input; a write goal needs a successful write (#239).
- A goal that asks for a report is not met by `--success` checks alone (#286).
- Declared invariants read request JSON payloads (`network.request`) and compare lists in order
  (`sameList`); credential-named keys are never read (#295).

#### Network & logs

- The repeated-side-effect guard ignores third-party writes and `--settle-ignore`d beacons (#274, #284).
- `requestMade` matches once sent, and a long in-flight write is pending work (#283).
- Third-party iframe console errors are advisories with their `frameUrl` (#297).
- Backend-log lines match the exact request by trace/correlation id and a `blocked` reason names
  it (#204); `--log-scope` attributes only matching lines to the run (#282).
- A chat's own in-flight turn is awaited; background polls are told apart over the last minute
  (#241, #283, #284, #288).

#### Capture & secrets

- Screenshots and videos mask secrets the app reveals mid-run (#298).
- Multi-runs forward a bare `--screenshots`/`--record-video` instead of writing `./true` (#290).
- `visible:<d>` holds when any of several matches is visible (#299).
- Typing into a textarea keeps newlines (#285).

#### CLI & keys

- Key entry is masked with `•` and its instructions stay on screen (#269).
- `explore --hang-replays <n>` no longer crashes (#275).

#### Adversarial

- An action that switches the signed-in identity is detected; invariants are not judged across it
  and the run returns to the original identity (`identityChanges`, else `stop: "identity-changed"`) (#300).

#### Hangs & waits

- Documented waits and live-progress busy indicators are waited out within `--job-wait-ms` (#258, #288).
- A save that writes and returns to an earlier route is progress (#289).
- Perception is bounded on pages with hundreds of controls (#278).

#### Guards

- A find-out goal's read-only guard judges a submit by its requests (#253).
- `--paid` controls are matched by action word, ignoring live estimates (#280).
- The budget guard reads an estimate range at its high end (#279).

#### Journeys / campaigns

- `--feature` treats its seed page as in scope and re-queues a re-rendered seed (#277).
- Resets inside an anchored mission re-replay the prefix; a stale branch replay is a typed
  `inconclusive` (#293).

#### UX

- Claims that fail code's check are dropped and counted in `report.claims`; reports add evidence
  caveats when product facts or guard probes are missing (#198).

#### Resources

- Browsers orphaned by a killed jevitate are closed before the next run; only jevitate-launched
  processes are signalled (#205).

#### Release

- Releases are published by hand with `scripts/release.sh` while npm OIDC publishing is blocked
  (npm/cli#9969); the Release workflow no longer fails on every push (#267).

### Internal

- #304: Node-side timing goes through one injectable clock (`clock` in `@jevitate/domain`, moved
  there by the `scripts/codemods/inject-clock.mjs` codemod), guarded by `scripts/check-clock.mjs`
  in `pnpm lint`. Tests use `FakeClock`, or `TimeSkippingClock` with `page.clock` in browser suites,
  so idle waits no longer cost real time. A small `[realtime]` set keeps the real clock.
- #232: the stateful exploration loops (`explore.ts`, `missions/adversarial.ts`,
  `missions/induction.ts`) are split into `goal-loop/`, `missions/adversarial-hunt/` and
  `missions/induction-frontier/` modules around explicit context objects; move-only.
- AGENTS.md documents path-scoped test runs from the repo root.
- Release workflow: actions pinned to commit SHAs on Node 24, manual publish runs only;
  `release.sh` waits for npm and tags locally; `scripts/sync-release-branches.sh` prepares the
  `main` → `dev` back-merge; RELEASING.md updated (#267).

### Internal

- The exploration loops are split into a run-state object plus one module per phase / action
  handler: the goal loop (`explore.ts` → `goal-loop/`), the adversarial hunt (`adversarial-hunt/`)
  and the coverage frontier (`induction-frontier/`). Move-only — no behaviour change (#232).

## [0.2.0] – 2026-09-29

A backlog sweep across every mission type, then three dogfood passes that turned it into one
contract. Every result now carries one versioned schema (`schemaVersion: 1`) whose
`missionOutcome` is always the canonical verdict (a goal's own ending moves to `goalOutcome`);
every command shares one exit-code table (`64` for usage and input errors) and prints a human
summary unless you pass `--json`; and a run that proved nothing (too little coverage, a vacuous
check, a starved host, an app that stopped answering) is `inconclusive`, never `clean`. Goal
runs give honest reasons, detect success mid-run and answer find-out questions only from what
the page shows; adversarial, coverage/exploratory and feature missions stop wandering and stop
under-reporting; an HTTP 5xx is a defect in every strategy, while a state flagged only by Jev's
judgment is advisory; declared invariants, backend-log correlation and route-template fixes cut
false positives and false negatives; usability findings are grounded and grouped (still a
preview); verify-fix, a finding ledger, regression capture and a `check`/`diff`/`report` trio
harden CI use; multi-run voting, persona matrices and multi-actor missions add reliability and
RBAC coverage; and build identity, usage/cost accounting, host-health sampling, mission fixtures,
bounded runs and the kill switch land end to end. A demo layer on top lets you watch, record and
narrate runs (headed mode, video, screenshots, `journey demo`, `demo "<aspect>"`), gives Journeys
intent and environments, attaches captioned evidence to defects, and brings the CLI and MCP to
full parity.

### Result contract and CLI

- An app that freezes during a run is recognised in every strategy: before a hang or no-progress stop becomes a finding or is blamed on the host, the run re-requests the page's own path once (no query, no cookies, authorized origins only, 10 s). No response or a refused connection ends the run `inconclusive` with `failure.kind: "target-unresponsive"`, which outranks host starvation — goal and usability runs included ([#230](https://github.com/matt-cochran/jevitate/issues/230)).
- An unreachable target fails fast: a TCP pre-flight before the first navigation (3 s on loopback, 10 s otherwise) ends the run `inconclusive` (`target-unreachable`) in seconds instead of waiting out navigation timeouts, and `verify-fix` shows the real cause (e.g. `ERR_CONNECTION_REFUSED`). A start page that only times out on a starved host, while a fresh request for it still answers, is `degraded-environment` with a `page-load-timeout` entry instead ([#213](https://github.com/matt-cochran/jevitate/issues/213), [#230](https://github.com/matt-cochran/jevitate/issues/230)).
- More refusals exit 64 instead of running or exiting 0: an unknown `--strategy` (before any other message), `--real` together with `--fake-ai`, an invalid URL, `profile status <unknown>` (`E_PROFILE_UNKNOWN`), `regression capture --id` over an existing regression without `--force` (`E_REGRESSION_EXISTS`), `regression capture` of a hard-signal finding (it points at the ledger instead), and an unknown `report --target` ([#213](https://github.com/matt-cochran/jevitate/issues/213), [#230](https://github.com/matt-cochran/jevitate/issues/230)).
- Human output polish: aligned columns, a truthful `check` headline with FAILED reasons, results labelled "result", a cost line for runs with 0 model calls, a UX summary line with counts that add up, a `SCOPE` line on coverage and exploratory runs, a feature run naming the controls it refused, "no action was taken" saying why and how, a failing `valueEquals` showing the value it read, `init --dry-run` saying "would", a `--help` description on every command, `next:` hints that keep the `--dir`/`--result` you passed, a `--repeat` headline that leads with a failed goal's verdict, and no EPIPE crash when output is piped into `head` ([#213](https://github.com/matt-cochran/jevitate/issues/213), [#230](https://github.com/matt-cochran/jevitate/issues/230)).
- `jevitate init` never prompts without a TTY: it completes, warns `keys: <feature> not configured — set … or run \`jevitate ai setup <feature>\``, and exits 0 ([#230](https://github.com/matt-cochran/jevitate/issues/230)).
- `--fake-ai` (suite `ai: "fake"`) answers every question kind. A fake-AI goal item in `check` never gates as FAILED on a goal-only ending (it is reported `inconclusive`, "use --real to gate on this goal"), while hard signals still gate ([#213](https://github.com/matt-cochran/jevitate/issues/213)).

- One versioned result schema across strategies: every goal, coverage, exploratory, adversarial, feature and usability result carries `schemaVersion: 1`, `strategy`, `missionOutcome`, `exitCode`, `defects`, `hangs`, `recordingPaths` (always an array), `transcriptPath`, `resultPath`, `target` and `engine`, filled the same way by every strategy and exported as `MissionResultSchema`/`PersistedMissionResultSchema`/`MissionResultCore` (see `docs/results.md`). `defects` holds every defect, `server-log` ones included. `serverLogDefects`, `recordingPath`, `usage.usd` and `usage.jevPriceSource` are deprecated aliases, still written in 0.2.0 and removed in the next minor ([#195](https://github.com/matt-cochran/jevitate/issues/195)).
- A goal run's `missionOutcome` is always the canonical verdict (`clean`, `defects-found`, `inconclusive`, `crashed`, `hang`, `intermittent`), folded in one place (`GOAL_OUTCOME_FOLD` in `@jevitate/domain`); the goal's own ending (`succeeded`, `failed`, `exhausted`, `blocked`, …) moves to a new `goalOutcome` field on every goal result (`outcome` still holds the same word). The persisted result, MCP `get_mission_result`, a `check` goal item, a queued mission's record, `report`, multi-run results and the human summary all follow it; a result written before this still reads, its goal word folded the same way ([#217](https://github.com/matt-cochran/jevitate/issues/217)).
- A new goal outcome, `failed` (exit 1, folds onto `defects-found`): the model said `done` but an independent success check then failed, with `failure.kind: "success-check-failed"` naming the check. `blocked` now only means the loop gave up, and a goal whose model kept proposing `done` until code stopped accepting it shows `stop: "done"` ([#209](https://github.com/matt-cochran/jevitate/issues/209), [#217](https://github.com/matt-cochran/jevitate/issues/217)).
- An HTTP 5xx from the app's own origins is an `http-5xx` defect in every strategy (goal, feature, coverage/exploratory, usability as well as adversarial), with the adversarial fingerprint (endpoint pattern + status) so `verify-fix` replays it the same way. A goal whose checks held but whose run hit a 5xx ends `defects-found` (exit 1), with `reason` naming the request (`PUT /demo/api/profile → 500`); an adversarial start page that answers 5xx is an `http-5xx` defect instead of an inconclusive "not rendered"; a third-party origin's 5xx is never the app's defect; in a usability run the defect is `advisory: true` ([#208](https://github.com/matt-cochran/jevitate/issues/208)).
- A state flagged only by Jev's judgment (`judgment-flagged-state`) carries `advisory: true`: it keeps its repro Recording for `verify-fix` but never sets `missionOutcome` or the exit code. A run is `defects-found` only when an independent code oracle confirms a defect (an HTTP 5xx, a horizontal overflow, a declared invariant, a server-log defect) ([#214](https://github.com/matt-cochran/jevitate/issues/214)).
- A coverage run's frontier defects (`horizontal-overflow`, `judgment-flagged-state`) are also in top-level `defects`, each with a `fingerprint` and `kind` ([#209](https://github.com/matt-cochran/jevitate/issues/209)).
- A starved host is told apart from app findings: every run samples the host (the browser pool's admission thresholds, load average per core, the driver's event-loop lag, the render trend against the run's own baseline) and every result carries `hostHealth` and `environmentDegraded`. A hang, click timeout or no-progress stop met while the host was starved is listed there as advisory, never as a defect or hang; a run most of whose steps ran starved is `inconclusive` with `failure.kind: "degraded-environment"`. `JEVITATE_HOST_STARVATION=off` keeps the sampling but disables the attribution ([#203](https://github.com/matt-cochran/jevitate/issues/203)).
- An app that stops answering navigation mid-run (its server froze or went away) ends `inconclusive` with `failure.kind: "target-unresponsive"` and a plain reason naming the path — no stack trace, never `crashed`, and no false main-thread hang ([#226](https://github.com/matt-cochran/jevitate/issues/226)).
- One exit-code table for every command, documented once in `docs/outcomes.md` "Exit codes": `0` ok · `1` defects (defects found, a gating finding, still reproduces) · `2` inconclusive (the run or command could not finish its work) · `3` hang · `4` intermittent · `64` usage/input error, where nothing ran · `130`/`143` killed. Usage errors (a bad flag or argument, an unknown option, an unreadable input file, an unknown id, a target outside the allowlist) exit `64` on every command; numeric flags are checked while the command line is parsed (`--max-actions abc`, `--replays 0`) ([#210](https://github.com/matt-cochran/jevitate/issues/210), [#218](https://github.com/matt-cochran/jevitate/issues/218)).
- Without `--json`, every command prints a human summary: `explore` (every strategy) shows the verdict, counts, each defect and hang with its fingerprint, the result file and a `next:` step, a goal leads with its own verdict (`GOAL <goalOutcome> (stop: …)`), and a find-out answer prints as `ANSWER <text> (from page text on <path> | from form field "<name>" on <path>)`. `verify-fix`, `ledger`, `check`, `regression capture|run` and `baseline tag|list|show` print human text too, `journey list`/`source list` say "no … yet", and `init` reports each feature as `ready — n/n configured`. With `--json`, stdout is exactly the `{v, ok, data | error}` envelope, unchanged ([#210](https://github.com/matt-cochran/jevitate/issues/210), [#216](https://github.com/matt-cochran/jevitate/issues/216), [#227](https://github.com/matt-cochran/jevitate/issues/227)).
- Every refusal is `error <CODE>: <message>` on stderr with nothing on stdout (commands such as `journey run`, `ux`, `regression`, `diff`, `baseline`, `report`, `site`, `mission` and `mcp` used to print the JSON envelope). With `--json`, a command line refused while parsing prints an envelope coded `E_<COMMAND>_ARGS`. A test walks every registered command's refusal paths so a new command cannot regress ([#218](https://github.com/matt-cochran/jevitate/issues/218), [#227](https://github.com/matt-cochran/jevitate/issues/227)).
- `--success`, `--success-when` and `--allow-vacuous-checks` are refused (exit 64, `E_EXPLORE_ARGS`) with `--strategy coverage|exploratory|adversarial` and `--feature`, instead of being silently ignored ([#225](https://github.com/matt-cochran/jevitate/issues/225)).
- Coverage and exploratory results name the strategy that ran (`strategy: "coverage" | "exploratory"`) ([#191](https://github.com/matt-cochran/jevitate/pull/191)).

### Goal missions and success checks

- A goal mission that fails now always states a concrete reason instead of a generic one, and a missing text target reports a clean "no" instead of crashing ([#70](https://github.com/matt-cochran/jevitate/pull/70)).
- Success checks gained `reloadThen` (reload first, so it proves the change persisted) and network-based `requestMade`/`responseStatus` checks ([#64](https://github.com/matt-cochran/jevitate/issues/64), [#65](https://github.com/matt-cochran/jevitate/issues/65), [#68](https://github.com/matt-cochran/jevitate/issues/68), [#69](https://github.com/matt-cochran/jevitate/pull/69)).
- Conversational pages are now handled directly — type-then-send, awaiting a reply before acting, a grounded "done", and options-aware `select` ([#67](https://github.com/matt-cochran/jevitate/pull/67)).
- The `explore --fixture <path>` upload op attaches a local file to a file input, including hidden `<input type=file>` controls, with deterministic replay ([#57](https://github.com/matt-cochran/jevitate/pull/57)).
- Every mission's action decisions, render-wait, occlusion handling and transcripts now share one engine path, improving reliability across all strategies ([#63](https://github.com/matt-cochran/jevitate/pull/63)).
- A goal mission blind to inline validation errors no longer wait-loops, mid-run transient success (a one-time secret modal or toast) now counts with `--success-when held`, and a generic "blocked/exhausted" reason now names what actually blocked it ([#79](https://github.com/matt-cochran/jevitate/issues/79), [#80](https://github.com/matt-cochran/jevitate/issues/80), [#84](https://github.com/matt-cochran/jevitate/issues/84), [#106](https://github.com/matt-cochran/jevitate/pull/106)).
- A done-recognition regression is fixed; find-out/understand-style goals now end with a grounded `report(answer)` op and no longer need a dummy `--success` to pass, and a failed run's "last blocker" reason now names the actual offending field, with a near-miss hint added for `requestMade` checks that almost matched ([#91](https://github.com/matt-cochran/jevitate/issues/91), [#101](https://github.com/matt-cochran/jevitate/issues/101), [#107](https://github.com/matt-cochran/jevitate/pull/107), [#130](https://github.com/matt-cochran/jevitate/issues/130)).
- `scroll_down`/`scroll_up` no longer misreport "page did not move" when it did, `--secret-field` values are now actually typed into a signup form instead of skipped, and `textIncludes` success checks are no longer thrown off by a page's own CSS `text-transform` ([#109](https://github.com/matt-cochran/jevitate/issues/109), [#111](https://github.com/matt-cochran/jevitate/issues/111), [#113](https://github.com/matt-cochran/jevitate/issues/113)).
- Conversational goals now detect being stuck instead of looping for 30 minutes on repetitive acknowledgements and will take a visibly offered goal CTA; "add another" flows no longer silently reuse the first item's values for the second, and retyping the same value now correctly counts as a real change for the repeat guard ([#122](https://github.com/matt-cochran/jevitate/issues/122), [#123](https://github.com/matt-cochran/jevitate/issues/123)).
- Find-out goals (no `--success`) are read-only by default: code refuses write-flow controls and blocks the write requests an action fires, while the app's background writes and auth refreshes still pass; `--allow-writes` lifts the guard and `--allow-write <glob>` exempts a path ([#158](https://github.com/matt-cochran/jevitate/issues/158)).
- `--success-when held` counts a check only once it changes from not holding to holding (a check already true on the start page is failed as vacuous, with a warning), and the run ends as soon as every check has held instead of acting on ([#174](https://github.com/matt-cochran/jevitate/issues/174)).
- A find-out answer's grounding counts only free-standing figures, so `2FA` or `v2` no longer read as stated numbers ([#157](https://github.com/matt-cochran/jevitate/issues/157)).
- A scroll that moved the page now counts as progress, and a run gets one last turn before a no-progress stop, so a find-out goal no longer stops `blocked` with the answer further down the page ([#172](https://github.com/matt-cochran/jevitate/issues/172)).
- `type` can now edit inside `contenteditable` regions (placing the caret, selecting a range) instead of always replacing the whole element's content, and new `--success`/invariant assertion kinds (`style`, `inViewport`, `box`, `overlaps`, `attr`, `flashed`) read computed style, viewport visibility and transient visual state for editors, heat maps and minimaps ([#148](https://github.com/matt-cochran/jevitate/issues/148)).
- "two-factor", "second factor" or "2-step" in a goal no longer switch on add-another mode (which rejected a retyped email and invented new ones); a reload undoes the last submit's used values ([#184](https://github.com/matt-cochran/jevitate/issues/184)).
- A field's own label or placeholder ("Edit block text") is never typed as its value, and a literal given with `exactly:` is typed verbatim ([#185](https://github.com/matt-cochran/jevitate/issues/185)).
- Same-named controls (a trigger and its confirm, "Analyze" / "Analyze") are offered with their named dialog and position, so a confirm dialog can be confirmed ([#182](https://github.com/matt-cochran/jevitate/issues/182)).
- In an add-another flow, returning to a state already gone through (the second item's one-time dialog) reminds the model which steps followed it ([#188](https://github.com/matt-cochran/jevitate/issues/188)).
- A success check that already held before the run's first action fails as vacuous, in both `final` and `held` modes: a page or `reloadThen` check that held on the seed page and never stopped holding, or a `requestMade`/`responseStatus` matched only by a page-load or polling request (network checks now count only requests sent after the first action). `checkWarnings` names it (`check '<spec>' held at step 0, before any action — it cannot verify the goal`); a run whose only failing checks are vacuous is `inconclusive` with `failure.kind: "vacuous-check"`; `--allow-vacuous-checks` (suite: `allowVacuousChecks`) downgrades it to a warning ([#202](https://github.com/matt-cochran/jevitate/issues/202), [#209](https://github.com/matt-cochran/jevitate/issues/209)).
- While a check is still pending (a `reloadThen`, or one holding since before any action), the transcript records the model's `done` as "accepted provisionally" ([#209](https://github.com/matt-cochran/jevitate/issues/209)).
- Find-out goals answer from ordinary page text and form values: a read-only find-out decision carries the page's visible text (redacted, bounded), a non-secret control value can ground an answer (never a password, one-time-code or bound secret field), and evidence records `source: "page-text"` or `"control-value"`. A model `blocked` on such a goal first gets one grounded report attempt on that page state; a run that found no answer ends "answer not found (pages seen: …)", and a literal "null" answer counts as no answer ([#207](https://github.com/matt-cochran/jevitate/issues/207)).
- A find-out answer must answer the question: a quote that is only an action or label name (a button, a field's label, a nav/header/footer or repeated link) or that sits on an error page (HTTP 4xx/5xx, or a not-found / 404 / error heading or title) is rejected, and the run ends "answer not found". An independent Jev check ("does this quote answer the goal's question?") can veto a grounded answer but never approve one. A `<textarea>` value or contenteditable text grounds an answer like an input's value ([#223](https://github.com/matt-cochran/jevitate/issues/223)).
- A goal asking for an item's title or name treats the page's main heading or document title as it; when the answer generator finds nothing and an `h1` or `<title>` exists, it gets one retry with that hint (grounding unchanged) ([#216](https://github.com/matt-cochran/jevitate/issues/216)).
- A goal that asks about a reply is grounded only on text that appeared after the first send (minus the run's own messages), waiting out `--reply-wait-ms` first; with no new message the report is rejected as "no reply observed" ([#200](https://github.com/matt-cochran/jevitate/issues/200)).
- Perception sees ARIA widgets (`option`, `menuitem*`, `tab`, `radio`, `switch`, `treeitem`), and a page with more than 255 candidate controls is bounded for the judgment (what the last action opened and what the goal names rank first; the model is told how many were omitted); a "too many choices" refusal is retried within its limit instead of ending the run ([#192](https://github.com/matt-cochran/jevitate/issues/192)).
- The read-only guard lets an off-site write through only when its origin is outside `--allow`, it carries no API credentials (`Authorization`, `apikey`, `x-api-key`, …) and the page never sent credentials to that origin during the run — so a payment provider's telemetry beacon passes while a Supabase, Firebase or API Gateway backend stays blocked. Third-party writes are listed with `thirdParty: true`, a refused request names its origin, and an `--allow-write` glob can be origin-qualified ([#194](https://github.com/matt-cochran/jevitate/issues/194)).
- Find-out answering holds up with real models: an answer Jev vetoed stays rejected for the rest of the run (re-reporting the same answer on the same quotes is refused by code, Jev is still veto-only); the heading/title hint is given only for a single-item goal ("the title of this item"), never for a list or ordinal goal ("the first item") and never when the heading names the list; a claim is accepted when the answer text itself is contained in its grounded quote, however the claim is worded; and table cell breaks are kept, so a cell is no longer merged into its neighbour ([#229](https://github.com/matt-cochran/jevitate/issues/229)).
- A bare, lowercase, syntactically valid CSS selector (`visible:body`, `textIncludes:main h1|Welcome`, `visible:ul > li`) is accepted as a descriptor; any other bare descriptor is refused with a hint naming `css=`, `label=`, `testId=`, `role=` and `text=`, never guessed at. A failing `valueEquals` shows the value it read ([#213](https://github.com/matt-cochran/jevitate/issues/213)).

### Authenticated apps and secrets

- `--secret-field '<descriptor>=env:VAR'` binds a login or signup field to an environment variable so code types the secret into it (the model only sees `«secret:VAR»`; `--secret` still only redacts), and `--totp` computes a 6-digit code locally from a base32 seed for MFA/TOTP signup and login goals — the seed never reaches a model or disk ([#72](https://github.com/matt-cochran/jevitate/issues/72), [#106](https://github.com/matt-cochran/jevitate/pull/106)).
- `explore --storage-state` starts a session already authenticated as a deterministic login pre-step ([#62](https://github.com/matt-cochran/jevitate/pull/62)).
- Registered secrets are now scrubbed from Recording labels, route URLs, paths, intent and goal text — with a per-run canary test proving the run stays clean across label, goal, sensitive URL params and revealed password fields ([#58](https://github.com/matt-cochran/jevitate/pull/58)).
- Declared read-only invariant probes can now authenticate from the run's own session (a bearer token from localStorage, or a `--secret-field` binding), and authored Journeys now bake their `--success` assertion in automatically at authoring time, with `journey run`, `load run` and MCP `run_journey` all gaining `--storage-state`/`metadata.requiresAuth` so an authenticated Journey can actually start ([#118](https://github.com/matt-cochran/jevitate/issues/118), [#135](https://github.com/matt-cochran/jevitate/issues/135)).
- A lost `--storage-state` session (silently redirected to `/login`) is now detected instead of exploring logged out and reporting `clean`, and `--save-storage-state <file>` writes the session back after a run, for apps that rotate refresh tokens ([#82](https://github.com/matt-cochran/jevitate/issues/82), [#106](https://github.com/matt-cochran/jevitate/pull/106)).
- `--save-storage-state` now writes the session even when a run crashes or is killed, falling back to the last state captured while still logged in and never overwriting a good file with a logged-out one ([#159](https://github.com/matt-cochran/jevitate/issues/159)).
- Queued missions can run authenticated: `~/.jevitate/targets.json` (or `mission target add|update --storage-state/--save-storage-state/--secret-field`) declares a storage state, a rotating write-back and env-sourced secret fields per origin, never an MCP argument ([#175](https://github.com/matt-cochran/jevitate/issues/175)).
- A fixture step can use `${secretField.VAR}` in its body or headers to log in to an app that keeps its token in memory; the value is refused in a URL and never recorded ([#166](https://github.com/matt-cochran/jevitate/issues/166)).
- `jevitate check` now runs Journey items from the target's storage state and fixtures, and a suite target can declare `secretFields` and `fixtures` for its goals ([#170](https://github.com/matt-cochran/jevitate/issues/170)).
- A probe-only observer actor reads its `authFrom.localStorage` token from its storageState file, so it no longer fails with "auth token unavailable" ([#173](https://github.com/matt-cochran/jevitate/issues/173)).
- Concurrent and sequential runs now get per-run isolation so they no longer share one tenant and open each other's created resources ([#99](https://github.com/matt-cochran/jevitate/issues/99), [#107](https://github.com/matt-cochran/jevitate/pull/107)).
- `--secret env:VAR` reads a redaction value from an environment variable, so it never appears in the process list or shell history; an unset variable is refused by name and no value is ever echoed. A literal `--secret` still works but prints a warning ([#195](https://github.com/matt-cochran/jevitate/issues/195)).

### Adversarial missions

- Adversarial missions now open forms behind a modal trigger and type into password fields, so signup and API-key forms actually get submitted, and a leaked browser-pool context on cleanup is fixed ([#64](https://github.com/matt-cochran/jevitate/issues/64), [#69](https://github.com/matt-cochran/jevitate/pull/69)).
- Adversarial missions no longer crash when a clicked control is replaced or detached mid-check, now pair each field with its own form/container instead of a sibling form's submit, stay type-safe on number inputs instead of repeatedly typing text into them, and cover chat composers as well as conventional forms ([#76](https://github.com/matt-cochran/jevitate/issues/76), [#77](https://github.com/matt-cochran/jevitate/issues/77), [#106](https://github.com/matt-cochran/jevitate/pull/106), [#121](https://github.com/matt-cochran/jevitate/issues/121)).
- Missions no longer click session-ending (Sign out), destructive (Delete, Revoke, Rotate) or paid (Buy, Run simulation, Generate, Send invite) controls by default — `--deny` adds a pattern and `--allow-destructive` opts back in ([#116](https://github.com/matt-cochran/jevitate/issues/116)).
- The paid-control classifier reads only short, verb-led button and link labels, so a chat question card or an option answer that merely mentions "pay" or "upgrade" is no longer refused, and a refused control is not offered again ([#168](https://github.com/matt-cochran/jevitate/issues/168)).
- A submit blocked by the browser's own form validation is recorded as "blocked by validation" instead of counted as submitted, so a run whose only submits were blocked is `inconclusive`, not `clean` ([#155](https://github.com/matt-cochran/jevitate/issues/155)).
- Adversarial strategies no longer target a visually hidden skip link ([#161](https://github.com/matt-cochran/jevitate/issues/161)).
- Adversarial runs record a submit that stays disabled once per disabled streak instead of once per episode, and never re-plan a form whose submit the run blacklisted ([#188](https://github.com/matt-cochran/jevitate/issues/188)).
- A disclosure that reveals a form (a modal trigger, a user menu) is followed in the same turn by the strategy's form episode, a submit that could not be attempted records why (`forms.blockedBy`: validation, disabled or denied), disclosures that showed no form are never reopened, content ranks before chrome, and with `exercise-controls` in the run a strategy with nothing to do exercises an unexercised control instead of reporting "no applicable action" ([#193](https://github.com/matt-cochran/jevitate/issues/193)).
- Hangs are checked only on in-scope pages (adversarial and coverage/exploratory); a hang on a departure page is an advisory note on the departure, never a finding ([#193](https://github.com/matt-cochran/jevitate/issues/193)).
- When every target control is refused by the safety policy, the run stops at once with the new stop `targets-refused` (`inconclusive`), reports `coverage.controls.refused`, and names the refused controls and the flags that permit them (`--allow-destructive`, removing a `--deny`, or `--paid`/`--deny` to reclassify) ([#209](https://github.com/matt-cochran/jevitate/issues/209)).

### Coverage, exploratory and feature missions

- Coverage and exploratory missions are now scoped to the start URL's route by default instead of roaming the whole app and burning budget on global chrome (nav bars, a hidden "Skip to content" link); `--scope app` or `--route` widens it back out ([#75](https://github.com/matt-cochran/jevitate/issues/75), [#89](https://github.com/matt-cochran/jevitate/issues/89), [#106](https://github.com/matt-cochran/jevitate/pull/106), [#107](https://github.com/matt-cochran/jevitate/pull/107)).
- `--feature` missions now require actually exercising the named capability to report `clean`; touching nothing but header chrome now reports `inconclusive` with an `insufficient-coverage` failure instead of a false `clean` ([#78](https://github.com/matt-cochran/jevitate/issues/78), [#106](https://github.com/matt-cochran/jevitate/pull/106)).
- Frontier/coverage missions no longer idle for 10+ minutes after an out-of-scope departure (e.g. clicking "Sign out" or "Home"), and "exploratory" and "coverage" strategies are no longer conflated with each other's budget ([#114](https://github.com/matt-cochran/jevitate/issues/114), [#115](https://github.com/matt-cochran/jevitate/issues/115)).
- Coverage and `--feature` missions exercise a toggle pair (Collapse/Expand, Show/Hide) once in each direction instead of oscillating on it ([#160](https://github.com/matt-cochran/jevitate/issues/160)).
- A control refused by the safety policy or `--deny` never enters the feature/coverage frontier: it is refused once at enqueue time, before any reset, and never costs an action ([#186](https://github.com/matt-cochran/jevitate/issues/186)).
- A reset whose seed loaded but whose path replay is slow or fails drops that one frontier item as stale instead of ending the run `scope-unreachable` ([#183](https://github.com/matt-cochran/jevitate/issues/183)).
- Feature missions report `usage` (zero calls, `priceSource: ["no model call"]`) instead of omitting it ([#188](https://github.com/matt-cochran/jevitate/issues/188)).
- `--feature` is scoped to the start URL's route by default (`<path>`, `<path>/`, `<path>/**`), the same default coverage/exploratory, adversarial and suite items use; `--route` globs replace it. The result and human output name the scope and its source (`route` or `start-url`), and a start URL no scope can be derived from is refused (exit 64) ([#224](https://github.com/matt-cochran/jevitate/issues/224)).
- Each frontier ending has one name: a frontier that emptied without proving anything (its actions timed out, or it exercised only global navigation or mostly failing controls) is `insufficient-coverage` as both `outcome` and `failure.kind` (`inconclusive`), and `exhausted` means the frontier was fully covered. Links in the page body count as coverage; only chrome links (`<nav>`/`<header>`/`<footer>`, or links repeated across pages) count as global navigation, and the shortfall message says how to reach `clean` ([#203](https://github.com/matt-cochran/jevitate/issues/203), [#209](https://github.com/matt-cochran/jevitate/issues/209)).
- A feature run whose every exercised control was unrelated to the feature (all `relevance=0`) is `inconclusive` (`insufficient-coverage`), and the result adds `coverage.relevantActionsExercised` and `coverage.featureWords` ([#209](https://github.com/matt-cochran/jevitate/issues/209)).
- Exploratory runs name their files `exploratory-*` (they were `coverage-*`); MCP result ids accept the new stem ([#213](https://github.com/matt-cochran/jevitate/issues/213)).
- A coverage click that timed out is retried once before it counts as a failed action, and the click timeout (default 5 s) can be raised with `JEVITATE_CLICK_TIMEOUT_MS` for a slow app or a loaded host ([#213](https://github.com/matt-cochran/jevitate/issues/213)).

### Invariants, oracles and signals

- App-declared invariants (DOM state, captured network, read-only probes run before/after each action) are now a first-class dispatch input and hard-signal defect source via `--invariants <file>` ([#86](https://github.com/matt-cochran/jevitate/issues/86), [#107](https://github.com/matt-cochran/jevitate/pull/107)).
- The hang oracle now dedupes by the offending DOM element rather than by route, so one global progressbar no longer files a separate "hang" per route visited ([#87](https://github.com/matt-cochran/jevitate/issues/87), [#107](https://github.com/matt-cochran/jevitate/pull/107)).
- The console-error oracle now correlates with the actual HTTP response status, so a 4xx-originated app log is no longer double-filed as its own defect ([#88](https://github.com/matt-cochran/jevitate/issues/88), [#107](https://github.com/matt-cochran/jevitate/pull/107)).
- Dynamic routes (`/decisions/<id>`, `/decisions/candidate-<uuid>`) are now templated so duplicate instances of the same route are no longer treated as distinct findings ([#95](https://github.com/matt-cochran/jevitate/issues/95), [#107](https://github.com/matt-cochran/jevitate/pull/107)).
- The repeat-guard and duplicate-write signal are now RPC-aware: gRPC-web/Connect read calls (`Get*`/`List*`) are no longer misclassified as duplicate writes, `--read-rpc <glob>` marks POST-based read RPCs, the guard is value-aware so only true repeats are flagged, and `--job-wait-ms` keeps waiting while the page shows a job in progress ([#92](https://github.com/matt-cochran/jevitate/issues/92), [#96](https://github.com/matt-cochran/jevitate/issues/96), [#107](https://github.com/matt-cochran/jevitate/pull/107), [#110](https://github.com/matt-cochran/jevitate/issues/110)).
- `number` reads in a `dom` observable handle a Unicode minus and ranges: `number: { "index": n }` picks one number and `number: "all"` reads them all as a list ([#156](https://github.com/matt-cochran/jevitate/issues/156)).
- `settle` re-polls only a violated `require`; an unknown result (an absent observable) is reported at once instead of stalling the action for the whole window ([#151](https://github.com/matt-cochran/jevitate/issues/151)).
- An invariant's `when.op` (and `capture.*.after.op`) with an unknown op name such as `navigate` is refused when the file loads, instead of silently never firing ([#176](https://github.com/matt-cochran/jevitate/issues/176)).
- A page settles only after a quiet window that starts at the action, and timers the action scheduled are awaited, so a deferred effect is attributed to the action that caused it ([#152](https://github.com/matt-cochran/jevitate/issues/152)).
- The hang oracle tells legitimate long-running work (a streaming response, a page showing acknowledged progress) from a hang, and hang replays wait for a lazily rendered target instead of calling it missing ([#153](https://github.com/matt-cochran/jevitate/issues/153), [#164](https://github.com/matt-cochran/jevitate/issues/164)).
- `--hang-replays 0` skips the replays and reports the hang unconfirmed instead of failing mid-run ([#154](https://github.com/matt-cochran/jevitate/issues/154)).
- `signal-inert-control` no longer flags a link whose href already resolves to the current URL (ignoring hash/trailing slash) or that carries `aria-current` ([#127](https://github.com/matt-cochran/jevitate/issues/127)).
- An unreachable start URL (`net::ERR_*`, refused connection, a timeout before any response) is now always attributed to configuration and ends the mission `inconclusive` — never `crashed`, never misattributed to Jevitate or the app under test, and no issue is auto-drafted from it ([#128](https://github.com/matt-cochran/jevitate/issues/128)).
- `never: { response: { url, status } }` (`status` an exact code or a class such as `"4xx"`) declares an app response the mission's own traffic must never produce, checked in every mission type with each matching request as evidence (method, redacted URL, status and the step it happened in) ([#195](https://github.com/matt-cochran/jevitate/issues/195), [#212](https://github.com/matt-cochran/jevitate/issues/212)).
- `jevitate invariants validate <files…>` checks invariant files with the real loader and no browser: errors give the exact path, an invalid file exits 1 and an unreadable one exits 64 ([#195](https://github.com/matt-cochran/jevitate/issues/195), [#218](https://github.com/matt-cochran/jevitate/issues/218)).
- Stopping a `cmd:` log source at the end of a run is no longer reported as the source failing; a source that exits on its own before the mission ends still is ([#199](https://github.com/matt-cochran/jevitate/issues/199)).
- Suite files and `invariants validate` report every problem at once, not only the first; an unknown HTTP method or a cross-origin `never.response` URL is refused, and a missing env ref names its `$.targets[…]` path ([#213](https://github.com/matt-cochran/jevitate/issues/213)).

### Usability review

- UX findings are now backed by an independent quality grader with a cross-app calibration harness, grounding findings in specifics rather than generic semantic-rubric heuristics ([#66](https://github.com/matt-cochran/jevitate/pull/66)).
- A false positive that flagged user-authored content as system jargon is fixed, and offline `jevitate ux` review no longer misses a dead end the live run caught ([#85](https://github.com/matt-cochran/jevitate/issues/85), [#106](https://github.com/matt-cochran/jevitate/pull/106)).
- Conversational reply-wait is now adaptive instead of a fixed 60-second default that missed slow replies, and usability mode always writes screenshots and a Recording ([#93](https://github.com/matt-cochran/jevitate/issues/93), [#98](https://github.com/matt-cochran/jevitate/issues/98), [#106](https://github.com/matt-cochran/jevitate/pull/106)).
- Usability findings now use transcript, network and error signals to surface real defects a run hit (a hung job, a duplicate paid launch, an exposed UUID, an inert control, a repeated error reply, a duplicate create, a 5xx submit, a URL mismatch) that a rubric-only grader used to miss ([#97](https://github.com/matt-cochran/jevitate/issues/97), [#107](https://github.com/matt-cochran/jevitate/pull/107)).
- Every quality grade is now shown by default instead of being silently suppressed, since the grader is still uncalibrated ([#133](https://github.com/matt-cochran/jevitate/issues/133)).
- The occlusion pre-check now catches controls behind an overlay, including sr-only inputs ([#90](https://github.com/matt-cochran/jevitate/issues/90)).
- Usability findings must now be grounded in observed journey friction, are ranked by impact with one finding per friction point, and offline `jevitate ux` review now reproduces exactly what the live run found via a saved evidence sidecar ([#131](https://github.com/matt-cochran/jevitate/issues/131), [#132](https://github.com/matt-cochran/jevitate/issues/132), [#134](https://github.com/matt-cochran/jevitate/issues/134)).
- A usability run stopped by a hang is now mapped through the hang/intermittent/inconclusive rule instead of always reporting `missionOutcome: clean` ([#126](https://github.com/matt-cochran/jevitate/issues/126)).
- UX quality findings are marked a **preview**. Findings on the same route and control are merged into one (the other rubric items kept as `contributing`, with their citations), and at most 5 are reported per page, highest-confidence first (`--max-findings-per-page`, `JEVITATE_UX_MAX_FINDINGS_PER_PAGE`, `ux.maxFindingsPerPage` in `config.json`, or a suite item's `maxFindingsPerPage`); the overflow is counted in `suppressed`, never dropped silently ([#198](https://github.com/matt-cochran/jevitate/issues/198)).
- A review whose job was never completed is `inconclusive` with `failure.kind: "job-incomplete"`; it used to be `clean` ([#209](https://github.com/matt-cochran/jevitate/issues/209)).
- Done-recognition is grounded in code: a sign-in-only goal is recognised as done when the run left the login page, no credential field or sign-in control remains and signed-in chrome shows (`sign-in-signals`) ([#188](https://github.com/matt-cochran/jevitate/issues/188)); a completed save is recognised when the submit's writes all finished 2xx, a success notice shows and the page still displays each saved value (`save-signals`; a 4xx/5xx save never counts, even when the page says "Saved"), and the judgment now sees non-secret form-field values ([#225](https://github.com/matt-cochran/jevitate/issues/225)).
- `--strategy usability` honours `--success` (and a usability suite mission's `success`/`successWhen`/`allowVacuousChecks`) as an independent completion check with a goal run's semantics: the vacuous rules apply, the verdict folds like a goal's (`goalOutcome`, `checks`, `checkWarnings`), a failed check is `defects-found` with `failure.kind: "success-check-failed"`, and the run stops as soon as the job is judged done but the check failed. It used to be silently ignored ([#225](https://github.com/matt-cochran/jevitate/issues/225)).
- Usability results also report `finalUrl`, `decisions` and `actions` ([#190](https://github.com/matt-cochran/jevitate/pull/190)).
- A usability job whose completion code verified (its `--success` checks held, or save or sign-in signals proved `done`) stays `clean` on a starved host; only an ending the model alone judged is downgraded to `degraded-environment` ([#213](https://github.com/matt-cochran/jevitate/issues/213)).

### Verification, regression, CI and reporting

- `verify-fix` now replays a defect 3 times by default (previously effectively once) and reports a new `intermittent` verdict when a signal fires on some but not all replays, instead of misreporting a flaky defect as `fixed` after one lucky replay ([#74](https://github.com/matt-cochran/jevitate/issues/74), [#106](https://github.com/matt-cochran/jevitate/pull/106)).
- `regression capture` no longer treats a passing step as a "reproduces" oracle, closing a vacuous-artifact gap ([#81](https://github.com/matt-cochran/jevitate/issues/81), [#106](https://github.com/matt-cochran/jevitate/pull/106)).
- `regression capture` now accepts invariant-defect and network/response-check (`responseStatus`, `reloadThen`) failures as valid oracles, and never uses the engine's own "repeated side effect refused" guard as the oracle, since that guard can never fail on replay; it also takes `--storage-state`, and the new `jevitate regression run <id>` replays a committed regression and reports `reproduces` or `fixed` ([#119](https://github.com/matt-cochran/jevitate/issues/119), [#129](https://github.com/matt-cochran/jevitate/issues/129)).
- `jevitate check --suite <file>` runs promoted Journeys, invariant sets, goals, missions and `verify-fix` re-checks under a total action/time/usd budget as a CI gate — fails closed on budget overrun, exits non-zero on any hard failure, and writes JUnit XML and SARIF (for GitHub Actions PR annotation) alongside the JSON envelope ([#137](https://github.com/matt-cochran/jevitate/issues/137)).
- `jevitate diff <runA> <runB>` (or `--baseline`) classifies findings as new, resolved, still-present or flaky between two runs on the same target, matched by stable keys (rubric/signal, route template, control); `jevitate baseline tag` names a baseline, and `check --changed-routes` runs only the Journeys and goals a change touches ([#138](https://github.com/matt-cochran/jevitate/issues/138)).
- `diff` and `report --baseline` compare a finding only across runs that could have observed it (same mode, target and mission settings, and the finding's route reached), so realistic run sets no longer come out mostly flaky; `report --dir` also reads subdirectories ([#171](https://github.com/matt-cochran/jevitate/issues/171)).
- `jevitate report --target <t> [--since <run>]` produces one consolidated, deduped defect list (markdown and JSON) across every mode (goal, adversarial, usability, invariants, verify-fix) for a target and build, each with occurrence counts, evidence references and its verify-fix reproduction command ([#139](https://github.com/matt-cochran/jevitate/issues/139)).
- `regression run` envelopes carry `engine`, and route templating folds dotted hex ids (`ws.1697a048…`) into `:id` ([#188](https://github.com/matt-cochran/jevitate/issues/188)).
- `check` suites accept `viewport`/`device` (per target, overridable per item) and the `exploratory` mission strategy.
- A finding ledger: `jevitate ledger add <result> <fp> [--ticket X]` stores what `verify-fix` needs to re-check a finding in the committed regressions store (`.jevitate/regressions/ledger/<fp>.json`), `jevitate ledger verify [fp...]` re-checks every entry (or the named ones) and `jevitate ledger list` shows them. `jevitate verify-fix <fp>` now works from a fingerprint alone, replaying the ledger entry when no `--result` is given. Entries hold only redacted repro material — never a storage state or its path — and `ledger add --secret` refuses an entry that would contain a named value ([#195](https://github.com/matt-cochran/jevitate/issues/195)).
- `ledger verify` that matched no entries says nothing was verified and exits 2, never a vacuous 0 ([#227](https://github.com/matt-cochran/jevitate/issues/227)).
- `check` suite items take every `explore` option (targets set the defaults, items override them; a test fails when a flag is left out), can set their own storage state, fan personas out per item, and reference secrets only as `env:` refs ([#195](https://github.com/matt-cochran/jevitate/issues/195)).
- `check` refuses up front (exit 64) a suite item whose start URL is off its target's allowlist, and a `verifyFix` item whose fingerprint is not in its result; both used to fail at runtime as an errored item (exit 2) ([#218](https://github.com/matt-cochran/jevitate/issues/218)).
- Findings extraction (`report`, `diff`, baselines, `check`) reads a result's strategy from its content (`strategy`, or content markers for older results), never from its filename, so a renamed baseline result gives the right verdict ([#211](https://github.com/matt-cochran/jevitate/issues/211)).
- A bare `jevitate report` or `diff` is scoped to the current project (the directory holding the repo's `.jevitate/`, else the git root, else the working directory): its own `.jevitate/logs/` plus every run recorded for it in a per-user run index, `~/.jevitate/run-index.jsonl` (one `{project, path}` line per persisted result, so runs written to an `--out` dir are included; `JEVITATE_RUN_INDEX=off` stops recording). An unknown `--target` is refused (exit 64) with the known targets listed ([#213](https://github.com/matt-cochran/jevitate/issues/213)).
- `check` gives `verify-fix` items unique JUnit names and refuses duplicates ([#213](https://github.com/matt-cochran/jevitate/issues/213)).

### Multi-run, personas and actors

- `--repeat N --min-agreement k` runs a mission N times sequentially, one after another in a fresh context, keeps only findings seen in at least k runs, reports each finding's stability rate, and labels under-threshold findings `flaky` ([#141](https://github.com/matt-cochran/jevitate/issues/141)).
- `--persona <name=storageState>` (repeatable, or a `--personas` file) runs the same mission once per persona/role and diffs outcomes, requests, response statuses and visible controls per persona to catch RBAC defects — a role able to do what it shouldn't, or blocked from what it should have ([#143](https://github.com/matt-cochran/jevitate/issues/143)).
- Missions can now run with two or more actors, each with its own browser context and `--storage-state`; a mission can declare cross-actor invariants so that after actor A creates or touches a resource, code checks from actor B's own session that it is not listed, not openable by URL, and returns NotFound to a read probe — a violation is a hard-signal defect ([#147](https://github.com/matt-cochran/jevitate/issues/147)).
- Multi-run results carry the canonical `missionOutcome`, `goalOutcome` and `engine`, votes are counted over canonical outcomes, and the summary shows a canonical headline, per-run reasons, the persona diff and the `ANSWER` line ([#226](https://github.com/matt-cochran/jevitate/issues/226)).
- A broken or unfinished run makes a multi-run result `inconclusive`, never `intermittent`, and SIGINT/SIGTERM still write the multi-run summary and exit 130/143 ([#220](https://github.com/matt-cochran/jevitate/issues/220)).
- A persona whose `--storage-state` session was not honoured is flagged (`sessionLost`, a `WARNING` line), and a persona whose runs never observed the app is left out of the persona diff (`diff.notCompared`) instead of reading as an access difference ([#213](https://github.com/matt-cochran/jevitate/issues/213), [#230](https://github.com/matt-cochran/jevitate/issues/230)).

### MCP and coding agents

- `queue_exploration`'s returned `missionId` can now actually be read back by `get_mission_result` (previously ids didn't round-trip and only `adversarial`/`coverage` id stems were accepted), and `jevitate mission run` now drains the queue end to end, with `--api-origin` on mission targets for an app's separate API origin ([#112](https://github.com/matt-cochran/jevitate/issues/112), [#117](https://github.com/matt-cochran/jevitate/issues/117)).
- The MCP tool surface gained `get_mission_result` (read back a queued mission's outcome: `status` is the result's canonical `missionOutcome`, and a goal run's own `succeeded`/`failed`/`exhausted`/`blocked` comes back beside it as `goalOutcome`) and `verify_fix` (replay a defect's repro over MCP) ([#217](https://github.com/matt-cochran/jevitate/issues/217)).

### Operations (build identity, usage/cost, kill switch, backend logs, fixtures, budgets, emulation)

- Every result, Recording, envelope and version-reporting surface now stamps the same `{version, commit, builtAt}` build identity, so evidence can be tied to an exact build — previously `--version` stayed `0.1.0` across rebuilds and the MCP/health surfaces hard-coded `0.0.0` ([#83](https://github.com/matt-cochran/jevitate/issues/83), [#112](https://github.com/matt-cochran/jevitate/issues/112)).
- A run killed by SIGTERM or an external timeout now always flushes a report instead of sometimes writing nothing, and the kill switch is scoped so it flushes every armed mission, not just one ([#94](https://github.com/matt-cochran/jevitate/issues/94)).
- A killed-run result now carries the real step count, correct `transcriptPath`, `engine` and usage-so-far instead of a wrong "after 0 steps", a dangling path, or an empty envelope ([#120](https://github.com/matt-cochran/jevitate/issues/120)).
- The run envelope now reports `usage` (Jev judgments, generation tokens and calls) on `--real` runs, previously reported as nothing even though both were billed ([#100](https://github.com/matt-cochran/jevitate/issues/100), [#107](https://github.com/matt-cochran/jevitate/pull/107)).
- `usage.usd` split into `{jevUsd, generationUsd, totalUsd}` with a labelled price source and a `priced` flag, since Jev-judgment cost (roughly 2.4 calls per usability step) was previously excluded from the reported total entirely ([#136](https://github.com/matt-cochran/jevitate/issues/136)).
- `usage` now reports the full run cost by default: Jev judgments are priced from a dated built-in price table (or your configured prices), `priced` is `partial` when any call could not be priced, a `<run>.usage.json` lists every call, and totals appear in multi-run, `check` and `report` results with a one-line cost summary on stderr ([#163](https://github.com/matt-cochran/jevitate/issues/163)).
- Jevitate can now tail operator-declared backend log sources (`docker:<container>`, `file:<path>`, `cmd:<streaming command>`) during a mission via `--log-source`, correlate lines to the step executing at the time, attach matched lines as evidence, and optionally promote matching lines to a hard-signal `server-log` defect via `--log-defect` ([#142](https://github.com/matt-cochran/jevitate/issues/142)).
- Backend log correlation reads .NET console, .NET JSON and Serilog lines and Rust `tracing` JSON messages, names the last step's server error in a `blocked`/`exhausted`/`inconclusive` reason, templates a server-log defect's route, and gains `--log-ignore` for known-noise lines and `--log-quiet-ok` for a source that is legitimately silent ([#165](https://github.com/matt-cochran/jevitate/issues/165), [#169](https://github.com/matt-cochran/jevitate/issues/169)).
- Declarative `fixtures.json` or operator-declared `--before`/`--after` hooks now seed and reset app state before a mission and before every verify-fix/hang replay, so exploratory runs stop polluting shared data that breaks later runs' reproducibility ([#140](https://github.com/matt-cochran/jevitate/issues/140), [#144](https://github.com/matt-cochran/jevitate/issues/144)).
- Live Jev judgment is now wired to the real `@typesafe-ai/sdk` v0.6 API for `--real` runs, `jevitate` now reads the credentials file `init`/`ai setup` actually write, `--browser-executable`/`--browser-channel`/`--browser-arg` let a run launch a different Chromium binary/channel or extra switches, and browser contexts now come from a shared, admission-controlled browser pool instead of one throwaway profile dir per run ([#57](https://github.com/matt-cochran/jevitate/pull/57), [#59](https://github.com/matt-cochran/jevitate/pull/59), [#60](https://github.com/matt-cochran/jevitate/pull/60), [#61](https://github.com/matt-cochran/jevitate/pull/61)).
- `--viewport <W>x<H>` and `--device "<name>"` (mutually exclusive) emulate a mobile or custom viewport on `explore` (every strategy, including usability), `journey run`, `load run`, `source run`, `verify-fix`, `regression capture`/`regression run` and MCP `queue_exploration`; the emulation used is recorded on the Recording so a defect found at 375px is replayed at the same size, not silently "verified fixed" at desktop width. A built-in horizontal-overflow hard signal (pure DOM geometry, never a model judgment), attributed to the offending element, runs by default whenever the emulated viewport is narrower than 1024px (or always via `--check-overflow`), as a defect in coverage/exploratory/adversarial runs and a signal finding in usability ([#149](https://github.com/matt-cochran/jevitate/issues/149)).
- A `budget` key in the same `--invariants` file can cap cumulative spend against an app-declared observable (e.g. a credits balance); crossing it stops the mission cleanly via `stop: "budget"` (folded into the `inconclusive` outcome, never `clean` and never `crashed`), with an optional pre-action guard that refuses an action whose estimated cost would cross what remains of the budget. Applies to every mission type, including adversarial and the usability review (which reads only the budget part of the file) ([#150](https://github.com/matt-cochran/jevitate/issues/150)).
- The goal and coverage `--json` envelopes and `result.json` carry the `budget` trajectory, a hang included ([#180](https://github.com/matt-cochran/jevitate/issues/180)).
- `--paid <pattern>` (and `safety.paid` in targets.json) declares an app's own paid controls: the budget guard sees them, hang replays never repeat them, and a goal that asks for one may still click it. A hang replay is also withheld when the run's own `sideEffects` show the step sending a write ([#181](https://github.com/matt-cochran/jevitate/issues/181)).
- `${setup.x}` binds into `--invariants` (probe paths, capture routes, `deniedAs.open`), origin-fixed; the `--url` origin refusal names the fix ([#187](https://github.com/matt-cochran/jevitate/issues/187)).
- A repo's own `.jevitate/` (created by `jevitate init` at the git root) holds Journeys, regressions, baselines and dated `logs/`; `~/.jevitate` keeps secrets and machine state. Its `.gitignore` keeps logs and any secret or machine-local file out of git, and `init` only ever adds missing lines.
- Run output is pruned: runs older than 14 days are deleted, but the newest 50 are always kept (`config.json` `logs.ttlDays`/`logs.keepLatest`; `jevitate logs prune`).
- Queued missions and `check` items now follow the operator's `targets.json` (safety, settle, hangs, log sources) exactly as CLI runs do; a queued invariants spec may not use `authFrom.secret`.
- A mission left `running` by a drain that died hard is recorded `failed` by the next drain, never re-run.
- The `--browser-*` launch flags are on every browser-opening command (`journey run`, `source run`, `load run`, `regression capture`/`run` added) and documented.
- Goal and usability results carry the crash report and intermittent-hang evidence, and a CI guard (`surface-wiring.test.ts`) fails when a surface drops a mission option or a result field without a stated reason.
- Site policies (`jevitate site policy set <origin>`) now govern Journey runs: human-like pacing, throttles, hourly/daily run budgets and quiet hours for `journey run`, `source run`, `check` and MCP `run_journey` (a refusal says when to retry); `load run` applies the pacing.
- Shared Journeys from a git submodule under `.jevitate/journeys/<shared>/` appear as `<shared>/<id>` on every Journey surface, including MCP.
- `site policy set` reports the origin the policy is stored under, not the page URL it was given ([#191](https://github.com/matt-cochran/jevitate/pull/191)).
- Runs are bounded: a page that stays alive but stops answering (frozen, starved or wedged renderer) is closed by a liveness watchdog after 60 s (`JEVITATE_PAGE_UNRESPONSIVE_MS`), so the run ends through its crash path with `failure.kind: "stalled"` and a reason instead of idling until killed; opening a browser context or page is bounded to 60 s (see [`docs/operations.md`](docs/operations.md#bounded-runs-the-page-watchdog)) ([#220](https://github.com/matt-cochran/jevitate/issues/220)).
- The kill switch is armed before the host sampler and browser launch in every runner, so a SIGTERM during a slow launch still writes a result; a killed run's partial result carries `strategy`, `target`, a canonical `inconclusive` and, for a goal run, `goalOutcome` ([#220](https://github.com/matt-cochran/jevitate/issues/220), [#226](https://github.com/matt-cochran/jevitate/issues/226)).
- The bare `jevitate` alias forwards SIGINT, SIGTERM and SIGHUP to the real CLI instead of orphaning it ([#220](https://github.com/matt-cochran/jevitate/issues/220)).
- Host-health attribution is stricter and clearer: driver event-loop lag counts as starvation only with corroborating load, the degraded reason is one sentence with the peak readings plus what the run would otherwise have ended as, and a degraded goal keeps its failed check's detail ([#213](https://github.com/matt-cochran/jevitate/issues/213)).

### Demo mode, Journey intent and evidence

- **Demo mode** ([#245](https://github.com/matt-cochran/jevitate/issues/245)). Runs stay headless by default, `check` and CI included. `--headed` (or `JEVITATE_HEADED=1`) opens a visible Chromium for every `explore` strategy, `journey run`, `verify-fix` and `regression capture|run`; `--slow-mo <ms>` slows each browser operation (250 ms with `--headed`); `--record-video [dir]` records each browser context, headless too, and lists the files as `videoPaths` (additive, `schemaVersion` 1) and as `VIDEO` lines in the summary. A headed explore run shows an on-page overlay that is invisible to jevitate's own perception (`--no-overlay` hides it). `--headed` without a display is refused (exit 64, suggesting `--record-video`). `check` suite items take `headed`, `slowMo`, `recordVideo` and `overlay`; queued missions stay headless.
- **Journeys carry intent** ([#246](https://github.com/matt-cochran/jevitate/issues/246)). Optional, additive fields: `metadata.goal`, `persona`, `role`, `preconditions`, `successCriteria`, `parameters` (`secret: true` redacts a value), and per-step `objective` and `expectedResult`. `jevitate journey annotate <id> --real|--fake-ai` replays the Journey, reads the redacted page before and after each step and drafts the missing intent into `.jevitate/journeys/.drafts/<id>.annotations.json`; `--approve` shows the diff and writes it, and refuses a draft made against a Journey that has since changed (`E_JOURNEY_ANNOTATIONS_STALE`, exit 64). `init` ignores unapproved drafts.
- **Environments** ([#247](https://github.com/matt-cochran/jevitate/issues/247)). Journeys are environment-free: name the places your app runs in a committed `.jevitate/environments.json` and pick one with `--env <name>` or `--base-url <origin>` on `journey run|annotate`, `regression run` and `load run` (or `env`/`baseUrl` on a `check` Journey item). The environment is the run's allowlist; a step on another origin or an unknown `--env` is refused with exit 64 before a browser opens. The file never holds secrets or sessions; those stay in `~/.jevitate/targets.json` (now also `personas`).
- **`journey demo`** ([#248](https://github.com/matt-cochran/jevitate/issues/248)). Replays a Journey with its goal as a title card and each step's objective as the caption, and writes a WebM video (`--video`), `.vtt` subtitles beside it and a Markdown guide (`--guide`) with one screenshot per step (overlay hidden). A Journey that no longer replays fails with a non-zero exit, so CI catches a stale demo.
- **`demo "<aspect>"`** ([#249](https://github.com/matt-cochran/jevitate/issues/249)). From a one-line request on a named non-production environment: explore, minimize the path (verified by replay), author a Journey, annotate it and render a DRAFT demo. `demo approve <id>` is the single human approval: it renders the final demo, applies the annotations and promotes the Journey. An environment flagged `production: true` is refused.
- **Defect evidence** ([#250](https://github.com/matt-cochran/jevitate/issues/250)). `--evidence-video` replays each defect's minimal repro with captions, marks the failing step with the actual signal, and records a clip plus before/at screenshots as `defects[].evidence`, linked from the summary, issue drafts, `report`, and `check` JUnit and SARIF. `verify-fix --record-video` writes a before/after clip pair. Registered secrets are masked in the pixels of every clip and screenshot by a display-only layer (the page is never mutated); a capture whose mask cannot be applied is skipped and the reason recorded.
- **Screenshot capture** ([#251](https://github.com/matt-cochran/jevitate/issues/251)). `--screenshots [screens|steps|<dir>]` on every `explore` strategy, `journey run|annotate|demo` and `verify-fix` writes one masked screenshot per distinct screen (or per step) plus an `index.md`, listed as `screenshotPaths`. Suite items take `screenshots`.

### CLI and MCP parity

- `jevitate inbox list|show|command|queue-retrieval|queue-action|health`, `jevitate mission queue` and `jevitate mission result` mirror the MCP inbox and mission tools ([#254](https://github.com/matt-cochran/jevitate/issues/254)). `inbox command` keeps `get_command`'s burn-after-read rule: unread human input needs `--reveal`, which consumes and prints it. `approve_action` and `cancel_command` stay human-only, in `jevitate ui`; `inbox approve|cancel` refuse the same way MCP does.
- Every CLI command is reachable over MCP, and every MCP tool from the CLI, or sits on a documented exclusion list (`mcp`, `ui`, `init`, `ai setup`, `record`, trusting a source), enforced by a parity test in both directions ([#255](https://github.com/matt-cochran/jevitate/issues/255)). New tools include `annotate_journey`, `demo_journey`, `create_demo` and `approve_demo`; `run_journey`, `verify_fix` and `queue_exploration` take the CLI's run options (`env`, `baseUrl`, `headed`, `recordVideo`, `screenshots`, `evidenceVideo`, `persona`, viewport/device, and more) with the same strict validation and confined paths. The allowlist/forbidden-tool boundary is unchanged: raw browser tools stay forbidden.

### Documentation and examples

- Fixed the `/docs/ux` 404 on jevitate.com, the "UX Review" vs "Usability" naming inconsistency, a mode-count mismatch, documented the default viewport, and documented the full flags-per-strategy table, including that `--app-class` is not the persona ([#102](https://github.com/matt-cochran/jevitate/issues/102), [#103](https://github.com/matt-cochran/jevitate/issues/103), [#107](https://github.com/matt-cochran/jevitate/pull/107)).
- Documented the report schema and confidence semantics (`noul-false`, `coverage`, `budgetTruncated`, `clean`, screen attribution), and added a dev-server/SPA (Vite + direct API origin) recipe plus a guide for running against a stateful app ([#104](https://github.com/matt-cochran/jevitate/issues/104), [#105](https://github.com/matt-cochran/jevitate/issues/105), [#107](https://github.com/matt-cochran/jevitate/pull/107)).
- Fixed general skill/README drift (mission-target flags, `get_site_health`, the source manifest, invariants `when.op`, `--allow` semantics, `profile`, `diff`/postdoc input error, `journey promote`, `record`, `usd`), and documented that `--headless` plus SIGINT still saves the take ([#124](https://github.com/matt-cochran/jevitate/issues/124)).
- `docs/cli.md` is generated from the command tree (`pnpm docs:cli`) and a test fails when it is stale; the README and docs link to it instead of duplicating flag lists ([#252](https://github.com/matt-cochran/jevitate/issues/252)).
- The README is rewritten around the discover → verify → regression loop, and the reference docs have moved from the README into `docs/`.
- Added a no-key demo (`pnpm --filter @jevitate/example-site demo`) that walks the whole loop against a planted-bug profile form in the example app, documented in `docs/demo.md`.
- Documented what was previously only in `--help`/source comments: the persona matrix's diff shape (`diff.controlsOnlyIn`/`requestsOnlyIn`/`rbacCandidates`) and `--repeat`'s on-disk layout (`multi-run.result.json`, `complete`, per-run dirs) in `docs/multi-run.md`; the multi-actor `capture`/`deniedAs` schema in `docs/invariants.md`; the default gRPC-web/Connect read-verb list with a Connect example in `docs/safety.md`; `jevPriceSource` in `docs/operations.md`; the fixtures shell-hook stdin/stdout contract and a worked SPA example (localStorage token, API behind the dev proxy) in `docs/fixtures.md`; and pointer lines to each in `jevitate-explore/SKILL.md` ([#177](https://github.com/matt-cochran/jevitate/issues/177)).
- The exit-code table and the `--json`/human output rule are documented once, in `docs/outcomes.md` "Exit codes"; `docs/results.md` documents the result schema and its deprecated aliases; `maxFindingsPerPage` naming, the report key derived from the fingerprint and keeping storage states under `~/.jevitate/` are documented, and the adversarial `step-budget` (`--max-decisions`) and `action-budget` (`--max-actions`) stops are no longer swapped ([#210](https://github.com/matt-cochran/jevitate/issues/210), [#212](https://github.com/matt-cochran/jevitate/issues/212), [#217](https://github.com/matt-cochran/jevitate/issues/217)).
- `docs/safety.md` explains the app state runs leave behind and how to reset it between runs, `docs/demo.md` shows the real human output of the demo (verified end to end), and `docs/success-checks.md` documents the descriptor rule ([#213](https://github.com/matt-cochran/jevitate/issues/213), [#230](https://github.com/matt-cochran/jevitate/issues/230)).

### Behaviour changes

- Coverage and exploratory missions default to the start URL's route instead of the whole app; widen scope with `--scope app` or `--route <glob>` ([#75](https://github.com/matt-cochran/jevitate/issues/75), [#89](https://github.com/matt-cochran/jevitate/issues/89), [#114](https://github.com/matt-cochran/jevitate/issues/114), [#115](https://github.com/matt-cochran/jevitate/issues/115)).
- Missions refuse session-ending, destructive and paid controls by default; `--deny <pattern>` adds a control to refuse and `--allow-destructive` opts back in ([#116](https://github.com/matt-cochran/jevitate/issues/116)).
- `textIncludes` (in `--success` and `reloadThen`) is now case-insensitive, comparing against rendered `innerText` rather than the raw DOM value, since a page can visually uppercase text via CSS `text-transform` ([#113](https://github.com/matt-cochran/jevitate/issues/113)).
- `jevitate ux` and `explore --strategy usability` now show every quality grade by default (the grader is still uncalibrated, #133); filter with `--show`.
- MCP `get_mission_result` returns a goal run's canonical `missionOutcome` as `status` (`succeeded` → `clean`; `failed`/`exhausted`/`blocked` → `defects-found`), keeping the goal's own word as `goalOutcome` ([#217](https://github.com/matt-cochran/jevitate/issues/217)).
- `~/.jevitate/targets.json` per-target configuration is new in this release (it did not exist in 0.1.0): every declared field (`settle`, `hangs`, `timing`, `safety`, `fixtures`, `logSources`, `logDefect`, `allowLogCmd`, `logQuietOk`, `logIgnore`, `storageState`, `saveStorageState`, `secretFields`) is type-checked, and a malformed value throws before any browser opens rather than being silently ignored.
- `defects-found` is now also reported for a declared-invariant violation or a server-log defect (when `--log-source`/`--log-defect` are declared), not only for the mission's own hard signals.
- New `outcome`/`stop` values: `stalled` (coverage/exploratory/`--feature`, no step completed within `--stall-timeout`), `budget` (a declared spend budget was crossed, folds into `inconclusive`), and `configuration` attribution (an unreachable start URL or a failed fixture setup ends the run `inconclusive`, never `crashed`, and never auto-drafts an issue).
- Exit codes: `verify-fix` gains `intermittent` (exit 4) for a defect that reproduced on some but not all replays, and `--replays` now defaults to 3 instead of 1.
- `usage.usd` (a single number) is replaced by `usage.{jevUsd, generationUsd, totalUsd, priced}`; `usd` is kept as a deprecated alias for `totalUsd` when at least one component is known.
- `--feature` missions only report `clean` when at least one in-scope action was exercised; otherwise `inconclusive` with an `insufficient-coverage` failure.
- Find-out goals (no `--success`) are read-only by default; pass `--allow-writes` (or `safety.allowWrites` in `targets.json`) for a find-out goal that must change the app ([#158](https://github.com/matt-cochran/jevitate/issues/158)).
- `--success-when held` requires a check to change from not holding to holding (one already true on the start page fails as vacuous), and the run stops as soon as every check has held ([#174](https://github.com/matt-cochran/jevitate/issues/174)).
- Hang replays (and `verify-fix` of a hang) no longer re-send a paid or destructive write; such a hang is `inconclusive` unless you pass `--hang-replay-writes` (or `safety.hangReplayWrites`) — `--allow-destructive` does not lift it ([#153](https://github.com/matt-cochran/jevitate/issues/153)).
- `usage` pricing has a default Jev price from a dated table and a `partial` status when any call is unpriced; a `check` `maxUsd` budget fails closed on a `partial` total ([#163](https://github.com/matt-cochran/jevitate/issues/163)).
- With `--log-defect`, a declared log source that opened but delivered no lines makes an otherwise-clean run `inconclusive` unless it is named in `--log-quiet-ok` ([#169](https://github.com/matt-cochran/jevitate/issues/169)).
- An unknown `when.op` (or `capture.*.after.op`) in an invariants file is refused instead of accepted and never fired ([#176](https://github.com/matt-cochran/jevitate/issues/176)).
- A form submit blocked by browser validation is no longer counted as submitted, so the form-submit coverage requirement can now fail where it passed before ([#155](https://github.com/matt-cochran/jevitate/issues/155)).
- The paid-control classifier now skips chat answers and option cards (radio, checkbox, option) unless the label names a charge, so a run may now click controls it used to refuse ([#168](https://github.com/matt-cochran/jevitate/issues/168)).
- Route templating now collapses a literal-prefix-plus-id-like-suffix segment (e.g. `demo-bet-1`) to a whole `:id` segment, changing the route-template grouping key used for dedup across coverage reports, findings and the hang oracle.
- A goal result's `missionOutcome` is the canonical verdict (`clean`/`defects-found`/…), no longer `succeeded`/`failed`/`exhausted`/`blocked`; the goal's own ending is in `goalOutcome` ([#217](https://github.com/matt-cochran/jevitate/issues/217)).
- A goal whose model said `done` but whose success check then failed is `failed` (it was `blocked`); a goal whose only failing checks are vacuous is `inconclusive` (exit 2), not `blocked` (exit 1) ([#209](https://github.com/matt-cochran/jevitate/issues/209)).
- A success check that already held before the first action fails as vacuous in every mode, not only `--success-when held`, and network checks ignore requests sent before the first action ([#202](https://github.com/matt-cochran/jevitate/issues/202)).
- A goal whose success checks held but whose run hit an app 5xx is `defects-found` (exit 1), and goal, feature, coverage/exploratory and usability runs now list `http-5xx` defects ([#208](https://github.com/matt-cochran/jevitate/issues/208)).
- A coverage or exploratory run whose only finding is a Jev-flagged state is `clean` (or `inconclusive`), not `defects-found` with exit 1 ([#214](https://github.com/matt-cochran/jevitate/issues/214)).
- A usability review whose job was never completed is `inconclusive`, not `clean`; a feature run whose exercised controls were all unrelated to the feature is `inconclusive`; an adversarial run whose every target control is refused stops at once as `targets-refused` ([#209](https://github.com/matt-cochran/jevitate/issues/209)).
- The coverage/exploratory ending `insufficient-exploration` (#203) is renamed `insufficient-coverage`, the same name as its `failure.kind`, and `exhausted` now only means the frontier was fully covered ([#209](https://github.com/matt-cochran/jevitate/issues/209)).
- A run most of whose steps ran on a starved host is `inconclusive` (`degraded-environment`) instead of `clean`, and a hang, click timeout or no-progress stop met while starved is advisory ([#203](https://github.com/matt-cochran/jevitate/issues/203)).
- Usage and input errors exit `64` on every command (they were `1` on `explore` and `2` on `check`/`ledger`/`verify-fix`, among others); other refusals that exited `1` now exit `2` ([#210](https://github.com/matt-cochran/jevitate/issues/210), [#218](https://github.com/matt-cochran/jevitate/issues/218)).
- Without `--json`, commands print a human summary and refusals print `error <CODE>: <message>` on stderr; a goal or coverage run used to print the bare result JSON, and adversarial, feature and usability runs the envelope ([#210](https://github.com/matt-cochran/jevitate/issues/210), [#218](https://github.com/matt-cochran/jevitate/issues/218), [#227](https://github.com/matt-cochran/jevitate/issues/227)).
- `--success`, `--success-when` and `--allow-vacuous-checks` are refused (64) with `--strategy coverage|exploratory|adversarial` and `--feature`, and are honoured (no longer ignored) by `--strategy usability` ([#225](https://github.com/matt-cochran/jevitate/issues/225)).
- `--feature` without `--route` is scoped to the start URL's route; before, it had no route in scope, so every control it clicked counted as out of scope and the run was always `inconclusive` ([#224](https://github.com/matt-cochran/jevitate/issues/224)).
- Multi-run voting counts canonical outcomes, and a broken or unfinished run makes the result `inconclusive`, never `intermittent` ([#220](https://github.com/matt-cochran/jevitate/issues/220), [#226](https://github.com/matt-cochran/jevitate/issues/226)).
- `ledger verify` with no matching entries exits 2 ([#227](https://github.com/matt-cochran/jevitate/issues/227)).
- UX findings on the same route and control are merged, and at most 5 are reported per page by default; the rest are counted in `suppressed` ([#198](https://github.com/matt-cochran/jevitate/issues/198)).
- Exploratory runs write `exploratory-<stamp>.*` files, no longer `coverage-<stamp>.*` ([#213](https://github.com/matt-cochran/jevitate/issues/213)).
- These now exit 64 instead of running or exiting 0: an unknown `--strategy`, `--real` together with `--fake-ai` (real used to win silently), an invalid URL, `profile status <unknown>` (was a "missing" exit 0), `regression capture --id` over an existing regression without `--force`, `regression capture` of a hard-signal finding, and an unknown `report --target` ([#213](https://github.com/matt-cochran/jevitate/issues/213), [#230](https://github.com/matt-cochran/jevitate/issues/230)).
- A `check` goal item run with fake AI no longer gates as FAILED on a goal-only ending; it is `inconclusive` ("use --real to gate on this goal"). Hard signals still gate ([#213](https://github.com/matt-cochran/jevitate/issues/213)).
- A bare `jevitate report` or `diff` (no `--dir`) reads only the current project's runs: its own `.jevitate/logs/` and the runs recorded for it in `~/.jevitate/run-index.jsonl` ([#213](https://github.com/matt-cochran/jevitate/issues/213)).
- An unreachable target fails in seconds (a TCP pre-flight) instead of after navigation timeouts, and a frozen app ends `inconclusive` / `target-unresponsive` instead of a hang or no-progress finding ([#213](https://github.com/matt-cochran/jevitate/issues/213), [#230](https://github.com/matt-cochran/jevitate/issues/230)).
- `jevitate init` never prompts without a TTY; it completes, warns which keys are missing, and exits 0 ([#230](https://github.com/matt-cochran/jevitate/issues/230)).
- Bare lowercase CSS selectors are accepted as `--success` descriptors; any other bare descriptor is refused with a hint ([#213](https://github.com/matt-cochran/jevitate/issues/213)).

### Upgrade notes

- No config file migration is required beyond the items below. Credentials, config, `targets.json` and the rest of `~/.jevitate` work unchanged.
- Run output now goes to `.jevitate/logs/<date>/` (in the repo, else `~/.jevitate/logs/`), and Journeys, regressions and baselines default to the repo's `.jevitate/` once `jevitate init` has created it (outside a repo they stay in `~/.jevitate`). Results under the 0.1.0 `~/.jevitate/recordings` and `~/.jevitate/ux-reports` are still found by `get_mission_result`, `verify_fix` and `report`. To use existing Journeys or regressions inside a repo, move them from `~/.jevitate/journeys` and `~/.jevitate/regressions` into its `.jevitate/`, or pass `--dir`.
- If a script parses `usage.usd` as a single number, switch it to `usage.totalUsd` (checking `usage.priced` before treating it as complete); `usage.usd` still exists as a deprecated alias but only when at least one component was priced.
- If CI treats any non-zero `verify-fix` exit code as "still reproduces", add explicit handling for exit code 4 (`intermittent`) — a flaky defect is neither `fixed` nor a confirmed `still-reproduces`.
- If a suite relies on a coverage or exploratory mission wandering the whole app, add `--scope app` (or `--route <glob>`) — the new default scopes to the start URL's route.
- If a mission relied on clicking a session-ending, destructive or paid control (Sign out, Delete, Revoke, Rotate, Buy, Send invite) to reach its goal, pass `--allow-destructive` (any `--deny` patterns you add still apply).
- If a `--feature` mission was passing while only touching global chrome, it will now report `inconclusive` with `insufficient-coverage` — point `--route`/the goal at the actual capability.
- If tooling keyed off `crashed` for an unreachable start URL, update it to check `attribution: "configuration"` under `inconclusive` instead.
- If tooling grouped findings or coverage by route template, expect `demo-bet-1`-style literal-prefix-plus-id routes to now group under a collapsed `:id` template key.
- **Parse `--json`, not the default output.** Human output is now the default for `explore` (every strategy), `verify-fix`, `ledger`, `check`, `regression` and `baseline`, and refusals go to stderr as `error <CODE>: <message>`. A script that parsed stdout without `--json` must add `--json` (the `{v, ok, data | error}` envelope is unchanged) or read the persisted `<stem>.result.json`.
- **Exit codes.** Treat `64` as "bad invocation, nothing ran" — it used to be `1` on `explore` (indistinguishable from defects found) and `2` on `check`/`ledger`/`verify-fix`. `1` still means defects, `2` still means inconclusive. See `docs/outcomes.md` "Exit codes".
- **Goal results.** `missionOutcome` is now canonical for goal runs too: compare it with `clean`/`defects-found`/…, or read `goalOutcome` for `succeeded`/`failed`/`exhausted`/`blocked`. Expect the new `failed` where a model's `done` did not pass its checks (it was `blocked`), and `inconclusive` (exit 2) where the only failing checks were vacuous. A goal suite that relied on a check already true on the start page must make it prove a change, or pass `--allow-vacuous-checks` / `allowVacuousChecks`.
- **Coverage naming.** Replace `insufficient-exploration` (and an `exhausted` that meant "ran out without proving anything") with `insufficient-coverage`, which is both the frontier `outcome` and `failure.kind`.
- **`--success` on non-goal strategies** is now refused with exit 64 on `--strategy coverage|exploratory|adversarial` and `--feature`; remove it. On `--strategy usability` it is now enforced, so a failing check makes the run `defects-found`.
- **`--feature` scope.** A feature mission without `--route` now runs on the start URL's route (it used to end `inconclusive` with nothing in scope), so its outcome can change to `clean` or `defects-found`; add `--route <glob>` if the feature lives on other pages.
- **Multi-run.** `--repeat` votes on canonical outcomes (`clean`/`defects-found`/…), so compare a multi-run result's `missionOutcome` with those, and read `goalOutcome` for a goal's own word.
- **`ledger verify`** with no matching entries exits 2 (nothing was verified); a CI step that ran it on an empty ledger and expected 0 must skip it or add an entry.
- **Deprecated fields.** Move off `serverLogDefects` (use `defects` with `kind: "server-log"`), `recordingPath` (use `recordingPaths[0]`), `usage.usd` (`usage.totalUsd`) and `usage.jevPriceSource` (`usage.priceSource`); they are removed in the next minor.
- **Save-storage-state paths.** A `--save-storage-state` (or `saveStorageState`) path inside the repo's `.jevitate/` is now refused; keep session files under `~/.jevitate/` or elsewhere outside the repo.
- **Names.** Profile names and regression ids must be one safe path segment (1–128 letters, digits, `.`, `_` or `-`, starting with a letter or digit); others are refused with `E_INVALID_NAME` (exit 64).
- **Exploratory file names.** Tooling that globbed `coverage-*` for exploratory results must also match `exploratory-*` (the result's `strategy` field says which ran).
- **More exit-64 refusals.** Scripts that passed both `--real` and `--fake-ai`, an unknown `--strategy`, or `profile status` for a profile that may not exist (it exited 0) now get exit 64. A `regression capture --id` that re-captures an existing regression needs `--force`, and a hard-signal finding (http-5xx, hang, server-log, …) is refused by `regression capture`: add it to the ledger (`jevitate ledger add`) and re-check it with `verify-fix`.
- **Fake-AI CI suites.** A `check` goal item under fake AI that ended `failed`/`exhausted`/`blocked` is now `inconclusive`, not a gating FAILED; gate goals with `--real`.
- **`report` / `diff` scope.** A bare `report`/`diff` now sees only the current project's `.jevitate/logs/` and the runs recorded for it in `~/.jevitate/run-index.jsonl`, so results written elsewhere before this release (for example to an `--out` dir) are not included; pass `--dir` (or `--target`) to read them. `JEVITATE_RUN_INDEX=off` stops recording runs in the index.
- **Slow apps and loaded hosts.** If coverage clicks time out on a slow app, raise `JEVITATE_CLICK_TIMEOUT_MS` (default 5000); see [`docs/operations.md`](docs/operations.md#bounded-runs-the-page-watchdog).
- **Non-interactive `init`.** `jevitate init` in CI or a pipe no longer waits for input; configure keys with `jevitate ai setup <feature>` or the environment.

### Security

- The MCP tool allowlist (`ALLOWED_TOOLS` in `packages/mcp-facade/src/tools.ts`) grew by two domain tools this release — `get_mission_result` and `verify_fix` — both read/replay-only over the same served surface; the forbidden raw-browser-tool boundary is unchanged.
- Secrets never reach the model: route URLs, Recording labels, paths, the goal text and intent are now scrubbed through a shared redaction seam, with a per-run canary proving the run stays clean, including URL-encoded and query/fragment-embedded secrets ([#58](https://github.com/matt-cochran/jevitate/pull/58)).
- Bound secrets (`--secret-field`) are typed into a matching field by code — the model sees only a `«secret:VAR»` placeholder — and TOTP seeds (`--totp`) are computed locally per RFC 6238 and never reach a model or disk.
- Server-log evidence attached to a step, defect or `blocked` reason is redacted before being stored or shown.
- Storage-state contents (cookies, origin storage) written by `--save-storage-state` are never logged; the file is written with mode `0600`.
- A profile name or regression id can no longer escape its directory: `profile create ../x` used to create a directory outside the profiles folder. Names (`profile create|status`, `regression capture --id`, `regression run <id>`) must be one safe path segment, checked by one shared helper that also verifies the resolved path stays inside its root ([#221](https://github.com/matt-cochran/jevitate/issues/221)).
- A registered secret that appears on the page (for example a sample value the adversarial run typed that equals the secret) is redacted from visible text, control names and values, scope, hrefs and headings before anything reaches a model, a typed secret is recorded as `{redacted, length}`, and a find-out answer that rests on the secret is withheld — instead of the run crashing on a rejected Recording ([#219](https://github.com/matt-cochran/jevitate/issues/219)).
- Read-only runs no longer let a write through to a third-party origin that received API credentials during the run, so an app's own backend on another origin (Supabase, Firebase, API Gateway) stays blocked ([#194](https://github.com/matt-cochran/jevitate/issues/194)).
- Every storage-state writer (CLI, suites, `targets.json`, the final write and the kill snapshot) refuses a path inside the repo's `.jevitate/`, which is partly committed; ledger entries never hold a storage state or its path ([#195](https://github.com/matt-cochran/jevitate/issues/195)).
- A queued mission's invariants may not use `authFrom.secret` (refused at enqueue), so an MCP request can never choose which of the operator's environment variables is sent to the target ([#190](https://github.com/matt-cochran/jevitate/pull/190)).
- The bare `jevitate` alias forwards SIGINT/SIGTERM/SIGHUP, so killing it no longer leaves an orphaned CLI process running against the target ([#220](https://github.com/matt-cochran/jevitate/issues/220)).

## [0.1.0] – 2026-09-22

Initial release of `@jevitate/cli`.

- Record a demonstrated browser flow into a deterministic Recording (`jevitate record`), and parameterize/promote it into a replayable, typed **Journey** — the Screenplay pattern over Playwright.
- Goal-directed exploration (`jevitate explore --strategy goal`): drive to a natural-language goal, judged by an independent, code-decided success check, never the model's own say-so.
- Feature, exploratory, coverage and adversarial exploration strategies for capability-scoped path discovery, state-coverage exploration and bounded misuse with a trusted hard-signal defect oracle.
- Usability/UX-review mode (`explore --strategy usability`, `jevitate ux`): ranked, cited usability findings against Nielsen and cognitive-science heuristics, advisory only.
- Regression capture: turn a reproducible failure into a minimized, deterministic, replayable regression artifact.
- Self-healing Journey repair under a `fail-closed | hybrid | full` policy — never auto-healing a write or an irreversible action.
- Load testing of a Journey against an authorized origin, with concurrency, iterations and a seeded RNG.
- An MCP stdio server (`jevitate mcp`) exposing only an allowlisted, safe tool surface, with a forbidden-tool boundary enforced in `@jevitate/mcp-facade`.
- Distributed Journey sources (`jevitate source add/pull/trust/run`) with an explicit trust/run gate — a source Journey only runs after being pinned to its content hash.
- Secrets handback: `--secret` redacts sensitive values out of every model call and artifact.
- `jevitate init` installs agent skills and registers the `jevitate mcp` server in detected coding-agent harnesses.
- A local HITL approval dashboard (`jevitate ui`) with inbox MCP tools for queued retrievals, actions and commands.
- Distributed via `@jevitate/cli` (with a bare `jevitate` alias), a single esbuild-bundled package with `playwright`/`better-sqlite3` kept as native external dependencies.
