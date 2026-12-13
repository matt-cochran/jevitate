# CI gate, reports and baselines

`jevitate check` for CI, plus the consolidated defect report and baseline diff.

## CI mode: `jevitate check`

`jevitate check --suite <file.json>` runs a suite of promoted Journeys, invariant files, goals and
missions against one or more targets, one after another, within a total budget. It then decides
pass or fail:

- **Hard failures fail the gate:** a Journey assertion fails, an invariant is violated, a goal
  success check fails, a `verify-fix` replay still reproduces (or is intermittent), or a
  hard-signal defect or hang is found.
- **Advisory findings never fail the gate** (UX findings, 4xx-correlated console errors, console errors from third-party iframes, Jev
  flags), unless the suite sets `"gateAdvisory": true`.
- **`ai: "fake"` (`--fake-ai`) never gates a goal or usability item on the model's own judgment**
  (#213). The fake judge is a deterministic stand-in (it always proposes `done` the instant it is
  offered), used for a pipeline smoke — not a real model, so it cannot prove a goal was reached
  or missed. A goal item whose own ending is judgment-driven (`succeeded`/`failed`/`exhausted`/
  `blocked`) is reported `error`/`inconclusive` ("goal not verified: --fake-ai has no real
  judgment…"), never a gating FAILED, and contributes no hard `goal-check` finding to the report.
  A genuine hard signal the same run still hits — an invariant violation, an HTTP 5xx, a hang, a
  crash — never depended on the judge and gates exactly as it would under `--real`. Usability
  findings were already advisory-only (never gating) regardless of `ai`. A CI smoke run of
  `ai: "fake"` against a healthy app therefore exits `0` when it has no goals/missions that need a
  judgment, or `2` ("no gating finding, but an item errored") when it does — never `1`.
- **Each Journey item's job is read (0.30.0, breaking for CI):** every Journey item reads its
  job's done check, exactly as `journey run` does (two fresh-session readings, before step 1 and
  after the end state), and folds the verdict with the project's `doneCheckPolicy`. See
  [Job verdicts in CI](#job-verdicts-in-ci-done-checks) below.
- **Fail closed:** an item that crashed, was inconclusive or was refused is an error, never a
  pass. So is going over the budget. An item is skipped once the budget is spent, and the skipped
  item counts as an error.
- `--baseline <run|tag|last>`: only findings **not** in the baseline gate. That includes a new
  finding that is flaky. Findings already in the baseline are listed but do not gate.
- `--changed-routes '/settings/**,/cart/*'`: only Journeys and goals that touch those routes run.
  A Journey's routes are its Recording's pages, or the `routes` you give it. A goal's routes are
  its start URL's path, or its `routes`. Missions, invariant sweeps and verify-fix always run.
- **Content-addressed evidence reuse (#704):** provide an immutable identity with
  `--evidence-input proof-input.json`. A successful check can write
  `--evidence-out proof-manifest.json`; a later check consumes it with
  `--evidence-manifest proof-manifest.json`. Reuse requires an exact match of build, target and
  origins, suite policy and changed routes, Journey hashes, fixtures, parameters, invariants,
  goals and missions. Missing or digest-mismatched result artifacts, a non-passing manifest, a
  stale approval (when `--require-approvals` is enabled), and every changed input cause a run.
  `check.json`, JUnit and SARIF record the route selection and evidence decision/key.
- **Scheduled change check:** `--evidence-decision-out decision.json` writes a machine-readable
  `{ decision: "run" | "skip", changedInputs }` result and exits before browser or model work.
  Schedules must run this detector first; a `skip` is successful and must not start a campaign.
- `--target-build <id>` stamps your build/commit on every result, next to `engine`.
- `--app-version <label>` (#479) stamps the app's release/version label (1-64 of
  `[A-Za-z0-9._+-]`, starting alphanumeric) on the result and the SARIF run properties, next to the
  build id. Without the flag, a valid `JEVITATE_APP_VERSION` is used; an invalid one is ignored with
  a warning on stderr, and an invalid flag is refused (exit 64) before anything runs.
- `--require-approvals [--allow-channels tty,ci]` (#437): also an `approvals` item that fails
  (a hard `approval` finding per problem, in JUnit and SARIF like any other) when a promoted
  Journey (in the default and each target's journeys dir) has no approval, or a promoted Journey
  or an approved persona/job has a stale approval (changed since) or one whose provenance channel
  is not allowed. The default allows only `tty` — an approval a person typed at a terminal — so an
  `mcp` (agent) or `non-interactive` approval fails. Pair it with `jevitate init --codeowners` and
  branch protection: see [what "human approval" guarantees](./catalog.md#what-human-approval-guarantees).
  `jevitate catalog status --require-approvals` is the same check on its own (exit 1).

### Approvals verified from pull-request reviews (`pr-review`)

`pr-review` (#469) is an approval channel a team can **allow** but no one can **claim**: no flag,
file field or MCP argument sets it. jevitate records it only when it verifies, itself, through the
GitHub API with the CI job's own `GITHUB_TOKEN`, that the entry being approved came from a merged
pull request someone else approved:

- the run is GitHub Actions on github.com (`GITHUB_ACTIONS=true`; a `GITHUB_API_URL` or
  `GITHUB_SERVER_URL` naming another host, i.e. GitHub Enterprise, is refused), on a **push to the
  default branch** — never a `pull_request*` event, whose pull request controls the very files it
  would approve;
- the entry's file on the default branch holds the content being approved, and the commit that
  last changed it is on the default branch and belongs to a pull request merged into it;
- that pull request has an `APPROVED` review on its head commit by a person (not a bot) who is not
  its author, authored or committed none of its commits, and has write access;
- with `JEVITATE_PR_REVIEW_REQUIRE_CODEOWNER=1`, that reviewer must also be a CODEOWNER of the
  entry's file (the default branch's CODEOWNERS).

**Recording it.** Run the ordinary approve commands in a workflow on push to the default branch:
`jevitate journey promote <id>`, `jevitate job approve <id>`, `jevitate persona approve <id>`. With
no terminal they first ask the forge; on success the approval is recorded with `provenance.channel:
"pr-review"` and the pull request (number, reviewer, author, merged sha). When the forge does not
confirm it, the reason is printed (`pr-review not granted for journey 'checkout': …`) and the
command falls back to the usual rules: refused with `E_APPROVAL_NEEDS_HUMAN` (exit 64), or recorded
as `ci` with `--non-interactive-approval "<reason>"`. An approval with a waiver (`--accept-weak`,
`--accept-unvetted`, `--accept-findings`) or a self-heal proposal (`--proposal`) is never
`pr-review` — no reviewer saw the waiver — and neither is `demo approve <aspect>`, which renders a
new draft no pull request contained. The approval is written to the checkout like any other; commit
it back through your normal pull-request flow (approval bookkeeping is outside the content hash,
so that commit does not count as a change to the entry).

**Enforcing it.** `jevitate check --require-approvals --allow-channels tty,pr-review` (or `catalog
status --require-approvals --allow-channels …`) re-verifies every recorded `pr-review` approval
through the forge, on any event. One the forge does not confirm — hand-written, re-verified without
a token, offline — is an `unverified` violation, never a pass. A verified approval also requires
the content at the pull request's approved head to be exactly the approved content (`pr-mismatch`
otherwise), so an intermediate or merge-resolved change no reviewer saw never passes. Positive
re-verifications are cached for 24 hours under `<.jevitate>/cache/pr-review/`, keyed by the merged
sha (`cache/` is in the `.gitignore` `jevitate init` writes). The cache is ignored entirely when any
file in it is tracked by git — a committed "verified" entry would be a claim, not a verification —
or when any part of its path is a symlink, and it is never read or written on a pull-request event.

```yaml
name: jevitate approvals
on:
  push: { branches: [main] }
permissions: { contents: read, pull-requests: read }
jobs:
  approve:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm i -g @jevitate/cli
      - name: Record pr-review approvals
        env:
          GITHUB_TOKEN: ${{ github.token }}
          JEVITATE_PR_REVIEW_REQUIRE_CODEOWNER: "1"   # optional
        run: jevitate journey promote checkout && jevitate job approve invite-teammate
```

On the gate side, give the `jevitate check` step the same `env: GITHUB_TOKEN: ${{ github.token }}`
and `permissions` (`contents: read, pull-requests: read`), and pass `--require-approvals
--allow-channels pr-review` (plus `tty` if people also approve at a terminal).

### Locator health in CI (`--max-brittle-steps`)

Every Journey item of a check reports its **locator health** (#470): per step, the selector rung its
target resolved by and whether it meets the project's test-id convention
([locator health](./journeys.md#locator-health)). It is advisory by default:

- each Journey item's fixes are **JUnit warnings** on its test case (a `<property name="warning">`
  per fix and `WARNING: …` lines in its output) — never a failure;
- each element to fix is a **SARIF warning** (rule `jevitate/locator-health/brittle-locator`,
  `level: warning`, `gating: false`), de-duplicated by element across Journeys;
- `check.json` has `locatorHealth` (`journeys`, `stable`, `brittle`, the `testIdAttributes` in
  force, a summary `line`) and, with `--baseline`, its `trend` (steps improved / regressed and the
  brittle delta against the baseline run's Journeys).

`--max-brittle-steps <n>` is the opt-in gate: a Journey item with more than `n` brittle steps gets
a hard `locator-health` finding (exit 1, with `jevitate locator-health --journey <id>` as its
reproduction), and the per-step warnings are left out (the finding carries them). With the gate,
a malformed `.jevitate/project.json` refuses the check before anything runs (`E_CHECK_SUITE`, exit
64) instead of gating on a guessed convention; without it, the defaults apply.

### Machine baselines in `check.json`

A Journey item that ran clean records, in `check.json`, the review hash of the Journey it replayed
(`journeyHash`) and its machine `baseline` (#469): `steps`, `totalMs` (first step's start to the last
step's completion) and `anchors[]` — `job_start` at 0, each of the Journey's anchors with its
`step`, `stepId` and `atMs` (milliseconds to that step's completion), and `job_end`. A run that did
not complete records no baseline. `jevitate catalog export` / `publish journeeze` read these from
`jevitate-check/check.json` (the `--out` default) to send them to Journeeze.

### Desired-outcome targets in `check.json` (#643)

When a clean Journey item's job (`metadata.job`) declares `desiredOutcomes` in `jobs.json`, the
item also carries `outcomeTargets[]`: one entry per outcome, `{ outcomeId, status, floorSeconds?,
target?, reason }`. A clean replay is the fastest path the app allows, so the time it measured
between a `duration` metric's `from` and `to` anchors is a floor no person goes below. The test is
one-sided:

| `status` | Meaning |
|---|---|
| `miss` | the floor already breaks the target: an upper bound in seconds (`<`, `<=`) the floor reaches, or a `share_under` threshold the floor exceeds while the target asks for some share under it. No user can meet it. |
| `not-decidable` | the floor meets the target; whether people do is for real-user measurement (Journeeze) |
| `unmeasured` | an anchor the metric names is not in the replay's baseline (`reason` names it) |
| `not-decidable-by-replay` | no duration metric, no target, or a lower-bound target |

Target misses are advisory: they never change an item's verdict or the exit code.

### Publishing the catalog to Journeeze from CI

`jevitate publish journeeze` exports the catalog bundle (personas, jobs, promoted Journeys with
their approvals, check results with their baselines, findings; no media in 0.10) and uploads it to
the connected Journeeze product ([the catalog](./catalog.md)). In CI there is no terminal to
`connect` from: set the product's upload key as `JOURNEEZE_UPLOAD_KEY` (a CI secret; never a flag or
argument) and, for a non-default host, `JOURNEEZE_URL` (a bare origin; the key is only ever sent to
`https://app.journeeze.dev`, `https://app.staging.journeeze.dev`, or a loopback host).

```yaml
      - name: jevitate check
        run: jevitate check --suite ci/jevitate-suite.json --real --target-build ${{ github.sha }}
      - name: Publish to Journeeze
        if: github.event_name == 'push' && github.ref == 'refs/heads/main'
        env:
          JOURNEEZE_UPLOAD_KEY: ${{ secrets.JOURNEEZE_UPLOAD_KEY }}
        run: jevitate publish journeeze --json
```

`--dry-run` exports and validates the bundle, verifies the key with `whoami` and resolves the
product name and URL, but sends nothing. The bundle's `product.name` is the product the key
identifies (`whoami`), never the project's `package.json` name; `--product-name` overrides it and
must match what `whoami` reports, or the run is refused with `E_JOURNEEZE_PRODUCT_MISMATCH` before
anything is exported.
Exit codes: `0` imported (or a dry run) · `1` Journeeze refused the bundle (its errors are in the
result) · `64` a setup problem nothing was sent for — `E_JOURNEEZE_NOT_CONNECTED` (no key),
`E_JOURNEEZE_KEY_FORMAT`, `E_JOURNEEZE_URL`/`E_JOURNEEZE_ORIGIN` (an unpinned host),
`E_JOURNEEZE_KEY_REFUSED`/`E_JOURNEEZE_KEY_REVOKED`/`E_JOURNEEZE_FORBIDDEN` (the key is invalid,
revoked or lacks the upload scope) · `2` the upload could not finish — `E_JOURNEEZE_UNAVAILABLE`
(retry later; the same bundle reuses its Idempotency-Key), `E_JOURNEEZE_CONFLICT`,
`E_JOURNEEZE_HTTP`, `E_JOURNEEZE_BUNDLE`, `E_JOURNEEZE_PRODUCT_MISMATCH` (the key's product
differs from `--product-name`). The key never appears in a result, an error or a file.
Publishing never approves anything.

### Job verdicts in CI (done checks)

Since 0.30.0 every Journey item of a check runs inside the same done-check scope as `journey run`
(owner decision 2026-11-09), and its item carries `job: {attainment, basis}`:

- **`not-achieved`** (the steps passed, but the job's done check read false before the run and
  still false after it): the item fails on a hard `done-check-failed` finding (category
  `journey-assertion`, signal `done-check-failed`), so the check exits `1`. JUnit carries
  `<failure type="done-check-failed">`, SARIF an error result, `report.md` the finding.
- **`unverified`** (no done check, `--no-done-check`, or one already true before the run): the item
  stays `passed`, but under `doneCheckPolicy: "require"` (the default) the check exits `2`
  (`summary.unverified` counts these items; the human summary says `INCONCLUSIVE: … job is
  unverified`). A pass on a `trust: "harness"` environment exits `0` and still reads
  `unverified`/`harness`. Under `"advisory"` it exits `0`, as before 0.30.0.
- **`achieved`**: no change.

Every output carries the verdict: `check.json` `items[].job` and `doneCheckPolicy`; each item's
`result.json` its `job` (and the `done-check-failed` failure); JUnit the case properties
`jevitate.job.attainment` and `jevitate.job.basis`; SARIF the run properties `doneCheckPolicy` and
`jobs: [{target, name, attainment, basis}]`; `report.md` a "Job verdicts" table.

`--require-done-check` folds an unverified job to exit `2` even when `project.json` says
`advisory`; `--no-done-check` reads nothing (every job is `unverified`, `no-check`). The two together
are refused (exit 64). MCP `run_check` takes `doneCheck: false` and `requireDoneCheck: true`.
`jevitate campaign run` (MCP `run_campaign`) folds each discovery replay's job the same way
(`discovery[].jobVerdict`): not achieved exits `1`; unverified turns a clean campaign into exit `2`
under `require`; it never hides a defect a mission found.

**Migrating a CI gate.** A suite whose Journeys link no done check exits `2` after the upgrade.
Either add done checks to their jobs (`.jevitate/jobs.json` `jobs[].done`, see
[outcomes](./outcomes.md)), or keep the old exits with `{"doneCheckPolicy": "advisory"}` in
`.jevitate/project.json`.

### Self-heal in CI (`--self-heal`)

`jevitate check --suite … --self-heal hybrid|full --changes origin/main...HEAD [--change-note <text>] --fake-ai|--real`
runs every Journey fail-closed first. A Journey that quarantines is re-run **once** with a
change-aware self-heal: the git range (read once, at preflight, in the Journeys directory's repo)
and the notes say what changed, so only a break the change explains may be retargeted, one step at a
time, never an assertion. The re-run is charged to the check's budget (actions, minutes, USD) and
bounded by `--heal-max-attempts`, `--heal-max-model-calls`, `--heal-max-ms`, `--heal-max-run-attempts`
and `--heal-max-run-ms` (same meaning as on `journey run`).

- A re-run that completes only through a retarget is **pending review**, never a pass: the item is
  `pending-review`, the check exits `5`, JUnit carries `<failure type="healed-pending-review">` with
  the proposal path, SARIF carries a `jevitate/journey-heal-pending-review` warning, and `check.json`
  lists `proposals: [{journeyId, proposalId, path}]` (`summary.pendingReview` counts them).
- A re-run that exhausts its candidates or budget is `heal-exhausted`: exit `1`.
- The stored Journey is untouched. The proposal is written under `.proposals/` next to the Journeys;
  have the PR carry that directory, so the reviewer sees the revision in the diff, then
  `jevitate journey review <id>` and `jevitate journey promote <id> --proposal <pid>` (human-only).
- `--self-heal` without `--changes`/`--change-note`, `--changes`/`--change-note`/`--heal-max-*`
  without `--self-heal`, an unsafe range, or no gateway (`--real`/`--fake-ai`) is refused (exit 64)
  before anything runs.

Each healed item writes both `…-<seq>.result.json` (the fail-closed run) and
`…-<seq>.heal.result.json` (the re-run; its `healOf` names the first). The item's outcome is the
re-run's, and only the re-run feeds the findings.

Exit codes: `0` pass · `1` at least one gating finding (a job not achieved is one) · `2` no gating
finding, but an item errored, the budget was exceeded, or a Journey item passed with an unverified
job under `doneCheckPolicy: "require"` · `5` nothing failed, but a self-heal proposed a Journey revision that
awaits review (below) · `64` the suite, its preflight, the targets file or the AI setup was
refused, so nothing ran (see [exit codes](./outcomes.md#exit-codes)). Precedence `1 > 2 > 5 > 0`.
Gate CI on `1`, and treat `2` and `64` as a broken check, not a pass; `5` is never a pass either.
Outputs go under `--out` (default `jevitate-check/`):

| File | What |
| --- | --- |
| `results/` | every run's persisted result (what `report`, `diff` and `baseline tag` read) |
| `junit.xml` | one `<testsuite>` per target, one `<testcase>` per item (`--junit` to move it) |
| `jevitate.sarif` | SARIF 2.1.0, one result per finding, keyed by its finding key (`--sarif`) |
| `check.json` | the JSON envelope, also a run reference for `diff`/`baseline tag` (`--json-out`); also each clean Journey item's machine `baseline` and the `locatorHealth` summary (below) |
| `report.md` | the consolidated defect list, with the baseline diff |

The suite schema (validated in full before any browser opens; an unknown field is refused, and
relative paths resolve against the suite file):

```json
{
  "version": 1,
  "name": "shop-ci",
  "budget": { "maxActions": 400, "maxMinutes": 20, "maxUsd": 2 },
  "ai": "real",
  "gateAdvisory": false,
  "targets": [
    {
      "name": "shop",
      "url": "https://staging.shop.example/",
      "allow": ["https://staging.shop.example"],
      "storageState": "auth.json",
      "viewport": "1280x800",
      "invariants": ["invariants/credits.json"],
      "journeysDir": "journeys",
      "journeys": ["login", { "id": "checkout", "params": { "sku": "A1" }, "routes": ["/cart/**"] }],
      "goals": [
        { "name": "export", "goal": "export the report as CSV", "success": ["requestMade:GET /api/export"], "routes": ["/reports/**"], "maxActions": 40 }
      ],
      "missions": [
        { "strategy": "adversarial", "url": "https://staging.shop.example/settings", "maxActions": 60 },
        { "strategy": "feature", "feature": "import", "routes": ["/imports/**"] },
        { "strategy": "coverage", "routes": ["/**"] },
        { "strategy": "exploratory", "device": "iPhone 13" },
        { "strategy": "usability", "goal": "invite a teammate", "appClass": "admin" }
      ],
      "verifyFix": [{ "result": "baseline/adversarial-2026-09-20T10-00-00-000Z.result.json", "fingerprint": "3fa2c1d09b7e4a55" }]
    }
  ]
}
```

- `budget`: the total over every item. `maxActions` counts executed browser actions, and each item
  is capped at what is left. `maxMinutes` is wall-clock time. `maxUsd` is the full model spend:
  Jev judgments plus generation (`usage.totalUsd`, see
  [usage accounting](./operations.md#usage-accounting)). If any call cannot be priced
  (`usage.priced` is `partial` or `none`), the spend cannot be measured, so the check fails.
  Fake gateways cost nothing. The check result's `usage` sums every item that ran, and the human
  summary prints it on a `COST` line.
- `ai`: the gateway for goals and model-driven missions (`coverage`, `exploratory`, `adversarial`,
  `usability`).
  `--real` or `--fake-ai` override it. If a suite needs a model and none is selected, it is refused
  before anything runs. Journeys, `feature` missions and verify-fix are model-free. `"fake"` is a
  pipeline smoke, not a gate on goal/usability outcomes — see above.
- `storageState`, `secretFields`, `fixtures`: the target's auth and known state. Journeys run from
  the storage state (as `journey run --storage-state`) and with the fixtures; goals get the
  `secretFields` (env-sourced `--secret-field` specs, resolved before anything runs) and the
  fixtures, and usability missions get the secret fields. Without `fixtures`, the target's entry
  in `~/.jevitate/targets.json` applies. A `storageState` file holds live session cookies: write it
  under `~/.jevitate/` (or generate it at CI runtime, outside the repo checkout) — a repo-relative
  path such as `auth/admin.json` is not covered by `jevitate init`'s `.gitignore` (that file only
  protects the repo's own `.jevitate/`) or by anything else jevitate writes, so it is never
  gitignored automatically. See [authentication](./authentication.md#authenticated-missions).
- `viewport` (`"375x812"`) or `device` (a Playwright device name, e.g. `"iPhone 13"`): set on a
  target, it is the default for every item; set on a Journey (object form), goal or mission, it
  overrides that default for the item. An unknown device, or both on one entry, is refused before
  anything runs.
- `geolocation` (`"41.6376,-70.9036"`, #329): the browser's position, at the same levels as
  `viewport`/`device`; the permission is granted to the item's allowed origins only. A malformed
  value is refused before anything runs.
- `journeys`: promoted Journeys only. Each one must run on an origin in the target's allowlist.
  Journeys follow the site policy for their origin ([site policies](./journeys.md#site-policies)).
  A Journey's object form takes `env` (a name from `.jevitate/environments.json`) and/or `baseUrl`
  (an origin) to run it against that environment instead of its recorded site, exactly as
  `journey run --env`/`--base-url` ([environments](./journeys.md#environments---env)); the
  environment's origin must be on the target's allowlist. An unknown environment, or a step on an
  origin the environment does not allow, refuses the suite before anything runs.
  A param value may be `{ "unique": "inv-{run}@example.test" }`: the template must contain `{run}`,
  and each suite run substitutes a fresh short token, different per run and per Journey entry, so
  repeat runs do not collide on data the app keeps (an invite email, a project name). The result
  record stores the resolved value (secret params redacted); the suite keeps the template, so its
  identity does not change between runs.
- `invariants`: checked around every action of every goal and mission of the target. A target that
  has invariants but no goals and no missions gets a model-free invariant sweep: the feature
  frontier from `url`. To lint the files themselves in an earlier, browser-free CI step, run
  `jevitate invariants validate invariants/*.json --url <target url>` (exit `1` on any problem;
  see [invariants](./invariants.md)).
- `verifyFix`: replays a finding from an earlier result. `still-reproduces` and `intermittent` fail.

### Per-item options: the `explore` option set

A goal or mission item takes the same options as `jevitate explore`, by the flag's camelCase name
(`--api-prefix` → `apiPrefix`, `--log-source` → `logSource`). Set one on a target and it is the
default for every goal and mission it applies to; set it on an item and the item's value
**replaces** the target's (lists are not merged). A repeatable flag is a JSON array, a switch is a
boolean, and a number is a JSON number.

```json
{
  "name": "shop",
  "url": "https://staging.shop.example/",
  "storageState": "auth/admin.json",
  "apiPrefix": ["/api/"],
  "deny": ["/^Archive/i"],
  "logSource": ["docker:shop-api"],
  "logDefect": ["error"],
  "goals": [
    {
      "name": "signup",
      "goal": "sign up a new workspace",
      "success": ["urlIncludes:/welcome"],
      "storageState": null,
      "secretFields": ["label=Password=env:SIGNUP_PASSWORD"],
      "fixtures": "fixtures/fresh-tenant.json",
      "before": "./scripts/seed.sh",
      "allowShellHooks": true,
      "fixture": "fixtures/logo.png"
    },
    {
      "name": "share",
      "goal": "share the report with the viewer",
      "success": ["textIncludes:role=status|Shared"],
      "actor": ["owner=auth/admin.json", "viewer=auth/viewer.json"],
      "secret": ["env:SHOP_API_TOKEN"]
    }
  ],
  "missions": [
    { "strategy": "adversarial", "paid": ["/^(Analyze|Draft)\\b/"], "hangReplays": 0 },
    { "strategy": "coverage", "stallTimeout": 300, "scope": "app", "persona": ["admin=auth/admin.json", "viewer=auth/viewer.json"] }
  ]
}
```

| Group | Options | Applies to |
| --- | --- | --- |
| Safety | `deny`, `paid`, `allowDestructive`, `dialogs`, `allowWrites`, `allowWrite`, `readRpc`, `hangReplayWrites` | every goal and mission |
| Settle and timing | `settleIgnore`, `longPollMs`, `apiPrefix`, `ignoreNoProgress` | every goal and mission |
| Backend logs (#142) | `logSource`, `logDefect`, `logQuietOk`, `logIgnore`, `logScope`, `logCorrelationHeader`, `logIdPattern`, `allowLogCmd`, `serverLogDrainMs` | every goal and mission |
| Sessions | `storageState` (a path, or `null` to start without the target's session), `saveStorageState`, `persona`, `personas` | every goal and mission |
| Multi-actor (#147) | `actor` (`<name>=<storageState>`; the first is the primary) | goals |
| Fixtures (#144) | `fixtures`, `before`, `after`, `allowShellHooks`, `hookTimeoutMs` | goals (the target's `fixtures` also wraps Journeys) |
| Secrets | `secretFields`, `totp` (`<descriptor>=env:<VAR>`), `secret` (`env:<VAR>`) | goals and usability (`secret`: also adversarial) |
| Upload | `fixture` (the file the upload op attaches; it must lie inside the project root, #498) | goals and usability |
| Success checks (#202) | `allowVacuousChecks` (a check satisfied before the run's first action is a warning, not a failure — see [success checks](success-checks.md)) | goals |
| Minimum effort (#424) | `minActions`, `minDistinctStates` (the model's report / blocked / answerless done is deferred until they are met; capped by the budget — see [find-out goals](success-checks.md#open-ended-find-outs-minimum-effort-depth-and-partial-reports)) | goals |
| Conversation | `replyWaitMs`, `replyCeilingMs`, `replyMaxChars`, `jobWaitMs` | goals and usability |
| Pacing | `stallTimeout` (seconds), `hangReplays` | `stallTimeout`: coverage, exploratory, feature; `hangReplays`: goals, adversarial |
| Scope and coverage | `scope` (`"app"`), `minControlCoverage`, `requireFormSubmit` | `scope`: coverage, exploratory; the others: adversarial |
| Overflow (#149) | `checkOverflow`, `ignoreOverflow` | coverage, exploratory, adversarial, usability |
| Usability | `show`, `minConfidence`, `maxFindingsPerPage` | usability |
| Demo mode (#245) | `headed`, `slowMo` (ms), `recordVideo` (a directory, resolved against the suite file), `overlay` (`false` = `--no-overlay`) | every goal and mission |

- An item that sets an option that does not apply to it is refused, naming the path
  (`$.targets[0].missions[1].fixture: does not apply to a coverage mission item`), just as
  `explore` refuses the flag. A target default only reaches the items it applies to.
- **Every problem is reported, not just the first (#213).** A suite with several unrelated
  mistakes — a typo'd field in one target, a bad budget value, an invalid goal in another target —
  refuses with every one of them, each on its own path-precise line, joined by `; `. One bad
  journey/goal/mission/verify-fix item no longer hides the next sibling item's own problem, or the
  rest of that target's fields; only a target with no `targets` entries at all still short-circuits
  ("at least one target is required").
- **No literal secrets.** `secret` takes `env:<VAR>` references only, and `secretFields`/`totp`
  take `<descriptor>=env:<VAR>` bindings only. A literal is refused (and never echoed); the
  variables are read when the check starts, and an unset one is refused naming its path-precise
  location (`$.targets[0].goals[0]: secret env:SHOP_PASSWORD: environment variable SHOP_PASSWORD is
  not set`), before anything runs.
- `persona`/`personas` run the item once per persona, each from its own storage state, as
  `<item>@<persona>`. Each run is gated on its own (the check does not diff personas; use
  `explore --persona` for the RBAC diff). An item with `actor`, `persona` or `personas` cannot also
  set its own `storageState`.
- Journey and `verifyFix` items take `storageState` too (a path, or `null`).
- **Demo mode is per item and off by default (#245).** A check stays headless, CI included:
  `JEVITATE_HEADED` does not apply to `check`. An item (or a target default) sets `headed: true`
  to show its browser — refused at preflight when there is no display, like `--headed` — or
  `recordVideo: "videos"` to record it headless; the item's result then lists `videoPaths`.
- **Evidence and screenshots (#250/#251).** An item that records video also gets each defect's
  captioned repro clip and before/at screenshots (`evidenceVideo`, default on with `recordVideo`;
  `false` turns it off). JUnit carries them as `attachment` properties and `[[ATTACHMENT|path]]`
  lines, SARIF as `attachments`/`relatedLocations` — upload the `results/` folder as a CI artifact
  so the links resolve. `screenshots: "steps"` (or `"screens"`, `"<dir>"`) adds masked screenshots
  and an `index.md` to the item's result.
- `saveStorageState` (like `explore --save-storage-state`) is refused when it resolves inside a
  repo's `.jevitate/`, which never holds sessions or secrets: write it under `~/.jevitate/` or
  outside the repo.
- Not per item, with the reason: the browser launch flags (`--browser-*`, one launch for the whole
  check: pass them to `jevitate check`), `--real`/`--fake-ai` (the suite's `ai`), `--out`/`--json`
  (the check's own outputs), `--file-issues`/`--issue-repo`/`--jevitate-repo` (a CI gate reports
  findings in JUnit/SARIF instead of filing them), and `--repeat`/`--min-agreement` (a check gates
  each item once; use `--baseline` to track flaky findings).
- Every `explore` option is either accepted or on that exclusion list. A test fails when a new
  `explore` flag is neither, so the two cannot drift apart.

A GitHub Actions example:

```yaml
name: jevitate
on: [pull_request]
permissions: { contents: read, security-events: write, checks: write }
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm i -g @jevitate/cli && jevitate install-browser --with-deps
      - name: Changed routes
        id: routes
        run: echo "globs=$(git diff --name-only origin/${{ github.base_ref }}... | ./scripts/routes-for-files.sh)" >> "$GITHUB_OUTPUT"
      - name: jevitate check
        env:
          OPENROUTER_API_KEY: ${{ secrets.OPENROUTER_API_KEY }}
          TYPESAFE_API_KEY: ${{ secrets.TYPESAFE_API_KEY }}
        run: >
          jevitate check --suite ci/jevitate-suite.json --real
          --target-build ${{ github.sha }}
          --baseline ci/baseline-check.json
          ${{ steps.routes.outputs.globs && format('--changed-routes {0}', steps.routes.outputs.globs) || '' }}
      - if: always()
        uses: github/codeql-action/upload-sarif@v3
        with: { sarif_file: jevitate-check/jevitate.sarif, category: jevitate }
      - if: always()
        uses: mikepenz/action-junit-report@v4
        with: { report_paths: jevitate-check/junit.xml }
      - if: always()
        uses: actions/upload-artifact@v4
        with: { name: jevitate-check, path: jevitate-check/ }
```

`scripts/routes-for-files.sh` is your own mapping from changed files to route globs (a comma
list); leave `--changed-routes` off to run everything. `--baseline` takes a committed `check.json`
from a main-branch run, a `jevitate baseline tag` name, or `last`. With `last`, `--baseline-dir`
points at a restored results cache.

### Evidence reuse in PR, promotion, and scheduled workflows

The evidence input is a non-secret JSON record supplied by your pipeline. Its hashes must cover
the approved Journey content, fixture/parameter policy, suite/contract policy, and every campaign
input; never place credentials or storage state in it. Keep the resulting manifest as a CI
artifact and restore its referenced result artifacts before attempting reuse.

```bash
# PR: run affected deterministic proof and write immutable success evidence.
jevitate check --suite ci/jevitate-suite.json --target-build "$GITHUB_SHA" \
  --changed-routes "$ROUTE_GLOBS" --evidence-input ci/proof-input.json \
  --evidence-out jevitate-check/proof-manifest.json

# Promotion: only an exact build/input match may reuse proof; approvals are still verified.
jevitate check --suite ci/jevitate-suite.json --require-approvals \
  --evidence-input ci/proof-input.json --evidence-manifest restored/proof-manifest.json

# Scheduled: no time-triggered campaign. Exit before any browser/model work when unchanged.
jevitate check --suite ci/jevitate-suite.json --evidence-input ci/proof-input.json \
  --evidence-manifest restored/proof-manifest.json \
  --evidence-decision-out jevitate-check/evidence-decision.json
```

When the decision is `run`, inspect `changedInputs` and run the full campaign deliberately (or
from that change-triggered job). Never schedule a campaign solely because time elapsed.

## Compare local AX observations

`ax-report` reads the same saved JSON event arrays accepted by `publish journeeze-observations`.
Select the exact tenant, product, job and outcome recorded in the file.

```bash
jevitate ax-report current.json --tenant tenant-1 --product product-1 --job checkout --outcome confirmed \
  --by surface --baseline previous.json --json
```

Group by `surface`, `actor_kind` or `guidance`. The report keeps real and synthetic observations in separate
cohorts, with independent run counts, resistance metrics and verified outcomes. An optional saved baseline
adds metrics for the same cohort. The report is read-only and applies no threshold. It exits 2 when the
current file contains no matching observation. A [saved Work replay](ax-saved-work-replay.md)
can create this file with `--ax-report-out`.

## Consolidated defect report and baseline diff

Each run writes its own result: goal, coverage/exploratory, adversarial, feature, usability,
verify-fix and invariants. `jevitate report` merges them into **one deduped defect list** per
target:

```bash
jevitate report --target https://app.example.test            # markdown
jevitate report --target shop --since 2026-09-20 --json       # the JSON envelope
jevitate report --target shop --since explore-2026-09-22T11-00-00-000Z --baseline last --out ./report
```

`--target` takes an origin (or any URL on it), a suite target name, or a registered mission
target; a target no recorded run matches is refused (exit 64) with the known targets listed.
`--since` takes an ISO date or a run. `--tag key=value` (repeatable, AND) keeps only runs
carrying every given [tag](./results.md#run-tags); `diff --tag` narrows both sides. `--dir` (repeatable) reads the given results directories,
including their subdirectories.

Without `--dir`, a report reads **the current project's runs only**:

- the project's own `.jevitate/logs/<date>/` dirs (only this project writes there), and
- every run recorded for this project in the run index, `~/.jevitate/run-index.jsonl` — wherever
  it was written, so runs sent to an `--out` dir are included. Each persisted result appends one
  line `{project, path}` (plus `tags` when the run was tagged, #426); the project is the directory holding the repo's `.jevitate/`, else the
  git root of the working directory, else the working directory. `JEVITATE_RUN_INDEX=off` stops
  recording.

With `--target`, a report also reads every dated `.jevitate/logs/<date>/` dir (project and
`~/.jevitate`) and the 0.1.0 `~/.jevitate/recordings` and `~/.jevitate/ux-reports`, filtered to
that target. `diff` and `baseline tag` look a run id up in this project's sources first, then in
those dirs. Each defect lists:

- every mode and run that observed it, with occurrence counts;
- evidence refs (step, screenshot, request, URL, transcript);
- its reproduction command, the `verify-fix` input.

Advisory findings are listed separately. The report only reads results that were already
redacted: it adds no page data and makes no model call.

**Finding identity.** Findings are matched across modes, runs and builds by a stable key, always
shaped `<category>:<12 hex>` (e.g. `defect:9d290847ccea`) — never the raw 16-hex fingerprint
itself. When the finding has an engine fingerprint (a hard-signal defect, a hang, an invariant, a
4xx advisory), the key is a hash of that fingerprint (folded with the finding's category), so the
same fingerprint always yields the same key. The fingerprint already folds in the signal, the
templated route or endpoint, and the message class. Otherwise (a UX finding, a failed Journey step,
a failed goal check) the key is a hash of the signal, the templated route (`/items/42` →
`/items/:id`), the control and the request. Two findings whose fingerprint cascades overlap are
merged: for example, the same broken call surfacing as a 503 in one run and as its page error in
another.

**Baselines and diffs.**

```bash
jevitate diff adversarial-2026-09-20T10-00-00-000Z adversarial-2026-09-22T10-00-00-000Z
jevitate baseline tag release-1 jevitate-check/check.json   # run ids, result files, check records or other tags
jevitate report --target shop --baseline release-1
```

Each finding is classified as one of:

- **new:** in no baseline run.
- **resolved:** in every comparable baseline run and in no current run.
- **still-present:** in every comparable run on both sides.
- **flaky:** in some but not all comparable runs of a side, or a run itself saw it come and go.
- **not-rerun:** a baseline finding that no current run could have seen. It is never reported as
  resolved without evidence.

"Comparable" runs are runs that could have observed the finding: the same mode, target and
mission settings (goal, route globs or seed route, feature, Journey, verify-fix fingerprint) as a
run that observed it, and that reached the finding's route. A goal run's silence is not evidence
that an adversarial-only defect is gone. New and resolved are decided before flaky, and resolved
needs enough comparable reruns to rule out the baseline's own hit rate. `last` means the previous run on the same
target, per mode. A tag is a snapshot stored under `.jevitate/baselines/<name>.json` (commit it
with the repo), so it survives pruned result files.

## Sharing the pinned browser with project scripts

`jevitate install-browser` installs the exact Chromium (and headless shell) revision jevitate pins, using the Playwright CLI jevitate itself depends on. It sets `PLAYWRIGHT_SKIP_BROWSER_GC=1`, so it never removes other revisions that other projects still use, and it honours an inherited `PLAYWRIGHT_BROWSERS_PATH`. `--with-deps` also installs OS packages (needs privileges).

`jevitate browser-path` prints the pinned revisions, the browsers directory in use and the executable path; `--json` is machine output. A project script that drives its own Playwright can reuse the same directory instead of downloading a second copy:

```bash
eval "$(jevitate browser-path --export)"   # export PLAYWRIGHT_BROWSERS_PATH=...
node my-script.mjs
```

The script's Playwright must pin the same Chromium revision to find the browser there; `jevitate doctor` reports whether the pinned revision is installed, missing, or only other revisions are present, and the fix command.
