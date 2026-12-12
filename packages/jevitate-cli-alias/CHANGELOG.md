# jevitate

## 0.34.1

### Patch Changes

- b3eb0ca: Allow a manual staging release retry to verify the tested package artifact and restore the publication receipt when the version is already on npm.
- Updated dependencies [b3eb0ca]
  - @jevitate/cli@0.34.1

## 0.34.0

### Minor Changes

- Evaluate human and agent journeys against shared job outcomes. Export approved agent playbooks, publish scoped resistance observations, and use Journeeze Help and Work with independent verification.

### Patch Changes

- Updated dependencies
  - @jevitate/cli@0.34.0

## 0.33.0

### Minor Changes

- 756b43a: Make the OpenRouter host configurable (#893). Keys whose workspace is restricted to a regional host
  (for example `us.openrouter.ai`) were refused on every generation call. Set `OPENROUTER_BASE_URL`
  or `ai.openrouter.baseUrl` in `~/.jevitate/config.json` (default `https://openrouter.ai/api/v1`;
  the env var wins; a value that is not a plain https URL is refused) and generation, Jev through
  OpenRouter and the key checks all use it. `jevitate ai status` now also sends one minimal
  generation request (`max_tokens: 1`) for the generation key, and reports a key the provider refuses
  to generate with as `unusable` (with `httpStatus` and the provider's `reason`, exit 2) instead of
  `valid`.

### Patch Changes

- Keep labelled radio cards actionable across open shadow roots (#889), attribute browser context and screenshot work to run timing phases (#890), submit the owning composer form and recognize local replies (#891), and await matching gRPC-Web status responses before evaluating final Journey checks (#892).
- Updated dependencies [756b43a]
- Updated dependencies
  - @jevitate/cli@0.33.0

## 0.32.1

### Patch Changes

- 76c6b8c: Publish the run-result contract v1 for claim verdicts. The CLI package now ships
  `contracts/jevitate-run-result/v1/`: JSON Schemas for the claim-verdict part of an
  `explore --job <id> --job-context` result (`jobContext` and `claims[]`, in the `--json` envelope's
  `data` and in the saved `<recording>.result.json`'s `result`), conformance fixtures and a SHA-256
  manifest, generated from the runtime schema, for external tools that consume run results. The saved
  result of such a run now carries the claim verdicts too, so MCP `get_mission_result` returns them.
- Updated dependencies [76c6b8c]
  - @jevitate/cli@0.32.1

## 0.32.0

### Minor Changes

- 9de103b: Accept a local dev server's self-signed certificate (#872).
  - **`--accept-local-dev-cert <origin>`:** a new repeatable flag on every command that opens a browser. Name an `https` origin on `localhost`, `127.0.0.0/8` or `[::1]`, and jevitate pins the public key that server presents at launch, so only its certificate is accepted. Every other host is validated as usual. A non-loopback or plain-`http` origin is a usage error (exit 64) before a browser starts.
  - **Warning:** passing `--browser-arg --ignore-certificate-errors` now warns that it turns certificate checks off for every host, and points to the scoped flag.
- bf3da93: `explore --job <id> --job-context` tells the model about the job (#873).
  - **Opt-in mission brief:** the job's approved story, `context` and `constraints` from `.jevitate/jobs.json` are given to the model with the goal. `--job` alone is unchanged.
  - **Mistake-proofed:** a draft or stale job is refused before any run (`E_EXPLORE_JOB`), a brief over 2000 characters is refused rather than truncated, and `--job-context` without `--job` is a usage error. The brief never satisfies `--success` or the done check.
  - **Recorded:** the result carries `jobContext: {job, contentHash}`.
- 050ef14: Catalog contract v4: a job's `guidance` (#874).
  - **`guidance`** is a new optional job field with typed parts: `aliases` and `expectedStates` (navigation help, told to the model with `explore --job <id> --job-context`) and `claims` (statements to check, never told to the model). Every v3 file stays valid, and a job without `guidance` keeps its approval hash.
  - **A verdict for every claim:** after a `--job-context` run the result's `claims[]` gives each claim `confirmed`, `contradicted` or `not_observed`, with its basis (`check`, `model`, `no-evidence` or `model-error`). A contradicted claim is a divergence to triage, noted on stderr, never a defect or an exit code.
  - **Contract v4.0.0** is published under `packages/cli/contracts/jevitate-catalog/v4/`; v1 to v3 stay unchanged.

### Patch Changes

- 2b2d64b: A run that used `--accept-local-dev-cert` now records it (#872): its emitted and persisted results carry `localDevCerts`, the accepted origins, beside the run's tags and target. Absent when the flag was not used.
- Updated dependencies [9de103b]
- Updated dependencies [2b2d64b]
- Updated dependencies [bf3da93]
- Updated dependencies [050ef14]
  - @jevitate/cli@0.32.0

## 0.31.0

### Minor Changes

- Tracks `@jevitate/cli` 0.31.0.

### Patch Changes

- Updated dependencies [7bf23f2]
- Updated dependencies [33cd949]
  - @jevitate/cli@0.31.0

## 0.30.2

### Patch Changes

- Updated dependencies [409a6db]
  - @jevitate/cli@0.30.2

## 0.30.1

### Patch Changes

- Tracks `@jevitate/cli` 0.30.1.
- Updated dependencies [a64bb9d]
  - @jevitate/cli@0.30.1

## 0.30.0

### Minor Changes

- 81312e7: **Exit code change.** A goal run that covers every control it can reach, with none leading toward the goal, now ends `inconclusive` (exit 2) with `goalReason: "no-route-found"` and `failure.kind: "no-route-found"`. It ended `blocked` or `exhausted`, exit 1. Its reason lists the pages it opened. Code decides the coverage floor: every top-level navigation page opened, no untried control left on a page it saw, no control naming the goal, and nothing clickable the run cannot use (an `onclick` element outside a control, a canvas, a frame). Below the floor the run ends as before. A role word on the page ("Viewer", "Read-only", "Guest") is named as a hint that another role may see more, never as a wall (#807).
  
  **Exit code change.** A goal run that passes while its job's final done-check reading is false (`--job`, `job.attainment: "not-achieved"`) now exits 1 `defects-found` with `failure.kind: "done-check-failed"`. It exited 0. This holds under either `doneCheckPolicy` and whatever verified the pass: the find-out exemption covers only a job that nothing verified.
- 81312e7: `jevitate journey shorten <id> --job <jobId> [--budget n] [--out-id <id>]` (#801): an authoring-time search for a shorter path to the same job, with no model. It removes steps (delta debugging), replays every candidate in full with the Journey's fixtures (or `--fixtures`) set up before and restored after it, and decides each one only by the job's done check, read in a fresh browser context. It never drops a click on a confirm, agree or accept control, and never keeps a navigate past one it dropped; those candidates cost no replay. The budget (default 30 replays) includes the recorded path's own replay. The output is a new, unpromoted draft Journey (`<id>-shortest`) and a report of the original steps, the shortest found and the replays used; the source Journey is not changed, and a person reviews and promotes the draft. The result is the shortest path found within the budget, not a proven optimum, and it is only as honest as the done check: a weak check lets a path that skips real work through. Over MCP it is the new `shorten_journey` tool (the same report): draft Journeys only (a promoted one is refused `E_JOURNEY_SHORTEN_PROMOTED`), under `run_journey`'s run-mode gate and run guard (an unapproved draft runs on a test-mode target only), and a secret parameter is refused by name (`E_SECRET_PARAM_OVER_MCP`).
- 81312e7: A secret in a `navigate` URL, such as an invite token, now has a route off the command line (#819). `--secret-field 'param=<name>=env:<VAR>'` binds a secret parameter by its name, wherever the Journey uses it, and the same spec works in `~/.jevitate/targets.json` `secretFields`. A bound value goes only to its binding's origin: the replay checks the URL as resolved before it navigates, and a URL whose literal origin is another one is refused with `E_SECRET_ORIGIN_REFUSED` before anything runs. Over MCP, on an automation-mode target, `run_journey` sends it from the operator's `targets.json` binding for that origin. With no binding, the run is refused with `E_SECRET_MODE_UNAVAILABLE` before any browser opens, and the message names the binding, because a person can't type a URL at a hold. The `--param` warning now names the `param=<name>` binding, which works for a URL secret. A goal run never matches a `param=` binding to a field.
- 81312e7: Every command that replays a Journey now takes a secret parameter off the command line, and no secret value sits in a file at rest (#827). `journey verify`, `journey demo`, `journey chain` (the `--from` Journey), `load run`, `source run`, `regression capture`/`run`, `verify-fix`, `journey migrate --labels` and `campaign run` take `--secret-field`, as `journey run` does. All of them except `source run` also read the environment's `targets.json` `secretFields` with `--env` or `--base-url`. `explore --from-journey` gives its prefix replay the `--secret-field` bindings that match the prefix, and so does a sweep (`--at-step all|anchors`) at every stop.
  
  A secret value in a `check` suite's `params` or a campaign spec's `params` is refused by name (`E_CHECK_SUITE`, `E_CAMPAIGN_SPEC`), whether the name looks like a credential or the Journey declares it secret. The suite target's `secretFields` (`'param=<name>=env:VAR'`, which holds only the variable's name) and the operator's `targets.json` supply it instead.
  
  Over MCP the value comes from the operator's `targets.json` binding for the run's origin, never from the call's arguments or a file the call named. `verify_journey`, `demo_journey`, `chain_journeys` and `run_check` handle a secret the call leaves out the same way `run_journey` does. `run_load_test` and `run_exploration` (`fromJourney`) use the binding only, and without one are refused with `E_SECRET_MODE_UNAVAILABLE`: a load test or a mission's prefix never holds. `jevitate inbox resume` of a hold a `journey chain` producer reached resumes the producer and then runs the consumer for each matched request, so the whole chain runs. `sources` over MCP still never reads `targets.json` for a source's Journey.
  
  Fixed: an adversarial mission's `scope.routeGlobs` held a prefix's URL secret in plain text, in stdout and in the result file. The `--param` warning names each command's own `--secret-field`.
- 81312e7: Bare-name alias for `@jevitate/cli` 0.30.0; it installs the same `jevitate` command, so the breaking changes apply. A pass with no job done check exits 2 under the default `doneCheckPolicy: "require"` (`"advisory"` in `.jevitate/project.json` restores 0), boundary runs exit 2 `inconclusive`, a done check that reads false exits 1, `journey verify --mutate` reports `sensitive` where it reported `proven` (`verdictLegacy` until 0.32.0), and mutation proof is advisory while the job done check is the gate. See the `@jevitate/cli` 0.30.0 notes.
- 81312e7: `journey readiness` gates on the job, and the mutation proof is advisory there too (owner decision "Proof role"). The receipt leads with a `job` check: the latest run's `job.attainment` passes when `achieved`, blocks (exit 1) when `not-achieved`, and when `unverified` (no run of this version, no done check, a run from before 0.30.0) follows `doneCheckPolicy`: `require` (the default) exits 2 with the reason and the fix, `advisory` shows it without gating. Under the default `mutationProofPolicy: advisory`, a missing, stale or insensitive proof no longer blocks readiness (it was exit 2 or 1) or fails `journey review --strict` (it was a ⚠); it is the checks-strength line, marked `advisory: true` on the receipt. An unwaived `inconclusive` proof does not gate under `advisory` either (it was exit 2); `require-attempt` / `require-sensitive` gate as before. Every `journey run`, `run_journey` and queued call now records `job: {attainment, basis}` (code tokens only) and `journey.proofHash` in its `journey-run-*.json`; `journey review` shows the latest run's job verdict first (`job` in `--json`). What to do: run each Journey once with a done check before `journey readiness`, or set `"doneCheckPolicy": "advisory"`.

### Patch Changes

- 81312e7: **Breaking change for CI users: `jevitate check` now folds each Journey item's job.** Every Journey item of a check suite (and of MCP `run_check`) reads its job's done check, as `journey run` does, and folds the verdict with the project's `doneCheckPolicy`. A job not achieved (the steps passed, the done check still read false) fails the item on a gating `done-check-failed` finding, so the check exits 1. A Journey item that passes with an unverified job (no done check, `--no-done-check`, or one already true) now makes the check exit 2 under the default `require`, where it exited 0; a pass on a `trust: "harness"` environment still exits 0 and reads `unverified`/`harness`. The verdict is carried in `check.json` (`items[].job`, `doneCheckPolicy`, `summary.unverified`), each item's `result.json`, JUnit (case properties `jevitate.job.attainment` and `jevitate.job.basis`, and `<failure type="done-check-failed">`), SARIF (the finding, plus `doneCheckPolicy` and `jobs` run properties) and `report.md` ("Job verdicts"). New flags `--no-done-check` and `--require-done-check` (MCP `doneCheck: false`, `requireDoneCheck`), refused together (exit 64). `campaign run` and MCP `run_campaign` fold each discovery replay's job the same way (`discovery[].jobVerdict`): not achieved exits 1, unverified turns a clean campaign into exit 2 under `require`, and it never hides a defect a mission found; they take the same two flags, forwarded to the discovery replays only. **Migration:** add a `done` check to each job your suites' Journeys link (`.jevitate/jobs.json` `jobs[].done`), or keep the old exits with `"doneCheckPolicy": "advisory"` in `.jevitate/project.json`.
- 81312e7: Done checks, made to match the 0.30.0 decisions. A goal run on a target declared `trust: "harness"` (`explore --job`, `run_exploration`, a queued exploration) now reads `job: { attainment: "unverified", basis: "harness" }` and exits 0 on a pass, as `journey run` does; it could read `achieved` (#802). A find-out goal whose grounded answer was accepted keeps exit 0 under `doneCheckPolicy: "require"`, since it claims no end state; `--require-done-check` still makes it exit 2. `explore --job` with a job id the catalog does not have (`E_EXPLORE_JOB`) now exits 64, a usage error, where it exited 2. A Journey that links no job may carry its own done check in `metadata.done`, in the jobs.json shape: `journey run` reads it, `journey lint` checks it by the same rules (and refuses it beside a linked job, whose check always wins), and the review sheet shows it.
- 81312e7: Every surface that replays a Journey and reports its pass now reads the job's done check and folds it into the exit, as `journey run` and `run_journey` do: `journey chain` / `chain_journeys` (the producer and each consumer; `job` on `from` and on each run), `inbox resume` (the resumed run, or the whole chain), and `source run`. A job not achieved exits 1 (`failure.kind: "done-check-failed"`); an unverified pass exits 2 under the default `doneCheckPolicy: "require"`. Before, these surfaces exited 0 on a pass whatever the job. A self-heal run's `*.result.json` now keeps `job` and the folded exit code. A hold made by a chain's producer also binds the consumer Journey's content hash and the requests file's sha256; `inbox resume` refuses (`E_HOLD_BINDING`, `consumer` or `requests`) when either changed since.
- 81312e7: Over MCP, a site policy that adds or lowers a pause or reading ceiling (`max`, `maxReadingMs`) is now refused as looser, even where the effective policy set none. The queue drain also recovers a mission or Journey call left `queued` by a drain that died right after claiming it, and no longer mistakes a reused PID for the claimant (claims record the process start time and a per-drain nonce). The root export no longer includes the test fake `fakeDoneJudge`.
- 81312e7: `explore --job` reads its done check reliably. An `http:GET <path>` done check is now read on the run's origin; every reading of one was `reading-unknown`, since the path was never made absolute. A goal run that ends without an accepted `done` (the judgment rejected every `done`, the run was blocked, or it ended on an answer) now takes its after reading at the end, so its job reads `achieved` or `not-achieved` from the app's state instead of `reading-unknown` with nothing read. A reading that truly cannot be taken stays `unverified`/`reading-unknown`, and the goal run's `job.reason` says why (`session-unavailable`, `page-replaced`, `check-unevaluable`).
- 81312e7: RC2 navigation lab fixes. A goal run that gives up below the no-route coverage floor, while it can still open an unopened page or try an untried safe control, is deferred (at most 3 times, each after an action) with a hint naming what is left; the floor still decides `no-route-found`. A page that hides a link to an unopened page or a button (a hover or collapsed menu) is now below the floor, so a hidden route never reads `no-route-found`. A blocked, stalled or exhausted goal run that does not end `no-route-found` names why in `noRouteShortfall`. With `--job`, a pass whose done check reads false now reports `goalOutcome: "failed"`, `goalReason: "done-check-failed"` (exit 1 as before), and a run that gave up or ran out of budget while its done check read false before and true after is the job done: `goalOutcome: "succeeded"`, exit 0 (job gates, the model's ending is advisory).
- Goal runs: landing again on a page state that the same forward step first reached (re-walking a wizard) is no longer a `ui-no-progress` hang; a step that drops back to an earlier state still is. A send that started nothing ends its action window, so a background read the page starts afterwards is not taken as the app working on the reply, and the quiet waits end the run on time (#241).
- 81312e7: `journey readiness` counts an achieved job only from a run whose own steps passed: an `achieved` done check on a quarantined or failed run reads `unverified` (`run-not-passed`). In `--mode replay` and `--mode prove` the `job` check now uses the job verdict of the replay readiness just ran (its done check read in a fresh session, as `journey run` does), never an earlier run's; a replay that read none is `unverified` (`replay-no-verdict`).
  
  `journey review` (and its JSON `job`) applies the same rule: a failed run's `achieved` done check shows `unverified — the latest run's own steps did not pass` (`run-not-passed`), not `achieved`.
  
  `journey shorten --budget` is parsed when the command line is (an integer from 1 to 500, else exit 64 with commander's usage error). Catalog contract v3's Journey schema now carries `metadata.done` (a Journey's own done check), which the runtime already accepts; v1 and v2 are unchanged.
- 81312e7: A mutation-proof receipt now records the target origin it ran on and, when known, the app version (`journey verify --app-version`, MCP `verify_journey` `appVersion`, or `JEVITATE_APP_VERSION`). A receipt from another target origin or app version reads stale, with `staleCause: "target"` or `"app-version"`. A receipt that names no target, or no app version while one is set now, still shows (a ○ note under `advisory`) and never counts for `require-sensitive`. Under `mutationProofPolicy: "require-sensitive"`, `journey verify` now exits 2 for a `sensitive` proof with `countsForGate: false`; under `advisory` it still exits 0. `journey review --env <name>` / `--base-url <url>` (MCP `review_journey` `env` / `baseUrl`) judges a proof's freshness for that target, resolved as `journey verify` resolves it, so a proof made on `--env staging` reviews fresh with `--env staging`; with neither, review judges the Journey's recorded site, as before.
- 81312e7: Over MCP, `verify_journey`, `journey_readiness`, `chain_journeys`, `demo_journey`, `run_load_test`, `run_exploration --fromJourney` and shorten now give a Journey the operator's `targets.json` `secretFields` only under the run-mode rule `run_journey` already follows: a promoted Journey, with an approval a person made on an automation-mode target, and an approval that still matches the Journey's content. A draft never gets them, and neither does a Journey edited after its approval (a stale approval): the run refuses with `E_SECRET_PARAM_OVER_MCP`, as `run_journey` does. `run_journey` and these tools now apply one shared rule. A `--secret-field` binding now goes only to origins a person or operator named (the run's origin, the environment's, `--allow`), never to an origin only the Journey's `allowedOrigins` lists. A navigate URL that would carry the secret anywhere else is refused `E_SECRET_ORIGIN_REFUSED` before any browser opens, and so is a field on such a page. The queue drain refuses a hand-edited queued call that carries a value for a declared-secret parameter (`E_SECRET_PARAM_IN_QUEUE`). It masks a failed call's error before storing it, and `get_mission_result` masks it again when it returns it. An upload refusal names a secret path by its `${name}` reference, not its value. An extracted value whose name holds a credential term and ends in a describing word (`apiKey_name`) is masked if it is credential-length. `verify-fix` masks `--param` values from 3 characters, and credential-named ones at any length. A declared 3–5 digit secret is masked even inside a longer number.
- 81312e7: A hold's checkpoint now masks a secret in the page address in every form it can take in a URL (including the strict encoding a navigate step sends and lowercase hex), and masks every value the run knows (a targets.json or vault binding, a fixture output, an extracted value) even with `JEVITATE_RUN_RECORD=off`. The `journey verify --mutate` native report is redacted for every secret its replays knew, not only secret parameters, is withheld if any URL- or JSON-encoded form remains, and is never written through a symlinked `.verify/reports`. A short secret equal to a code word (such as `ok`) no longer masks a run's `outcome`, verdict or error code, so the exit code is attached.
- 81312e7: A sign-in goal now ends succeeded when the app signs the run in but shows no sign-out or account control: a page that offered a sign-in control before the run typed its credentials, and offers none after, counts as the code-observed sign-in (the advisory scope check still decides that the whole goal is signing in). Before, such a run idled and ended blocked "answer not found" although the app had signed it in. That rule never applies while the page shows a sign-in error: an alert (`role=alert`, `aria-live=assertive`), an invalid field, or text saying the sign-in failed ("Incorrect email or password", "try again"). So a wrong password on an app whose home page swaps its Sign-in link for an error banner no longer reads as signed in.
- 81312e7: `journey run --allow <origin>` and `journey verify --allow <origin>` now let a step navigate to that origin under `--env` or `--base-url` (#803). Before, the origin check that runs before any browser read only the environment's own `allow` list. It refused the step with `E_ENV_ORIGIN_REFUSED` (exit 64), even though the help says `--allow` adds the origin. The refusal message now lists the `--allow` origins too, and it names `--allow` as a fix.
- 81312e7: A stale approval with fresh evidence is a human handoff, not a loop (#808). `journey readiness` (and `journey bundle`) list a strict-review item only a person's approval settles, such as "Changed since approval" or "Catalog links need re-review", under `awaitingHuman` with the owner's hash-bound commands, and no longer send you back to `journey review --strict`. Strict review and CI still fail until the owner approves; nothing is approved or waived. The `jevitate-promotion-ready` skill names this case.
- 81312e7: `import("@jevitate/cli")` works from an install (#815). The root export, `dist/index.js`, is now bundled like the `jevitate` bin; it imported the private `@jevitate/playwright`, which is never published, and failed with `ERR_MODULE_NOT_FOUND`. The release pack imports it in an empty prefix holding only the declared dependencies and checks that `buildProgram` and `versionString` are present and that it reports the bin's build identity.
- 81312e7: Strict review no longer blames an unchanged Journey for a proof from another jevitate version (#816). A stale proof now carries `staleCause`: `journey-changed`, `engine` (the Journey is unchanged, but the engine that recorded the proof computes its identity differently), `read-policy` (the target's `safety.readRequests` changed) `engine-unknown` (the receipt names no engine: written before 0.30.0) or `no-planner-identity`. Every verify receipt now stores `engine: {version, commit}`, so `engine` is read from the receipt, not inferred, and under `require-sensitive` a receipt that names no engine never counts. The review line, the policy reason and the readiness detail name the cause, and for `engine` recommend reviewing with the version that recorded the proof, or re-running `journey verify --mutate`. A mismatched proof still fails a policy that requires one.
- 81312e7: `journey verify` now explains a reloadThen-style end-state check that holds while the checks beside it fail (#817). End-state checks are judged one by one, so a check that held under a mutation was not blocked by the checks that failed beside it, and relaxing them would change nothing. The targeted refusal now says that, names every check that failed, and says when the held check is an absence check, which also holds on a page or view that has not loaded. `journey verify --plan` (and `--plan --json`, as `isolationNotes`) flags that shape before any browser opens: an end-state absence check that shares its mutations with other end-state checks. Verdicts are unchanged: such a check stays a `cascade` and the proof stays `inconclusive`. To prove it, first wait for content that shows the view loaded, for example by reopening the view in a later step.
- 81312e7: `journey verify --mutate` now saves its full redacted report before it prints anything (#818). If stdout is lost, for example when an SSH session drops, the per-mutation and per-assertion evidence is still on disk. The report goes to `.jevitate/journeys/.verify/reports/<id>/<stamp>-<sha256 prefix>.json`, mode 0600 in a 0700 folder. It holds the engine identity, the Journey and proof hashes, and the report itself. The canonical `.verify/<id>.json` receipt records the file as `nativeReport: { path, sha256 }`, and `--json` output carries the same field with an absolute path. A file is written once and never replaced, and the 20 newest per Journey are kept. If the report can't be written, nothing claims a file: the receipt and the output carry `nativeReportError` instead, and a warning goes to stderr. A secret parameter's value never reaches the file, and a report that still contained one is not written.
- 81312e7: A fresh install gets the tested Playwright (#825). `@jevitate/cli` depends on `playwright` 1.63.0 exactly, the version the release gate ran, where `^1.49.0` let a new install float to an untested one. An upgrade that changes the pinned Playwright needs `jevitate install-browser` once; until then browser commands refuse and name it. The release pack refuses a tarball whose Playwright is a range or differs from the frozen lockfile.
- 81312e7: Goal runs after a refused `blocked` (#826, the rest of #769). The refusal hint now finds and ranks a control the goal names in part or by a close variant (`Publish report` for "Publish the Q3 sales report", `Show demo` for "press Show the demo") ahead of one the page's instruction merely suggests; a control sharing only one of several words with the goal still does not count. A run whose decision budget runs out straight after a refusal says so in its reason ("decision budget ran out straight after a refused blocked", with the refusal), and its `goalReason` stays `budget`.
- 81312e7: `journey readiness --mode replay|prove` takes a secret parameter from the environment (#827), as `journey verify` does: `--secret-field <binding>`, or the target's `targets.json` `secretFields` for its `--env` / `--base-url`. Over MCP, `journey_readiness` reads only `targets.json`; a request never names a variable. The value never appears in the receipt.
- 81312e7: MCP `run_journey` and `queue_journey` take `noDoneCheck` and `requireDoneCheck`, the parity of `journey run --no-done-check` and `--require-done-check` (#800); not both. `jevitate journey queue` takes the two flags too. A queued call stores them, and `mission run` drains it with them.
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [8f899bf]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
- Updated dependencies [81312e7]
  - @jevitate/cli@0.30.0

## 0.29.1

### Patch Changes

- 1f35ad0: A credential typed into a credential field is always stored redacted, wherever its value came from (#829). Before, redaction matched only values registered with `--secret` / `--secret-field`, so a password stated in the goal text ("Create an account with … and password …") was recorded in the clear: the Recording's fill held `{ redacted: false, value }` and its `intent` kept the goal verbatim. Now a value typed into a password input, a password / one-time-code / card autocomplete field, or a credential-named field is recorded `{ redacted: true }` and becomes a run secret before it is typed, so the Recording intent, transcript, later model calls, result, evidence, issue drafts and screenshots mask it. Replaying such a fill fails with `E_REDACTED_FILL`, naming the field and how to bind it (`--secret-field 'label=<Field>=env:VAR'` or a targets.json `secretFields` entry). If you have Recordings or Journeys made from goals that stated a credential, check them for the plaintext value, delete or re-record them, and rotate that credential.
- Updated dependencies [1f35ad0]
  - @jevitate/cli@0.29.1

## 0.29.0

### Minor Changes

- A refused `blocked` in goal exploration leads to another model decision instead of ending the run as no-progress, and the refusal hint ranks a control the goal names first (#769).
- `journey find` also matches terms from a Journey's goal (#770), and `journey lint` honours a target's `safety.readRequests` as `journey review` does (#763).
- An unreleased source build now reports `x.y.z-source-<commit>` from `--version`, so it can no longer pass as a published version; release builds are unchanged, and the release flow checks the packed tarball's `--version` against its manifest (#784). A staging Release run with pending changesets now fails instead of concluding success without publishing (#782). Browser teardown signals only processes carrying this process's exact owner marker as a whole argument (#764).
- `journey review` shows a pending annotation draft as current or stale, with the command to approve or re-draft it (#765).
- Long-running commands end with a result. `journey verify --mutate` and `verify-fix` now report each replay on stderr, end with one JSON envelope on a signal, parent death, internal error or a run that has stopped making progress (`E_TERMINAL_SIGNAL`, `E_TERMINAL_PARENT_GONE`, `E_TERMINAL_INTERNAL`, `E_TERMINAL_WATCHDOG`, `E_TERMINAL_UNSETTLED`), and a closed output pipe can no longer turn a failing verdict into exit 0 (#764, #766, #767). `verify-fix` over the CLI and MCP writes a `verify-fix-<stamp>.result.json` and names it in its result.
- 82918f9: `journey run`: a `visible` postcondition that fails while its element is still there by its recorded anchor now says the app's text probably changed, and to update it in the step's target and expect or re-record the step. The check itself is as strict as before.
- d5d0295: `journey verify --mutate` now runs a closing replay as recorded, last, when the verdict could still change, and that replay has to pass. Like every replay it sends real writes, so a proof on a target you can't reset leaves more behind than it did in 0.28. It's counted in `--plan`'s `minimumReplays`.
- 59c9c20: `journey verify --mutate`: a proof with no pairs now says what to add. A `networkChecks` entry that names a POST on a Journey with no recorded write reads `inconclusive` as before, and the reason names the check and says: if this request is the step's write, add it to that step's `delta.requests`, or add the `metadata.mutationPairs` entry it spells out. Verdicts don't change.
- 1f16677: `journey verify --mutate --resume` now runs an errored pair again instead of reusing it, so one errored replay no longer means starting a long proof over. It also accepts a proof that finished `inconclusive` on errored replays and nothing else; any other finished proof is still refused with `finished`. `--status` says which. A pair that skipped its control because the verdict looked decided also runs again, so a repaired error can't leave an unvouched reading to turn the proof `proven`. A failed fixture restore now also stops a targeted proof and a sibling re-run at once, rather than after their next replay. `--status` `completed` now counts only what a resume keeps, with `toRunAgain` beside it. A pair run again sends its real writes again. A replay that stalls with a write open, or whose close never finished, now leaves the proof `inconclusive` on resume, as one that throws does, and the `finished` refusal of such a proof says to rerun with plain `--mutate`.
- 765ee00: Behaviour change: over MCP, a Journey now has to be promoted and its approval current to run. `run_journey`, `chain_journeys` and `run_load_test` refuse an unpromoted Journey (`E_JOURNEY_NOT_PROMOTED`), one changed since its approval (`E_JOURNEY_APPROVAL_STALE`) or one whose approval can't be read (`E_JOURNEY_APPROVAL_UNKNOWN`), before any browser, naming the command that fixes it. `journey run` still runs them and warns once on stderr. `load run` now refuses an unpromoted Journey, as its help always said. Over MCP, `run_check` and Journey-anchored missions also refuse a stale approval. (#788)
  
  Behaviour change: an MCP-driven replay no longer clicks session-ending, destructive or paid controls, nor presses Enter in a field whose form's default button is one, however the key is spelt and inside a frame too, and no longer lets a write leave the browser for an origin outside the run's allowlist, and doesn't replay on an environment flagged `production: true`. It ends with a typed refusal (`E_RUN_REFUSED_DESTRUCTIVE`, `E_RUN_REFUSED_OFF_ALLOWLIST_WRITE`, `E_RUN_REFUSED_PRODUCTION`) that names the setting. Only a person lifts these, per target, in `~/.jevitate/targets.json`: `mcpRun.allowDestructive`, `mcpRun.allowOffAllowlistWrites` (origins) and `mcpRun.allowProduction`. An app whose pages post to third-party telemetry needs those origins listed. `regressions run` and `regressions capture` over MCP now run under the same floor, with the same codes, and `verify_fix` refuses a production origin or environment, or a mission whose allowlist holds one. A write to an origin flagged `production: true` is refused whatever the allowlist says, unless that origin's own `mcpRun.allowProduction` lifts it. `journey run`, `regression run`, `regression capture` and `verify-fix` on the CLI are unchanged. (#789)
  
  Every `run_journey` and `journey run` now leaves one value-free record under `.jevitate/logs/<date>/journey-run-*.json`: Journey id and hash, origin, outcome, step count, writes by method and path shape (only what the Journey itself recorded as literal route text survives in a path; the rest reads `:id`), timestamps and channel. A record that can't be written never changes the run's outcome; it is reported as `runRecordError`. `logs prune` covers these records and now also the proof receipts in `logs/verify-progress/`. (#790)
- c259423: **Behaviour change over MCP.** A Journey that needs a secret parameter (declared `secret: true`, or named like a credential) no longer runs over MCP: `E_SECRET_PARAM_OVER_MCP`, before anything runs, on `run_journey` with or without a value, and for a value on `verify_journey`, `journey_readiness`, `chain_journeys`, `demo_journey`, `annotate_journey`, `run_load_test`, `run_exploration` and `sources`. These calls used to run with the value, which meant it had passed through the model. A person runs such a Journey on the CLI, or it uses a stored session. `${setup.x}` references are unchanged, and so are params that are not secret, with one exception: a name that reads as a credential, described below. A secret in a `navigate` URL now runs on the CLI only.
  
  `journey run` takes `--secret-field '<label|testId|id|name>=<value>=env:<VAR>'`, the binding a Journey is authored with, and on the CLI `targets.json` `secretFields` apply to it with `--env` or `--base-url`, so a secret parameter stays off the command line. `--param` with a secret parameter keeps working on the CLI and now warns on stderr. See `docs/journeys.md`.
  
  Which names count as credentials changed, everywhere that name check is used. It is now deliberately broad, and adds `pwd`, `authorization`, `auth`, `bearer`, `jwt`, `pin_code`, `privateKey`, `accessKey`, `key`, `mfa`, `ssn`, `cvv`, `csrf`, `signature`, `nonce`, `card_number`, `webhook_url` and foreign words for password, so these are redacted and refused over MCP. A stored Journey under such a name still loads: assertion references and request-body shapes keep their older, narrower rule. `passengers`, `token_count` and other ordinary names that match stay refused over MCP until the parameter declares `"secret": false` and a person approves that Journey (a typed `journey promote` or a verified PR review). An approval over MCP, a scripted or unrecorded one, or a stale one lifts nothing, and a source's Journey can't lift it.
  
  A value `--secret-field` or `targets.json` supplies goes in only at a field on its own origin (the entry's, or for the flag the run's allowlist), checked on `fill`, `select` and `editText` with the field in hand: anywhere else, as after a redirect, the step fails with `E_SECRET_ORIGIN_REFUSED`, and a `navigate` URL or `http` check holding one refuses before anything runs. Two secret parameters on one binding, or two bindings on one parameter, now refuse instead of typing a guessed value. A fixture output named like a credential is redacted and left out of `fixtures.outputs`, in `secretOutputs` or not.
  
  **Capability cost: a secret-bound Journey can't self-heal or be annotated in 0.29.0.** Nothing secret-bound goes to a model. A Journey with a secret parameter, a fixture secret or credential-named output, or a step that can extract a credential skips self-heal from step 1, and the step fails saying why. `journey annotate`, `annotate_journey` and `create_demo` refuse such a Journey with `E_MODEL_REFUSED_SECRET`. This reaches working Journeys whose only secret is a broad name: `passengers=2` or `extract as: "token_count"` loses self-heal and annotate until a parameter of that name declares `"secret": false` and a person approves the Journey, which both refusals now say. `explore --strategy coverage|exploratory` refuse `--secret` with `E_EXPLORE_SECRET_UNSUPPORTED`; `--feature` now masks it in its transcript, Recordings and result, and on the model paths masking now comes before every cut, busy indicators and hang replays included.
  
  A run that would type or navigate with masked text fails (`E_REDACTED_VALUE`) instead of reporting `ok`, and `journey chain` hands a consumer the value as extracted, except under a name like `apiKey`. A stale `secret: false` lifts nothing on the CLI either. `verify-fix` and `regression` `--param` warn for a secret parameter.
  
  With `HOME` overridden and the working directory below the account's real home, the real `~/.jevitate` no longer reads as a project, so logs stay under `HOME`. It still counts when it holds an `environments.json`, when the home is the working directory's git root, or, outside any repo, when it holds no per-user files. The review sheet warns about `secret: false` on a credential-like name.
- 82bf779: `journey verify --mutate`: a refused targeted proof now says what to do. "step:4 is not before the target step:3" adds that step 3 held under the mutation and how to make it read what the mutation removes; "is not paired" names the exact `metadata.mutationPairs` entry to add. Verdicts don't change.
- 11d75b5: `journey verify --mutate` now treats a `no-store` write as answered once its body has been reported. A POST answered with `Cache-Control: no-store` whose body the page does not read never reports that it finished, so a proof read `inconclusive` ("a write still unanswered") about a request answered in milliseconds; those proofs can now reach a verdict, at up to 2s per replay with such a write. A write a new document sends keeps its reported body when that document's DOMContentLoaded comes. Any other response keeps its write open until it finishes, and a response alone answers nothing: a server that sends its headers and keeps working still reads `inconclusive`, unless the opened page's top frame loads a new document first, which drops the write as an abort. A frame or a popup starting to load no longer drops the writes of the document that is loading. A write answered and then aborted, or dropped with its document, gets 2s too. Stated in `docs/outcomes.md`: a `no-store` body whose first bytes have arrived, on a page that reads it, holds an unread clone or used `sendBeacon`, or a form POST whose page streams, reads as answered after those 2s, which can be a false reading; an unread `no-store` body over about 2 MB, or a write from a dedicated worker or a popup as it opens, stays `inconclusive`. A block-write now also notices its write being answered after the block when the body is unread. `journey run`: a `responseStatus` check on such a request now reads its status instead of failing with "still awaiting a response"; a gRPC-web or Connect response still waits for its body, since its result can be in the trailer.
- 23603d0: `journey verify --mutate`: "a write still unanswered" now names the replay that had it open and the write. It blamed a mutation such as `skip:2` even when only the independence replay or a control had run, and neither applies a mutation.

### Patch Changes

- 2009e9b: A goal run no longer stops `blocked` beside a control whose whole name its goal states when the page gives an instruction that doesn't name that control. The refusal now names it (`Show`, from a goal of "press Show the demo"), ahead of a control the page merely suggests. (#769)
- 7ddf438: A failed control's `controlDiagnostics` no longer has `indicates`, the inferred label for why it failed, which was never checked against a real failure. The counts it was read from stay.
- e547fa8: JSON output's `engine.version` now carries the same source-build marker as `--version` (`x.y.z-source-<commit>`), as do MCP's server version and SARIF's tool version, so a checker reading JSON can tell an unreleased source build from the published `x.y.z`. A release build reports plain `x.y.z`, as before. (#784)
- 3f7d3dc: A `journey verify --mutate` proof now gives up its kept machine slot to a run that starts waiting while a hook runs between replays. It looked only at a session's close and at the next open, so a long hook could push the other run past its admission limit.
- 68b0ba7: `journey verify --plan`'s `minimumReplays` now counts what a proof runs: the base, the independence replay, one per mutation and the closing replay. It said the base plus one per mutation, which was short by two. Relaxed and targeted replays, controls and re-runs still add to it.
- f5f125c: `journey verify --resume` now accepts a proof that ended `inconclusive` because its independence replay errored. It runs that replay again against the base it re-measures, as every resume does, so an old result is never read; another error leaves the proof `inconclusive`. A proof whose replays crossed state, or whose fixture restore failed, still can't be resumed. (#787)
- bdec689: `verify-fix --result` no longer writes its own output beside an input inside a git work tree, such as `tests/fixtures/x.json`, where it dirtied the tree. It goes to that repo's `.jevitate/logs/<date>/`. An input already under `.jevitate/logs/`, or outside any repo, keeps its output beside it.
- 54b3f2d: `journey verify --plan` and the proof's report now say plainly when no reset hook or fixture is set, with how many of the planned replays can send real writes (`summary.writeReplays`, and `noReset` in `--json`).
- c5e6a58: `journey verify --plan` and `--mutate`, and `journey readiness` in `prove` mode, now honour the target's `safety.readRequests`, as `journey lint` and `journey review` already did. A POST the target declares a read no longer gets `skip` and `block-write` mutations, and an invalid targets file is refused with `E_TARGET_CONFIG`. (#763) A proof's receipt now records them, so changing them stales the proof, and a resume refuses a checkpoint made under others.
- Updated dependencies [2009e9b]
- Updated dependencies [7ddf438]
- Updated dependencies [e547fa8]
- Updated dependencies [3f7d3dc]
- Updated dependencies [68b0ba7]
- Updated dependencies [82918f9]
- Updated dependencies [d5d0295]
- Updated dependencies [59c9c20]
- Updated dependencies [1f16677]
- Updated dependencies [f5f125c]
- Updated dependencies [765ee00]
- Updated dependencies [c259423]
- Updated dependencies [82bf779]
- Updated dependencies [bdec689]
- Updated dependencies [54b3f2d]
- Updated dependencies [c5e6a58]
- Updated dependencies [11d75b5]
- Updated dependencies [23603d0]
  - @jevitate/cli@0.29.0

## 0.28.3

### Patch Changes

- Updated dependencies [ea67344]
  - @jevitate/cli@0.28.3

## 0.28.2

### Patch Changes

- Updated dependencies [1d68ac9]
  - @jevitate/cli@0.28.2

## 0.28.1

### Patch Changes

- e8ffa56: Find promoted Journeys by exact ID and by noncontiguous search terms.
- Updated dependencies [e8ffa56]
  - @jevitate/cli@0.28.1

## 0.28.0

### Minor Changes

- ff95aee: Record a goal run's reload — the #303 persistence re-check after a write and the model's reload op — as the `reload` Step, not a `navigate` to the query-free pathname (#754). Replay now re-loads the live page (`page.reload()`), so a server-generated query value (e.g. `?id=<fresh>`) is never written into the Recording and the steps after the reload find the page the replay actually created.

### Patch Changes

- 5d60a8d: Authoring asserts an activated ARIA tab as `aria-selected=true`, with or without an action delta, instead of the unreplayable `[selected]` text check or a vacuous `count … min=0` (#756). ARIA snapshot state markers (`[selected]`, `[checked]`, `[expanded]`) are never serialized as literal text.
- Updated dependencies [6659028]
- Updated dependencies [ff95aee]
- Updated dependencies [5d60a8d]
  - @jevitate/cli@0.28.0

## 0.27.0

### Minor Changes

- f281118: When no-progress fires beside a unique safe forward control, the #172 last-chance turn becomes a targeted #688-style recovery turn: the model gets exactly one bounded decision restricted to that control, while hidden, disabled, ambiguous, destructive, financial and approval controls stay excluded and code never clicks a candidate. Without a unique safe forward control the generic last chance is unchanged (#747).

### Patch Changes

- cd2ae45: `explore-author-journey` argument errors name the missing flag and print a corrected, copy-pasteable invocation (secret values redacted), under the command's own `E_EXPLORE_AUTHOR_JOURNEY_ARGS` and exit 64 (#744).
- 5500221: `campaign run`'s preflight also checks the session's declared persona context and the host's readiness before any mission (#746): a job whose session's personas-file `context` (`{organization, role}`) does not match the context its Journey declares is refused with `E_CAMPAIGN_PREFLIGHT` (only the session file's basename is reported), and a starved host is refused with `E_HOST_STARVED` rather than folded into the campaign preflight. The default start-URL probe is now the HTTP origin-readiness probe: only DNS/connect failures and HTTP 5xx (or no response) are unreachable, so a 401/403 auth wall on the origin root still passes. `campaign run` also takes `--ignore-host-load` (MCP `run_campaign` `ignoreHostLoad`, forwarded to every mission) to start on a starved host. `--skip-preflight`/`skipPreflight` still records `preflight.skipped`.
- 3b6314b: Network success checks may bound how many requests matched (`count=exact|min|max:<n>`) and declare the JSON request-body fields a matching write must carry (`body=name:predicate,…`). Matching compares field names and JSON types captured in memory — never values — and a failed run names each declared shape it did not see (#743).
- 5896b01: `jevitate login` selects and asserts a persona's declared `context: {organization, role}` before it captures the storage state — a labelled control or a "Choose your workspace" card — so the saved state reopens directly in that organization and role, with no chooser (#741).
- 4db543e: Personas files may declare an optional top-level `context: { organization, role }`; `loadPersonasFile` exposes it as typed `PersonaContext` and refuses unknown keys inside `context`, while personas without it are unchanged (#741).
- f40fb80: Retry the first navigation a short, bounded number of times before any action or write (#742). A target that refuses the first navigation while its origin answers a plain HTTP probe is no longer finalized `target-unreachable`: the bounded retry records what each try did in the run result's `attempts[]`, runs its backoff on the injected clock, stays within a 60 s worst-case budget, and never retries a guard-blocked departure.
- Updated dependencies [cd2ae45]
- Updated dependencies [5500221]
- Updated dependencies [8d3c0e8]
- Updated dependencies [3b6314b]
- Updated dependencies [f281118]
- Updated dependencies [5896b01]
- Updated dependencies [4db543e]
- Updated dependencies [f40fb80]
  - @jevitate/cli@0.27.0

## 0.26.1

### Patch Changes

- 398daf9: Bind production release verification to the release-candidate artifact that was available when staging published it, preventing a later same-tree rebuild from blocking an otherwise byte-verified promotion.
- Updated dependencies [398daf9]
  - @jevitate/cli@0.26.1

## 0.26.0

### Patch Changes

- b097a84: `journey verify --mutate` now accepts the same viewport, device, and geolocation context as Journey replay and applies it to the baseline and every mutation replay. The `verify_journey` MCP tool exposes the same arguments, and verification receipts bind their proof hash to the effective browser and emulation context, so location- and device-dependent Journeys can produce mutation proof that cannot be reused under different coordinates or browser settings (#721).
- Updated dependencies [f570a65]
- Updated dependencies [dca5552]
- Updated dependencies [0cefa0d]
- Updated dependencies [9c5a5f5]
- Updated dependencies [b097a84]
- Updated dependencies [905f1c9]
  - @jevitate/cli@0.26.0

## 0.25.0

### Minor Changes

- dd69ed4: A model `blocked` beside a visible enabled safe control now gets exactly one recovery turn, restricted to the safe controls the actionable-control evidence named, so an excluded control (hidden, disabled, ambiguous, destructive, financial or approval) is never offered or automatically selected. When no safe control exists — or the single turn does not advance the goal — the blocked ending carries a durable actionable-control outcome naming the excluded classes and the exact resume identity (page URL + page state signature + control locator) a manager resumes from (#688).
- a34fbac: `journey verify --plan` and MCP `verify_journey` with `plan: true` now preview the exact mutation/assertion graph and minimum replay count without opening a browser or target. Promotion skills tell agents to inspect this static preflight before spending a mutation-proof budget.

### Patch Changes

- Updated dependencies [8f48c0c]
- Updated dependencies [dd69ed4]
- Updated dependencies [a34fbac]
  - @jevitate/cli@0.25.0

## 0.24.2

### Patch Changes

- efb9b3e: With an explicit `--job-wait-ms`, a busy region the app declares (`aria-busy="true"`) is waited out within that budget instead of ending as a `ui-no-progress` hang at the render ceiling (#687). A hang that stands before the budget is spent no longer says it is past the budget: its detail gives the budget used, the wall-clock time since the first deferral and when the app last completed a request (#689). `--ignore-no-progress` also matches a busy indicator's visible words, not only its description (#687).
- Updated dependencies [efb9b3e]
  - @jevitate/cli@0.24.2

## 0.24.1

### Patch Changes

- 8e7c41b: A write goal that stalls before any write of the run succeeded is now told no write was made yet, on a rejected `report` and on the no-progress last chance, as a rejected `done` is since #667, so the run spends its last turn going back to submit the change instead of on a report that must be rejected (#680).
- Updated dependencies [8e7c41b]
  - @jevitate/cli@0.24.1

## 0.24.0

### Minor Changes

- 47875a4: The done judgment is told, as a trusted code fact, when every value the run's writes sent was read back from the server and how many the page shows. A write goal now includes import, upload, update, change, edit, rename, delete and remove, and a rejected `done` before any write succeeded says no write was made yet (#667).

### Patch Changes

- fffcd67: Publish the immutable Jevitate repository-catalog v2 contract with portable approval hashes while preserving the immutable v1.0.0 artifact for previous-major consumers. Producer tests bind the published schemas to Jevitate's runtime schemas and pin v1's manifest digest.
- 1912536: A field holding what the run itself typed on the current page load no longer counts as reading back a sent value (#671). Retyping a sent message into its composer after a reload let a send that stored nothing be reported as done.
- Updated dependencies [fffcd67]
- Updated dependencies [1912536]
- Updated dependencies [47875a4]
  - @jevitate/cli@0.24.0

## 0.23.0

### Minor Changes

- c81a0d3: An import or other write that answers success but keeps nothing is no longer reported clean when the run never typed what it sent (#649). After a 2xx write, the values in its request body that the page then lists (an import's rows) must show again on a page loaded from the server before a `report` or `done` can rest on them, and the run is told when one does. A done whose writes the app was seen to keep this way now needs only even odds from the advisory page judgment instead of 0.75, which removes the false alarms on complete jobs scored just under the threshold (#645). On the accuracy lab: the phantom import is caught on 4 of 4 runs (1 of 6 on 0.22.0) and the phantom message on 4 of 4, with all 20 clean runs clean.

### Patch Changes

- d333507: Two timing fixes that also made CI flaky. A backend log line that a click's request writes just after the step settles now stays on that click when the run's next step is `done` or `blocked`; before, under load it could move to that ending step and be missing from the click's evidence (#653). An adversarial run no longer counts a form submit as "blocked by validation" when no field is invalid and the request is only slow to be reported; it waits up to a second for the request first (#657).
- c147b65: A `waitFor` step's documented `expectedResult` no longer draws an `intent-uncovered` warning: the wait's target and state are enforced when the step runs, so they count as its checked outcome in `journey lint`, strict review and linked readiness (#659). Steps whose effect really is unchecked still warn.
- Updated dependencies [d333507]
- Updated dependencies [c81a0d3]
- Updated dependencies [c147b65]
  - @jevitate/cli@0.23.0

## 0.22.0

### Minor Changes

- 1a1faf3: Verdict accuracy, measured. On a seeded-defect lab of 42 runs with known ground truth, goal-run precision rose from 64% to 90% and usability precision from 60% to 90%, while recall stayed at 100% (every planted defect still found). Inconclusive runs fell from 2 to 0, and the 42 runs take 6.5 minutes instead of 30. The changes:
  
  - A message form addressed to a recipient (a To or Contact field beside Message and Send) is no longer driven as a chat with the app (#638): the run types the requested text instead of the goal prompt, and doesn't wait 60s for a reply after each send.
  - Selecting a page default that is already selected is accepted once as a no-op instead of a refusal that derailed the run (#639). Re-choosing an option the run set itself, or a placeholder, is still refused (#273).
  - A wizard step that changes only its progress indicator ("Confirmation 1 of 3" to "2 of 3") is told to the model as new text, so goal runs no longer abandon working wizards (#640).
  - Usability no longer reports a stuck job for a completed 2xx write on a reusable form (#641), and reports `signal-repeated-advance` ("slowed", never a defect) when the same Continue / Next / Confirm is needed 3 or more times in a row (#642).
  - `jevitate check` reports desired-outcome target misses against a clean replay's floor in `check.json` `outcomeTargets` (#643). Advisory: a miss never fails the check.
  - The lab ships with the repo (#644): `test/fixtures/accuracy-lab`, `scripts/accuracy-lab/run-matrix.mjs` and `score.mjs`. `docs/accuracy.md` has the current rates and the remaining failure modes: a `done` judgment that can't separate finished from unfinished jobs (#645, so the threshold stays 0.75), and silent data loss of content the run didn't type (#649).
- 3b1d6a4: A save that answers success but never stores what was entered is no longer reported clean (#647). After a 2xx write, what the run typed counts as evidence for a report or a `done` only once a page loaded from the server shows it again: before such an ending rests on a page showing it, Jevitate reloads that page once and checks (a verification read, not recorded as a Journey step). A page showing the value right after the write may be the client's own echo. On the accuracy lab, a message the server accepted but never stored is now caught on 6 of 6 runs (1 of 6 before), with no new false alarms on the working variants. Content the run did not type, such as a prefilled import, is not covered yet (#649).

### Patch Changes

- Updated dependencies [1a1faf3]
- Updated dependencies [3b1d6a4]
  - @jevitate/cli@0.22.0

## 0.21.1

### Patch Changes

- CI only: the Chromium install retry waits for the dpkg lock left by a timed-out attempt instead of failing at once (#627). No change to the CLI.
- Updated dependencies
  - @jevitate/cli@0.21.1

## 0.21.0

### Minor Changes

- bac9f0d: `journey chain` fails closed on rejected records and requests (#624): a request whose matching record was rejected is never run and now fails the chain (exit 1, MCP `chain_journeys` error) instead of passing because an empty run list had no failures. The result reports `requests: { total, ran }`; an intentionally empty request batch still succeeds. A `url` handoff field may declare exact data `origins`, validated as data instead of against the browser origins, so a localhost-only run can carry an external reference URL without being allowed to visit it. Linked `journey readiness` replay fails with the first rejection named (`<key>: <field> <code>`), and prove's consumer hint names it too.

### Patch Changes

- Updated dependencies [bac9f0d]
  - @jevitate/cli@0.21.0

## 0.20.0

### Minor Changes

- 73aa802: `journey verify --mutate` accepts declared `metadata.targetedProofs` plans (#616): when an automatic targeted proof stops at its bound of 4, the report carries `suggestedTargetedProofs`, and a human-reviewed plan (at most 8 earlier `step:<n>` postconditions, each paired and itself proven sensitive to the mutation) runs one targeted replay plus one unmutated control. `journey readiness --mode prove` suggests the plan instead of asking to remove the checks, `journey review` lists each plan, and a proven target reads `declared plan relaxed …` with `declaredProof: true`.
  Request checks count a request only when the capture saw it **sent** after the window began (identity, not a timestamp): a late response from an earlier attempt never satisfies a restarted step (#617).

### Patch Changes

- Updated dependencies [73aa802]
  - @jevitate/cli@0.20.0

## 0.19.0

### Minor Changes

- a05a3d2: `journey chain` takes producer params (`--param name=value`, MCP `params`), validated before anything runs (`E_CHAIN_PARAMS`); `journey readiness --with` passes them through the chain and refuses unknown params (`E_READINESS_PARAMS`) (#608).
  `journey verify --mutate` proves an assertion that an earlier intentional defense masked, by relaxing those earlier step postconditions one at a time (bounded at 4), and reports `targeted`, `relaxedSites` and `targetedRefusal` (#609).

### Patch Changes

- Updated dependencies [a05a3d2]
  - @jevitate/cli@0.19.0

## 0.18.1

### Patch Changes

- df5af84: `journey review/promote/lint/migrate`, `journey readiness` and `journey bundle` read the catalog of `--project` (they read the working directory's project's catalog) (#585).
  `journey readiness` passes the proof of a read-only Journey that takes no input (nothing a mutation could break) (#581).
  `journey bundle` lists only the approvals and promotions still pending, each once (#584).
- 3797dfe: `publish journeeze` reads the upload limit from `whoami` (`limits.maxUploadBytes`, default 95,000,000 bytes) and refuses an oversized bundle before sending it (#596). `handback.evidence.failedAt` is 1-based, as the step a person counts.
- Updated dependencies [df5af84]
- Updated dependencies [3797dfe]
  - @jevitate/cli@0.18.1

## 0.18.0

### Minor Changes

- 03056c2: Linked-Journey ergonomics: `journey readiness` / MCP `journey_readiness` (#581), typed handoffs between Journeys (#582), a prepare-only boundary with a typed handback outcome (#583), `journey bundle` / MCP `journey_bundle` (#584), and `--project` / `--journeys-dir` with `jevitate where`, deprecating `--dir` (#585).

### Patch Changes

- Updated dependencies [03056c2]
  - @jevitate/cli@0.18.0

## 0.17.0

### Minor Changes

- 5c1252a: Two-Journey workflows: `journey chain` / MCP `chain_journeys` (discover once, prepare an approved reply per matched request, never send) and indexed `forEach` outputs (#580); option-aware select mutations and reviewed `mutationValues` (#579); `guard-param` proves input checks before the action, and action `{var}` reads are run inputs (#580).

### Patch Changes

- Updated dependencies [5c1252a]
  - @jevitate/cli@0.17.0

## 0.16.2

### Patch Changes

- c5bc6df: Expand npm setup and next-step documentation, link the public websites, and explain how the
  open-source Jevitate journey tool connects to Journeeze's hosted help and feedback service.
- Updated dependencies [c5bc6df]
  - @jevitate/cli@0.16.2

## 0.16.1

### Patch Changes

- 84a66b9: `journey run` (and verify, prefix, campaign, load and `source run`) accepts a declared parameter that only an assertion names, requires it when missing and still refuses an undeclared one (#573).
- Updated dependencies [84a66b9]
  - @jevitate/cli@0.16.1

## 0.16.0

### Minor Changes

- f749e06: Reusable, parameterized Journeys: assertions can refer to parameters and extracted values (`{ "var": "name" }` or `${name}`) and `verify --mutate` proves them (#562, #565); fixture restore steps can look up what a Journey created (#560); environments map named secondary origins such as an API (#561); check suites generate per-run unique param values (#563); `jevitate record` writes a take file that `recording diff`/`postdoc` accept (#564), and `recording propose` drafts parameters, outputs and checks from two or more takes (#566). Relaxed mutation replays stay schema-valid (#567).

### Patch Changes

- Updated dependencies [f749e06]
  - @jevitate/cli@0.16.0

## 0.15.1

### Patch Changes

- 3221ba2: `journey verify --mutate` no longer reports a write Journey as inconclusive when the write step's own postcondition fails first (#554). The mutation is replayed once more with that postcondition left out, so the step's `expectRequests` and the end-state checks are judged on their own.
- Updated dependencies [3221ba2]
  - @jevitate/cli@0.15.1

## 0.15.0

### Minor Changes

- b801fba: `journey run` and `journey verify` take `--allow <origin>` (repeatable), so `verify --mutate` can block a write to another origin and a split-origin app's Journey reaches a conclusive mutation proof (#542). `explore-author-journey` records the origins it was given as `metadata.allowedOrigins`. A replay's allowlist is the recorded site (or the `--env` origins), plus `metadata.allowedOrigins`, plus `--allow`. MCP `run_journey` and `verify` take no `allow` argument: they get the recorded origins.
- eb4d704: `http:` end-state checks prove a write whose effect is off the app's UI (#543), such as a password-reset email in a dev outbox: `--success 'http:GET <url>|jsonPath=$.messages[*].Subject|includes=Reset'` (also `status=`, `equals=`, `exists`, `textIncludes=`, `within=`) on `explore`, `explore-author-journey` and MCP success strings. The check is a polled GET to an origin in the run's allowlist, with no credentials and no redirects followed; the body is capped at 1 MiB and never saved. It satisfies `no-persistence-check`, and `journey run` and `verify --mutate` judge it. A transport error counts as unevaluable, never as mutation proof. New lint rules: `http-check-off-allowlist` (error) and `http-check-without-reset` (warning). A Journey's recorded fixtures may now reach its allowed origins, so they can reset the outbox before every replay.
- b801fba: `explore-author-journey` takes `--fixtures` (with `--before`, `--after`, `--fixture-identity`), set up before and restored after every take (#544). The Journey records `metadata.fixtures` (`{ file, specHash }`), and `journey run`, `verify --mutate` and `annotate` reuse it with no flag. Precedence is `--fixtures`, then the recorded file, then the environment's. A missing recorded file is refused with `E_FIXTURE_SPEC` before any browser opens; a changed spec runs with a warning and `fixtureDrift` in the result. MCP `author_journey` takes `fixtures` and `fixtureIdentity`. `explore-author-journey` also takes `--log-*` (backend-log) flags and `--allow-writes`; MCP `author_journey` maps `allowWrites` and omits the log flags, like `run_exploration`.

### Patch Changes

- 5d63b69: Releases publish the bytes CI tested (#534). A push to `dev` that passes the full suite packs both packages into a release-candidate artifact named after the git tree. Promotion PRs into `staging` and `main` reuse that verdict when their merge tree matches. A merge to `staging` publishes those tarballs to npm as `next`, and pushing the `vX.Y.Z` tag on `main` moves `latest` to the same version without rebuilding (a merge to `main` only reports that the tag is ready to push). `jevitate --version` now also prints the tree hash (`x.y.z (commit <sha>, tree <tree>, built <time>)`), so a build packed from a dev commit matches the `main` commit that released it.
- e055a86: The pixel mask no longer trusts a page's `requestAnimationFrame` (#547). It uses only the browser's own `requestAnimationFrame`, `MutationObserver`, `getBoundingClientRect` and `Range.getClientRects`, captured before any page script, so a page that replaces them (a polyfill, an animation library, test hooks) cannot make a recorded frame show a secret unmasked. If one was already replaced before the mask loaded, masking fails closed: the whole viewport is painted over, and screenshots and capture sessions are refused with `E_PIXEL_MASK` (reason `untrusted-primitive`).
- Updated dependencies [5d63b69]
- Updated dependencies [b801fba]
- Updated dependencies [eb4d704]
- Updated dependencies [b801fba]
- Updated dependencies [e055a86]
  - @jevitate/cli@0.15.0

## 0.14.1

### Patch Changes

- f524100: Released from GitHub Actions through npm Trusted Publishing, with a provenance attestation on both packages. The CLI is unchanged from 0.14.0. The release script now builds every package with `pnpm -r build`, so the cli's build-info step runs on a clean checkout.
- Updated dependencies [f524100]
  - @jevitate/cli@0.14.1

## 0.14.0

### Minor Changes

- 578e4dd: Opt-in navigation guard, stricter store ids, and housekeeping (#520, #521, #522).
  - **`--block-off-allowlist-navigation` (#521):** opt-in for mission runs (goal, usability, adversarial, coverage, exploratory, `--feature`). Also on MCP as `run_exploration.blockOffAllowlistNavigation` and as a suite option. In the mission's own browser session, a page navigation to an origin outside the allowlist (a link, `location.href`, a form GET or a popup) is stopped before it loads: the browser answers it 204 and the page stays put.
    - The run treats it as a departure. A goal run stops `blocked` with the URL in the transcript. Adversarial lists it in `scope.departures` and resets. Coverage, exploratory and feature runs record it and never expand it.
    - Server redirects still pass, so the check after each settle is still the guard. Subresources and fetch/XHR load as usual. The HTTP cache is off for a guarded run.
    - It never applies to login, `journey run`, `source run`, `load`, `record` or `demo` sessions.
    - Without the flag nothing changes. `allowedOrigins` is now documented as what it is: the session's authorized origins, which scope the geolocation grant. It is not a network guard (docs/design/allowed-origins.md).
  - **Store ids (#520):** recording, mission, mission-target and publish ids now go through the shared safe-name rule:
    - letters, digits, `.`, `_` and `-`, starting with a letter or digit, at most 128 characters;
    - every path is resolved inside its store.
  
    An empty id, `..`, a slash or backslash, NUL, `:` or a drive prefix is refused with `E_INVALID_NAME` (exit 64) instead of the old "path traversal risk" error. Source-trust ids keep their wider rule (a source name may contain a space), now also refusing empty, NUL and `:`. Every id jevitate generates already fits.
  - **Housekeeping (#520, #522):**
    - The small helpers (`isRecord`, `isPlainObject`, `isNodeError`, `sha256`) now live once in the shared domain package, replacing the ~35 private copies.
    - The last `any` types are gone.
    - `knip` now runs in `pnpm lint`, and the unused code it found is removed.
- 257b492: Promotion-ready workflow (#523): an agent hands a Journey over only when the owner's review sheet is clean.
  - **`journey review --strict`:** exits 1 on any ⚠ attention item and runs the job/persona link checks without `--readiness`; ○ items and Jev never fail it. `--json` adds `strict: { passed, warnings }`; `--stale --strict` is refused. MCP `review_journey` takes `strict`.
  - **Mutation proofs:** `journey verify --mutate` records a `proofHash` over executable content only, so `journey annotate --approve` rewording goal, success criteria, objectives or expected results no longer stales the proof (an approval still goes stale).
  - **Link warnings:** `journey lint` and `explore-author-journey` warn `missing-job` / `missing-persona` with fix commands; the exit code is unchanged.
  - **`catalog draft persona|job <id> --name …`:** adds a DRAFT catalog entry, never approves it (MCP `catalog_draft`).
  - **`journey link <id> --job|--persona|--unlink-job|--unlink-persona`:** sets or clears a Journey's catalog links, refusing an unknown id (exit 64, listing the catalog's ids); a draft entry is linkable and flagged as still needing approval; on a promoted Journey the approval goes stale with the re-approve command printed; the mutation proof stays fresh (MCP `journey_link`). The lint fix hints now print `journey link` first.
  - **`catalog status --strict`:** exits 1 on a stale persona/job approval or a promoted Journey linking an unapproved/unknown entry or no job/persona (MCP `catalog_status.strict`).
  - **Skill:** new `jevitate-promotion-ready`, with the ordered owner approval commands; `jevitate-record` and `jevitate-run-journey` link to it.
- c8ce3fe: Scope regions for adversarial, coverage and exploratory runs (#519). A multi-step sub-flow rendered in place (same URL, no `aria-modal`) no longer has the whole page and app shell in its coverage denominator.
  - **`--scope-region <descriptor>`:** repeatable, the `--success` descriptor syntax (`testId=import-view`, `role=region;name=Import`). Only controls inside a match count toward `coverage.controls` and are enqueued or hunted; the rest stay reachable but are never coverage. It applies to `--strategy adversarial`, `coverage` and `exploratory`; any other strategy, a bad descriptor, or `--scope-region` beside an anchor region is refused with `E_EXPLORE_ARGS` (exit 64). Don't lower `--min-control-coverage` for an in-place sub-flow; declare its region.
  - **MCP and suites:** `run_exploration` takes `scopeRegion` (a list of descriptors) and a suite item takes the `scopeRegion` option, with the same strategy limits.
  - **Journey anchors:** `metadata.anchors[].region` and `journey anchor add --region` (MCP `journey_anchor_add.region`). A run from the anchor uses it and `--scope-region` cannot override it. Changing it makes a promoted Journey's approval stale, like any anchor edit.
  - **Results:** adversarial `coverage.controls` is the region's and decides `sufficient`; `coverage.pageControls` is the route-wide count, and `coverage.region` gives the spec and step counts. Coverage and exploratory runs carry `scope.region` (`outOfRegionControls`, `stepsWithoutRegion`). After 2 consecutive steps without the region an adversarial run goes back to its start (counted in `outOfScopeSteps` and `scope.region.lostResets`). A region that never matches ends `inconclusive`, stop `scope-unreachable`, `failure.kind: "target-unreachable"`, never `clean`. Without a region nothing changes.

### Patch Changes

- 5396bec: A step's `expectRequests` check is now judged on the requests that step sent, as the step ends (#526). Before, a step's request window stayed open for the rest of the replay, so a later step's request to the same endpoint counted for an earlier step. The replay also moved on before the step's write was answered, so a following navigation could drop the request: the check then said "still awaiting a response" even though the server had answered 2xx in under 100 ms, and a longer `--step-response-timeout` did not help. Now each step's window closes when the step ends. Before the next step runs, its checks wait for the network to settle and for the step's own requests to be answered, within `--step-response-timeout` (a late 2xx is still an advisory `slow-step`). Two Saves to the same cross-origin endpoint on one page, or a Save followed by a navigation, each get their own response.
- Updated dependencies [5396bec]
- Updated dependencies [578e4dd]
- Updated dependencies [257b492]
- Updated dependencies [c8ce3fe]
  - @jevitate/cli@0.14.0

## 0.13.0

### Minor Changes

- 6dd137d: Fixes from Journeeze's 0.12 upgrade.
  - **Anchors on a promoted Journey (#507):** `journey anchor add|remove` and `journey lint --fix` now work on a promoted Journey (and over MCP). Before, they were refused with advice that had no command behind it.
    - The edit makes the approval stale. The Journey stays promoted, and its old approval is kept for the review diff.
    - `journey review --stale` lists it, and `check --require-approvals` fails it until a person re-approves.
    - The result carries `needsReapproval` and `reapproveCommand`.
  - **`journey anchors --suggest` (#506):**
    - It finds write steps in older recordings from their recorded request timings and end-state checks.
    - A new page goes on the click that navigated.
    - A job-linked Journey with nothing else to suggest gets its last step proposed as the job's end.
  - **Allow-list hint (#508):** the blocked-write hint prints the full `--allow` list to set, start origin included. `E_UNAUTHORIZED_EXPLORE_TARGET` says the start URL's origin must be in it. The allow list itself is unchanged: no implicit origins once `--allow` is given.
  - **`sweep` browser flags (#509):** `sweep` takes the browser launch flags (`--browser-arg`, `--browser-executable`, `--browser-channel`, `--extension`, `--max-browsers`, `--max-browser-memory`, `--ignore-host-load`) and forwards them to every run. A per-target `browserArg` is refused with a pointer to the flag.
  - **Anchor-name hint (#505):** `journey lint`'s `job-anchors` hint suggests an anchor name the 0.11 rule accepts (`<job-step>.end`).
  - **A run ends after its result again (#511).** A `cmd:` (or `docker:`) log source's pipes are destroyed when it closes. A helper that left the process group (for example ssh's ControlPersist master) held them open, so `sweep` (and other runs) stayed alive after writing a complete result.
- bb328ee: **A job whose writes succeeded is done, even when the page looks unchanged (#514).** In goal and usability missions, a `done` the page judgment rejects is accepted when code observed the job's own actions make at least one write and every one succeed (2xx; read RPCs, background, third-party and bookkeeping requests excluded) AND the advisory scope judgment, asked in the same judgment call, says the whole goal is what those writes did (same threshold as the sign-in and save rules). A failed, blocked, unanswered or unlisted write, no write at all, or a scope judgment below the threshold or unavailable keeps the rejection, so an early `done` halfway through a multi-step job is still refused. A declared success check still decides when present. The outcome carries `verifiedBy: "succeeded-writes"` and the note `the job's writes succeeded; the page shows no change (repeat data?)`, also written to the transcript. No extra model call. When the writes all succeeded but the scope judgment won't vouch for them, the rejection now says so: `…; the job's writes succeeded, but they are not judged to be the whole goal (p=…)`.
- a835751: `sweep` targets can carry their own upload fixture (#513). A target's `options.fixture` (JSON, `defaults.options` or a TSV column) and a sweep-wide `sweep --fixture <file>` are forwarded to each run; a target's own fixture wins. Both are confined like every upload fixture (#498: inside the project root, sensitive files refused), checked when the sweep spec loads, so a bad path fails the whole sweep up front (`E_SWEEP_SPEC` / `E_SWEEP_ARGS`). MCP `run_sweep` takes `fixture`.

### Patch Changes

- a835751: Internal refactor, no behaviour change (#500). The mission loops (`runUsabilityMission`, the goal mission's `adjudicatedRun`, and `createRunContext`) are split into short orchestrators plus phase and per-concern modules. A real-model dogfood comparison against the build before the refactor (15 missions on a live app, 3 runs each) showed no regression.
- 5702ad0: Internal refactor, no behaviour change (#499). The CLI's `explore` and `journey` command wiring, the MCP tool definitions and the Journey review sheet renderer are split from four large functions into an orchestrator plus per-command, per-domain and per-section modules. Commands, flags, output, MCP tools and exported APIs are unchanged; the `--help`, MCP parity, tool-allowlist and API-surface snapshots are byte-identical.
- Updated dependencies [6dd137d]
- Updated dependencies [bb328ee]
- Updated dependencies [a835751]
- Updated dependencies [5702ad0]
- Updated dependencies [a835751]
  - @jevitate/cli@0.13.0

## 0.12.0

### Minor Changes

- f6d4dfe: The Journey review sheet (`journey review`, and the sheet `journey promote` shows first) is now built for a person signing off (#496).
  - **Layout:** it opens with NEEDS YOUR ATTENTION (weak steps, missing intent, lint, risky controls, findings, change since approval, no mutation proof, brittle locators). Then come:
    - WHAT IT DOES (the recording's intent, sign-in, origins, uploaded files);
    - STEPS, each with its checks inline in plain English, its writes and its anchors;
    - PROVES AT THE END;
    - one WRITES line per endpoint;
    - a one-line CLEAR summary;
    - APPROVE with the promote command.
  - **Formatting:**
    - empty sections are left out;
    - lines wrap to the terminal width;
    - colour on a terminal only (`NO_COLOR` turns it off);
    - one `Content hash:` line, so `--review-sheet` binding is unchanged;
    - `--full` (review and promote) brings back every detail section.
  - **JSON** is additive: `attention`, per-step `checks`/`file`/`anchors`, `summary.intent`, `proof.endStateText`.
  - **Typed confirmation:** `journey promote` repeats the attention items right above it.
  - **Self-heal proposals** show each step's exact locator.
- ecd7a60: Steps now record what a person saw on their target (#497). Both the recorder and Jev-authored recordings store each step target's role and visible label as `display` (`{ role?, name }`), which is display metadata only and never used to find an element. A credential field's label, one that holds a secret, and the typed text of an editable field (a textarea, a contenteditable, a textbox) are never stored. Step descriptions read `click "Import"`. A step with only a test id reads `click [action import] (no recorded label)`. `journey migrate --labels` (CLI only) backfills labels on existing Journeys by replaying them (the app must be running; `--dry-run` writes nothing). Promoted Journeys it changes need re-approval. The review sheet shows a labelled step with its exact locator beside the label.
- f6d4dfe: **Security (#498): upload fixtures must stay inside the project root.** A Journey's or mission's upload file must resolve, after following symlinks, to a file inside the folder that holds `.jevitate/`.
  - **Refused:** an absolute path outside it, a `../` escape, or a symlink pointing out.
  - **Where:** everywhere a Journey or mission runs (`fixture-outside-project`).
  - **The project root** is only a folder holding `.jevitate/`: never the working directory, the git root, your home folder or `/`. With none, an upload is refused (`fixture-no-root`).
  - **Sensitive files inside the project are refused too** (`fixture-sensitive`): any dot-file or dot-folder (`.env`, `.git`, `.jevitate`), keys and certificates (`*.pem`, `*.key`, `*.p12`, `*.pfx`, `id_rsa*`…), HAR files and traces, and storage-state files.
  - **Lint and promote:** `journey lint` reports `upload-outside-project` and `upload-sensitive-file`, and promote refuses both. `--accept-weak` does not waive it.
  - There is no override; move the fixture into the project.

### Patch Changes

- Updated dependencies [f6d4dfe]
- Updated dependencies [ecd7a60]
- Updated dependencies [f6d4dfe]
  - @jevitate/cli@0.12.0

## 0.11.0

### Minor Changes

- 5065b62: Approved demos now travel to Journeeze with their media, masked under Journeeze's `jz-mask-v1`
  policy (#471). An environment can declare `"synthetic": true` in `.jevitate/environments.json` (a
  seeded, synthetic tenant). `demo approve` on such an environment renders the final demo under
  jz-mask-v1. Form fields, editable text and `[data-jz-mask]` are painted over with their subtree,
  embeds (`iframe`, `video`, `canvas`, …) become placeholders, and `[data-jz-block]` is left out.
  Every screenshot is proven before and after the capture, down to its pixels. The video is proven on
  every frame. The media proven masked is kept in `<journeys>/.demos/<id>/`, and anything unproven is
  left out: a screenshot that fails takes the video with it. `catalog export --format
  journeeze-bundle` then writes `demos[]` (with `renderedFrom` and the privacy attestation) and
  `files[]`, with the media under `media/<id>/`. It re-verifies every file's sha256 and leaves out
  anything over the contract's limits with a warning. `publish journeeze` uploads such a bundle as a
  deterministic ZIP. A draft demo, a demo of an older Journey version, or one approved on a
  non-synthetic environment is never exported.
- 0.11.0: blocked writes are environment faults (with `causedBy` links and a `localhost`/`127.0.0.1` allow-list warning), `campaign run` preflights before any mission, a late 2xx is an advisory slow step with cold-start notes, anchor authoring (`journey anchor add|remove`, `lint --fix`, `anchors --suggest`), Journeeze demo media and locator findings, and upload fixtures resolved against the project root. See CHANGELOG.md.

### Patch Changes

- Updated dependencies [45a4020]
- Updated dependencies [af6a550]
- Updated dependencies [a19a08f]
- Updated dependencies [627a72c]
- Updated dependencies [5bb86cb]
- Updated dependencies [5065b62]
- Updated dependencies [ecaa3a5]
- Updated dependencies [767d02c]
- Updated dependencies [5c660ef]
- Updated dependencies [db4e18b]
- Updated dependencies [810a486]
- Updated dependencies [ce4480f]
- Updated dependencies [c37da31]
- Updated dependencies [4e021cd]
- Updated dependencies [e994d30]
  - @jevitate/cli@0.11.0

## 0.10.0

### Minor Changes

- 0.10.0: the Journeeze catalog bundle (export, connect, publish), job outcomes and steps with reference checks and AI-drafted outcomes, anchors as job-step boundaries, verified pull-request approvals, per-anchor machine baselines, stable step ids with `journey migrate --step-ids`, and locator health. Requires Node 22 (better-sqlite3 13). Fixes strict-mode providers (#460), goal quote pairing (#461), loose select matching (#462) and tab-return hangs (#463). See CHANGELOG.md.

### Patch Changes

- Updated dependencies
  - @jevitate/cli@0.10.0

## 0.9.0

### Minor Changes

- 758ba40: Change-aware, budgeted self-heal that proposes a reviewed Journey revision (#453). `journey run <id> --self-heal hybrid|full` now requires change context: `--changes <git-range>` (read-only; only resolved commit SHAs reach git) and/or `--change-note "<text>"`. A broken step is healed only when the change explains it (its anchor was renamed in the range or a note), and only by retargeting that step: assertions, success checks, invariants and write/irreversible steps are never rewritten, and a click or fill is healed only when its recorded requests are reads, it matches no risky control, and any mutating request during the probe is blocked. The healer proposes candidates from the observed controls and the change facts; it never acts on the page, and raw diffs never reach a model. Each broken step and the run have a heal budget (`--heal-max-attempts`, `--heal-max-model-calls`, `--heal-max-ms`, `--heal-max-run-attempts`, `--heal-max-run-ms`). A successful heal reports `healed-pending-review` (new exit code 5) and writes a proposed revision to `.proposals/<journeyId>.json` with per-step justification and before/after evidence; the stored Journey is unchanged until `jevitate journey promote <id> --proposal <pid>` accepts it through the normal approval path (`--reject-proposal <pid> --reason` rejects it), and `journey review` shows it. A heal that runs out of budget ends `heal-exhausted` (exit 1) with a full attempt log (hypothesis, change evidence, candidate, observation, rejection reason) in result.json and `jevitate report`; an unexplained break is reported as a likely regression. `jevitate check --self-heal --changes <base>..HEAD` re-runs a failed Journey once with the change context; a pending revision makes the check exit 5 (JUnit failure type `healed-pending-review`, SARIF warning). The legacy `healed` outcome (exit 0) is gone; the default remains fail-closed.
- 0f9c08f: Host starvation is classified, not blamed on the app (#452). A run that stalled while the host showed starvation (event-loop lag, slow browser (CDP) round-trips, page loads far slower than the run's own baseline) ends `inconclusive` with `failure.kind: "host-starved"` and the measurements; `degraded-environment` is unchanged. `jevitate sweep` counts it as an environment failure and retries a starved target once after a bounded wait for load to drop (`--no-host-starved-retry` to disable). `JEVITATE_HOST_STARVATION=off` turns the classification off.
- 0f9c08f: `jevitate login --api <url>` (#449) signs in through an HTTP endpoint instead of a form: it POSTs the credentials as JSON (`--api-user-key`/`--api-password-key`) to an authorized origin, keeps the response's cookies and/or writes a token from the JSON body (`--token-path`, `--storage-key`) into the app origin's localStorage, verifies the session (`--verify-url`, `--auth-check`), and only then saves the storage state (mode 0600). Also `login.api` in personas.json, used for automatic re-login. Redirects to other origins are refused; credentials and the token are never printed or saved anywhere else. `--storage session` is refused (a storage state holds no sessionStorage).
- 0f9c08f: One shared, pinned browser (#450). `jevitate install-browser` installs the Chromium revision jevitate pins into the shared browsers directory (honouring `PLAYWRIGHT_BROWSERS_PATH`) without Playwright's stale-browser cleanup, so other projects' browser revisions are never removed. `jevitate browser-path` prints the pinned revision, the directory and the executable (`--json`, `--export` for project scripts). `jevitate doctor` reports whether the pinned browser is installed, and the missing-browser launch error points at `jevitate install-browser`.
- 0f9c08f: Results carry the target they were meant to cover (#451): `explore --target <id>` (set automatically per target by `jevitate sweep`) is stamped as `target.id` in the result, its envelope and the run index. Key attribution on `target.id`, not on the start URL.
- 0f9c08f: A goal run that executed no actions reports `goalOutcome: not-started` (#448), never `succeeded`/`defects-found` as if the journey had been exercised. It maps to `missionOutcome: inconclusive` (exit 2) with a `goalReason` (`no-controls`, `auth-failed`, `preflight-failed`, `no-actions`); passively found defects are still listed. A goal that already held and is accepted with `--allow-vacuous-checks` keeps `succeeded`. `jevitate sweep` counts these runs in `summary.notStarted`.

### Patch Changes

- 8adcc61: Grounded answers can now state an absence (#447). A claim such as "there is no Launch control" names the missing thing (`absent`) instead of quoting text, and code checks it against every observed control, content link, form field, heading and page text. It is accepted, citing the observed controls, only when nothing matches the name or an inflection of it, and only for a goal that asks whether something exists. Any match rejects it. Positive claims whose quote is not on a page are still rejected.
- 0f9c08f: `--auth-check auto` needs sign-in-form evidence (#442). A visible password field alone (an "App secret" or API-credentials form) no longer marks a session as expired; the page must be on a login-like URL, or show a password field together with a username/email field or a sign-in button. `jevitate login`'s default success wait uses the same rule.
- 0f9c08f: Typing into an empty rich-text editor works (#443). An edit to an empty `contenteditable` needs no anchor quote: it is a plain insert. A non-empty editor still requires the quote (fail-closed).
- ec3f3a6: Goal runs now notice inline validation text that appears in the form they just acted on, even without `role=alert` (#446). After the action, the model is told what the form now shows, the message stays in its page status while the page shows it, and the step counts as an observed change. If the run stops without getting past it, the outcome reason names the message ("the form shows "Domain cannot contain spaces" after click Create") instead of a bare "no progress".
- 0f9c08f: A closed off-canvas drawer is no longer treated as an open modal (#441). A dialog that is `inert`, `aria-hidden="true"` (or inside such an element) or wholly outside the viewport no longer scopes the page's controls, so a goal run on a page with an a11y-correct closed drawer sees the main page's controls instead of ending with "no interactive controls".
- 0f9c08f: `jevitate login` waits for a client-rendered sign-in form (#445): after the page loads it waits (within the login timeout) for a username or password field to appear before deciding none exists.
- 0f9c08f: An action that legitimately returns the page to an earlier state is no longer reported as a hang (#444). A click whose own requests all completed with a 2xx and left the page stable is settled (a Refresh re-reading the same data), and Refresh, Done and Got it join the labels whose return to an earlier state is expected. Pending requests or a page that keeps changing are still reported as `ui-no-progress`.
- 8f9ff98: Short credentials no longer mangle ordinary text (#454). A secret shorter than 6 characters (a short username such as `me`) is redacted, and blocked from model payloads, only where it stands as a whole token, not inside words, so "Timeout" stays "Timeout". Longer secrets are still matched anywhere, in every encoded form, and the payload guard stays fail-closed (it also checks each decoded string of a structured payload).
- Updated dependencies [8adcc61]
- Updated dependencies [0f9c08f]
- Updated dependencies [758ba40]
- Updated dependencies [0f9c08f]
- Updated dependencies [ec3f3a6]
- Updated dependencies [0f9c08f]
- Updated dependencies [0f9c08f]
- Updated dependencies [0f9c08f]
- Updated dependencies [0f9c08f]
- Updated dependencies [0f9c08f]
- Updated dependencies [0f9c08f]
- Updated dependencies [0f9c08f]
- Updated dependencies [8f9ff98]
- Updated dependencies [0f9c08f]
  - @jevitate/cli@0.9.0

## 0.8.0

### Minor Changes

- 0ccbd56: Open-ended find-out goals ("use the main features and report what works and every error") no longer stop after a page or two with "answer not found". `jevitate explore --min-actions <n> --min-distinct-states <n>` (also on `mission queue`, MCP `run_exploration`/`queue_exploration`, and suite goals) sets the minimum exploration before the model may conclude, and an open-ended find-out gets a budget-scaled default; an early report or give-up is deferred and the run is steered to unvisited tabs, detail views and forms. Every goal result now records its `depth` (distinct states and pages, actions, forms submitted, the minimum and whether it was met), and a find-out that still cannot ground an answer returns a grounded `partialReport` — per page, its own text, its controls and what was tried — printed as `PARTIAL` lines.
- 7d14107: A goal run's `goalOutcome` is now only about the goal: a defect such as an HTTP 5xx, a server-log error or a violated invariant no longer replaces it. Defects are reported separately in `defectOutcome`, and a goal that was not achieved carries a structured `goalReason` (`not-found`, `ungrounded`, `blocked-by-policy`, `budget`, `hang`, …). `missionOutcome` is derived from both by one documented table, and every exit code stays the same. MCP `get_mission_result`, `jevitate report` and the human output show both verdicts.
- 87895dc: Judgment (the Jev model) now runs on either a TypeSafe key or an OpenRouter key. OpenRouter serves Jev at its System One route as `~typesafe/jev-latest`, so one OpenRouter key can cover both generation and judgment. When both keys are set, the TypeSafe key wins. To choose explicitly, use `--jev-provider typesafe|openrouter` (MCP `jevProvider`) or `JEVITATE_JEV_PROVIDER`. `ai status` shows which key, route and model judgment will use, and `ai setup judgment --jev-provider openrouter` sets up the OpenRouter key.
- 9154fdd: Backend log lines that match `--log-defect` are now classified by a per-project `.jevitate/log-classes.json` and built-in rules. A placeholder or invalid API key, an unconfigured provider or a degraded health check counts as an environment fault, listed under `environmentFaults` and in `jevitate report`, and is not a defect. Lines classed `expected-validation` are recorded in `expectedValidation` without failing the run.
- 416cf56: New `jevitate login` signs a persona in with a username and password read from named environment variables (never from the command line), and saves its Playwright storage state with mode 0600. The login session records no trace, video, HAR or screenshot. Before a run that starts from a session, `explore` and queued missions now check that it is still signed in. An expired session ends the run at once as `inconclusive` with `failure.kind: "auth-expired"` and the persona's name; the login page is never explored. `--auth-check` configures the check. A persona whose personas file entry (or `.jevitate/personas.json`) carries `login` parameters is signed in again once instead.
- 6092a99: A `--log-source` that opened and stayed attached but delivered zero lines no longer turns a completed mission inconclusive: zero server errors from a healthy source is evidence, not a hole in the oracle. Only a source that failed to attach or errored (including a `docker:`/`cmd:` tail process that exits non-zero on its own) degrades the run, and `serverLogs.oracleReason` now names each failed source and its error. `--log-quiet-ok` keeps working for compatibility but is redundant since 0.8.0; the silence is recorded in the new `serverLogs.quietSources`.
- eb5b503: Runs can now be tagged: `--tag key=value` (repeatable) on `explore`, `journey run`, `check`, `load run`, `verify-fix`, `regression run`, `demo`, `mission run`, `source run` and `campaign run` (and a `tags` object on the MCP run tools) stores the tags in `result.tags`, the `--json` envelope, a multi-run's `run.envelope.json` and the run index. `jevitate report --tag` and `jevitate diff --tag` filter runs by tag (every tag must match). Results also record a structured `target.startUrl`, `target.strategy` and, for persona runs, `target.persona`. Tags are plain metadata and never redacted, so never put a secret in one.
- 64f0ffd: Every safety refusal now names the rule it matched — e.g. `[rule builtin:may-cost-money, matched "Generate"]`, `deny:<pattern>`, `paid:<pattern>` or `read-only:<kind>` — and the transcript entry carries it as `safety: { ruleId, pattern, control }`. New `--allow-control <regex>` (explore, explore-author-journey, campaign run, suite items, MCP, and `safety.allowControl` in targets.json) exempts one benign control from the soft "may cost money" heuristic only; it never lifts `--deny`, `--paid`, destructive, session-end, read-only or origin rules, and every use is recorded in the result's `safetyOverrides`. `jevitate site policy rules` lists every rule, what it matches and whether `--allow-control` can waive it.
- a1d47a0: Every server-log defect is now a structured entry in the result's `defects[]` with `level`, `source`, `message`, `firstSeenStep` and `count`, so tools that aggregate runs never have to parse the free-text `reason`. Every result also carries `defectOutcome` (`{status, byKind}`), which counts the run's defects by kind.
- a3be620: New `jevitate sweep --targets <file.tsv|file.json>`: run many explore missions (one per feature or route, optionally per persona) with `--concurrency N`, resume an interrupted sweep with `--resume`, and stop early with `--stop-on-env-failure K` when the environment is broken. It writes one `sweep.result.json` with each target's outcome, depth and tags, defects deduped by fingerprint across targets (one finding with N sightings), and environment causes grouped. Every run is tagged `target=<id>`; the MCP tool is `run_sweep`. See docs/sweeps.md.

### Patch Changes

- 2f23f02: A toast's auto-close countdown is no longer mistaken for a busy indicator (#419). Toast libraries render that countdown as an indeterminate `role="progressbar"`; because toasts pause it whenever the browser window is unfocused (always the case in headless runs), the UI looked permanently busy and a run ended with a false `ui-no-progress` hang. Jevitate now ignores an indeterminate progressbar that sits inside a toast/snackbar/notification region or is itself labelled a timer/countdown, while `aria-busy` and spinner indicators are unchanged.
- Updated dependencies [0ccbd56]
- Updated dependencies [7d14107]
- Updated dependencies [2f23f02]
- Updated dependencies [87895dc]
- Updated dependencies [9154fdd]
- Updated dependencies [416cf56]
- Updated dependencies [6092a99]
- Updated dependencies [eb5b503]
- Updated dependencies [64f0ffd]
- Updated dependencies [a1d47a0]
- Updated dependencies [a3be620]
  - @jevitate/cli@0.8.0

## 0.7.0

### Minor Changes

- dca7fd8: `jevitate journey demo` Markdown guides end with one line about Journeeze (human comprehension
  feedback for journeys, coming soon). Off with `JEVITATE_PROMOTIONS=0` or `"promotions": false` in
  `~/.jevitate/config.json`. Never in stdout, JSON, subtitles, SARIF, JUnit or `check` output.
- d115d4c: `jevitate journey lint <id>` reports the assertions that cannot prove a Journey's outcome (writes
  without an asserted effect, visibility-only claims, nothing after the last write, …), as human
  lines, a `--json` envelope, or a `--sarif` log CI can gate on (exit 1 when any error).
  
  `journey promote` now runs that lint first: a weak Journey is refused until the reviewer accepts it
  with `--accept-weak "<reason>"`, which is recorded on the Journey as `metadata.acceptedWeak`.
  Warnings never block promotion.
- 5c8b401: `explore-author-journey` keeps the outcome evidence in the Journey (#400). Every `--success` check, of any kind (`textIncludes`, `valueEquals`, `count`, `attr`, `flashed`, `requestMade`, `responseStatus`, and now `reloadThen`), is saved as the Journey's end state (`metadata.endState`), and `journey run` / `source run` judge it after the last step with the goal run's own evaluator (one reload for the `reloadThen` checks). A step's `expect` now comes from what it changed: a write it sent becomes `expectRequests: responseStatus:<METHOD> <path>=2xx`, judged over the requests sent from that step on; a fill asserts its value; with `--action-deltas`, a step that changed the page asserts the text or element it added. Authoring never writes "the clicked target is visible" again. Older Journeys load and run unchanged.
- 8b7200c: `jevitate journey verify <id> --mutate` proves each of a Journey's assertions can fail. It replays
  the Journey once as recorded (it must pass), then once per mutation — each write step skipped
  (`skip:<n>`), its write requests aborted (`block-write:<n>`), and each fill whose value an assertion
  checks typed empty (`stale-value:<n>`) — and reports every assertion as `sensitive` (its paired
  mutation broke it, at that assertion), `insensitive` (vacuous: it still passed), `cascade`,
  `not-applied` or `unpaired`, with the Journey's content hash. Exit `0` when every paired assertion
  is sensitive, `1` when any is insensitive, `2` when the proof is inconclusive. Mutations only skip
  a step, type an empty value or abort the app's own writes; they never send or answer a request.
  
  A Journey can pin pairings in `metadata.mutationPairs` (`{ check: "end-state:0", mustFailWhen:
  "skip:publish" }`, anchors by name), validated when it loads.
- 9395c2c: A Journey's `navigate` URL can take declared parameters (#399), for single-use links such as invitation accept, magic-link sign-in or password reset: `"url": "/accept?token=${inviteToken}"` with `parameters: [{ "name": "inviteToken", "secret": true }]`, run with `journey run --param inviteToken=…` or MCP `run_journey` `params`. A placeholder must name a declared parameter (otherwise the Journey is refused when read) and must come after a literal origin. Its value is percent-encoded as one URL component, and the resolved URL must keep the template's origin. A secret value is redacted from the run's output and errors (including Playwright's navigation error), screenshots, action deltas, annotate/demo evidence, self-heal prompts and `source run`. Steps show it as `<param inviteToken>`.
- efac084: A Journey step can wait for a long-running job (#409). A step's `expect` (or an `assert` step's
  `check`) may declare `waitFor: { maxMs, until: "held", progress, stallMs, reload, pollMs }`: replay
  polls the expectation until it holds or `maxMs` (at most 30 min) passes, reloading between polls
  with `reload: true`. A declared `progress` signal that neither holds nor changes for `stallMs`
  (default 30 s) fails the step early as a hang naming it. The run result lists each waited step's
  actual wait under `waits`; under `journey verify --mutate` the waited claim on a skipped or
  write-blocked step waits at most its hang threshold. Steps without `waitFor` are unchanged.

### Patch Changes

- 7b933ff: An unpacked extension whose computed id drifted from Chromium's is now named as such on a slow machine (#410): the cross-check waits (up to 10 s) for the extension's own service worker instead of 2 s for any worker, so the error names the id the browser really used rather than saying the extension did not load.
- 9b97ae5: Adversarial runs judge a declared invariant on a Save only once that save has been answered (#388). A misuse step now waits (up to 5 s) for its requests before its invariants are checked, so a rejected save is no longer reported as violating `saidSaved -> stored` because the previous save's "Saved" was still on the page. And the Save that an act-while-pending sequence leaves in flight is now judged once the sequence settles, against the state from before the sequence and with the inputs as that Save sent them, so a page that says "Saved" over an HTTP 500 is reported as an invariant violation whose repro verify-fix and `regression capture` can replay.
- e6a7d1d: Adversarial runs no longer send misuse values to an origin outside `--allow` (#403). A write request (a fetch/XHR or a native form post) that a misuse step fires to another origin is now aborted in the browser, listed in the result's `blockedWrites` with that origin and how to allow it (`--allow` the origin, or `--allow-write "<origin>/<path glob>"`), and never reported as a defect of the app; reads and subresources from other origins load as before. `docs/safety.md` now states exactly what `--allow` guarantees (the acting origin, checked before launch and after each settle; find-out goal writes; adversarial misuse writes) and what it does not block (subresources and third-party reads).
- 21b7f45: Adversarial runs no longer judge a declared invariant on a save that is still in flight (#406). A misuse step waits up to 5 s for the writes it started to end; if one is still pending then, that step's `require`/`always` invariants are `inconclusive` (counted as unknown, never a violation and never a pass), and the transcript and the invariant report name the writes it waited on, e.g. `PUT /api/profile`. Invariants with `settle.withinMs` keep their own re-check window.
- a8ff531: Journeys authored with `--action-deltas` now say what each step is expected to change (#400): a step with a recorded delta gets its `expectedResult` filled by code from that delta, so the reviewer sees what each step is supposed to prove. An `expectedResult` already present is never overwritten, and steps without a delta are unchanged.
- fb6bfc4: Adversarial and other missions on a page with an open dialog now act on the dialog's own controls (#397). Controls below the fold that a fixed backdrop would cover once scrolled into view are left out of the inventory, so a `role=dialog` without `aria-modal` no longer ends a run with 0 actions and every step "obscured by" the backdrop.
- deb1821: `jevitate load run` now judges each iteration exactly as `journey run` does: a Journey's end-state checks (`metadata.endState`, then legacy `networkChecks`) and each step's `expectRequests` are evaluated, so an iteration whose checks fail is counted as quarantined, not ok (#400). A Journey without checks behaves as before.
- 434476b: Adversarial runs now submit a modal form whose submit stays disabled until its required fields are filled (#394). Before a submit probe (double-submit, boundary-submit, edit-cancel-save, act-while-pending), the other empty text fields get valid values, so the probe reaches the server instead of ending `insufficient-coverage`.
- edaea57: `journey run`, `check` and a stale `--from-journey` prefix now name the failed step 1-based, the same way the rest of the output counts steps (#398). Before, "step 2 failed" meant the third step.
- fd22779: Adversarial runs no longer report `failed-request` for a request the page itself cancelled with no response (#405). A superseded type-ahead or search read — including a read RPC sent as POST — and a document navigation replaced by another navigation are benign client-side aborts. An aborted write, and every genuine network failure (DNS, connection, SSL, timeout), still produces the signal.
- f46b8b6: The repeat guard no longer treats a write that answered 5xx as rejected (#404). A 5xx, or a write that failed without any response, is outcome-unknown — the server may have committed it — so the control is not clicked again unless the page offers a retry or shows an error. Only a 4xx is treated as a rejected input that may be retried.
- 1274f85: Goal runs no longer refuse "I've changed my nameservers" after "Review instructions" was clicked beside it (#391). When another control in the same part of the page (its section, form, dialog or card) has been used since a button's write, that button may be clicked once more even if its own part of the page looks unchanged, because client state may now make it send another request (`RetryShareDomain` instead of `RefreshShareDomain`). The next click is judged by the request it actually sends: the same click again with nothing used in between is still refused, as is a re-click after using a control elsewhere on the page (a menu), a paid or destructive control, and a write whose outcome is unknown.
- 434476b: A goal run's rejected report keeps its real reason (#395). When the first answer was rejected and the retry found nothing, the run used to say "no answer was found on the pages seen" even though the answer was on the page. It now names the claim that couldn't be grounded and why, so the model can correct it instead of sending the same report again.
- 9515c8f: A stale `explore --from-journey` prefix now reports what the page showed when the replay stopped — its URL, title and a short redacted text excerpt — so a reader can tell "the app said it was unavailable" from "jevitate clicked too early" (#398).
- fb6bfc4: Goal runs now notice when an action's only effect is new text on the page, such as a chat reply or the next question in a wizard (#390). The model is told what text appeared (redacted like other page evidence), and the step counts as progress instead of "the page did not change". Text that only changes its digits, like a counter, is ignored.
- e44f287: An icon-only control named by its `title`, `aria-labelledby` or a nested image's `alt` now shows that name in the control list, so `--deny` and `--paid` patterns match it (#396). A control that still has no accessible name is never clicked when the run declares `--deny` or `--paid` patterns, since those patterns can't be checked against it.
- e44f287: Usability runs no longer report "an error interrupted the task" for reads the browser cancelled (`net::ERR_ABORTED`) because the run's own click navigated away, or for a gRPC-web/Connect request that answered and was then aborted (#393). Requests that answered 4xx/5xx, or failed without a navigation, are still reported.
- Updated dependencies [9b97ae5]
- Updated dependencies [e6a7d1d]
- Updated dependencies [21b7f45]
- Updated dependencies [a8ff531]
- Updated dependencies [fb6bfc4]
- Updated dependencies [dca7fd8]
- Updated dependencies [d115d4c]
- Updated dependencies [5c8b401]
- Updated dependencies [8b7200c]
- Updated dependencies [deb1821]
- Updated dependencies [434476b]
- Updated dependencies [9395c2c]
- Updated dependencies [edaea57]
- Updated dependencies [fd22779]
- Updated dependencies [f46b8b6]
- Updated dependencies [1274f85]
- Updated dependencies [434476b]
- Updated dependencies [9515c8f]
- Updated dependencies [fb6bfc4]
- Updated dependencies [e44f287]
- Updated dependencies [e44f287]
  - @jevitate/cli@0.7.0

## 0.6.0

### Minor Changes

- 1971050: `explore-author-journey` now runs every take as the same goal run as `explore --strategy goal`, and accepts its run-shaping flags: `--secret`, `--secret-field` (including `cmd:` sources with `--allow-secret-cmd` and `--secret-cmd-attempts`), `--totp`, `--type-fixture`, `--fixture`, `--success-when`, `--allow-vacuous-checks`, `--action-deltas`, `--dialogs`, `--deny`/`--paid`/`--allow-destructive`, the reply and job waits, `--viewport`/`--device`/`--geolocation`, `--screenshots`, `--save-storage-state` and `--out` (MCP `author_journey` takes the same arguments, except the operator-only secret sources). A field typed from a secret binding becomes a secret Journey parameter instead of failing the authoring. A `not-reached` result now says why and where to look: the discovery run's stop reason, check verdicts, result, transcript, Recording and screenshots paths, and the take count, in the JSON and the human summary. A `reloadThen:` check is still refused before any browser opens, now with the inner check to author instead.

### Patch Changes

- 9c8e170: Goal runs no longer treat a form field as a chat composer just because its label contains a word like "Chat" or "Message" (#370). A field is offered the `send` op only when the page shows conversational evidence: a message transcript (`role=log`, a live region or repeated message bubbles) or a Send-style button next to the field. An answer editor's "Chat answer" textarea with Save/Publish buttons is now typed into, and the run presses the form's own Publish button.
- 30d1334: A configured chat reply wait (`--reply-wait-ms` / `--reply-ceiling-ms`), a job wait (`--job-wait-ms`) or a `wait` step no longer counts as page render time, so a reply that never arrives can no longer end a run `inconclusive` as "starved: renders 30079ms vs the run's baseline" on a healthy host. A slow render now counts as host starvation only when host samples corroborate it (load of at least one runnable task per core); on a healthy host it stays the app's own timing. A goal run that ends still waiting on a reply now says so: `no reply within 30s to the last message sent ("…")`.
- c25f456: Clicking an `sms:`, `tel:`, `mailto:` or app deep link is no longer reported as an app defect (`failed-request … net::ERR_ABORTED`): a link the browser hands to the operating system is not a failed request of the app under test. This applies to adversarial runs, `--log-triage` signal timelines and goal-run usability capture alike. A real failed http(s) request is still reported as a defect.
- c7bcbea: gRPC-web and Connect calls are now judged on the RPC's own result, not just the HTTP 200 they always answer with: jevitate reads `grpc-status` from the response header or the body's trailer frame (and a Connect stream's end-of-stream frame). A failed RPC maps to its standard HTTP equivalent, so `responseStatus:POST /pkg.Svc/Method=2xx` no longer holds for grpc-status 13, its detail reads `200 (grpc-status 13 internal)`, and a server-side failure (INTERNAL, UNAVAILABLE, UNKNOWN, …) is reported as an HTTP 5xx defect. A rejected RPC write is no longer counted as a landed side effect, so the repeated-write guard allows a retry. Only the status code is kept; the body and `grpc-message` are never logged or stored.
- c6fad56: A goal run that goes round a loop now stops as `no-progress` instead of burning its whole decision budget (#367): clicking back and forth between two controls (a link and its Back link, a disclosure toggled open and shut) or scrolling up and down between the same positions, four times over with no request sent and nothing new on the page, ends the run with the loop named in its reason. A scroll that did not move no longer restarts the moving-scroll bound, and progress that makes a request, reveals a new state or changes a value is never counted as a loop. A no-progress reason's `last blocker` now names the latest failed or rejected action (e.g. `type "Your answer" rejected: …`), not a stale blocker from an earlier screen (#371).
- 9723ca3: Goal runs no longer end fail-closed with "no interactive controls" when a busy/progress overlay (a fullscreen spinner, `aria-busy`, a `role=status` "Preparing…") covers or replaces every control after an action. Such a page is now treated as a job in progress: it is waited out within the render wait and then `--job-wait-ms`, and declared `--ignore-no-progress` patterns also match the indicator's own text. An overlay that is still up once the job-wait budget is spent ends the run as the stuck-status no-progress outcome naming it; a genuinely blank page still fails closed as before.
- 501972e: After a send that started nothing, or any action with nothing of its own in flight, the page's own background requests no longer keep a `wait` "still working" (#383). A read the page repeats on a timer (a balance or notification poll), or one it starts on its own more than 1.5 s after the run's last action, is not counted as the app working on what the run did, so quiet waits end the run as #241 intended. Writes, reads the action itself started, and any visible busy indicator still count.
- 9e19683: A run whose start URL is still redirecting (a server redirect, then a page that immediately does `location.replace(...)`) no longer crashes before its first decision with "Execution context was destroyed". When a navigation replaces the page while its controls are being read, jevitate now waits for that navigation to settle and reads the controls again, up to 3 times, bounded by the render-wait ceiling. A page that never stops navigating ends the run fail-closed (blocked, "the page kept navigating") instead of being reported, and drafted, as a crash.
- 5354d88: Goal runs no longer refuse a re-click whose only request was bookkeeping: a first-party analytics event (`RecordShowcaseEvent`, a POST under `/analytics/`, a beacon), a heartbeat, or an idempotent read marker (`MarkConversationRead`, `…/read`) is not a side effect, so a "Chat with us" link or a conversation row can be opened again (#374). A button whose write finished may also be clicked again once its own part of the page (its section, form, dialog or card) has moved on since, so "I've changed my nameservers" can send `RetryShareDomain` after its earlier `RefreshShareDomain` (#380). A change elsewhere on the page (an opened menu, a toast) does not count, and a paid or destructive control is still refused as a repeat.
- 74c5aee: `--reply-ceiling-ms` now bounds the total time a goal run waits for one sent message's reply — the send's own wait plus every `wait` step after it — instead of each wait cycle on its own. A chat whose reply never arrives no longer loops on "the reply is still on its way" for 10–20 minutes: once the ceiling is spent the run ends `no-progress` with `no reply within Ns to the last message sent ("…")`. A wait with nothing in flight and no page change now reads as no reply rather than a reply still on its way, while a reply that lands after several waits within the ceiling is still taken.
- d85a8e6: A `textIncludes` check whose target matches several elements (for example `text=Coming soon` on a page of badges, one of them inside a closed section) now holds when any visible match contains the text, instead of failing because the target was not unique; hidden matches never decide it. `--allow-vacuous-checks` now also counts a check that already held on the start page under `--success-when held` and `each`, so a run whose start page already shows the goal succeeds without acting. A `blocked` reported while the success checks already hold is no longer refused as "nothing tried yet"; that refusal applies only while the checks do not hold.
- fea0020: Goal runs no longer refuse a confirm token typed into a freshly reopened dialog: the "already submitted into this field" guard now applies only to the same live field, and a value the field's label or dialog text asks for ("Type REINSTATE to confirm") is never a repeat (#366). Goal runs also accept a value built from words the goal dictates — quoted text, a parenthesised list, or the text after "a short description of", "describing", "saying" or "about" — instead of refusing it as an echo of the goal; copying the goal's instruction prose is still refused (#371).
- Updated dependencies [1971050]
- Updated dependencies [9c8e170]
- Updated dependencies [30d1334]
- Updated dependencies [c25f456]
- Updated dependencies [c7bcbea]
- Updated dependencies [c6fad56]
- Updated dependencies [9723ca3]
- Updated dependencies [501972e]
- Updated dependencies [9e19683]
- Updated dependencies [5354d88]
- Updated dependencies [74c5aee]
- Updated dependencies [d85a8e6]
- Updated dependencies [fea0020]
  - @jevitate/cli@0.6.0

## 0.5.0

### Minor Changes

- bebc103: `explore-author-journey` accepts every success check `explore` accepts except `reloadThen` (#322). `--success` is now repeatable (all checks must hold) and takes `requestMade:` and `responseStatus:` checks, so a job whose only honest success signal is a request can be saved as a Journey. A page check becomes the Journey's last `assert` step, as before. A network check is stored in the Journey as `metadata.networkChecks`, and `journey run` (and `source run`) evaluates it over the requests the replay itself sent: a replay whose steps all pass but whose expected request never went out, or got the wrong status, fails with the check named. `reloadThen` is refused with a clear message. Upgrade note: the MCP `author_journey` tool's `success` argument is now an array of strings.
- fa0d210: New `--geolocation <lat>,<lng>[,<accuracy m>]` places the browser at a fixed position for "near me" pages (#329), for example `--geolocation 41.6376,-70.9036`. The `geolocation` permission is granted only to the run's allowed origins, so the page reads the position without a prompt. A malformed or out-of-range value is refused before any browser opens. It is available wherever `--viewport`/`--device` are (`explore`, `journey run|demo|annotate`, `load run`, `source run`, `verify-fix`, `regression capture|run`, `demo`), except `mission queue`. Over MCP it is the `geolocation` argument.
- df6c35a: Native dialogs now follow a policy and are logged (#334). `explore --dialogs accept` (or `"dialogs": "accept"` in a target's `safety` in targets.json) confirms a `window.confirm` or `prompt` raised by an action, so a confirm-gated action ("Revoke consent?") sends its request. A dialog whose message names a session-ending, destructive or paid action the run may not take (no `--allow-destructive`, and the goal doesn't ask for it), or that matches a `--deny` pattern, is still dismissed. The default stays `dismiss`, as before. Every native dialog an action raises (type, message, accepted or dismissed, and why) is now recorded on that step's transcript entry (`dialogs`) and shown to the model.
- 8a12f09: New `--reply-quiet-ms <ms>` sets how long a chat reply must hold still before it is read as complete (#331). It applies to the goal and usability strategies, suite items (`replyQuietMs`) and MCP `run_exploration`, and the default stays 1000. For an assistant that answers in several parts (a sentence, then a slot card that a poll brings a moment later), raise it so the model reads the whole reply instead of answering the first part.
- 6b24212: `--secret-field` can read a value delivered during the run (#324). `--secret-field 'label=Verification code=cmd:./read-code.sh --to ada@example.test'` together with `--allow-secret-cmd` runs the command in a shell when the field is about to be typed, and types its trimmed stdout, for example a one-time code read from a test mail outbox. The model sees only `«secret:CMD_VERIFICATION_CODE»`, the Recording records a redacted fill, and the value becomes a run secret the moment it is read, so every redaction seam scrubs it from then on. The command has 60 s. A failure, a timeout or empty output fails that type step with a reason that never quotes the output. Without `--allow-secret-cmd` a `cmd:` binding is refused. This is operator-only: never an MCP argument and never a suite option.
- 432dc7a: New `--success-when each` for goals whose success checks live on different pages (#337), for example "Connected" on Connections and then "Payments ready" on Pricing. No single page holds both, so `final` fails on whichever page is last and `held` (all checks holding together at one step) can never pass. Under `each`, every page check counts once it went from not holding to holding at some settled step, each at its own step and in any order. The run stops as soon as all have held, before the model wanders on. A check that held on the start page and never changed is vacuous, as under `held`. `each` is also available as `successWhen` in suite items and as the MCP `run_exploration` argument.

### Patch Changes

- 9480fba: The adversarial markup canary (#301) gives a just-submitted canary a bounded moment (up to 1.5 s) to render before reading the page, after the submit and after the reload (#319). A list the app fetches after a POST or a reload is no longer read before it arrives, so a stored markup injection on a loaded host is no longer missed or reported as only reflected.
- f54d4f1: A value read through a `cmd:` secret source is now masked in screenshots and video, not only in text (#360). The run's pixel mask builds its secret list when the run starts, before a one-time code exists, and a short code is below the length the mask learns by itself. The value now joins the mask in every live frame and every later page as soon as it is read, before it is typed. A usability run can also type a `cmd:` field now: its command runner used to be dropped, so the field could never be typed.
- 8229309: Controls that reset or switch off a credential or security factor are now classified destructive (#333): "Reset authenticator", "Disable two-factor", "Turn off 2FA", "Reset password", "Unlink security key", "End all sessions" and similar. Without `--allow-destructive` (or a goal that asks for that action) they are refused like "Delete" and "Revoke", so a goal run no longer resets the test identity's MFA factor. A bare "Reset" or "Reset filters" is unaffected.
- 153fd7c: Request path globs accept `{a,b}` alternation (#325). For example, `--success 'requestMade:POST /api.v1.Calendar/{Reschedule,Cancel}Appointment'` holds for either RPC, where the `/*Appointment` workaround also matched `GetAppointment`. Braces nest and combine with `*` and `**`. A brace group with no comma (`/users/{id}`) is still literal, and a pattern may expand to at most 64 alternatives (more is refused when the spec is parsed). The same globs are used by `--route` capability scopes.
- abc9072: A goal run no longer types the goal's own instructions into a field (#338). A generated value that copies the goal's instruction prose, such as "add an answer and test it", is refused before it is typed and the model is told why, while values the goal quotes or gives with `exactly` are still typed as stated. Once the run reaches a section the goal names, navigation to sections the goal never names is listed last and marked off-goal, so the model stays in the goal's area. Every section the goal names can still be visited.
- 04dd712: A coverage run's `judgment-flagged-state` defects now say what was judged (#320). The reason was the fixed string "judgment flagged defect". It now reads `advisory: the judgment flagged a possible defect (p=0.9) after click "Delete" on <url>`, and the defect carries `judgment: { probability, after, shown }`, where `shown` is the first controls of the judged state as the judgment saw them, redacted. These flags remain advisory: they are listed separately in the summary (`· N advisory`) and never set the outcome or the exit code (#214).
- 1826ec3: A goal run that scrolls back and forth beside its target now stops as `no-progress` (#323). On a page whose rendered controls change with the scroll position (a virtualized list, a capped control set), every scroll changed the page signature. That reset the moving-scroll bound (#172), so a run could scroll up and down for 58 steps until its wall-clock cap. Scrolls that only revisit states the current scroll streak has already seen now count toward the bound. Past it, they count as no progress even though the signature changed. A scroll that reveals a new state is still progress.
- 0bee1a1: Goal runs no longer refuse a click as a "repeated side effect" just because an earlier control had the same label. The repeat guard now identifies an action by its route, the element and its context (form, dialog, and the screen heading above it), and names it by the request it actually sent (method + templated path), so a "Continue" on one screen that posted `/api/a` no longer blocks a different "Continue" that posts `/api/b`. Clicking the same control on the same screen again is still refused, and a write still in flight is still waited for.
- f7b4fae: With `--job-wait-ms`, a request that is still pending while the page shows an in-progress status (a `role=status` "Designing variations…") is waited out within that budget instead of being reported as a `request-pending` hang at 15 s (#330). Without the flag, a bare status still isn't enough (#153), as before. A live region whose text is "<verb>ing … …" now counts as an in-progress status even when the verb isn't in the built-in list.
- 863cfc4: Screenshots no longer trip a strict Content Security Policy (#336). The demo overlay was hidden for each capture with Playwright's `screenshot({ style })`, which injects an inline `<style>`; an app with `style-src 'self'` blocked it, logged a CSP violation, and the console-error oracle filed jevitate's own style as an app defect (fingerprint `4e8d3c0a976f75ed`). The overlay is now hidden through its closed shadow root's adopted style sheets, which CSP doesn't restrict, without changing the page's DOM. A page with no overlay gets no capture styling at all.
- f54d4f1: A `cmd:` secret field's command runs at most 3 times per run (#359). Retries used to re-run it without limit, and a read-the-code command usually has side effects: it consumes the code, marks a message read, or polls a rate-limited outbox. Past the limit, typing that field fails with a reason naming the limit, and the command doesn't run again. The limit is per field. `--secret-cmd-attempts <n>` changes it. Like `--allow-secret-cmd`, it is never an MCP argument or a suite option.
- 2fd60fd: Controls inside a web component's open shadow root (for example a floating bar mounted with `attachShadow({ mode: "open" })`) are now offered to goal runs and missions like any other control: they are named, checked for overlays that cover them, and clickable. Previously the overlay check stopped at the component's host element, so these controls were treated as covered and dropped, and a goal such as "press Get started" could never be reached. Controls in a closed shadow root remain out of reach, as before.
- 5754496: A jevitate run that is signalled by pid only (Node's `spawnSync(…, { timeout })`, `kill <pid>`) no longer leaves Chromium behind: on SIGTERM, SIGINT or SIGHUP it writes its partial result, closes every browser it launched (SIGTERM, a 1 s grace, then SIGKILL of the browser's process tree), and exits 143/130/129. If jevitate's parent dies without forwarding a signal, jevitate now notices within about a second and shuts down the same way; set `JEVITATE_PARENT_WATCHDOG=off` for a run you leave behind on purpose with `nohup`.
- 6ff966c: A status that never completes no longer eats the whole decision budget (#328). If the page still shows the same kind of in-progress status ("Preparing QR…") once the job-wait budget is spent, and none of the run's requests is in flight, the next `wait` ends the run as `no-progress`. The reason names the stuck status and the budget, instead of the run going on until `exhausted` (120 decisions, 1 action). Raise `--job-wait-ms` for a job that legitimately takes longer.
- 8d81c67: Typing into a date/time input no longer fails with Playwright's "Malformed value" (#332). A value for `<input type="time|date|datetime-local|month|week">` written the way people write it (`8:00 AM`, `10/3/2026`, `October 2026`) is typed in the input's wire format (`08:00`, `2026-10-03`, `2026-10`). A value that can't be read as one is rejected with the format the field takes, and the control's description shown to the model names that format (`format HH:MM`). A failed type or select now says which value it tried (registered secrets masked, credential fields redacted).
- 98a8d76: Visible-text success checks can match part of an element's text (#335, #327). In a `--success` descriptor, `text=` matches an element's whole text exactly, so `textIncludes:text=This demo has|This demo has` never found `<h1>This demo has ended</h1>` and reported "did not hold" although the page showed it. The new `textContains=<part of the text>` key matches a substring, case-insensitively, including below-the-fold content (for example `textIncludes:textContains=This demo has|This demo has`). A failing exact `text=` check now says when some element contains the text and names the `textContains=` form to use. `text=` itself is unchanged.
- Updated dependencies [bebc103]
- Updated dependencies [9480fba]
- Updated dependencies [f54d4f1]
- Updated dependencies [8229309]
- Updated dependencies [fa0d210]
- Updated dependencies [153fd7c]
- Updated dependencies [abc9072]
- Updated dependencies [04dd712]
- Updated dependencies [df6c35a]
- Updated dependencies [1826ec3]
- Updated dependencies [0bee1a1]
- Updated dependencies [8a12f09]
- Updated dependencies [f7b4fae]
- Updated dependencies [863cfc4]
- Updated dependencies [f54d4f1]
- Updated dependencies [6b24212]
- Updated dependencies [2fd60fd]
- Updated dependencies [5754496]
- Updated dependencies [6ff966c]
- Updated dependencies [432dc7a]
- Updated dependencies [8d81c67]
- Updated dependencies [98a8d76]
  - @jevitate/cli@0.5.0

## 0.4.0

### Minor Changes

- Released with `@jevitate/cli@0.4.0`: signal triage (`--log-triage`), `campaign run` mission options, state restore on a single anchored mission, and the empty-settle grace for code-split routes. See the root CHANGELOG.
- Updated dependencies [3a8962d]
- Updated dependencies [62bea66]
- Updated dependencies [923bf2c]
- Updated dependencies [7751b00]
  - @jevitate/cli@0.4.0

## 0.3.0

### Minor Changes

- 6aba5d8: Opt-in `--action-deltas` (MCP `actionDeltas`, check-suite item option `actionDeltas`; `explore --strategy goal` and `usability`) records what each action changed on the page (#303). Off by default: no capture, no prompt or result changes, and no-progress works exactly as before. On: an accessibility snapshot before and after the action, the toasts and banners announced in between, the action's requests (method, path, status) and the URL and title, redacted first (registered secrets, password and secret-marked field values, credential-shaped values). Self-changing nodes (clocks, carousels, counters) are learned per route from no-action snapshots and dropped; the rest is ranked by closeness to the action and big changes are summarised. Code decides a verdict per action: `no-change` (nothing changed and no request was sent — the only verdict that counts toward a no-progress stop), `relevant-change`, or `inconclusive` (never progress or no-progress). Jev may label untied changes and propose per-route ignore rules, accepted only for nodes code saw change on their own. Each delta is attached to its transcript step (also in the `--json` result) and Recording step (`delta`), the result gains `actionDeltas` (verdict counts, overhead), the human output a `DELTA` line per recent step, and one bounded line goes into the model's step history; the expected change (navigation, the typed value, the sent message, a toggled state) is checked against it. Overhead: about 50–110 ms per action on a small page, 0.35–0.5 s on a 400-row page. The flag also applies to `journey run`, `journey annotate`, `journey demo`, `verify-fix` (MCP `run_journey`, `annotate_journey`, `demo_journey`, `verify_fix` take `actionDeltas`) and to adversarial and coverage runs: replays compare each step's delta with the one its Recording stored (a mismatch is evidence, never a verdict), annotate drafts expected results from deltas, demo captions steps with them, adversarial defects carry the delta of their action, and coverage lists actions with no effect. A goal-run write that changed the page is re-checked once after a reload (a GET, never a re-post): `persisted: yes | no | inconclusive`. A report may quote text an action announced (a toast gone before the report).
- 6aba5d8: Browser extensions (#256). `--extension <dir>` (repeatable) loads an unpacked extension into the run's browser on every browser-driving command (explore strategies, explore-author-journey, journey run/annotate/demo, demo, verify-fix, check, ledger verify, regression capture/run, load run, source run, mission run, record); the mirroring MCP tools take an `extension` array (confined like every MCP path). The directory is checked (a manifest.json with manifest_version 2/3, name, version) and its extension id computed before any browser opens; a bad directory is a usage error (exit 64). Each session with extensions runs its own persistent Chromium context on a throwaway profile (headless: Playwright's full Chromium in new-headless mode, since the headless shell cannot load extensions) and proves each extension loaded before the run. Loaded extensions' `chrome-extension://<id>` origins — only those ids — are allowed, so a run can start at `--url chrome-extension://<id>/sidepanel.html` (a side panel, popup or options page is opened as a page in the same context) and the agent acts on its DOM; an unloaded id is refused (exit 64). Recordings gain an additive `extensions: [{id, name, version}]`; verify-fix (and `journey run` of a Journey recorded with extensions) refuses a different build with exit 64. See docs/extensions.md.
- 6aba5d8: Fixture identities (#243). A fixture step can authenticate as a named identity (`"auth": {"from": "cookies"|"localStorage", ..., "identity": "owner"}`) bound by `--fixture-identity <name>=<storageState>` (repeatable; `fixtureIdentity` over MCP and in a `check --suite` goal item) or by the origin's targets.json `personas.<name>.storageState`, separate from the mission's own session, so a fixture can mint an invite link as the owner while the mission opens it as a cold recipient. An unbound, unused or missing identity is refused before any browser or request (never a fall back to the mission's session); only the identity's storageState path is recorded (`fixtures.identities`), and verify-fix/regression capture re-mint as the same identities. `--url` also accepts a `${setup.*}` reference right after the origin when its value is a root-relative path (`http://host${setup.link}` with `/join/abc`); a bound value that would move the origin is refused. See docs/fixtures.md.
- 6aba5d8: Declared invariants can now state "what was saved is what reloads" (#295). A `network` observable can read the JSON payload the page SENT (`"request": "$.items[*].id"`, instead of the response's `"json"`), and the expression language has `sameList(a, b)`: two `[*]` lists hold the same items in the same order. For example, gate `sameList(savedOrder, reloadedOrder)` on `"when": { "op": ["reload"] }`. Values under credential-named keys (`password`, `token`, `secret`, `apiKey`, `otp`, `cvc`, card numbers…) are never read (they read as `"[redacted]"`), and every value is redacted like any other observable. A violation's detail now shows a list observable's items (up to 10). `sameList` is a reserved word. See docs/invariants.md.
- 6aba5d8: Journey-anchored exploration (#293). `explore --from-journey <id> --at-step <n|anchor>` (with `--param`, `--env`/`--base-url`, `--journeys-dir`) replays a promoted Journey's first steps in the mission's own browser context — page, form contents and session kept, fail-closed and never self-healed — and starts the goal, coverage, exploratory, adversarial or usability mission on the live page. A prefix that no longer replays ends the run `inconclusive` with `failure.kind: "journey-stale"` (exit 2), never a restart from a URL. Journeys can declare named `metadata.anchors` (`{name, step, description?, probes?}`, validated), listed by `journey anchors <id>`. `campaign run <spec.json>` runs a bounded list of jobs: discovery (each Journey replayed once), then every anchored mission in order with the spec's `--fixtures` restore around each run, and one deduped report (`campaign.json`, `campaign.md`); an invalid spec is refused with every problem listed (exit 64). Results and findings record their branch point (`branch: {journeyId, step, anchor}`, additive, schemaVersion 1); `report` lists each defect's branch points. MCP: `run_exploration` takes `fromJourney`/`atStep`/`params`/`env`/`baseUrl`, plus new `journey_anchors` and `run_campaign` tools; check-suite mission items take `fromJourney`/`atStep`/`params`/`env`/`baseUrl`. `--at-step all|anchors` sweeps every step or anchor (fresh session per stop, fixtures restored, budget split, one deduped report; campaign jobs and suite items too). Resets inside an anchored mission re-replay the prefix (counted against `--max-actions`), and `verify-fix`/`regression capture|run` replay branch-point findings through the prefix (`--param` for secret params; stale → `journey-stale` inconclusive).
- 6aba5d8: API keys, capture and run fixes. `init` and `ai status` name each key, its provider and its source (env var or `~/.jevitate/credentials.json`) and check it with the provider (a live, non-billable auth call: valid / invalid / unreachable; `--no-verify` for offline/CI); `ai setup` verifies a key before storing it, and `ai setup <feature> --replace` / `init --replace-keys` replace a stored key (#268, #291). Key entry is masked with `•` and its instructions stay on screen (#269). Screenshots and videos also mask secrets the app reveals mid-run: elements marked as secret and credential-shaped values (#298). A multi-run forwards a bare `--screenshots`/`--record-video` correctly (#290); `explore --hang-replays <n>` no longer crashes (#275); `visible:<d>` holds when any of several matches is visible (#299); typing into a textarea keeps newlines (#285); model-invented sign-up emails/usernames are unique per run (#271).
- 6aba5d8: Backend-log correlation by trace or correlation id (#204), and `--log-scope` (#282). Every request the run's page sends is recorded with its correlation ids (`traceparent`, `x-request-id`, `x-correlation-id`, `request-id`, `x-amzn-trace-id`, `x-b3-traceid`, `x-cloud-trace-context`, plus `--log-correlation-header <name>`). A `--log-source` line that carries one of them is attached to that exact request (`request: { method, url, status, id }`) and to the step that sent it, whenever the line landed; lines with no id still use the time window. Once ids correlate, a line with another request's id (another user, a background job; recognized as `trace_id=`/`request_id=`/`correlation_id=`, a `traceparent`, or `--log-id-pattern </regex/>`) is never attributed to the run. A `blocked`/`exhausted`/`inconclusive` goal reason now composes the UI blocker with its correlated server cause: `…; caused by: error "…" on POST /api/publish (409)`. `--log-scope <regex|substring>` attributes only matching lines (e.g. a tenant id) when concurrent runs tail one log; the rest count as `serverLogs.ignoredLines`, and `verify-fix` keeps the scope. `serverLogs.correlation` reports `requestsWithIds`, `idMatchedLines`, `foreignLines` and `outOfScopeLines`. The three flags are also suite options and `targets.json` keys (`logScope`, `logCorrelationHeaders`, `logIdPatterns`). They are omitted from MCP like every log-source option. A usability run now also honours `--log-quiet-ok` and `--log-ignore`.
- 6aba5d8: Resource governance for shared machines (#205).
  
  - **Machine-wide browser cap.** At most `--max-browsers` jevitate processes have a browser open at once, across every jevitate on the machine. They share file slots under `~/.jevitate/run/browser-slots/`. A slot whose holder died, or that sent no heartbeat for 3 minutes, is reclaimed. The default is `JEVITATE_MAX_BROWSERS`, else cores/4, at least 2 and at most 6.
  - **Memory ceiling.** A run's browser memory (browser, renderers and helpers; Linux PSS, macOS RSS) is sampled every 2 s. Past `--max-browser-memory <MiB>` (else `JEVITATE_MAX_BROWSER_MEMORY_MB`, else 4 GiB or half the RAM), the session's page is closed. The run ends `inconclusive` with `failure.kind: "resource-limit"`, naming the measured value and the ceiling. It is never `crashed` and never a finding about the app.
  - **Adaptive throttling.** Above 2 load per core, under 1.5 GiB available, or under memory pressure, a new run takes half the machine cap and the default settle windows double. At 4 load per core or under 512 MiB available, a new run refuses with `E_HOST_STARVED` (exit 2) unless `--ignore-host-load`.
  - **Orphan cleanup.** Every launched Chromium carries `--jevitate-owner=<pid>@<start>`. Before each browser-driving command, browsers whose jevitate is gone are closed and stale slots cleared. The new `jevitate doctor [--cleanup]` reports and cleans on demand. Unmarked processes are never signalled.
  - **Results and MCP.** Results record all of this in `hostHealth.resources`: the cap, the slot, the most severe throttle level and every change, the ceiling, peak memory, and any resource limit. The MCP tools that launch a browser take `maxBrowsers` and `maxBrowserMemory`.
  - **Turning it off.** `JEVITATE_RESOURCE_GOVERNANCE=off` turns off the automatic parts.
- 6aba5d8: New built-in agent skill `jevitate-test-campaign` (#292), installed by `jevitate init` with the others: how to plan and run an end-to-end release test campaign — preflight, a jobs-to-be-done catalog with goal specs, discovery runs that draft Journeys, journey-anchored adversarial/exploratory missions, a small coverage pass, full-stack log evidence, collect-then-fix with `verify-fix`, the ledger and regressions, triage by exit code, budgets, `check` suites in CI, and the release gate. Includes job-spec and issue-register templates.
- 6aba5d8: UX findings are claims verified by code (#198). `jevitate ux` and `explore --strategy usability` no longer let the rubric report findings on its own. A finding comes from one of three places. A guard probe, which is opt-in (`--probe-guards`, MCP `probeGuards`, suite `probeGuards`). Without it nothing is clicked and guard claims are reported unverifiable. With it, the live run clicks each control the safety policy calls destructive, once per page, on a fresh page. It aborts every non-GET request and every request whose URL, query, RPC name or body names a destructive verb, whatever the method. It refuses a page with an open WebSocket or EventSource or a controlling service worker. It cancels any confirm, never clicks inside a dialog, and closes the page as soon as one appears. It records whether a native confirm, a page dialog or a confirmation page came first and which requests the click attempted; none reach the server. The product facts: `.jevitate/product.json` or `--product <file>` lists plans and prices, trial lengths, key journeys and each page's intended next step; a price or trial on screen that contradicts them is a `fact-conflict`, and a missing or disabled next step is `next-step-unclear`. Observed friction no run signal explains: Jev categorizes it with a claim type from a closed list (or not-a-problem) and a target control from the page's real controls, bounded under the choice cap. Code verifies every claim; one that fails is dropped and counted in `report.claims`. The same claim type on the same page and control merges by code, and Jev's one duplicate choice merges a finding into an earlier one as `contributing`. Two Jev yes/no questions, "do we need this?" and "do we need this to complete and ship this feature?", grade each finding; code maps them to actionable / relevant-minor / generic / wrong with cutoffs from `assets/ux-claims.json` (`finding.grade`). Finding text is built from templates over the verified fields; `--polish` (opt-in) rewrites the recommendation with one generation call. Live findings get a cropped, secret-masked screenshot with the cited control boxed (`finding.screenshot`). The judge stays text-only (the Jev SDK takes no images). The product facts file is validated strictly, and an invalid one is refused with `E_UX_PRODUCT_INPUT` (exit 64) before a browser opens. The guard probes are saved in the evidence sidecar, so offline review verifies the same claims. All output changes are additive (schemaVersion 1); see docs/ux-findings.md and the upgrade notes.
- 6aba5d8: Vertical-clipping signal (#302). Viewport runs now flag text that no scroll position shows: text cut off by its nearest `overflow: hidden`/`clip` box whose content is taller than the box (`overflow-hidden`, attributed to the box), and text that spilled out of a too-short container above the page top (`above-page-top`, attributed to the text's element — e.g. a `flex-wrap` chip centred in a fixed-height header). It runs alongside horizontal overflow under the same gate (`--viewport`/`--device` narrower than 1024px, or `--check-overflow`) and is reported the same way: a `vertical-clipping` defect in coverage/exploratory/adversarial runs and a `signal-vertical-clipping` finding in the usability review, one per element (route + element fingerprint). Intentional truncation (`line-clamp`, `text-overflow: ellipsis`), sr-only/collapsed/invisible text, skip links, scroll containers and the page root are not reported; `--ignore-overflow <selector>` excludes the rest. See docs/exploration.md.

### Patch Changes

- 6aba5d8: Adversarial runs notice when an action switches the signed-in identity (#300), such as a "Continue as demo" shortcut on a login page. The run takes a baseline from the session's auth cookies and auth-named storage, kept as hashes only and never raw values; a JWT is compared by its subject claims. After each settled action it checks again. On a switch, that step's invariants (`userInvariant` and the declared spec) are not judged, its pending `before` snapshot and queued `never.response` hits are dropped, and the control is never picked again. The run then goes back to the start URL in a fresh session from the original storage state. Every switch is listed in `identityChanges` (`{step, action, url, route, reason, restored}`). When the original identity can't be restored, the run stops `inconclusive` with `stop: "identity-changed"` and `failure.kind: "identity-changed"`.
- 6aba5d8: Adversarial `boundary-submit` asks whether a field's input is rendered as markup (#301). Its values now include two inert canaries with a fresh random token per submission: an HTML-injection canary (`<i data-jev-canary="T">jevT</i>`) and an attribute-break canary (`jevT" data-jev-canary="T`). They have no script, event handler or `javascript:` URL. The values also include an oversize (~100 KB) value, and the unicode value gains an RTL override and zero-width characters. Detection is DOM inspection only: after the submit settles, and again after a plain GET of the same in-scope page, the run looks for an element carrying the canary attribute. A hit is a `markup-injection` defect with `markupInjection: {field, payload, submittedOn, renderedOn, afterSubmit, afterReload, stored}` (stored vs reflected). A canary shown as escaped text is not reported. `verify-fix` returns `inconclusive` for this kind; re-run the mission instead.
- 6aba5d8: Find-out grounding (#236, #234, #238). Numbered-list markers at a line's start are formatting, never stated figures, and a claim's inflected word is said by its quote ("not subscribed" over "No subscription"). A multi-line quote grounds when every line is on the same observed page in order (a list of section headings); otherwise the rejection says what a quote must be, and an identical rejected re-report is named as a repeat. A goal that asks whether something exists may now be answered "none exists": when the generator finds no answer, code accepts `not present — none of the pages seen shows it (pages seen: …)` (`answer.absent: true`, `answer.searched`) once the run has seen at least half of its top-level navigation (never fewer than 2 pages; 2 distinct pages without a navigation); below that floor the report is refused naming the unseen pages, and a run that ends there is `inconclusive` (`failure.kind: "insufficient-coverage"`), never `blocked`/`defects-found`.
- 6aba5d8: Find-out guard (#253, #270). A form submit is judged by the requests it sends, not by its shape: a lookup form's "Load" that only reads (GET/HEAD, a `Get*`/`List*` RPC, `--read-rpc`) is clicked, and a submit that writes is blocked at the network (a native form POST is answered `204` in the browser, so the page stays put). A goal with no `--success` whose text asks for a change is no longer read-only but never destroys on its own words: a destructive control is refused (no goal-word lift) and a destructive write request (`DELETE`, a `Remove*`/`Delete*`/`Revoke*` RPC, a `/remove`-like path segment) an action fires is blocked, unless `--allow-writes` or `--allow-destructive`.
- 6aba5d8: Goal runs that invite (#235). A "Send <thing>" control in the paid category ("Send invite", "Send email") is now the goal-asked exemption when the goal orders the thing itself at a clause's start ("Invite a teammate…", "…then invite Bob") — as `explore --help` documents; a mere mention ("report the invite's status") still asks for nothing. When every `--success` check is a `reloadThen` (judged only after the run), the in-run check evaluates nothing: it still grounds the model's own `done` provisionally, but no longer turns a `blocked`, a sign-in or the "already met" signal into "goal already met" — the run ends `blocked`, and a model that gave up after a safety refusal names that refusal in the reason.
- 6aba5d8: Goal runs stop looping on actions that can never make progress, and stop misjudging it. Controls behind an open modal and controls no scroll can bring into view (a closed panel translated off-screen) are no longer offered; a target that fails twice as covered or unreachable is withheld, and five failed actions in a row end the run naming the overlay (#272, #294). A `select` never re-chooses the selected option or a placeholder, and option matching tolerates dash spellings (#273). Retyping a field that changed nothing but its own value is no progress: a search box is submitted with Enter, any other field ends the run as stuck (#242). A `send` that started no request and changed nothing is a failed send, and background polling no longer keeps a reply wait alive (#241). A model `blocked` before any action is refused and, if it insists, ends `inconclusive` rather than `defects-found` (#237). A disclosure `<summary>` is a control, and controls the goal names survive the candidate cap (#287). Steps that were refusals or scrolls the app answered never make an app `ui-no-progress` hang (#276).
- 6aba5d8: A goal that asks for a report needs its answer (#286). When the goal asks the run to report what it found ("Finish by reporting the price shown") and `--success` checks are given, the checks holding no longer end the run ("goal already met" under `--success-when held`) and are not the whole verdict: the model is told to end with `report`, a `done` is rejected with that reason, and without a grounded answer the run does not succeed — `checks` gains a failing `report (the goal asks for a grounded answer)` entry. A check satisfied mid-run by an unrelated page's load-time request (a quote fired on load) previously ended such a run `clean`/`succeeded` with no price reported.
- 6aba5d8: Waits are no longer misread as hangs, and missions no longer stall on busy pages. A wait the page documents ("usually takes less than a minute") and a busy indicator the app visibly keeps working behind (live progress, a job poll) are waited out within `--job-wait-ms` (a documented duration can raise it), while a spinner over a silent page is still a hang and a deferred hang names the budget (#258, #288). A save that writes and returns to an earlier route is progress (#289). The feature mission treats its seed page as in scope and re-queues a seed that re-renders on reset (#277), and perception is bounded on large pages (#278). A renderer that freezes mid-perception ends `inconclusive` (`failure.kind: "stalled"`), never a crash attributed to jevitate (#296).
- 6aba5d8: A long-pending in-flight request is no longer forgotten (#283). `requestMade` matches a request once it is sent, whether or not its response has arrived (a gRPC-web/Connect unary call the server holds open while a job runs); `responseStatus` judges only answered requests. A write one of the run's clicks fired stays tracked until it ends, even after the settle rule treats it as a long-poll: a `wait` observes it within the job-wait budget ("POST /… (sent by an earlier click) is still in flight") instead of reporting "nothing is pending", and a model `blocked` is deferred the same way. It also stays in `sideEffects` and in the repeated-side-effect guard.
- 6aba5d8: Paid controls with a live estimate (#280, #279). A goal asks for a `--paid` control by its action word: a trailing estimate ("Confirm analysis (≈ 4–10 credits)") and confirmation words ("Confirm", "and") are ignored, so "analyze this text" asks for "Confirm analysis"; the built-in label-length cap ignores the estimate too. The budget guard reads a numeric `dom` estimate at its worst case: a range such as "≈ 50–90 credits" counts as 90 (an explicit `number: { index }` is kept).
- 6aba5d8: A chat's next message is awaited while its own request is still in flight: the run's earlier turns' writes to the same endpoint are not background polling, a request held past the long-poll threshold still counts, and a later `wait` on the turn sees it. Background polls are told apart over the last minute, not only since the last step. A `--settle-ignore`d beacon is never an action's effect or a sign that a busy app is working (#241, #283, #284, #288).
- 6aba5d8: A report no longer grounds on the run's own unsaved input (#239). A form field holding a value the run itself typed is not evidence of what the app recorded until a click the run made fired writes that all answered 2xx; such a `control-value` quote is rejected ("the run's own typed input in …, never saved"). A goal whose imperative is a write ("record / save / create / add / invite / submit / send / post / publish / register / book / schedule …") is not settled by a find-out `report` before any write of the run succeeded — the report is rejected with that reason, so "record a decision" can no longer end `succeeded` with nothing saved.
- 6aba5d8: Runs check their AI keys at startup (#291). A run that uses the live AI (`explore --real`, `check`, `journey run/annotate/demo --real`, `demo`, `ux`, `mission run`) makes the same live, non-billable auth call as `ai status`, once per key per process, and stops with `E_AI_SETUP_REQUIRED` (exit 64) when a provider rejects a key, naming the key, its provider and a misplaced-key hint (never the value). An unreachable provider does not block; `JEVITATE_NO_KEY_VERIFY=1` skips the check for offline CI; `--fake-ai` never makes it.
- 6aba5d8: The repeated-side-effect guard counts only the app's own writes (#274, #284). A write to a third-party origin (a vendor's telemetry or `csp-report` beacon, Stripe.js's `POST https://m.stripe.com/6`) or a request matched by `--settle-ignore` is still listed in `sideEffects` (third-party ones marked `thirdParty`), but it no longer makes a safe control (a menu, a nav link) unclickable a second time. A repeated first-party write is still refused.
- 6aba5d8: Console errors raised inside a cross-origin third-party iframe are no longer reported as the page's own defects (#297). Every `console-error` signal now records the `frameUrl` of the frame that logged it (its document, or the frame that loaded the logging script). One from a frame whose origin is third-party to the run (off the `--allow` origins' sites, as for #194's beacons), such as a payment vendor's iframe logging its own CSP violations, is reported in `advisories` with `thirdPartyFrame` (the vendor's origin) and never gates the outcome. It has one fingerprint per vendor and message, whichever route embeds it. The app's own console errors still file as defects.
- 6aba5d8: `explore --type-fixture '<label|testId|type|id|name>=<value>=<file>'` (#281; MCP `run_exploration` `typeFixture`, its path confined like every MCP path). When a goal run types into a matching field, code types the file's exact text verbatim (line breaks kept, never paraphrased by the model, never capped); the model sees only `«fixture:<file name>»`. The file must exist and be UTF-8 text of at most 256 KiB. The Recording keeps the text for an exact replay, or `{ redacted: true }` when it contains a registered secret.
- 6aba5d8: Quoted goal text is typed verbatim (#281). A passage the goal quotes in double quotes as the text to type — right after a typing verb ("type", "enter", "paste", "write", "import", "insert", "post", "reply", "add", "use", "with") or a `text:` / `content:` / `body:` / `message:` lead-in, spanning several lines or 6+ words — is typed by code into a textarea / rich-text field without asking the model, its line breaks kept and never cut by the free-text cap (that cap is for generated essays). A goal can carry a file's text this way (`--goal "Import this text: \"$(cat note.txt)\""`). Before, the model paraphrased it ("Click here to learn more…" became "Discover more…") and the paragraphs were collapsed.
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
- Updated dependencies [6aba5d8]
  - @jevitate/cli@0.3.0

## 0.2.0

### Minor Changes

- f75b99c: One CLI contract for every command (#210). **Exit codes:** `0` ok · `1` defects (defects found, a gating finding, still reproduces) · `2` inconclusive (the run or command could not finish: inconclusive/crashed, an errored `check` item, a queued mission that could not run, an unexpected error) · `3` hang · `4` intermittent · `64` usage/input error, where nothing ran · `130`/`143` killed. Usage errors used to exit `1` on `explore` (the same as defects found, e.g. `E_EXPLORE_ARGS`, `E_EXPLORE_ASSERTION`) and `2` on `check`/`ledger`/`verify-fix`; they now exit `64` everywhere, and so do commander parse errors (an unknown option or a missing argument). Other refusals that used to exit `1` now exit `2`. The table is documented once, in docs/outcomes.md "Exit codes". **Output:** with `--json`, every command prints exactly the `{v, ok, data | error}` envelope, unchanged. Without `--json`, `explore` prints a human summary for every strategy: the verdict, counts, each defect and hang with its fingerprint, the result file and a `next:` step. Before, a goal or coverage run printed the bare result JSON and an adversarial, feature or usability run printed the envelope. `ledger list|add|verify`, `verify-fix` and `check` refusals print human text too (a refusal is `error <CODE>: <message>` on stderr), and `init` reports each feature's keys as `ready — n/n configured` instead of `keys: {json}` with `collected: []`. A script that parsed `explore`, `ledger` or `verify-fix` output without `--json` must now pass `--json`.
- f75b99c: Demo mode: watch a run (#245). Headless stays the default everywhere, `check`/CI included. `--headed` (or `JEVITATE_HEADED=1`) opens a visible Chromium for every `explore` strategy, `journey run`, `verify-fix` and `regression capture|run` — including hang-replay, observer and verify-fix replay sessions. `--slow-mo <ms>` sets Playwright's `slowMo` (a non-negative integer, else exit 64; 250 by default with `--headed`). `--record-video [dir]` (`explore`, `journey run`, `verify-fix`) records each browser context, headless too, into a per-run `<run>.videos/` folder next to the result; the contexts are closed before the result is written, and the files are listed as `videoPaths` (an additive field of the unified result schema, `schemaVersion` 1) and as `VIDEO` lines in the human summary. `--no-overlay` hides the on-page overlay of a headed explore run. `--headed` without a display (no `DISPLAY`/`WAYLAND_DISPLAY` on Linux) is refused before any browser launches (exit 64, suggesting `--record-video`); a headed `--repeat`/`--persona`/`--actor` run prints a one-line warning and shows every window. A `check` suite item takes `headed`, `slowMo`, `recordVideo` and `overlay`. Queued (`mission run`/MCP) missions stay headless. The adversarial and feature runners' unused `headless` option is gone: headedness comes from the `browser` option like every other runner's.
- f75b99c: Finding ledger (#195): `jevitate ledger add <result> <fp> [--ticket X]` stores what `verify-fix` needs to re-check a finding in the committed regressions store (`.jevitate/regressions/ledger/<fp>.json`). `jevitate ledger verify [fp...]` re-checks every entry, or the named ones, and `jevitate ledger list` shows them. `verify-fix` now works from a fingerprint alone: `jevitate verify-fix <fp>` replays the ledger entry when no `--result` is given. Entries hold only the redacted repro material: the finding and its Recording, the scope, the invariant and fixture specs, and the names of controls that sent writes. They never hold a storage state or its path. `--secret` refuses an entry that would contain a named value.
- f75b99c: One outcome contract for every result (#217). A goal run's `missionOutcome` is now always the canonical verdict (`clean`, `defects-found`, `inconclusive`, `crashed`, `hang`, `intermittent`), folded by the single `GOAL_OUTCOME_FOLD` mapping: `succeeded` → `clean`, `failed`/`exhausted`/`blocked` → `defects-found`. The goal's own ending moves to a new `goalOutcome` field, present on every goal result (additive in result schema version 1; `outcome` still holds the same word). Before, a goal result put `succeeded`/`failed`/`exhausted`/`blocked` in `missionOutcome`, against docs/outcomes.md and `explore --help`. The persisted `<stem>.result.json`, MCP `get_mission_result` (`status` + `goalOutcome`, read from the result), a `check` goal item (`outcome` canonical, `goalOutcome` beside it), a queued mission's record, `report`'s runs table and the human summary (`GOAL <goalOutcome> (stop: …)` under the canonical verdict) all follow it; a result written before this still reads, its goal word folded the same way. A script that compared a goal result's `missionOutcome` with `succeeded`/`failed`/… must read `goalOutcome` instead (or compare `missionOutcome` with `clean`/`defects-found`). A goal whose model kept proposing `done` until code stopped accepting proposals now shows `stop: "done"` (the stop that ended the loop), never `blocked`; its `goalOutcome` stays `failed`. docs/outcomes.md no longer swaps the adversarial `step-budget` (`--max-decisions`) and `action-budget` (`--max-actions`) stops.
- f75b99c: Tell a starved host apart from app findings (#203). Every run samples the host's health (the browser pool's admission thresholds, load average per core, the driver's event-loop lag, and the render trend against the run's own baseline), and every result now carries `hostHealth` (peak load per core, minimum free memory, peak event-loop lag, slowest render, starved steps) and `environmentDegraded`. A hang, click timeout or no-progress stop met while the host was starved is listed there as advisory, never as a defect or hang finding. A run most of whose steps ran starved is `inconclusive` with `failure.kind: "degraded-environment"`, never `clean`. A coverage or exploratory frontier that emptied because its actions timed out now ends `insufficient-exploration` (inconclusive), not `exhausted`. Both fields are additive to result schemaVersion 1. `JEVITATE_HOST_STARVATION=off` keeps the sampling but disables the attribution.
- f75b99c: HTTP 5xx is a hard-signal defect in every strategy (#208). Goal, feature, coverage/exploratory and usability runs now record a 5xx from the app's own origins as an `http-5xx` defect in `defects`, with the same fingerprint the adversarial strategy gives it (endpoint pattern + status), so `verify-fix` replays it the same way. A goal run whose success checks held but whose run hit a 5xx ends `defects-found` (exit 1), never `succeeded`: `assertionPassed`/`checks` keep the checks' verdict and `reason` names the failing request (`PUT /demo/api/profile → 500`). An adversarial run whose start page itself answers 5xx reports that as an `http-5xx` defect (`defects-found`, `stop: "not-rendered"`) instead of an inconclusive "not rendered". A 5xx from a third-party origin (#194) is not the app's defect, in every strategy. In a usability run the defect is listed with `advisory: true`, like its `server-log` defects.
- f75b99c: Journeys are environment-free (#247). Name the places your app runs in a committed `.jevitate/environments.json` (`{ "<name>": { "baseUrl", "allow"?, "fixtures"?, "hooks"? } }`; `jevitate init` writes an example once and never overwrites it) and choose one at run time with `--env <name>` or `--base-url <origin>` on `journey run`, `regression run` and `load run`, or with `env`/`baseUrl` on a check-suite Journey item. The Journey's recorded same-origin URLs move onto the environment's `baseUrl`, and the run's allowlist is the environment (`baseUrl` + `allow`): a step on any other origin is refused with exit 64 before any browser opens, and so is an unknown `--env` (the message lists the known ones). The file never holds secrets or sessions: a `storageState`/`secret`/`password`/`token`/`cookie`/`credential` key is refused. Per-environment sessions and secret fields stay in `~/.jevitate/targets.json`, keyed by the environment's origin (`storageState`, `secretFields`, and new `personas: { "<name>": { storageState?, secretFields? } }`). Without `--env`/`--base-url` a Journey runs on its recorded site exactly as before.
- f75b99c: Journeys can now say why, not only what (#246). Every new field is optional and additive, so an existing Journey validates and runs unchanged. At the Journey level they are `metadata.goal`, `persona`, `role`, `preconditions` (linked to fixtures and hooks), `successCriteria` (each with an optional code `check`) and `parameters` (`secret: true` marks a value for redaction). Each step gets `objective` and `expectedResult`. A new command, `jevitate journey annotate <id> --real|--fake-ai`, replays the Journey, reads the redacted page before and after each step, and drafts the missing objectives and expected results, plus the goal and success criteria, into `.jevitate/journeys/.drafts/<id>.annotations.json`. It never writes the Journey. `journey annotate <id> --approve` is the human gate: it shows the diff, then writes the reviewed draft. It refuses a draft made against a Journey that has changed since (`E_JOURNEY_ANNOTATIONS_STALE`, exit 64). A secret parameter's value is redacted in the `journey run` output, in annotate's evidence, drafts and output, and in anything sent to a model. `journey run` also reports how many steps lack an objective; this is informational and never fails. See docs/journeys.md, "Journey format reference" and "Annotate a Journey".
- f75b99c: Truthful outcomes (#209) — a published contract change. A run that proved nothing is never `clean`, its reason is named, and every defect is in `defects`:
  
  - **Goal:** a new `failed` outcome (exit 1, folds onto `defects-found`) for a run whose model said `done` but whose independent success check then failed, with `failure.kind: "success-check-failed"` naming the check. It was `blocked`, which now only means the loop gave up. A run whose only failing checks are vacuous (#202) is now `inconclusive` (exit 2), with `failure.kind: "vacuous-check"` instead of `blocked`. Its check detail no longer ends with "held on the final page". While a check is still pending (a `reloadThen`, or a check that has held since before any action), the transcript records the model's `done` as "accepted provisionally" instead of "goal verified by success-condition".
  - **Usability:** a review whose job was never completed is `inconclusive` with `failure.kind: "job-incomplete"`. It used to be `clean`.
  - **Feature:** a run whose every exercised control was unrelated to the feature (all `relevance=0`) is `inconclusive`, the same as the chrome-only case. Both the frontier `outcome` and `failure.kind` are `insufficient-coverage`. It adds `coverage.relevantActionsExercised` and `coverage.featureWords`.
  - **Adversarial:** when every target control is refused by the safety policy, the run stops early with the new stop reason `targets-refused` and reports `coverage.controls.refused`. The failure names the refused controls and the flags that permit them (`--allow-destructive`, removing a `--deny`, or `--paid`/`--deny` to reclassify a control).
  - **Coverage / exploratory:** each ending now has one name. The frontier outcome and the failure kind are both `insufficient-coverage` (#203's `insufficient-exploration` is renamed), and `exhausted` now means the frontier was fully covered. Links in the page body count as coverage, while only chrome links (`<nav>`/`<header>`/`<footer>`, or links repeated across pages) count as global navigation. The shortfall now says how to reach `clean`.
  - **Defects:** a coverage run's frontier defects (`horizontal-overflow`, `judgment-flagged-state`) are now also in top-level `defects`, each with a `fingerprint` and `kind`.
  - Goal outcomes map to exit codes in one place: `GOAL_OUTCOME_FOLD` / `outcomeExitCode()` in `@jevitate/domain`.
- f75b99c: One versioned result schema across explore strategies (#195). Every goal, coverage, exploratory, adversarial, feature and usability result now carries `schemaVersion: 1`, `strategy`, `missionOutcome`, `exitCode`, `defects`, `hangs`, `recordingPaths`, `transcriptPath`, `resultPath`, `target` and `engine`, filled the same way by every strategy. `defects` now holds every defect, `server-log` ones included; a usability run's server-log defects are marked `advisory: true` and still never gate its outcome. `recordingPaths` is always an array. Persisted results now always include `resultPath`. The schema is exported as `MissionResultSchema`, `PersistedMissionResultSchema` and `MissionResultCore` (see docs/results.md). Deprecated for 0.2.0 only and removed in the next minor: `serverLogDefects` (use the `server-log` entries in `defects`) and `recordingPath` (use `recordingPaths[0]`).
- f75b99c: Jevitate v0.2.0: autonomous browser testing that turns discovered bugs into deterministic regression tests.
  
  - **Reproduce, verify, lock in.** `verify-fix` replays a finding 3 times in fresh browser contexts and reports `intermittent` (exit 4) instead of a lucky `fixed`. A new finding ledger (`jevitate ledger add|list|verify`) keeps the repro material in the repo, so `jevitate verify-fix <fp>` works from a fingerprint alone. `regression capture` accepts failed success checks, network checks and declared-invariant violations as its oracle, never the engine's own refusals, and `regression run <id>` replays a committed regression.
  - **One result contract.** Every strategy writes the same versioned result (`schemaVersion: 1`): `missionOutcome` is always the canonical verdict (a goal's own `succeeded`/`failed`/`exhausted`/`blocked` is in `goalOutcome`), `defects` holds every defect, and `hostHealth`/`environmentDegraded` tell a starved host apart from app findings. Code decides defects: an HTTP 5xx is a defect in every strategy, while a state flagged only by Jev's judgment is advisory. A run that proved nothing (too little coverage, a vacuous check, a starved host, an app that stopped answering, a usability job never completed) is `inconclusive`, never `clean`; an unreachable target fails in seconds.
  - **One CLI contract.** One exit-code table for every command (`0` ok · `1` defects · `2` inconclusive · `3` hang · `4` intermittent · `64` usage/input error · `130`/`143` killed), a human summary by default and the unchanged `{v, ok, data | error}` envelope with `--json`, and every refusal as `error <CODE>: <message>` on stderr.
  - **App-declared invariants.** `--invariants` checks your own rules (DOM, network, `never.response` and read-only probes, including authenticated probes and cross-actor isolation checks) around every action; `jevitate invariants validate` checks the file without a browser.
  - **CI gate and reporting.** `jevitate check --suite` runs Journeys, goals, missions (whose items take every `explore` option), invariant sweeps and re-checks within a budget, writing JUnit and SARIF. `jevitate report`, `diff` and `baseline` give one deduped defect list and new / resolved / flaky classification.
  - **Real apps.** Bound secrets typed by code, `--secret env:VAR`, TOTP, `--save-storage-state`, mission fixtures around every run and replay, authenticated queued missions via `targets.json`, backend log correlation, `--repeat`/`--min-agreement` voting, persona matrices, multi-actor missions, site policies for Journey runs, and a repo-local `.jevitate/` with shared Journeys.
  - **Safer by default.** Session-ending, destructive and paid controls are refused unless you pass `--allow-destructive`; find-out goals are read-only unless you pass `--allow-writes`, and an off-site write passes only when it carries no credentials to an origin the app authenticates with; hang replays never re-send a paid write; secrets shown on the page are redacted; profile names and regression ids cannot escape their directories; runs are bounded by a page watchdog, and killed runs still write a result.
  - **Better goal runs.** Network, persistence and visual-state checks with a vacuous-check rule, rich-text edits in `contenteditable`, find-out answers grounded in page text and form values that must actually answer the question, conversational-page handling, and usage with the full run cost (Jev priced by default).
  
  - **Demo mode and evidence.** `--headed`, `--slow-mo <ms>` and `--record-video` let you watch or record any run (headless stays the default, CI included), with an on-page overlay jevitate itself cannot see. Journeys carry intent (goal, success criteria, per-step objective and expected result): `journey annotate` drafts it on playback and you approve it, and `--env <name>` runs a Journey on a named environment from `.jevitate/environments.json`. `journey demo` renders a Journey as a narrated video with `.vtt` subtitles and a Markdown guide, and `demo "<aspect>"` explores, minimizes, annotates and drafts one from a one-line request that `demo approve` promotes. `--evidence-video` attaches a captioned clip and before/at screenshots to each defect (`defects[].evidence`, also in drafts, `report`, JUnit and SARIF), `verify-fix --record-video` records a before/after pair, `--screenshots [screens|steps]` writes an indexed screenshot set, and registered secrets are masked in the pixels of all of it.
  - **CLI and MCP parity.** `inbox list|show|command|queue-retrieval|queue-action|health`, `mission queue` and `mission result` join the CLI (`inbox command` needs `--reveal` to consume unread human input); every CLI command is reachable over MCP, with new tools (`annotate_journey`, `demo_journey`, `create_demo`, `approve_demo`, …) and richer `run_journey`, `verify_fix` and `queue_exploration` options, and every MCP tool is reachable from the CLI, guarded by a test both ways. The tool allowlist boundary is unchanged.
  
  Upgrading from 0.1.0: parse `--json` (human output is now the default); usage errors exit `64`; compare a goal's `missionOutcome` with `clean`/`defects-found` or read `goalOutcome`; `insufficient-exploration` is now `insufficient-coverage`; `--success` is refused on coverage/exploratory/adversarial/feature runs and enforced on usability; coverage, exploratory and `--feature` runs are scoped to the start route by default (`--scope app`/`--route` to widen); the default safety policy refuses destructive and paid clicks; `textIncludes` is case-insensitive; `verify-fix` exits 4 for intermittent findings; `ledger verify` with no entries exits 2; exploratory results are named `exploratory-*`; a bare `report`/`diff` reads only the current project's runs; `--real --fake-ai`, an unknown `--strategy` and re-capturing an existing regression id without `--force` exit 64; and `serverLogDefects`, `recordingPath`, `usage.usd` and `usage.jevPriceSource` are deprecated aliases. See CHANGELOG.md for the full list.
- f75b99c: A goal's success check that was already satisfied before the run's first action now fails as vacuous (#202): a page or `reloadThen` check that held on the seed page and never stopped holding (an empty result container rendered at once), or a `requestMade`/`responseStatus` matched only by a page-load or polling request. The result names it in `checkWarnings` (`check '<spec>' held at step 0, before any action — it cannot verify the goal`). Network checks now count only requests sent after the run's first action. `--allow-vacuous-checks` (suite: `allowVacuousChecks` on a goal item or target) downgrades a vacuous check to a warning.

### Patch Changes

- f75b99c: Every command refuses unusable input the same way (#218, the #210 follow-up). **Exit 64, not 2 or 1:** numeric flags are parsed while the command line is parsed (`explore --max-actions abc`, `verify-fix --replays abc|0`, `--stall-timeout`, `--hang-replays`, `--reply-*-ms`, `--hook-timeout-ms`, `load run --concurrency`, `ui --port`, …); `regression run <unknown id>` (`E_REGRESSION_NOT_FOUND`), `regression capture --from <missing file>` (`E_REGRESSION_ARGS`), `ux <missing or invalid recording>` (`E_UX_INPUT`, was `E_UX_RECORDING`), `baseline show <unknown tag>` (`E_BASELINE_NOT_FOUND`) and `invariants validate <unreadable file>` (`E_INVARIANTS_INPUT`, was exit 1). `check` now refuses up front a suite item whose start URL (its own, else the target's) is off the target's allowlist, and a `verifyFix` whose fingerprint is not in its result — they used to fail at runtime as an errored item (exit 2). **Output:** without `--json`, every refusal is `error <CODE>: <message>` on stderr with nothing on stdout — `journey run`, `ux`, `regression run|capture`, `diff`, `baseline`, `report`, `site`, `recording`, `source`, `mission`, `ai`, `mcp` and `invariants validate` used to print the JSON envelope on stdout. With `--json` the envelope is unchanged, and a command line refused while parsing (an unknown flag, a bad number) now also prints one, coded `E_<COMMAND>_ARGS`. A test walks every registered command's refusal paths so a new command cannot regress.
- f75b99c: Find-out answers must answer the question (#223). An answer is now rejected when its quote is only an action or label name (a button, a form field's label, or a navigation/header/footer or repeated link; a link in the page's content, such as an item title in a list, still counts as content), or when it sits on an error page (the document answered HTTP 4xx/5xx, or its heading or title says not found / 404 / error). Such a run ends "answer not found". An independent Jev check, "does this quote answer the goal's question?", can veto an answer that code grounded, but it can never approve one on its own. A `<textarea>` value, or the text of a contenteditable field, now grounds an answer as a form field value, the same way an input's value does.
- f75b99c: Find-out goals answer from ordinary page text and form values (#207). A read-only find-out goal's decisions now carry the page's visible text (redacted, bounded), so an answer in a table cell or heading is seen and reported; a model `blocked` on such a goal first becomes one grounded report attempt on that page state (never an answerless "goal already met"). A form control's current value (never a password / one-time-code / bound secret field) is a grounding source: evidence records `source: "control-value"` and the control, while page-text quotes record `source: "page-text"`. A run whose report found no answer ends "answer not found (pages seen: …)" instead of a generic no-progress / blocked reason, and a literal "null" answer counts as no answer.
- f75b99c: A state flagged only by Jev's judgment is advisory (#214). In coverage and exploratory runs, a `judgment-flagged-state` defect now carries `advisory: true` in `defects` and `coverage.defects`. It keeps its repro Recording, so `verify-fix` can still replay it, but it never sets `missionOutcome` or the exit code on its own. A run whose only finding is a flagged state now ends `clean`, or `inconclusive` when it exercised too little; before, it ended `defects-found` with exit 1. The run is `defects-found` only when an independent code oracle confirms a defect: an HTTP 5xx, a horizontal overflow, a declared invariant or a server-log defect. `check` and `report` read a flagged state as an advisory finding, the same as before, and the human summary counts it as advisory.
- f75b99c: Security: a profile name or regression id can no longer escape its directory (#221). `profile create ../x` used to create a directory outside the profiles folder (profiles hold browser sessions). Profile names (`profile create|status`) and regression ids (`regression capture --id`, `regression run <id>`) must now be one safe path segment — 1–128 letters, digits, `.`, `_` or `-`, starting with a letter or digit, no `..`, `/`, `\`, NUL or absolute path — checked by one shared helper that also verifies the resolved path stays inside its root. A refusal is `E_INVALID_NAME`, exit 64.
- f75b99c: Usability runs recognise a completed save, and honour `--success` (#225). **Done-recognition:** the goal judgment now sees the page's form fields and their current values (a field's value is never in the page text, yet it is where a form shows what was saved — non-secret values only, never a bound secret or a message composer). Code evidence is preferred over the judgment's probability: when the run submitted its typed values, every write the submit fired finished 2xx, a success notice ("Saved") and no failure shows, and the page still displays each saved value, `done` is accepted as `verifiedBy: "save-signals"` — if the advisory scope head says the whole goal is that save (the #188 sign-in pattern). A save answered by a 4xx/5xx is never such evidence, even when the page says "Saved". **`--success` for `--strategy usability`** (and a usability suite mission's `success`/`successWhen`, `allowVacuousChecks`): an independent completion check with a goal run's semantics — it grounds `done`, the #202 vacuous rules apply, and the verdict folds like a goal run's (`goalOutcome`, `checks`, `checkWarnings` in the result; a failed check is `defects-found`, exit 1). It used to be silently ignored; an unparseable one, or `--success-when`/`--allow-vacuous-checks` without one, is now refused (64). A usability run whose check fails reports `failure.kind: "success-check-failed"` naming the check, and stops as soon as the job is judged done on the page but the check failed, instead of spending the whole action budget. `--strategy coverage|exploratory|adversarial` and `--feature` now refuse `--success`, `--success-when` and `--allow-vacuous-checks` (64, `E_EXPLORE_ARGS`) instead of silently ignoring them; suite items of those strategies already refuse them.
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
- Updated dependencies [f75b99c]
  - @jevitate/cli@0.2.0
