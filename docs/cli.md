# CLI reference

> Generated from the CLI — do not edit by hand; run `pnpm docs:cli`.

Browser automation and testing in one tool: parameterized Journeys that do real work in your app, and autonomous exploration that turns discovered bugs into deterministic regression tests

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `-V, --version` | output the version number |  |  |  |  |

## Commands

- [`acceptance`](#acceptance): read-only acceptance evidence tools
- [`ai`](#ai): check or configure the model gateway credentials jevitate's AI features need
- [`ax-report`](#ax-report): compare saved AX observations for one job outcome (local and read-only)
- [`baseline`](#baseline): named baselines for `diff`, `report --baseline` and `check --baseline`
- [`browser-path`](#browser-path): print the pinned browser revision(s), the browsers dir in use and the executable path
- [`campaign`](#campaign): journey-anchored test campaigns (#293): many anchored missions, one deduped report
- [`catalog`](#catalog): #433: the human-vetted catalog of personas, jobs and the Journeys linked to them
- [`check`](#check): CI regression gate: run a suite of Journeys, invariants, goals and missions within a budget; JUnit + SARIF + JSON
- [`connect`](#connect): #464: connect this project to a service it publishes to (stores the service's key in jevitate's secret store; a person at a terminal)
- [`demo`](#demo): demo one aspect of an app from a one-line request: explore → clean path → Journey → annotate → a DRAFT narrated demo; `demo approve <id>` promotes and renders the final one
- [`diff`](#diff): classify findings new / resolved / still-present / flaky / not-rerun between two runs (runA = baseline)
- [`doctor`](#doctor): resource governance on this machine (#205): host load, machine-wide browser slots, jevitate browsers and orphans left by a killed run
- [`explore`](#explore): goal-directed exploration -> a deterministic Recording (authoring/test plane)
- [`explore-author-journey`](#explore-author-journey): Jev-driving authors a promotable Journey (authoring plane); never auto-promoted
- [`hint`](#hint): local, human-only product hints; never contacts a service
- [`inbox`](#inbox): the HITL inbox from the CLI — the same tools `jevitate mcp` serves (approve/cancel stay human-only in `jevitate ui`)
- [`init`](#init): set up jevitate: collect API keys, install skills/MCP wiring, create the repo's .jevitate/
- [`install-browser`](#install-browser): install the Chromium revision jevitate pins into the shared browsers dir (never removes other revisions)
- [`invariants`](#invariants): declared-invariant files (`explore --invariants`)
- [`job`](#job): #433: catalog jobs — job stories in .jevitate/jobs.json ("When …, I want to …, so I can ….") — review a job's sheet, approve it (bound to its content hash)
- [`journey`](#journey): manage and run promoted Journeys (regression-test replays)
- [`ledger`](#ledger): keep each finding's repro material by fingerprint, so verify-fix works long after the run's output is gone
- [`load`](#load): run a promoted Journey as a load test
- [`locator-health`](#locator-health): #470: read-only locator health — per step, the selector rung its target resolves by and whether it meets the project's test-id convention (testIdAttributes in project config; default data-testid, data-test; data-tflow-id never counts). Every promoted Journey, one Journey (--journey) or one run (--run). Advisory: never gates
- [`login`](#login): #427: sign in as a persona with credentials from environment variables and save its Playwright storage state (mode 0600) — the session `explore --storage-state/--persona` starts from. Credentials are never accepted as values, never printed or recorded
- [`logs`](#logs): run output under .jevitate/logs (dated; pruned by retention)
- [`mcp`](#mcp): start an MCP stdio server exposing only the allowlisted Jevitate tools
- [`mission`](#mission): manage exploration mission targets and drain the mission queue
- [`persona`](#persona): #433: catalog personas (.jevitate/personas.json) — review a persona's sheet, approve it (a person's sign-off, bound to its content hash)
- [`profile`](#profile): manage jevitate profiles (isolated credential/data sets)
- [`publish`](#publish): #464: publish this project's catalog to a connected service
- [`record`](#record): record a demonstrated flow into a `{recording, values}` take file (authoring plane)
- [`recording`](#recording): inspect and edit recorded takes (promote, edit steps, diff, postdoc)
- [`regression`](#regression): capture, run and manage regression tests from discovered failures
- [`report`](#report): one deduped defect list for a target across every mode and run (markdown + JSON envelope)
- [`site`](#site): per-site policies for Journey runs: human-like pacing, throttles, run budgets and quiet hours
- [`source`](#source): manage distributed Journey sources (git-backed collections of Journeys)
- [`sweep`](#sweep): run many explore missions — one per target in a targets file (.tsv or .json: id, url|route, persona, strategy, goal, tags, explore options) — with bounded concurrency, resumable, and write ONE sweep.result.json: per-target outcomes and depth, defects deduped by fingerprint across targets, environment causes grouped. Every run is tagged target=<id> plus the sweep's and the target's tags
- [`ui`](#ui): start the local HITL approval dashboard (loopback-only HTTP server)
- [`ux`](#ux): offline UX review of a saved Recording — ranked, cited usability findings
- [`verify-fix`](#verify-fix): replay a defect's repro from a mission result (or the ledger); passes only if the defect signal is absent on every replay
- [`where`](#where): #585: the resolved project layout — project, catalog, journeys and logs dirs, and where each came from; paths only, no file contents

## acceptance

```
jevitate acceptance [command]
```

read-only acceptance evidence tools

### acceptance audit

```
jevitate acceptance audit [options]
```

audit release acceptance evidence and emit CI artifacts

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--approval <file>` |  |  |  |  |  |
| `--journey <file>` |  |  |  |  |  |
| `--json` |  |  |  |  |  |
| `--out <dir>` |  |  |  |  |  |
| `--persona <file>` |  |  |  |  |  |
| `--requirements <file>` |  |  |  | yes |  |
| `--review <file>` |  |  |  |  |  |
| `--suite <file>` |  |  |  | yes |  |
| `--verify <file>` |  |  |  |  |  |

## ai

```
jevitate ai [command]
```

check or configure the model gateway credentials jevitate's AI features need

### ai generate

```
jevitate ai generate [options] <task>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `task` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--fake` | explicitly opt into the deterministic fake gateway (no key required) | `false` |  |  |  |
| `--input <json>` | task input as a JSON string |  |  | yes |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--real` | use the real OpenRouter adapter (requires OPENROUTER_API_KEY) | `false` |  |  |  |

### ai setup

```
jevitate ai setup [options] <feature>
```

enter (masked) and store the keys a feature needs in ~/.jevitate/credentials.json (0600); each key is verified with its provider before it is stored

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `feature` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--jev-provider <provider>` | judgment only: which Jev key to set up — typesafe (TYPESAFE_API_KEY, the default) or openrouter (OPENROUTER_API_KEY: Jev through OpenRouter) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--no-verify` | store the entered key without the live auth check (offline / CI) |  |  |  |  |
| `--replace` | prompt for a new value even when a key is already stored (rotate / replace it) |  |  |  |  |

### ai status

```
jevitate ai status [options]
```

which keys each AI feature uses, where each comes from (env or ~/.jevitate/credentials.json), and whether the provider accepts it (a live auth check; never prints a key)

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--jev-provider <provider>` | report judgment as it would run with this Jev provider: typesafe or openrouter (default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--no-verify` | skip the live auth check (offline / CI): report presence and source only |  |  |  |  |

## ax-report

```
jevitate ax-report [options] <file>
```

compare saved AX observations for one job outcome (local and read-only)

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `file` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--baseline <file>` | compare metrics with a saved AX observation baseline |  |  |  |  |
| `--by <dimension>` | comparison dimension | `surface` | `surface`, `actor_kind`, `guidance` |  |  |
| `--job <id>` | exact catalog job ID |  |  | yes |  |
| `--json` | emit the JSON envelope |  |  |  |  |
| `--outcome <id>` | exact catalog outcome ID |  |  | yes |  |
| `--product <id>` | exact product ID in the saved observations |  |  | yes |  |
| `--tenant <id>` | exact tenant ID in the saved observations |  |  | yes |  |

## baseline

```
jevitate baseline [command]
```

named baselines for `diff`, `report --baseline` and `check --baseline`

### baseline list

```
jevitate baseline list [options]
```

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--json` | emit a JSON envelope |  |  |  |  |

### baseline show

```
jevitate baseline show [options] <name>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `name` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--json` | emit a JSON envelope |  |  |  |  |

### baseline tag

```
jevitate baseline tag [options] <name> <runs...>
```

snapshot runs (result files, run ids, check records or other tags) as a named baseline

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `name` |  | yes |  |  |
| `runs...` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <dir>` | results dir to look run ids up in (repeatable) | `[]` |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |

## browser-path

```
jevitate browser-path [options]
```

print the pinned browser revision(s), the browsers dir in use and the executable path

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--export` | print only the PLAYWRIGHT_BROWSERS_PATH export line for a project script |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |

## campaign

```
jevitate campaign [command]
```

journey-anchored test campaigns (#293): many anchored missions, one deduped report

### campaign run

```
jevitate campaign run [options] <spec>
```

run a campaign spec (JSON): replay each job's promoted Journey (discovery), then run its anchored missions in order — explore --from-journey <journey> --at-step <anchor> --strategy <s> — with the spec's --fixtures restore around every run, and write ONE deduped report (campaign.json + campaign.md). An invalid spec is refused with every problem listed (exit 64)

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `spec` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--allow-control <regex>` | exempt a control whose name matches from the soft 'may cost money' heuristic only (repeatable, #428) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--allow-destructive` | let missions click session-ending, destructive and paid controls (a --deny pattern still holds) (forwarded to every mission, as explore's) |  |  |  |  |
| `--allow-log-cmd` | a --log-source cmd:<command> may run as a subprocess (forwarded to every mission, as explore's) |  |  |  |  |
| `--allow-shell-hooks` | opt in to running the spec's before/after operator hooks around every run (never model-chosen) | `false` |  |  |  |
| `--allow-writes` | let a find-out mission change the app (forwarded to every mission, as explore's) |  |  |  |  |
| `--deny <pattern>` | a control no mission may click (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--evidence-video` | per defect: a captioned repro clip and before/at screenshots (forwarded to every mission, as explore's) |  |  |  |  |
| `--fake-ai` | use deterministic fake gateways (pipeline smoke only) | `false` |  |  |  |
| `--hook-timeout-ms <ms>` | timeout for each of the spec's before/after hooks (default 60000; the process group is killed) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (the campaign-start check and every mission) instead of refusing with E_HOST_STARVED; the runs are throttled and their results record it |  |  |  |  |
| `--invariants <file>` | app-declared invariants JSON (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--journeys-dir <path>` | journeys directory (default: the repo's .jevitate/journeys; outside a repo ~/.jevitate/journeys) |  |  |  |  |
| `--json` | emit the JSON envelope (default: a human summary) |  |  |  |  |
| `--log-correlation-header <name>` | another header carrying a correlation id (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--log-defect <level|/regex/>` | backend log lines matching this become a server-log defect (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--log-id-pattern </regex/>` | how a correlation id is written in log lines (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--log-ignore <regex|substring>` | known-noise backend log lines to exclude (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--log-quiet-ok <spec>` | compatibility only since 0.8.0 (#420): quiet sources are always healthy (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--log-scope <regex|substring>` | attribute only backend log lines matching this (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--log-source <spec>` | backend log source: file:<path> \| docker:<container> \| cmd:<command> (needs --allow-log-cmd) (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--log-triage` | record each mission's signal timeline and attach only the related lines to each defect (#313) (forwarded to every mission, as explore's) |  |  |  |  |
| `--no-done-check` | H5 (0.30.0): skip each discovery replay's job done check; the job reads unverified (basis no-check), which makes the campaign exit 2 unless project.json doneCheckPolicy is advisory |  |  |  |  |
| `--out <dir>` | the campaign's directory: every mission's results, campaign.json and campaign.md (default .jevitate/logs/<date>/campaign-<stamp>) |  |  |  |  |
| `--paid <pattern>` | an app control that costs money or credits (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--real` | use live Jev + OpenRouter gateways for the missions (requires keys) | `false` |  |  |  |
| `--record-video [dir]` | record a video of each mission's browser context (forwarded to every mission, as explore's) |  |  |  |  |
| `--require-done-check` | H5 (0.30.0): a discovery replay whose job is unverified makes the campaign exit 2 even when project.json doneCheckPolicy is advisory |  |  |  |  |
| `--screenshots [mode|dir]` | masked screenshots + index.md: one per distinct screen (default), `steps` one per step; `screens:<dir>`/`steps:<dir>`/`<dir>` set the folder (default: next to the run's result); listed as screenshotPaths |  |  |  |  |
| `--secret-field <binding>` | a secret parameter from the environment, off the command line (repeatable): '<label\|testId\|id\|name>=<value>=env:<VAR>' matched on the recorded step that types it, e.g. 'label=Password=env:APP_PASSWORD', or 'param=<name>=env:<VAR>' for any secret parameter by name, a token in a navigate URL included. With --env/--base-url the environment's secretFields in ~/.jevitate/targets.json apply the same way; --param wins. Each job's replay and missions get the bindings for its Journey; a secret value in the spec's params is refused (it sits at rest) | `[]` |  |  |  |
| `--server-log-drain-ms <ms>` | how long to keep tailing --log-source after a mission's last action (default 3000) (forwarded to every mission, as explore's) |  |  |  |  |
| `--skip-preflight` | do not check the campaign's preconditions first (start URLs reachable, sessions signed in, no allow-list origin mismatch in discovery) — by default a failed check refuses the campaign (exit 64) before any mission | `false` |  |  |  |
| `--tag <key=value>` | run metadata tag stored in the result, its envelope and the run index (repeatable; key [A-Za-z0-9_.-]; never a secret) | `[]` |  |  |  |

## catalog

```
jevitate catalog [command]
```

#433: the human-vetted catalog of personas, jobs and the Journeys linked to them

### catalog analyze

```
jevitate catalog analyze [options]
```

#435: problems BETWEEN catalog items, grouped by INCOSE GtWR set characteristic — candidate pairs (paired by code: shared persona/terms, opposing writes, same role) classified by Jev (with --real) as compatible/duplicate/overlapping/conflicting/dependent, completeness gaps, and update advice (stale approvals, Journeys whose last mutation proof fails). Read-only and advisory: it never changes the catalog and never gates

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | deprecated: use --project <path> (same meaning); the project data dir holding personas.json and jobs.json (default: the repo's .jevitate/) |  |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope (the schema-checked report) |  |  |  |  |
| `--markdown` | render the report as Markdown |  |  |  |  |
| `--max-pairs <n>` | the most candidate pairs to judge (default 50); the rest are listed as overflow, never dropped |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--real` | #435: classify the candidate pairs with Jev (advisory; cached by content hash). Without a judgment key: the deterministic layer only |  |  |  |  |

### catalog draft

```
jevitate catalog draft [options] <kind> <id>
```

#523: add a DRAFT persona or job to the catalog (kind: persona | job) — personas.json / jobs.json, created when missing — so a Journey can link it now. Never approves (a person runs `persona|job approve` after review); an id the catalog already has is refused

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `kind` |  | yes |  |  |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--description <text>` | a persona: its description; a job: its goal |  |  |  |  |
| `--dir <path>` | deprecated: use --project <path> (same meaning); the project data dir holding personas.json and jobs.json (default: the repo's .jevitate/) |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--name <text>` | a persona: who they are (written as its role); a job: what the user wants to do (its motivation, "I want to …") |  |  | yes |  |
| `--outcome <text>` | a job: what doing it lets them do ("so I can …"); default: a placeholder to write before approving |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--trigger <text>` | a job: when it comes up ("When …"); default: a placeholder to write before approving |  |  |  |  |

### catalog export

```
jevitate catalog export [options]
```

#464: write the catalog (personas, jobs, Journeys with their approvals, links, checks, findings; no media) as a Journeeze catalog bundle (bundle.json) under --out. Never uploads (publish journeeze) and never approves

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--check <file>` | a `jevitate check` record (check.json) to include; repeatable (default: <project>/jevitate-check/check.json when it exists) | `[]` |  |  |  |
| `--dir <path>` | deprecated: use --project <path> (same meaning); the project data dir holding personas.json and jobs.json (default: the repo's .jevitate/) |  |  |  |  |
| `--format <format>` | the bundle format (journeeze-bundle) |  |  | yes |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--out <dir>` | the directory bundle.json is written to (created if missing) |  |  | yes |  |
| `--playbooks-out <file>` | write a local Junior companion beside the bundle directory |  |  |  |  |
| `--product-name <name>` | the bundle's product.name (default: the project's package.json name, else its folder name) |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |

### catalog status

```
jevitate catalog status [options]
```

the jobs × personas matrix (which have a promoted Journey), approved jobs with no promoted Journey, Journeys linked to nothing, dangling links and stale approvals

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--allow-channels <list>` | #437: with --require-approvals, the approval channels that pass (comma list of tty, non-interactive, mcp, ci, pr-review; default tty). #469: pr-review is recorded only by jevitate after it verifies an approving review of the merged PR through the forge API — never set by a caller |  |  |  |  |
| `--dir <path>` | deprecated: use --project <path> (same meaning); the project data dir holding personas.json and jobs.json (default: the repo's .jevitate/) |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope (the schema-checked report) |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--require-approvals` | #437: exit 1 when a promoted Journey or an approved persona/job has a missing or stale approval, or one made over a channel not allowed (--allow-channels) |  |  |  |  |
| `--strict` | #523: exit 1 when a persona/job approval is stale, or a promoted Journey links a catalog entry that is not approved (a draft) or links no job / no persona — the repo-wide gate on what the review sheet flags |  |  |  |  |

## check

```
jevitate check [options]
```

CI regression gate: run a suite of Journeys, invariants, goals and missions within a budget; JUnit + SARIF + JSON

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--allow-channels <list>` | #437: with --require-approvals, the approval channels that pass (comma list of tty, non-interactive, mcp, ci, pr-review; default tty). #469: pr-review is recorded only by jevitate after it verifies an approving review of the merged PR through the forge API — never set by a caller |  |  |  |  |
| `--app-version <label>` | #479: the app's release/version label the check ran against, stamped next to the build id (1-64 of [A-Za-z0-9._+-]); also JEVITATE_APP_VERSION |  |  |  |  |
| `--baseline <run|tag|last>` | only findings NOT in this baseline gate (a run, a `baseline tag`, or `last`) |  |  |  |  |
| `--baseline-dir <dir>` | results dir holding baseline runs (repeatable; default: this check's results, then ~/.jevitate) | `[]` |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--change-note <text>` | #453: a change note that explains a break (repeatable) — needs --self-heal hybrid\|full | `[]` |  |  |  |
| `--changed-routes <globs>` | only run Journeys and goals touching these route globs (comma list, repeatable), e.g. '/settings/**' | `[]` |  |  |  |
| `--changes <range>` | #453: the git range that explains a break (e.g. main...HEAD; read once, in the journeys dir's repo) — needs --self-heal hybrid\|full |  |  |  |  |
| `--evidence-decision-out <file>` | #704 write a machine-readable run\|skip decision and changed-input reasons, then exit before browser/model work |  |  |  |  |
| `--evidence-input <file>` | #704 immutable proof identity JSON; required to consume or emit an evidence manifest |  |  |  |  |
| `--evidence-manifest <file>` | #704 prior content-addressed evidence manifest to reuse when its identity exactly matches |  |  |  |  |
| `--evidence-out <file>` | #704 write a content-addressed success manifest after this clean check |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fake-ai` | use deterministic fake gateways (pipeline smoke only) | `false` |  |  |  |
| `--heal-max-attempts <n>` | #453: candidates tried per broken step (default 2) |  |  |  |  |
| `--heal-max-model-calls <n>` | #453: model calls per broken step (default 6) |  |  |  |  |
| `--heal-max-ms <ms>` | #453: healing time per broken step in ms (default 60000) |  |  |  |  |
| `--heal-max-run-attempts <n>` | #453: candidates tried per re-run (default 4) |  |  |  |  |
| `--heal-max-run-ms <ms>` | #453: healing time per re-run in ms (default 180000) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--json` | emit the JSON envelope (default: a one-line summary per item, then the envelope path) |  |  |  |  |
| `--json-out <path>` | JSON envelope path (default <out>/check.json) |  |  |  |  |
| `--junit <path>` | JUnit XML path (default <out>/junit.xml) |  |  |  |  |
| `--max-brittle-steps <n>` | #470: opt-in locator gate — a Journey item with more than n brittle steps (targets that miss the project's testIdAttributes convention) is a gating finding. Without it locator health is advisory only |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--no-done-check` | H5 (0.30.0): skip each Journey item's job done check; every job reads unverified (basis no-check), which holds the check at exit 2 unless project.json doneCheckPolicy is advisory |  |  |  |  |
| `--out <dir>` | output dir: results/, junit.xml, jevitate.sarif, report.md, check.json | `jevitate-check` |  |  |  |
| `--real` | use live Jev + OpenRouter gateways for goals and model-driven missions (requires keys) | `false` |  |  |  |
| `--require-approvals` | #437: also fail (an `approval` finding, exit 1, in JUnit + SARIF) when a promoted Journey or an approved persona/job has a missing or stale approval, or one made over a channel not allowed |  |  |  |  |
| `--require-done-check` | H5 (0.30.0): a Journey item that passes with an unverified job holds the check at exit 2 even when project.json doneCheckPolicy is advisory |  |  |  |  |
| `--require-trust` | #799: fail (exit 1, naming the environment) when an environment's `trust` in .jevitate/environments.json differs from the last commit; a change of trust is committed (PR-reviewed) first |  |  |  |  |
| `--sarif <path>` | SARIF path (default <out>/jevitate.sarif) |  |  |  |  |
| `--self-heal <mode>` | #453: fail-closed \| hybrid \| full — re-run a Journey that quarantined ONCE with a change-aware self-heal (needs --changes and/or --change-note, and --real/--fake-ai); a proposed revision is pending review (exit 5), never a pass | `fail-closed` |  |  |  |
| `--suite <file>` | the suite JSON (targets, promoted Journeys, invariant files, goals, missions, budget) |  |  | yes |  |
| `--tag <key=value>` | run metadata tag stored in the result, its envelope and the run index (repeatable; key [A-Za-z0-9_.-]; never a secret) | `[]` |  |  |  |
| `--target-build <id>` | the target's build/commit id, stamped on every result |  |  |  |  |

## connect

```
jevitate connect [command]
```

#464: connect this project to a service it publishes to (stores the service's key in jevitate's secret store; a person at a terminal)

### connect journeeze

```
jevitate connect journeeze [options]
```

#464: connect this project to a Journeeze product: reads the product's upload key from stdin without echo (never a flag), checks it (whoami), asks you to confirm the product, and stores key + URL in jevitate's secret store. CLI only — never an MCP tool

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--json` | emit a JSON envelope (never contains the key) |  |  |  |  |
| `--url <url>` | the Journeeze base URL (default https://app.journeeze.dev) |  |  |  |  |

## demo

```
jevitate demo [command]
```

demo one aspect of an app from a one-line request: explore → clean path → Journey → annotate → a DRAFT narrated demo; `demo approve <id>` promotes and renders the final one

### demo approve

```
jevitate demo approve [options] <id>
```

the one human approval of a DRAFT demo: shows the Journey and its annotations, renders the final demo (no DRAFT marks) on the environment it was made on, then applies the annotations and promotes the Journey; a replay that no longer works promotes nothing (exit 1)

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-findings <reason>` | #433: approve although pre-approval findings need an acknowledgment, recording the reason in approval.acceptedFindings |  |  |  |  |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--accept-unvetted <reason>` | #433: approve although the Journey's linked job/persona is not approved, recording the reason in approval.waivers |  |  |  |  |
| `--after <cmd>` | operator shell hook run after the mission and every replay (needs --allow-shell-hooks) |  |  |  |  |
| `--allow-shell-hooks` | opt in to running --before/--after (operator commands; never model-chosen) | `false` |  |  |  |
| `--before <cmd>` | operator shell hook run before the mission and every replay (needs --allow-shell-hooks); may print {vars, secret} |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--dir <path>` | journeys directory (default: the repo's .jevitate/journeys; outside a repo ~/.jevitate/journeys) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fixture-identity <name=storageState>` | #243: a named identity fixture steps can authenticate as (`auth.identity`), separate from the mission's own session — e.g. mint an invite as the owner, run the mission cold (repeatable) | `[]` |  |  |  |
| `--fixtures <file>` | mission fixtures JSON {setup:[...], restore:[...]} (#140/#144): HTTP steps to an --allow origin, authenticated from --storage-state/--secret-field, run before the mission and restored after it — and around every replay. Outputs bind as ${setup.<name>} |  |  |  |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--headed` | show the browser window (demo mode); also JEVITATE_HEADED=1. Default: headless. Needs a display |  |  |  |  |
| `--hook-timeout-ms <ms>` | timeout for each --before/--after hook (default 60000; the process group is killed) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--non-interactive-approval <reason>` | #437: approve without a terminal confirmation (a scripted setup), recorded as channel non-interactive (ci under a CI marker) with the reason — never as a person's; check --require-approvals fails it. A coding agent never uses this |  |  |  |  |
| `--out <dir>` | write the demo (demo.webm + demo.vtt + guide.md with guide.assets/) into this folder (default: a fresh folder in the logs dir) |  |  |  |  |
| `--pace <ms>` | how long each step's caption shows before it acts (default 1500) |  |  |  |  |
| `--real` | #434/#435: ask Jev (advisory; never blocks on its own) — readiness questions and catalog pair classifications, cached by content hash. Without a judgment key the Jev layer is skipped, the deterministic layer still runs; a conflicting/duplicate pair classification at or above the documented threshold then needs --accept-findings |  |  |  |  |
| `--slow-mo <ms>` | slow every browser operation by this many ms (default 250 with --headed, else 0) |  |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to start authenticated (default: the environment's session in ~/.jevitate/targets.json); must exist |  |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

### demo create

```
jevitate demo create [options] <aspect>
```

explore a named non-production environment toward <aspect> (checked by --success), minimize the path to its essential steps (verified by replay), annotate it and render a DRAFT demo (video, .vtt, guide); nothing is promoted until `demo approve <id>` (also: jevitate demo "<aspect>")

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `aspect` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--after <cmd>` | operator shell hook run after the mission and every replay (needs --allow-shell-hooks) |  |  |  |  |
| `--allow-shell-hooks` | opt in to running --before/--after (operator commands; never model-chosen) | `false` |  |  |  |
| `--before <cmd>` | operator shell hook run before the mission and every replay (needs --allow-shell-hooks); may print {vars, secret} |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--dir <path>` | journeys directory (default: the repo's .jevitate/journeys; outside a repo ~/.jevitate/journeys) |  |  |  |  |
| `--env <name>` | the named environment to demo on (.jevitate/environments.json); required, and never one flagged production: true |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fake-ai` | use deterministic fake gateways (pipeline smoke only) | `false` |  |  |  |
| `--fixture-identity <name=storageState>` | #243: a named identity fixture steps can authenticate as (`auth.identity`), separate from the mission's own session — e.g. mint an invite as the owner, run the mission cold (repeatable) | `[]` |  |  |  |
| `--fixtures <file>` | mission fixtures JSON {setup:[...], restore:[...]} (#140/#144): HTTP steps to an --allow origin, authenticated from --storage-state/--secret-field, run before the mission and restored after it — and around every replay. Outputs bind as ${setup.<name>} |  |  |  |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--headed` | show the browser window (demo mode); also JEVITATE_HEADED=1. Default: headless. Needs a display |  |  |  |  |
| `--hook-timeout-ms <ms>` | timeout for each --before/--after hook (default 60000; the process group is killed) |  |  |  |  |
| `--id <id>` | the Journey id (default: demo-<aspect slug>) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-actions <n>` | hard cap on explored actions |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--max-decisions <n>` | hard cap on model decisions |  |  |  |  |
| `--out <dir>` | write the demo (demo.webm + demo.vtt + guide.md with guide.assets/) into this folder (default: a fresh folder in the logs dir) |  |  |  |  |
| `--pace <ms>` | how long each step's caption shows before it acts (default 1500) |  |  |  |  |
| `--persona <name>` | the persona whose session (~/.jevitate/targets.json personas) the demo runs as |  |  |  |  |
| `--real` | use live Jev + OpenRouter gateways (requires keys) | `false` |  |  |  |
| `--slow-mo <ms>` | slow every browser operation by this many ms (default 250 with --headed, else 0) |  |  |  |  |
| `--start <path>` | the app path exploration starts from (default /) |  |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to start authenticated (default: the environment's session in ~/.jevitate/targets.json); must exist |  |  |  |  |
| `--success <spec>` | independent success check that proves the aspect was shown, e.g. textIncludes:testId=status\|Saved (required) |  |  |  |  |
| `--tag <key=value>` | run metadata tag stored in the result, its envelope and the run index (repeatable; key [A-Za-z0-9_.-]; never a secret) | `[]` |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

## diff

```
jevitate diff [options] <runA> <runB>
```

classify findings new / resolved / still-present / flaky / not-rerun between two runs (runA = baseline)

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `runA` |  | yes |  |  |
| `runB` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <dir>` | results dir to look run ids up in (repeatable) | `[]` |  |  |  |
| `--json` | emit the JSON envelope instead of markdown |  |  |  |  |
| `--tag <key=value>` | compare only runs carrying this tag, on both sides (repeatable; every tag must match) | `[]` |  |  |  |

## doctor

```
jevitate doctor [options]
```

resource governance on this machine (#205): host load, machine-wide browser slots, jevitate browsers and orphans left by a killed run

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--cleanup` | close orphaned jevitate browsers (only processes jevitate launched, whose jevitate exited) and clear stale browser slots |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |

## explore

```
jevitate explore [options]
```

goal-directed exploration -> a deterministic Recording (authoring/test plane)

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--action-deltas` | opt-in (#303; every --strategy, not --feature): record what each action changed on the page — an accessibility snapshot before and after, announcements, the action's requests — redacted, with a code verdict per step (no-change \| relevant-change \| inconclusive) used by the goal loop's no-progress check and a persistence re-check after writes (goal), and as defect evidence (adversarial, coverage); adds `delta` to every transcript step (and Recording step, goal) and `actionDeltas` to the result. Costs about 50-100 ms per action on a small page, 0.3-0.5 s on a large one |  |  |  |  |
| `--actor <name=storageState>` | multi-actor mission (#147, goal only; repeatable): the FIRST actor is the primary (the only one the model drives, from its own storageState); every other actor is an observer in its OWN fresh context that only runs the --invariants' cross-actor checks (capture + probe as:/deniedAs) — never clicks or types. Replaces --storage-state | `[]` |  |  |  |
| `--after <cmd>` | operator shell hook run after the mission and every replay (needs --allow-shell-hooks) |  |  |  |  |
| `--allow <origin>` | authorized origin (repeatable); REPLACES the default allowlist when given (the URL's own origin is used only when --allow is omitted entirely) -- include the URL's own origin explicitly if you still need it | `[]` |  |  |  |
| `--allow-control <regex>` | #428: exempt a control whose accessible name matches this regex (case-sensitive; /src/i for case-insensitive) from the soft built-in 'may cost money' name heuristic only — e.g. --allow-control "^Generate Your First Key$" (repeatable). It never lifts --deny, --paid, destructive, session-end, read-only or origin rules; every use is recorded in the result's safetyOverrides | `[]` |  |  |  |
| `--allow-destructive` | let missions click session-ending, destructive and paid controls (a --deny pattern still holds). A goal run already may click one its goal asks for |  |  |  |  |
| `--allow-log-cmd` | opt-in: a --log-source cmd:<command> may run as a subprocess (operator-declared only; refused otherwise) | `false` |  |  |  |
| `--allow-secret-cmd` | opt-in: a --secret-field <descriptor>=cmd:<command> may run its command (in a shell, at type time, 60s timeout) and type its output (operator-declared only; refused otherwise) | `false` |  |  |  |
| `--allow-shell-hooks` | opt in to running --before/--after (operator commands; never model-chosen) | `false` |  |  |  |
| `--allow-vacuous-checks` | downgrade a vacuous --success check to a warning. By default a check satisfied before the run's first action — a page check that held on the seed page and never changed (an empty result container), a requestMade/responseStatus matched only by a page-load or polling request — FAILS: it cannot verify the goal |  |  |  |  |
| `--allow-write <glob>` | a write-request path a read-only find-out goal never blocks (repeatable; ** spans segments; a glob starting with https:// matches origin + path, e.g. https://abc.supabase.co/rest/v1/**), beyond the built-in auth-refresh ones (**/refresh*, **/token*, **/oauth/**, **/auth/**/refresh*). The app's background writes outside an action always pass | `[]` |  |  |  |
| `--allow-writes` | let a find-out goal (no --success check, ended by report) change the app. By default it is read-only: controls that start a write flow (checkout, upgrade, create, save, submit…) are refused and the write requests an action fires are blocked, unless the goal itself asks for a change |  |  |  |  |
| `--api-prefix <path>` | a path prefix whose requests are the app's API in the timing summary (repeatable), e.g. /api/ | `[]` |  |  |  |
| `--app-class <class>` | app class for UX calibration (required for --strategy usability), e.g. consumer\|admin\|internal |  |  |  |  |
| `--at-step <n|name|all|anchors>` | with --from-journey: the step to branch off — a 1-based top-level step number or an anchor name (`jevitate journey anchors <id>`); `all` sweeps every step and `anchors` every anchor: each a fresh session (restored by --fixtures), --max-actions/--max-decisions split evenly per stop, one deduped report |  |  |  |  |
| `--auth-check <mode>` | #427 pre-flight auth check before a run that starts from a session (--storage-state, --persona/--personas, --actor's primary): load the session, open --url and end the run fast (inconclusive, failure.kind auth-expired, exit 2) when it lands on a sign-in page — the login page is never explored. auto (default): a login-like URL (/login, /signin, /sign-in, /auth, …) or a visible password field, unless --url is itself such a route; urlExcludes:<text>: expired when the landed URL includes <text>; selector:<css>: alive only when this signed-in marker is visible; off. A persona with login parameters (a personas file entry's `login`, or .jevitate/personas.json) is signed in again once instead |  |  |  |  |
| `--base-url <origin>` | run against this origin (an ad-hoc environment; with --env, replaces its baseUrl) |  |  |  |  |
| `--before <cmd>` | operator shell hook run before the mission and every replay (needs --allow-shell-hooks); may print {vars, secret} |  |  |  |  |
| `--block-off-allowlist-navigation` | goal/usability/adversarial/coverage/exploratory/--feature: stop an off-allowlist page navigation in the mission's browser before it loads (answered 204, the page stays put) and treat it as a departure; server redirects still pass and the after-settle check stays the guard; turns off the HTTP cache for the run (#521) |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--check-overflow` | check the horizontal-overflow (#149) and vertical-clipping (#302: text cut off by a fixed-height box or above the page top) hard signals even at a desktop (>=1024px) viewport — --strategy coverage/exploratory (a defect), adversarial (a defect) or usability (a signal finding). On by default whenever --viewport/--device emulates a viewport narrower than 1024px |  |  |  |  |
| `--deny <pattern>` | a control no mission may click (repeatable): an accessible-name regex (/Archive/i or Archive) or a descriptor role=button;name=Archive. Session-ending (Sign out), destructive (Delete, Revoke, Rotate) and paid (Buy, Run simulation, Generate, Send invite) controls are refused by default | `[]` |  |  |  |
| `--dev-server` | opt-in (#745): a Vite/HMR dev target discounts asset-classified reads (its own modules, scripts, styles, images) from settling. A non-asset write still keeps settle waiting and stays tracked, and a configured --api-prefix still wins over a Vite-shaped path | `false` |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--dialogs <policy>` | native window.confirm/prompt dialogs: dismiss (default) or accept. accept still dismisses one whose message names a session-ending, destructive or paid action the run may not take (without --allow-destructive or a goal asking for it); every dialog is logged |  |  |  |  |
| `--env <name>` | run against a named environment from the repo's .jevitate/environments.json (default: the Journey's recorded site) |  |  |  |  |
| `--evidence-video` | per defect: replay its minimal repro with captions + the failing step marked, record a masked clip and before/at screenshots (defects[].evidence; linked from drafts) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fake-ai` | use deterministic fake gateways (pipeline smoke only) | `false` |  |  |  |
| `--feature <name>` | run the capability-scoped feature-testing mission (instead of --goal/--success) |  |  |  |  |
| `--file-issues` | file findings as issues (needs a repo: --issue-repo or ~/.jevitate/filing.json); default: drafts only |  |  |  |  |
| `--fixture <path>` | local file the upload op attaches to a file input (goal and usability strategies); must exist |  |  |  |  |
| `--fixture-identity <name=storageState>` | #243: a named identity fixture steps can authenticate as (`auth.identity`), separate from the mission's own session — e.g. mint an invite as the owner, run the mission cold (repeatable) | `[]` |  |  |  |
| `--fixtures <file>` | mission fixtures JSON {setup:[...], restore:[...]} (#140/#144): HTTP steps to an --allow origin, authenticated from --storage-state/--secret-field, run before the mission and restored after it — and around every replay. Outputs bind as ${setup.<name>} |  |  |  |  |
| `--from-journey <id>` | journey-anchored exploration (#293): start from a PROMOTED Journey instead of --url — its first --at-step steps are replayed in the mission's own browser context (page, form contents and session kept; fail-closed, never self-healed; --env/--base-url apply), then the mission starts on the live page. A replay that stops before the anchor ends the run inconclusive (failure.kind journey-stale, exit 2). Strategies: goal, coverage, exploratory, adversarial, usability |  |  |  |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--goal <text>` | natural-language goal / job (required for --strategy goal and usability) |  |  |  |  |
| `--hang-replay-writes` | let hang replays re-send a paid/destructive write the run sent (default: such a hang is reported inconclusive, never replayed) |  |  |  |  |
| `--hang-replays <n>` | fresh-context replays that confirm a hang (default 2; 0 = don't replay, the hang is reported unconfirmed) |  |  |  |  |
| `--headed` | show the browser window (demo mode); also JEVITATE_HEADED=1. Default: headless. Needs a display — else use --record-video |  |  |  |  |
| `--hook-timeout-ms <ms>` | timeout for each --before/--after hook (default 60000; the process group is killed) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--ignore-no-progress <pattern>` | a route / action label / busy indicator (its description or visible words) where ui-no-progress is expected (repeatable, * wildcard) | `[]` |  |  |  |
| `--ignore-overflow <selector>` | a CSS selector (repeatable) whose overflow or clipping is intentional — excluded from the horizontal-overflow and vertical-clipping signals, like --ignore-no-progress | `[]` |  |  |  |
| `--invariants <file>` | app-declared invariants JSON (repeatable; goal, coverage, exploratory, adversarial, --feature): checked around every action, a violation is a defect (exit 1). Validated before any browser opens; probes are GET/HEAD on an --allow origin only | `[]` |  |  |  |
| `--issue-repo <owner/name>` | the system-under-test repo findings for THIS target are filed to |  |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--jevitate-repo <owner/name>` | where jevitate engine findings are filed (default matt-cochran/jevitate) |  |  |  |  |
| `--job <id>` | (--strategy goal) #800: verify the goal against this job's done check from the project's jobs.json (jobs[].done), read in a fresh browser context after the model's done (and once before the run). The result carries job: {attainment, basis}; a check that reads false is not-achieved |  |  |  |  |
| `--job-context` | (--strategy goal, with --job) #873: tell the model the job's approved story, context and constraints (its mission brief). Opt-in; refused for a draft or stale job and over 2000 characters. Never satisfies --success or the done check. The result records the job's content hash as jobContext |  |  |  |  |
| `--job-wait-ms <ms>` | goal and usability: while the page shows an in-progress status ("Simulating…", aria-busy, a job "is running"), waits keep waiting with backoff — and a model 'blocked' is deferred — up to this budget (default: --reply-ceiling-ms, 180000); it also bounds a busy indicator the app visibly keeps working behind (live progress, a job poll) or declares (aria-busy, when this flag is set) before it is a hang, and a wait the page documents ("usually takes a minute") can raise it |  |  |  |  |
| `--journeys-dir <path>` | with --from-journey: the journeys directory (default: the repo's .jevitate/journeys; outside a repo ~/.jevitate/journeys) |  |  |  |  |
| `--json` | emit the JSON envelope (default: a human summary) |  |  |  |  |
| `--log-correlation-header <name>` | another request/response header that carries a correlation id (repeatable; built in: traceparent, x-request-id, x-correlation-id, request-id, x-amzn-trace-id, x-b3-traceid, x-cloud-trace-context). A log line carrying a request's id is attached to that exact request and the step that sent it, not by time (#204) | `[]` |  |  |  |
| `--log-defect <level|/regex/>` | backend log lines matching this (repeatable) become a server-log defect: a level (error\|warn\|info\|debug, matched as level>=this) or a /regex/flags/ over the raw line. Its fingerprint is the normalized message (ids/numbers/uuids/timestamps stripped) plus the correlated route; verify-fix re-checks it by re-tailing the same --log-source(s) | `[]` |  |  |  |
| `--log-id-pattern </regex/>` | how a correlation id is written in your log lines, when not as trace_id=/request_id=/correlation_id= or a traceparent (repeatable; the first capture group is the id). Once ids correlate, a line with another request's id is never attributed to the run (#204) | `[]` |  |  |  |
| `--log-ignore <regex|substring>` | excludes known-noise backend log lines (repeatable, /regex/flags/ over the raw line or a plain substring) from BOTH correlation and the --log-defect oracle (#169 item 3) — e.g. a periodic background job's own expected error. Counted separately as serverLogs.ignoredLines; never makes --log-quiet-ok unnecessary, since an ignored line still proves the source is being tailed | `[]` |  |  |  |
| `--log-quiet-ok <spec>` | compatibility only since 0.8.0 (#420): a --log-source that opens and reads zero lines is now always a healthy oracle (the silence is recorded as serverLogs.quietSources), so this flag no longer changes any outcome. Kept so existing invocations keep working | `[]` |  |  |  |
| `--log-scope <regex|substring>` | attributes only backend log lines matching this (repeatable, /regex/flags/ or a plain substring, e.g. a tenant id) to the run (#282); the rest count as serverLogs.ignoredLines. For concurrent runs tailing one log. A line carrying one of the run's own correlation ids is in scope | `[]` |  |  |  |
| `--log-source <spec>` | backend log source (repeatable; every strategy, incl. usability): file:<path> (tailed from its current end) \| docker:<container> (docker logs -f --since 0s) \| cmd:<command> (needs --allow-log-cmd). Read-only, operator-declared, never the model's choice. Error/warning lines are correlated to the step they landed during and attached to its transcript evidence, redacted | `[]` |  |  |  |
| `--log-triage` | #313: record the run's whole signal timeline (backend lines at every level, the browser's console, page errors, failed requests) to <run>.signals.jsonl, and attach to each defect only the lines that relate to it (defects[].relatedLogs): code keeps the lines correlated to its request and prefilters its step's window, then, with --real, Jev scores each remaining line's relevance (log text goes to the judgment model, redacted — operator opt-in, never an MCP argument). Needs --log-source |  |  |  |  |
| `--long-poll-ms <n>` | a request pending this long on an interactive page is a long-poll (default 5000) |  |  |  |  |
| `--max-actions <n>` | hard cap on executed actions |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--max-decisions <n>` | hard cap on model decisions |  |  |  |  |
| `--max-findings-per-page <n>` | (--strategy usability) cap on UX findings per route/page, highest-confidence first; the rest are counted in report.suppressed as per-page-cap, never dropped silently; default JEVITATE_UX_MAX_FINDINGS_PER_PAGE, then ~/.jevitate/config.json ux.maxFindingsPerPage, then 5 |  |  |  |  |
| `--min-actions <n>` | --strategy goal (#424): the minimum actions before the model may conclude — until then an early report, blocked or answerless done is deferred and the run steered to breadth (unvisited tabs, detail views, primary forms). Default: 12 (at most half the budget) for an open-ended find-out goal (no --success; "the main features", "what works", "every error", "explore"…), none otherwise. Capped by --max-actions (with a warning) |  |  |  |  |
| `--min-agreement <k>` | with --repeat: runs a finding (and the outcome) must recur in to count (default: a majority of N) |  |  |  |  |
| `--min-confidence <n>` | (--strategy usability) findings below this FINDING confidence (0..1, a finding's own violation/applicability/grounding score — NOT its quality-grade confidence, a separate independent-grader number shown as finding.quality.confidence) are suppressed and counted in report.suppressed; default JEVITATE_UX_MIN_CONFIDENCE, then ~/.jevitate/config.json ux.minConfidence, then 0.3 |  |  |  |  |
| `--min-control-coverage <ratio>` | adversarial: share of the target's controls (0..1) a run must exercise before 'found nothing' is clean (default 0.25); below it the run is inconclusive |  |  |  |  |
| `--min-distinct-states <n>` | --strategy goal (#424): the minimum distinct page states (URL + visible controls) observed before the model may conclude. Default: 5 (scaled to the budget) for an open-ended find-out goal, none otherwise. Capped by the budget (with a warning) |  |  |  |  |
| `--no-overlay` | with --headed: hide the on-page overlay (step, intent, target highlight, outcome banner) |  |  |  |  |
| `--no-require-form-submit` | adversarial: do not require a submitted form for a clean result (default: required when the target has a form) |  |  |  |  |
| `--out <dir>` | directory to write the emitted Recording |  |  |  |  |
| `--paid <pattern>` | an app control that costs money or credits (repeatable; same syntax as --deny), e.g. /^(Analyze\|Draft\|Improve)\b/i: treated like the built-in paid vocabulary — the budget guard sees it, hang replays never repeat it, and a goal that asks for it may still click it | `[]` |  |  |  |
| `--param <kv>` | with --from-journey: a Journey param as key=value (repeatable); only the prefix's own params are required | `{}` |  |  |  |
| `--persona <name=storageState>` | run the same mission once per persona (repeatable), serially, each from its own storageState, and diff them (#143): requests, statuses (a 403 vs 200 is a candidate RBAC finding), controls, outcome | `[]` |  |  |  |
| `--personas <file>` | personas JSON: {"<name>": "<storageState>"} or {"personas": [{"name", "storageState", "login"?}]} — #427: `login` ({url, userEnv, passwordEnv, userField?, passwordField?, submit?, success?}, or #449 {api, userEnv, passwordEnv} for an HTTP sign-in endpoint; environment variable NAMES only) re-mints an expired session once. A bare --persona <name> is the project's persona of that name (.jevitate/personas.json, same format) |  |  |  |  |
| `--polish` | (--strategy usability) polish each verified UX finding's recommendation with one generation call (opt-in; the default prose is built from templates) |  |  |  |  |
| `--probe-guards` | (--strategy usability) opt in to clicking each destructive control once to check for a confirmation step — fail-safe: every write and destructive-looking request is aborted, and a page with an open WebSocket/EventSource or a service worker is not probed; without it those claims are reported unverifiable (docs/ux-findings.md) |  |  |  |  |
| `--product <file>` | (--strategy usability) product facts JSON (plans/prices, key journeys, each page's intended next step) the review checks screens against in code; default .jevitate/product.json in the project when present (docs/ux-findings.md) |  |  |  |  |
| `--read-rpc <glob>` | a POST request that only READS (repeatable): an RPC-method glob (Estimate*, pkg.Service/Preview*) or a path glob (/api/search*). gRPC-web/Connect Get*/List*/Search*/Find*/Watch*/Stream*/Count*/Describe*/Read* methods are reads already. Reads are never guarded or reported as duplicate writes | `[]` |  |  |  |
| `--real` | use live Jev + OpenRouter gateways (requires keys) | `false` |  |  |  |
| `--record-video [dir]` | record a video of each browser context (works headless too); default: next to the run's result; listed as videoPaths |  |  |  |  |
| `--render-wait-ms <ms>` | goal exploration and Journey authoring: bounded wait for each page perception to settle (default 15000; maximum 300000). Does not ignore requests, suppress hang detection, or change success checks |  |  |  |  |
| `--repeat <n>` | run the mission N times, one after another, each in a fresh browser context, and vote (#141): findings seen in fewer than --min-agreement runs are reported as flaky, not counted |  |  |  |  |
| `--reply-ceiling-ms <ms>` | conversational pages: hard ceiling on the TOTAL wait for one sent message's reply — the send's own wait plus every later 'wait' — however busy the page stays; once spent the run ends naming the missing reply (default 180000; never below --reply-wait-ms) (default 180000; never below --reply-wait-ms) |  |  |  |  |
| `--reply-max-chars <n>` | conversational pages: cap on each generated chat message (goal and usability; default 300) |  |  |  |  |
| `--reply-quiet-ms <ms>` | conversational pages: how long a reply must hold still (no new text, no busy sign) before it is read as complete (goal and usability; default 1000). Raise it for an assistant that answers in several parts (a sentence, then a card a moment later) |  |  |  |  |
| `--reply-wait-ms <ms>` | conversational pages: how long to keep waiting for a reply while the page shows no sign of working on one (goal and usability; default 60000). While a request the message started is in flight, a busy indicator shows, or the reply is still growing, the wait continues up to --reply-ceiling-ms |  |  |  |  |
| `--require-done-check` | (--strategy goal) #800: a pass no done check verified (no --job, or an unreadable or already-true check) exits 2 even when project.json doneCheckPolicy is advisory; a pass verified only by --success counts as unverified too |  |  |  |  |
| `--route <glob>` | in-scope route glob (repeatable), e.g. /thread/** — for --feature it replaces the default scope (the start URL's route and everything under it); it widens --strategy adversarial/coverage/exploratory beyond the start URL's route | `[]` |  |  |  |
| `--save-storage-state <file>` | write the context's storageState (cookies + origin storage) here when the run ends; mode 0600, contents never logged. Useful with a rotating refresh token: --storage-state's file goes stale after one authenticated run refreshes it, so point --save-storage-state at the SAME file (or a new one) to keep it usable for the next run. Written on every exit path -- a crash or a SIGTERM/SIGINT kill included (#159), not only a clean end -- but never over a good file with a session that already looks lost/logged-out; the last known-good state is used instead, or nothing is written if none was ever captured. |  |  |  |  |
| `--scope <mode>` | --strategy coverage/exploratory: 'app' widens containment to the whole app (same as --route '/**'); default: the start URL's route plus --route globs |  |  |  |  |
| `--scope-region <descriptor>` | adversarial/coverage/exploratory: measure and hunt only the controls inside this page region (repeatable; the --success descriptor syntax, e.g. testId=import-view or role=region;name=Import); a Journey anchor's own region is used by default and cannot be overridden (#519) | `[]` |  |  |  |
| `--screenshots [mode|dir]` | masked screenshots + index.md: one per distinct screen (default), `steps` one per step; `screens:<dir>`/`steps:<dir>`/`<dir>` set the folder (default: next to the run's result); listed as screenshotPaths |  |  |  |  |
| `--secret <value|env:VAR>` | REDACTION ONLY: a secret/PII value kept out of every model call and artifact (repeatable); env:VAR reads it from the environment (preferred: a literal is visible in the process list and shell history). It is never typed into a field — to log in, bind it with --secret-field (or start from --storage-state) | `[]` |  |  |  |
| `--secret-cmd-attempts <n>` | #359: how many times one cmd: secret field's command may run in this run (default 3); past it, typing that field fails without running the command again (read-the-code commands usually have side effects) |  |  |  |  |
| `--secret-field <binding>` | goal/usability strategy: '<label\|testId\|type\|id\|name>=<value>=env:<VAR>' (repeatable), e.g. 'label=Password=env:APP_PASSWORD'. When the run types into a matching field, code types $VAR itself; the model sees only «secret:VAR» and the Recording {redacted:true}. A value delivered during the run (an emailed code): '<descriptor>=cmd:<command>' runs the command when the field is typed and types its stdout (needs --allow-secret-cmd) | `[]` |  |  |  |
| `--server-log-drain-ms <ms>` | how long to keep tailing --log-source after the run's last action, to catch async backend work that settles after the browser gave up (default 3000) |  |  |  |  |
| `--settle-ignore <pattern>` | a request URL pattern the target marks as background (never pending work; repeatable, * wildcard) | `[]` |  |  |  |
| `--show <labels>` | opt-in filter on the quality grade (comma list of actionable,relevant-minor,generic,wrong); others are suppressed and counted; default JEVITATE_UX_SHOW, then ~/.jevitate/config.json ux.show, then ALL grades — the grader is uncalibrated (#133), so by default every finding is shown with its grade |  |  |  |  |
| `--slow-mo <ms>` | slow every browser operation by this many ms (default 250 with --headed, else 0) |  |  |  |  |
| `--stall-timeout <seconds>` | --strategy coverage/exploratory and --feature: end the run inconclusive (stalled) when no step completes within this many seconds (default 120) |  |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to start the session authenticated (deterministic login pre-step); must exist |  |  |  |  |
| `--strategy <name>` | exploration strategy: goal (default) \| coverage \| exploratory \| adversarial \| usability (UX review: ranked, cited findings) | `goal` |  |  |  |
| `--success <spec>` | independent success check (repeatable; every one must hold; --strategy goal and usability). Kinds: urlIncludes:<text> \| visible:<d> \| textIncludes:<d>\|<text> (case-insensitive) \| count:<d>\|min=<n>,max=<n> \| valueEquals:<d>\|<value> (a form control's value) \| reloadThen:<check> (reload first: proves it persisted) \| visual state (#148, read and decided by code): style:<d>\|<prop><op><value> (computed style of every match; <prop> an allowlisted CSS property or a channel of one, e.g. alpha(background-color)>0, color=rgb(255, 0, 0); op = != > >= < <=) \| inViewport:<d>[\|min=<ratio>] (visible fraction, default 0.5) \| box:<d>\|minWidth=<n>,maxWidth=<n>,minHeight=<n>,maxHeight=<n> \| overlaps:<d>\|<d2> \| noOverlap:<d>\|<d2> \| attr:<d>\|<name>=<value> (or <name> present, !<name> absent) \| flashed:<d>\|class=<cls> (or attr=<name>, animation)[\|withinMs=<n>] (a transient state gained after the last user input) \| requestMade:<METHOD> <path-glob> \| responseStatus:<METHOD> <path-glob>=<2xx\|4xx\|code> \| http:GET <url>\|<assertion>[\|…] (#543: a GET to an --allow'ed origin, e.g. a dev mail outbox, polled after the run; assertions: status=<2xx\|code>, jsonPath=<$path>\|equals=<v> / \|includes=<v> / \|exists, textIncludes=<t>, within=<ms> (default 10000, max 60000); no credentials, no redirects followed; ${setup.x} placeholders go after the origin). <d> is testId=..;role=..;name=..;label=..;text=..;css=.. or a CSS selector such as [data-testid=x]. <path-glob> must start with "/" (it matches the request's path, e.g. /api/profile/* or /api/**); * as METHOD matches any method. e.g. --success 'requestMade:PUT /api/profile' --success 'reloadThen:valueEquals:[data-testid=last-name]\|Litmus'. Omit it for a find-out goal (e.g. "find out how many contacts... report the answer"): the run must then end with the model's own `report` op, and the grounded answer (#101) is the verdict — no page/network check needed. | `[]` |  |  |  |
| `--success-when <when>` | when the --success page checks must hold: final (default; on the final page) \| held (on the final page, or all together at any settled step — a one-time secret, a toast) \| each (each went from not holding to holding at some settled step, in any order — checks on different pages; the run stops once all have). reloadThen is always final |  |  |  |  |
| `--tag <key=value>` | run metadata tag stored in the result, its envelope and the run index (repeatable; key [A-Za-z0-9_.-]; never a secret) | `[]` |  |  |  |
| `--target <id>` | the target this run was meant to cover, stamped as target.id in the result, its envelope and the run index (1-64 of [A-Za-z0-9_.-]; a sweep sets it per target); key on it to attribute a run |  |  |  |  |
| `--totp <binding>` | goal/usability strategy: '<descriptor>=env:<VAR>' with $VAR a base32 TOTP seed (repeatable), e.g. 'label=Authentication code=env:APP_TOTP_SEED'. The 6-digit code is computed locally (RFC 6238) when the field is typed; the seed never reaches a model or disk | `[]` |  |  |  |
| `--type-fixture <binding>` | goal strategy: '<label\|testId\|type\|id\|name>=<value>=<file>' (repeatable), e.g. 'label=Paste your text=./fixtures/import.txt'. When the run types into a matching field, code types the file's exact text verbatim (line breaks kept, never paraphrased or capped); the model sees only «fixture:<file name>». Recorded as typed unless it holds a --secret | `[]` |  |  |  |
| `--upload-fixture <binding>` | goal strategy: '<label\|testId\|type\|id\|name>=<file>' (repeatable). When the model chooses upload on a matching file input, code attaches that declared file; the model sees only its file name | `[]` |  |  |  |
| `--url <url>` | target URL (must be an authorized origin) |  |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

## explore-author-journey

```
jevitate explore-author-journey [options]
```

Jev-driving authors a promotable Journey (authoring plane); never auto-promoted

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--action-deltas` | opt-in (#303; every --strategy, not --feature): record what each action changed on the page — an accessibility snapshot before and after, announcements, the action's requests — redacted, with a code verdict per step (no-change \| relevant-change \| inconclusive) used by the goal loop's no-progress check and a persistence re-check after writes (goal), and as defect evidence (adversarial, coverage); adds `delta` to every transcript step (and Recording step, goal) and `actionDeltas` to the result. Costs about 50-100 ms per action on a small page, 0.3-0.5 s on a large one |  |  |  |  |
| `--after <cmd>` | operator shell hook run after the mission and every replay (needs --allow-shell-hooks) |  |  |  |  |
| `--allow <origin>` | authorized origin (repeatable); REPLACES the default allowlist when given (the URL's own origin is used only when --allow is omitted entirely) -- include the URL's own origin explicitly if you still need it | `[]` |  |  |  |
| `--allow-control <regex>` | #428: exempt a control whose accessible name matches this regex (case-sensitive; /src/i for case-insensitive) from the soft built-in 'may cost money' name heuristic only — e.g. --allow-control "^Generate Your First Key$" (repeatable). It never lifts --deny, --paid, destructive, session-end, read-only or origin rules; every use is recorded in the result's safetyOverrides | `[]` |  |  |  |
| `--allow-destructive` | let missions click session-ending, destructive and paid controls (a --deny pattern still holds). A goal run already may click one its goal asks for |  |  |  |  |
| `--allow-log-cmd` | opt-in: a --log-source cmd:<command> may run as a subprocess (operator-declared only; refused otherwise) | `false` |  |  |  |
| `--allow-secret-cmd` | opt-in: a --secret-field <descriptor>=cmd:<command> may run its command (in a shell, at type time, 60s timeout) and type its output (operator-declared only; refused otherwise) | `false` |  |  |  |
| `--allow-shell-hooks` | opt in to running --before/--after (operator commands; never model-chosen) | `false` |  |  |  |
| `--allow-vacuous-checks` | downgrade a vacuous --success check to a warning. By default a check satisfied before the run's first action — a page check that held on the seed page and never changed (an empty result container), a requestMade/responseStatus matched only by a page-load or polling request — FAILS: it cannot verify the goal |  |  |  |  |
| `--allow-writes` | let a find-out goal (no --success check, ended by report) change the app. By default it is read-only: controls that start a write flow (checkout, upgrade, create, save, submit…) are refused and the write requests an action fires are blocked, unless the goal itself asks for a change |  |  |  |  |
| `--api-prefix <path>` | a path prefix whose requests are the app's API in the timing summary (repeatable), e.g. /api/ | `[]` |  |  |  |
| `--before <cmd>` | operator shell hook run before the mission and every replay (needs --allow-shell-hooks); may print {vars, secret} |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--deny <pattern>` | a control no mission may click (repeatable): an accessible-name regex (/Archive/i or Archive) or a descriptor role=button;name=Archive. Session-ending (Sign out), destructive (Delete, Revoke, Rotate) and paid (Buy, Run simulation, Generate, Send invite) controls are refused by default | `[]` |  |  |  |
| `--dev-server` | opt-in (#745): a Vite/HMR dev target discounts asset-classified reads (its own modules, scripts, styles, images) from settling. A non-asset write still keeps settle waiting and stays tracked, and a configured --api-prefix still wins over a Vite-shaped path | `false` |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--dialogs <policy>` | native window.confirm/prompt dialogs: dismiss (default) or accept. accept still dismisses one whose message names a session-ending, destructive or paid action the run may not take (without --allow-destructive or a goal asking for it); every dialog is logged |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fake-ai` | use deterministic fake gateways (pipeline smoke only) | `false` |  |  |  |
| `--fixture <path>` | local file the upload op attaches to a file input (goal and usability strategies); must exist |  |  |  |  |
| `--fixture-identity <name=storageState>` | #243: a named identity fixture steps can authenticate as (`auth.identity`), separate from the mission's own session — e.g. mint an invite as the owner, run the mission cold (repeatable) | `[]` |  |  |  |
| `--fixtures <file>` | mission fixtures JSON {setup:[...], restore:[...]} (#140/#144): HTTP steps to an --allow origin, authenticated from --storage-state/--secret-field, run before the mission and restored after it — and around every replay. Outputs bind as ${setup.<name>} |  |  |  |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--goal <text>` | natural-language goal |  |  |  |  |
| `--hang-replays <n>` | fresh-context replays that confirm a hang (default 2; 0 = don't replay, the hang is reported unconfirmed) |  |  |  |  |
| `--hook-timeout-ms <ms>` | timeout for each --before/--after hook (default 60000; the process group is killed) |  |  |  |  |
| `--id <id>` | journey id (used for the <id>.json filename in the store) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--ignore-no-progress <pattern>` | a route / action label / busy indicator (its description or visible words) where ui-no-progress is expected (repeatable, * wildcard) | `[]` |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--job-wait-ms <ms>` | goal and usability: while the page shows an in-progress status ("Simulating…", aria-busy, a job "is running"), waits keep waiting with backoff — and a model 'blocked' is deferred — up to this budget (default: --reply-ceiling-ms, 180000); it also bounds a busy indicator the app visibly keeps working behind (live progress, a job poll) or declares (aria-busy, when this flag is set) before it is a hang, and a wait the page documents ("usually takes a minute") can raise it |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--log-correlation-header <name>` | another request/response header that carries a correlation id (repeatable; built in: traceparent, x-request-id, x-correlation-id, request-id, x-amzn-trace-id, x-b3-traceid, x-cloud-trace-context). A log line carrying a request's id is attached to that exact request and the step that sent it, not by time (#204) | `[]` |  |  |  |
| `--log-defect <level|/regex/>` | backend log lines matching this (repeatable) become a server-log defect: a level (error\|warn\|info\|debug, matched as level>=this) or a /regex/flags/ over the raw line. Its fingerprint is the normalized message (ids/numbers/uuids/timestamps stripped) plus the correlated route; verify-fix re-checks it by re-tailing the same --log-source(s) | `[]` |  |  |  |
| `--log-id-pattern </regex/>` | how a correlation id is written in your log lines, when not as trace_id=/request_id=/correlation_id= or a traceparent (repeatable; the first capture group is the id). Once ids correlate, a line with another request's id is never attributed to the run (#204) | `[]` |  |  |  |
| `--log-ignore <regex|substring>` | excludes known-noise backend log lines (repeatable, /regex/flags/ over the raw line or a plain substring) from BOTH correlation and the --log-defect oracle (#169 item 3) — e.g. a periodic background job's own expected error. Counted separately as serverLogs.ignoredLines; never makes --log-quiet-ok unnecessary, since an ignored line still proves the source is being tailed | `[]` |  |  |  |
| `--log-quiet-ok <spec>` | compatibility only since 0.8.0 (#420): a --log-source that opens and reads zero lines is now always a healthy oracle (the silence is recorded as serverLogs.quietSources), so this flag no longer changes any outcome. Kept so existing invocations keep working | `[]` |  |  |  |
| `--log-scope <regex|substring>` | attributes only backend log lines matching this (repeatable, /regex/flags/ or a plain substring, e.g. a tenant id) to the run (#282); the rest count as serverLogs.ignoredLines. For concurrent runs tailing one log. A line carrying one of the run's own correlation ids is in scope | `[]` |  |  |  |
| `--log-source <spec>` | backend log source (repeatable; every strategy, incl. usability): file:<path> (tailed from its current end) \| docker:<container> (docker logs -f --since 0s) \| cmd:<command> (needs --allow-log-cmd). Read-only, operator-declared, never the model's choice. Error/warning lines are correlated to the step they landed during and attached to its transcript evidence, redacted | `[]` |  |  |  |
| `--log-triage` | #313: record the run's whole signal timeline (backend lines at every level, the browser's console, page errors, failed requests) to <run>.signals.jsonl, and attach to each defect only the lines that relate to it (defects[].relatedLogs): code keeps the lines correlated to its request and prefilters its step's window, then, with --real, Jev scores each remaining line's relevance (log text goes to the judgment model, redacted — operator opt-in, never an MCP argument). Needs --log-source |  |  |  |  |
| `--long-poll-ms <n>` | a request pending this long on an interactive page is a long-poll (default 5000) |  |  |  |  |
| `--max-actions <n>` | hard cap on executed actions |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--max-decisions <n>` | hard cap on model decisions |  |  |  |  |
| `--name <name>` | human-readable journey name |  |  |  |  |
| `--out <dir>` | directory each take's result, transcript and Recording are written to (default: .jevitate/logs/<date>) |  |  |  |  |
| `--paid <pattern>` | an app control that costs money or credits (repeatable; same syntax as --deny), e.g. /^(Analyze\|Draft\|Improve)\b/i: treated like the built-in paid vocabulary — the budget guard sees it, hang replays never repeat it, and a goal that asks for it may still click it | `[]` |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--read-rpc <glob>` | a POST request that only READS (repeatable): an RPC-method glob (Estimate*, pkg.Service/Preview*) or a path glob (/api/search*). gRPC-web/Connect Get*/List*/Search*/Find*/Watch*/Stream*/Count*/Describe*/Read* methods are reads already. Reads are never guarded or reported as duplicate writes | `[]` |  |  |  |
| `--real` | use live Jev + OpenRouter gateways (requires keys) | `false` |  |  |  |
| `--render-wait-ms <ms>` | goal exploration and Journey authoring: bounded wait for each page perception to settle (default 15000; maximum 300000). Does not ignore requests, suppress hang detection, or change success checks |  |  |  |  |
| `--reply-ceiling-ms <ms>` | conversational pages: hard ceiling on the TOTAL wait for one sent message's reply — the send's own wait plus every later 'wait' — however busy the page stays; once spent the run ends naming the missing reply (default 180000; never below --reply-wait-ms) (default 180000; never below --reply-wait-ms) |  |  |  |  |
| `--reply-max-chars <n>` | conversational pages: cap on each generated chat message (goal and usability; default 300) |  |  |  |  |
| `--reply-quiet-ms <ms>` | conversational pages: how long a reply must hold still (no new text, no busy sign) before it is read as complete (goal and usability; default 1000). Raise it for an assistant that answers in several parts (a sentence, then a card a moment later) |  |  |  |  |
| `--reply-wait-ms <ms>` | conversational pages: how long to keep waiting for a reply while the page shows no sign of working on one (goal and usability; default 60000). While a request the message started is in flight, a busy indicator shows, or the reply is still growing, the wait continues up to --reply-ceiling-ms |  |  |  |  |
| `--save-storage-state <file>` | write the context's storageState (cookies + origin storage) here when the run ends; mode 0600, contents never logged. Useful with a rotating refresh token: --storage-state's file goes stale after one authenticated run refreshes it, so point --save-storage-state at the SAME file (or a new one) to keep it usable for the next run. Written on every exit path -- a crash or a SIGTERM/SIGINT kill included (#159), not only a clean end -- but never over a good file with a session that already looks lost/logged-out; the last known-good state is used instead, or nothing is written if none was ever captured. |  |  |  |  |
| `--screenshots [mode|dir]` | masked screenshots + index.md: one per distinct screen (default), `steps` one per step; `screens:<dir>`/`steps:<dir>`/`<dir>` set the folder (default: next to the run's result); listed as screenshotPaths |  |  |  |  |
| `--secret <value|env:VAR>` | REDACTION ONLY: a secret/PII value kept out of every model call and artifact (repeatable); env:VAR reads it from the environment (preferred: a literal is visible in the process list and shell history). It is never typed into a field — to log in, bind it with --secret-field (or start from --storage-state) | `[]` |  |  |  |
| `--secret-cmd-attempts <n>` | #359: how many times one cmd: secret field's command may run in this run (default 3); past it, typing that field fails without running the command again (read-the-code commands usually have side effects) |  |  |  |  |
| `--secret-field <binding>` | goal/usability strategy: '<label\|testId\|type\|id\|name>=<value>=env:<VAR>' (repeatable), e.g. 'label=Password=env:APP_PASSWORD'. When the run types into a matching field, code types $VAR itself; the model sees only «secret:VAR» and the Recording {redacted:true}. A value delivered during the run (an emailed code): '<descriptor>=cmd:<command>' runs the command when the field is typed and types its stdout (needs --allow-secret-cmd) | `[]` |  |  |  |
| `--server-log-drain-ms <ms>` | how long to keep tailing --log-source after the run's last action, to catch async backend work that settles after the browser gave up (default 3000) |  |  |  |  |
| `--settle-ignore <pattern>` | a request URL pattern the target marks as background (never pending work; repeatable, * wildcard) | `[]` |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to start the session authenticated (deterministic login pre-step); must exist |  |  |  |  |
| `--success <spec>` | independent success check (repeatable; all must hold), any explore --success kind, e.g. urlIncludes:/confirmed, 'reloadThen:textIncludes:css=main\|Saved', 'responseStatus:POST /api/save=2xx' or 'http:GET <outbox url>\|jsonPath=$.messages[*].Subject\|includes=Reset' (its origin must be in --allow): every check is kept as the Journey's end state and re-checked after every replay's last step | `[]` |  |  |  |
| `--success-when <when>` | when the --success page checks must hold: final (default; on the final page) \| held (on the final page, or all together at any settled step — a one-time secret, a toast) \| each (each went from not holding to holding at some settled step, in any order — checks on different pages; the run stops once all have). reloadThen is always final |  |  |  |  |
| `--takes <n>` | corroborating takes incl. discovery (default 1) | `1` |  |  |  |
| `--totp <binding>` | goal/usability strategy: '<descriptor>=env:<VAR>' with $VAR a base32 TOTP seed (repeatable), e.g. 'label=Authentication code=env:APP_TOTP_SEED'. The 6-digit code is computed locally (RFC 6238) when the field is typed; the seed never reaches a model or disk | `[]` |  |  |  |
| `--type-fixture <binding>` | goal strategy: '<label\|testId\|type\|id\|name>=<value>=<file>' (repeatable), e.g. 'label=Paste your text=./fixtures/import.txt'. When the run types into a matching field, code types the file's exact text verbatim (line breaks kept, never paraphrased or capped); the model sees only «fixture:<file name>». Recorded as typed unless it holds a --secret | `[]` |  |  |  |
| `--upload-fixture <binding>` | goal strategy: '<label\|testId\|type\|id\|name>=<file>' (repeatable). When the model chooses upload on a matching file input, code attaches that declared file; the model sees only its file name | `[]` |  |  |  |
| `--url <url>` | target URL (must be an authorized origin) |  |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

## hint

```
jevitate hint [command]
```

local, human-only product hints; never contacts a service

### hint journeeze

```
jevitate hint journeeze [command]
```

control the local Journeeze offer shown after report/review

#### hint journeeze disable

```
jevitate hint journeeze disable [options]
```

turn off Journeeze hints at one local preference scope

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--scope <project|user>` | where to store the preference | `project` |  |  |  |

#### hint journeeze dismiss

```
jevitate hint journeeze dismiss [options]
```

hide one unchanged local Journeeze offer by its displayed signal hash

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--scope <project|user>` | where to store the dismissal | `project` |  |  |  |
| `--signal <sha256>` | the signal hash printed in the offer |  |  | yes |  |

#### hint journeeze enable

```
jevitate hint journeeze enable [options]
```

re-enable Journeeze hints at one local preference scope

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--scope <project|user>` | where to store the preference | `project` |  |  |  |

## inbox

```
jevitate inbox [command]
```

the HITL inbox from the CLI — the same tools `jevitate mcp` serves (approve/cancel stay human-only in `jevitate ui`)

### inbox approve

```
jevitate inbox approve [options] <id>
```

a person at a terminal approves a held run (#793): shows what is held and asks for its id typed back; anything else is refused as MCP approve_action refuses — other inbox items are answered in `jevitate ui`

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--holds-dir <path>` | the holds directory (default: .jevitate/logs/holds) |  |  |  |  |
| `--inbox-dir <path>` | inbox store directory (default: ~/.jevitate/inbox — the dir `jevitate mcp` and `jevitate ui` use) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--reject` | answer the held run with a rejection instead (it then never resumes) |  |  |  |  |

### inbox cancel

```
jevitate inbox cancel [options] <id>
```

always refused (MCP cancel_command): only a human can cancel an inbox item, in `jevitate ui`

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--inbox-dir <path>` | inbox store directory (default: ~/.jevitate/inbox — the dir `jevitate mcp` and `jevitate ui` use) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |

### inbox command

```
jevitate inbox command [options] <id>
```

poll one inbox item as the agent does (MCP get_command): burn-after-read — unread human input needs --reveal, which consumes and prints it

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--inbox-dir <path>` | inbox store directory (default: ~/.jevitate/inbox — the dir `jevitate mcp` and `jevitate ui` use) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--reveal` | consume the human's unread input and print it, exactly as MCP get_command returns it |  |  |  |  |

### inbox health

```
jevitate inbox health [options]
```

inbox store health: pending count, oldest pending age, build (MCP get_site_health)

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--inbox-dir <path>` | inbox store directory (default: ~/.jevitate/inbox — the dir `jevitate mcp` and `jevitate ui` use) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |

### inbox list

```
jevitate inbox list [options]
```

list pending inbox items (MCP list_incoming)

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--inbox-dir <path>` | inbox store directory (default: ~/.jevitate/inbox — the dir `jevitate mcp` and `jevitate ui` use) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |

### inbox queue-action

```
jevitate inbox queue-action [options]
```

ask a human for a decision — an 'approval' item by default; only queues (MCP queue_action)

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--agent <name>` | who is asking (required) |  |  |  |  |
| `--findings <file>` | a JSON file holding an array of {id, title, severity: low\|med\|high, evidence?} |  |  |  |  |
| `--has-screenshot` | a screenshot accompanies the item |  |  |  |  |
| `--inbox-dir <path>` | inbox store directory (default: ~/.jevitate/inbox — the dir `jevitate mcp` and `jevitate ui` use) |  |  |  |  |
| `--journey <id>` | the Journey (required) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--kind <kind>` | approval (default) \| handback \| review |  | `approval`, `handback`, `review` |  |  |
| `--reason <text>` | what the human is asked for (required) |  |  |  |  |
| `--run <id>` | the run this item belongs to (required) |  |  |  |  |
| `--step <step>` | the step it stopped at (required) |  |  |  |  |
| `--target-url <url>` | the page it concerns |  |  |  |  |

### inbox queue-retrieval

```
jevitate inbox queue-retrieval [options]
```

ask a human to provide something back to the agent — a 'handback' item; only queues (MCP queue_retrieval)

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--agent <name>` | who is asking (required) |  |  |  |  |
| `--findings <file>` | a JSON file holding an array of {id, title, severity: low\|med\|high, evidence?} |  |  |  |  |
| `--has-screenshot` | a screenshot accompanies the item |  |  |  |  |
| `--inbox-dir <path>` | inbox store directory (default: ~/.jevitate/inbox — the dir `jevitate mcp` and `jevitate ui` use) |  |  |  |  |
| `--journey <id>` | the Journey (required) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--reason <text>` | what the human is asked for (required) |  |  |  |  |
| `--run <id>` | the run this item belongs to (required) |  |  |  |  |
| `--step <step>` | the step it stopped at (required) |  |  |  |  |
| `--target-url <url>` | the page it concerns |  |  |  |  |

### inbox resume

```
jevitate inbox resume [options] <id>
```

continue a held run a person approved (#793), from the step it was held at — the steps before it are not run again; refused unless the Journey, the parameters, the target and the pending action all match the hold (E_HOLD_BINDING)

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--base-url <origin>` | run against this origin (an ad-hoc environment; with --env, replaces its baseUrl) |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--env <name>` | run against a named environment from the repo's .jevitate/environments.json (default: the Journey's recorded site) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--headed` | show the browser |  |  |  |  |
| `--holds-dir <path>` | the holds directory (default: .jevitate/logs/holds) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--inbox-dir <path>` | inbox store directory (default: ~/.jevitate/inbox — the dir `jevitate mcp` and `jevitate ui` use) |  |  |  |  |
| `--journeys-dir <path>` | where the Journey is (default: the project's journeys) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--param <name=value>` | a parameter the run was held with (repeatable): the same set, or the hold refuses | `{}` |  |  |  |
| `--storage-state <file>` | seed the resumed session from this Playwright storageState file |  |  |  |  |

### inbox show

```
jevitate inbox show [options] <id>
```

an inbox item's conversation thread — never its secret input (MCP get_thread)

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--inbox-dir <path>` | inbox store directory (default: ~/.jevitate/inbox — the dir `jevitate mcp` and `jevitate ui` use) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |

## init

```
jevitate init [options]
```

set up jevitate: collect API keys, install skills/MCP wiring, create the repo's .jevitate/

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--claude-md` | #431: also keep a marked jevitate block in the project's CLAUDE.md pointing at the installed skills (Claude Code only) |  |  |  |  |
| `--codeowners <owners>` | #437: write/merge a marked CODEOWNERS block (.github/CODEOWNERS, or the repo's existing one) making .jevitate/journeys/, personas.json and jobs.json need these owners' review ("@org/team @user"); enable code-owner review in branch protection |  |  |  |  |
| `--dry-run` | report planned skill-install/mcp-register actions without writing |  |  |  |  |
| `--force` | overwrite a user-modified installed skill file/block or MCP config entry |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--no-verify` | skip the live auth check of each key (offline / CI): report presence and source only |  |  |  |  |
| `--replace-keys` | prompt (masked) for a new value of every key, even one already stored, and store it |  |  |  |  |
| `--skip-keys` | skip credential collection |  |  |  |  |
| `--skip-mcp` | skip registering the jevitate MCP server in detected harnesses |  |  |  |  |
| `--skip-project` | skip creating the repo's .jevitate/ (journeys, regressions, baselines, logs) |  |  |  |  |
| `--skip-skills` | skip skill installation |  |  |  |  |
| `--targets <ids>` | comma-separated runtime ids to force-install to, overriding detection |  |  |  |  |
| `--uninstall` | #431: remove the skill files and marked AGENTS.md/CLAUDE.md blocks jevitate installed (user-modified ones are skipped unless --force); keys, MCP registration and .jevitate/ are left alone |  |  |  |  |

## install-browser

```
jevitate install-browser [options]
```

install the Chromium revision jevitate pins into the shared browsers dir (never removes other revisions)

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--with-deps` | also install OS packages the browser needs (may need privileges) |  |  |  |  |

## invariants

```
jevitate invariants [command]
```

declared-invariant files (`explore --invariants`)

### invariants validate

```
jevitate invariants validate [options] <files...>
```

validate invariant files without a browser (the same pre-browser check `explore --invariants` runs); exit 1 when any is invalid, 64 when one cannot be read

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `files...` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--allow <origin>` | authorized origin (repeatable; needs --url); REPLACES the URL's own origin, as `explore --allow` | `[]` |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--observer <name>` | a registered observer actor a probe `as:` / `deniedAs.actor` may name (repeatable; `explore --actor` minus the primary) | `[]` |  |  |  |
| `--url <url>` | the run's start URL: relative probe/deniedAs paths resolve against it, and its origin is authorized |  |  |  |  |

## job

```
jevitate job [command]
```

#433: catalog jobs — job stories in .jevitate/jobs.json ("When …, I want to …, so I can ….") — review a job's sheet, approve it (bound to its content hash)

### job approve

```
jevitate job approve [options] <id>
```

approve a job (a person's sign-off; CLI only, never an MCP tool): shows its review sheet, runs the pre-approval findings, then records {contentHash, at} in its jobs file. Editing it later makes it — and its Journeys — "needs re-review"

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-findings <reason>` | approve although pre-approval findings need an acknowledgment, recording the reason with the approval |  |  |  |  |
| `--dir <path>` | deprecated: use --project <path> (same meaning); the project data dir holding personas.json and jobs.json (default: the repo's .jevitate/) |  |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--non-interactive-approval <reason>` | #437: approve without a terminal confirmation (a scripted setup), recorded as channel non-interactive (ci under a CI marker) with the reason — never as a person's; check --require-approvals fails it. A coding agent never uses this |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--real` | #434/#435: ask Jev (advisory; never blocks on its own) — readiness questions and catalog pair classifications, cached by content hash. Without a judgment key the Jev layer is skipped, the deterministic layer still runs; a conflicting/duplicate pair classification at or above the documented threshold then needs --accept-findings |  |  |  |  |
| `--reviewed-hash <hash>` | the content hash of the review sheet you read; refused (E_CATALOG_REVIEW_STALE) if the job changed since |  |  |  |  |

### job draft-outcomes

```
jevitate job draft-outcomes [options] <jobId>
```

#465: draft 1–3 desired outcomes for a job with the generation model and write them into its jobs file marked provenance ai_draft, for the team to review. Never approves: an approved job becomes "needs re-review"

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `jobId` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--count <n>` | how many outcomes to draft (1-3, default 3) |  |  |  |  |
| `--dir <path>` | deprecated: use --project <path> (same meaning); the project data dir holding personas.json and jobs.json (default: the repo's .jevitate/) |  |  |  |  |
| `--fake-ai` | draft with the deterministic fake generator (pipeline smoke only) | `false` |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--real` | draft with the live OpenRouter generation gateway (requires keys) | `false` |  |  |  |

### job review

```
jevitate job review [options] <id>
```

a job's review sheet: its story, its personas and which have a promoted Journey for it, the gaps, its Journeys, its approval state, the pre-approval findings, its content hash

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | deprecated: use --project <path> (same meaning); the project data dir holding personas.json and jobs.json (default: the repo's .jevitate/) |  |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope (the schema-checked sheet) |  |  |  |  |
| `--markdown` | render the sheet as Markdown |  |  |  |  |
| `--out <file>` | write the sheet (JSON with --json, Markdown with --markdown, else text) to this file |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--readiness` | #434: add the Readiness section — deterministic checks with INCOSE GtWR rule findings, and (with --real and a judgment key) advisory Jev questions with probabilities |  |  |  |  |
| `--real` | #434/#435: ask Jev (advisory; never blocks on its own) — readiness questions and catalog pair classifications, cached by content hash. Without a judgment key the Jev layer is skipped, the deterministic layer still runs |  |  |  |  |

## journey

```
jevitate journey [command]
```

manage and run promoted Journeys (regression-test replays)

### journey anchor

```
jevitate journey anchor [command]
```

add or remove a Journey's anchors (#487): named steps to branch missions off, written with the step's stable id; on a promoted Journey the approval goes stale (#507)

#### journey anchor add

```
jevitate journey anchor add [options] <journeyId>
```

add an anchor to a Journey: --step takes a 1-based step number or a step id and writes the step id at once; re-lints and prints the anchor issues

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `journeyId` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--description <text>` | what this state is, in words |  |  |  |  |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--name <name>` | the anchor's name: 1-64 of lowercase a-z, 0-9, . _ - starting with a letter or digit |  |  | yes |  |
| `--probe <text>` | a suggested adversarial probe at this state (repeatable) | `[]` |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--region <descriptor>` | the page region missions at this anchor attack (the --success descriptor syntax, e.g. testId=import-view); scopes control coverage to it (#519) |  |  |  |  |
| `--step <n|stepId>` | the step the anchor follows: a 1-based step number or a step id |  |  | yes |  |

#### journey anchor remove

```
jevitate journey anchor remove [options] <journeyId>
```

remove an anchor from a Journey; re-lints and prints the anchor issues

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `journeyId` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--name <name>` | the anchor to remove |  |  | yes |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |

### journey anchors

```
jevitate journey anchors [options] <id>
```

list a Journey's anchors (#293): named steps to branch a mission off with `explore --from-journey <id> --at-step <name>`, and their suggested probes

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--suggest` | propose anchors where the recorded flow changes state (a new page, a form that became valid, a completed write), each with the `journey anchor add` command to accept it; advisory, writes nothing (#487) |  |  |  |  |

### journey annotate

```
jevitate journey annotate [options] <id>
```

draft each step's objective/expected result (and the goal/success criteria when missing) by replaying the Journey; writes a reviewable draft, never the Journey — `--approve` applies a reviewed draft (human gate)

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--action-deltas` | opt-in (#303): record what each replayed step changed and draft its expected result from that delta (by code, redacted) — the model is asked only for what the delta cannot say |  |  |  |  |
| `--after <cmd>` | operator shell hook run after the mission and every replay (needs --allow-shell-hooks) |  |  |  |  |
| `--allow-shell-hooks` | opt in to running --before/--after (operator commands; never model-chosen) | `false` |  |  |  |
| `--approve` | apply the reviewed draft to the Journey (shows the diff; refused if the Journey changed since the draft) | `false` |  |  |  |
| `--base-url <origin>` | run against this origin (an ad-hoc environment; with --env, replaces its baseUrl) |  |  |  |  |
| `--before <cmd>` | operator shell hook run before the mission and every replay (needs --allow-shell-hooks); may print {vars, secret} |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--env <name>` | run against a named environment from the repo's .jevitate/environments.json (default: the Journey's recorded site) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fake-ai` | draft with the deterministic fake generator (pipeline smoke only) | `false` |  |  |  |
| `--fixture-identity <name=storageState>` | #243: a named identity fixture steps can authenticate as (`auth.identity`), separate from the mission's own session — e.g. mint an invite as the owner, run the mission cold (repeatable) | `[]` |  |  |  |
| `--fixtures <file>` | mission fixtures JSON {setup:[...], restore:[...]} (#140/#144): HTTP steps to an --allow origin, authenticated from --storage-state/--secret-field, run before the mission and restored after it — and around every replay. Outputs bind as ${setup.<name>} |  |  |  |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--hook-timeout-ms <ms>` | timeout for each --before/--after hook (default 60000; the process group is killed) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--param <kv>` | param as key=value (repeatable) | `{}` |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--real` | draft with the live OpenRouter generation gateway (requires keys) | `false` |  |  |  |
| `--reviewed-hash <hash>` | apply only the exact annotation transaction returned by --status |  |  |  |  |
| `--screenshots [mode|dir]` | masked screenshots + index.md: one per distinct screen (default), `steps` one per step; `screens:<dir>`/`steps:<dir>`/`<dir>` set the folder (default: next to the run's result); listed as screenshotPaths |  |  |  |  |
| `--status` | read-only native annotation transaction status; no replay or approval |  |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to start the replay authenticated; must exist |  |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

### journey bundle

```
jevitate journey bundle [options] [id]
```

write a local review bundle (bundle.md + manifest.json) for a Journey (or a linked pair), or check one with --check <dir>

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | no |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--check <dir>` | re-derive a bundle's hashes and fail closed with E_BUNDLE_STALE when any moved |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--out <dir>` | the directory to write bundle.md and manifest.json into (required unless --check) |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--with <toId>` | a linked pair: <id> produces, <toId> consumes |  |  |  |  |

### journey chain

```
jevitate journey chain [options]
```

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--allow <origin>` | an extra origin the replay may reach, e.g. the API of a split-origin app (repeatable; added to the recorded site, the environment's origins and the Journey's metadata.allowedOrigins) | `[]` |  |  |  |
| `--allow-draft` | also run Journeys that are not promoted (authoring); without it both must be promoted |  |  |  |  |
| `--base-url <origin>` | run against this origin (an ad-hoc environment; with --env, replaces its baseUrl) |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--env <name>` | run against a named environment from the repo's .jevitate/environments.json (default: the Journey's recorded site) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--from <id>` | the discover Journey, run once to produce the records |  |  | yes |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--param <kv>` | param as key=value (repeatable) | `{}` |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--requests <file>` | JSON Lines file of approved requests ({commentId, account, replyText}) |  |  | yes |  |
| `--secret-field <binding>` | a secret parameter from the environment, off the command line (repeatable): '<label\|testId\|id\|name>=<value>=env:<VAR>' matched on the recorded step that types it, e.g. 'label=Password=env:APP_PASSWORD', or 'param=<name>=env:<VAR>' for any secret parameter by name, a token in a navigate URL included. With --env/--base-url the environment's secretFields in ~/.jevitate/targets.json apply the same way; --param wins. Binds the discover (--from) Journey's secret parameters | `[]` |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to start each run authenticated; must exist |  |  |  |  |
| `--to <id>` | the prepare-only reply Journey, run once per matched request |  |  | yes |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

### journey demo

```
jevitate journey demo [options] <id>
```

replay a Journey as a narrated demo (goal, step objectives as captions, target highlights) → a WebM video with .vtt subtitles and/or a Markdown step-by-step guide with screenshots; a Journey that no longer replays fails (exit 1)

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--action-deltas` | opt-in (#303): record each replayed step's delta, and caption each step with what it changed when its Recording was made (an "observed:" line in the subtitles and the guide) |  |  |  |  |
| `--after <cmd>` | operator shell hook run after the mission and every replay (needs --allow-shell-hooks) |  |  |  |  |
| `--allow-shell-hooks` | opt in to running --before/--after (operator commands; never model-chosen) | `false` |  |  |  |
| `--base-url <origin>` | run against this origin (an ad-hoc environment; with --env, replaces its baseUrl) |  |  |  |  |
| `--before <cmd>` | operator shell hook run before the mission and every replay (needs --allow-shell-hooks); may print {vars, secret} |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--env <name>` | run against a named environment from the repo's .jevitate/environments.json (default: the Journey's recorded site) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fixture-identity <name=storageState>` | #243: a named identity fixture steps can authenticate as (`auth.identity`), separate from the mission's own session — e.g. mint an invite as the owner, run the mission cold (repeatable) | `[]` |  |  |  |
| `--fixtures <file>` | mission fixtures JSON {setup:[...], restore:[...]} (#140/#144): HTTP steps to an --allow origin, authenticated from --storage-state/--secret-field, run before the mission and restored after it — and around every replay. Outputs bind as ${setup.<name>} |  |  |  |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--guide <file>` | write a Markdown guide here (.md), screenshots in <name>.assets/ beside it |  |  |  |  |
| `--headed` | show the browser window (demo mode); also JEVITATE_HEADED=1. Default: headless. Needs a display |  |  |  |  |
| `--hook-timeout-ms <ms>` | timeout for each --before/--after hook (default 60000; the process group is killed) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--pace <ms>` | how long each step's caption shows before it acts (default 1500) |  |  |  |  |
| `--param <kv>` | param as key=value (repeatable) | `{}` |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--screenshots [mode|dir]` | masked screenshots + index.md: one per distinct screen (default), `steps` one per step; `screens:<dir>`/`steps:<dir>`/`<dir>` set the folder (default: next to the run's result); listed as screenshotPaths |  |  |  |  |
| `--secret-field <binding>` | a secret parameter from the environment, off the command line (repeatable): '<label\|testId\|id\|name>=<value>=env:<VAR>' matched on the recorded step that types it, e.g. 'label=Password=env:APP_PASSWORD', or 'param=<name>=env:<VAR>' for any secret parameter by name, a token in a navigate URL included. With --env/--base-url the environment's secretFields in ~/.jevitate/targets.json apply the same way; --param wins | `[]` |  |  |  |
| `--slow-mo <ms>` | slow every browser operation by this many ms (default 250 with --headed, else 0) |  |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to start the replay authenticated; must exist |  |  |  |  |
| `--video <file>` | write the demo video here (.webm) and its subtitles beside it (.vtt) |  |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

### journey find

```
jevitate journey find [options] <query>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `query` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |

### journey link

```
jevitate journey link [options] <id>
```

#523: link a Journey to a catalog job and/or persona (metadata.job / metadata.persona), or clear a link — an id the catalog does not have is refused (listing its ids); a draft entry may be linked and still needs a person's approval; on a promoted Journey the approval goes stale (#507). Never approves

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | deprecated: use --project <path> (same meaning); the project data dir holding personas.json and jobs.json (default: the repo's .jevitate/) |  |  |  |  |
| `--job <jobId>` | link this job (an id in the project's jobs.json) |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--persona <personaId>` | link this persona (an id in the project's personas.json) |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--unlink-job` | clear metadata.job |  |  |  |  |
| `--unlink-persona` | clear metadata.persona |  |  |  |  |

### journey lint

```
jevitate journey lint [options] <id>
```

report a Journey's weak assertions (writes without an asserted effect, visibility-only claims, nothing after the last write, …)

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--fix` | #487: stamp the step id of each anchor that references a step by number only, write the Journey (#507: on a promoted Journey its approval goes stale), and report what was fixed |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--sarif <file>` | also write a SARIF 2.1.0 log here |  |  |  |  |

### journey list

```
jevitate journey list [options]
```

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |

### journey migrate

```
jevitate journey migrate [options]
```

one-time repo rewrite, CLI only. #467: --step-ids mints a stable step id on every recorded step that has none (every Journey and recording in the project) and points anchors at them. #497: --labels REPLAYS the Journeys (the app must be running; side effects happen) and stores each step's visible label for the review sheet. Both change every promoted Journey's hash: re-approve them (journey review --stale). Never approves

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--base-url <origin>` | run against this origin (an ad-hoc environment; with --env, replaces its baseUrl) |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--dry-run` | report what would change, write nothing (with --labels the replay still runs) |  |  |  |  |
| `--env <name>` | run against a named environment from the repo's .jevitate/environments.json (default: the Journey's recorded site) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--id <id...>` | #497: with --labels, only these Journeys (default: every local Journey) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--labels` | #497: replay the Journeys and store each step's visible label (exclusive with --step-ids; needs the app running) |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--param <kv>` | #497: with --labels, a replay param as key=value (repeatable; each Journey gets only the ones it declares) | `{}` |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--secret-field <binding>` | with --labels: a secret parameter from the environment, off the command line (repeatable): '<label\|testId\|id\|name>=<value>=env:<VAR>' matched on the recorded step that types it, e.g. 'label=Password=env:APP_PASSWORD', or 'param=<name>=env:<VAR>' for any secret parameter by name, a token in a navigate URL included. With --env/--base-url the environment's secretFields in ~/.jevitate/targets.json apply the same way; --param wins | `[]` |  |  |  |
| `--step-ids` | mint missing step ids |  |  |  |  |
| `--storage-state <file>` | #497: with --labels, Playwright storageState JSON to start the replays authenticated; must exist |  |  |  |  |

### journey promote

```
jevitate journey promote [options] <id>
```

promote a local Journey (human-approval gate) so it becomes discoverable/runnable; shows its review sheet first and records the approval

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-findings <reason>` | #433: promote although pre-approval findings need an acknowledgment, recording the reason in approval.acceptedFindings |  |  |  |  |
| `--accept-unvetted <reason>` | #433: promote although its linked job/persona is not approved (unknown, draft or stale), recording the reason in approval.waivers |  |  |  |  |
| `--accept-weak <reason>` | #401: promote a Journey whose assertions cannot prove its outcome, recording the reason |  |  |  |  |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--full` | #496: show every detail section: catalog analysis, the full lint list, locator health, provenance, the full change diff |  |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--non-interactive-approval <reason>` | #437: approve without a terminal confirmation (a scripted setup), recorded as channel non-interactive (ci under a CI marker) with the reason — never as a person's; check --require-approvals fails it. A coding agent never uses this: it hands the approval to a person |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--proposal <pid>` | #453: accept this pending self-heal proposal (journey review shows it): the Journey is replaced by the proposed revision through every gate, bound to its proposedHash |  |  |  |  |
| `--real` | #434/#435: ask Jev (advisory; never blocks on its own) — readiness questions and catalog pair classifications, cached by content hash. Without a judgment key the Jev layer is skipped, the deterministic layer still runs; a conflicting/duplicate pair classification at or above the documented threshold then needs --accept-findings |  |  |  |  |
| `--reason <text>` | #453: why the proposal is rejected (recorded with the rejection) |  |  |  |  |
| `--reject-proposal <pid>` | #453: reject this pending self-heal proposal (needs --reason); the stored Journey is untouched |  |  |  |  |
| `--review-sheet <file>` | #432: the review sheet file you read (journey review --out); its content hash binds the approval like --reviewed-hash |  |  |  |  |
| `--reviewed-hash <hash>` | #432: the content hash of the review sheet you read; refused (E_JOURNEY_REVIEW_STALE) if the Journey changed since |  |  |  |  |

### journey publish

```
jevitate journey publish [options] <id>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--as <id>` | publish under a different id than the local one |  |  |  |  |
| `--declare-origin <origin>` | origin this Journey is authorized for (repeatable; default: derived from navigate steps) | `[]` |  |  |  |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--to <source>` | registered source name to publish into |  |  | yes |  |

### journey queue

```
jevitate journey queue [options] <id>
```

queue a call of a PROMOTED Journey for `jevitate mission run` to run (MCP queue_journey) — id, its content hash, non-secret params, env; never a secret value

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--base-url <origin>` | run against this origin (an ad-hoc environment; with --env, replaces its baseUrl) |  |  |  |  |
| `--dir <path>` | mission queue directory (default: ~/.jevitate/missions/queue — the queue `jevitate mcp` and `mission run` use) |  |  |  |  |
| `--env <name>` | run against a named environment from the repo's .jevitate/environments.json (default: the Journey's recorded site) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--no-done-check` | #800: the queued run skips the linked job's done check (as journey run --no-done-check); stored on the call |  |  |  |  |
| `--param <kv>` | a non-secret param as key=value (repeatable); a secret-named one is refused (E_SECRET_PARAM_IN_QUEUE): the run meets a secret with its secret mode | `{}` |  |  |  |
| `--require-done-check` | #800: the queued run exits 2 on an unverified job even under the advisory policy (as journey run --require-done-check); stored on the call |  |  |  |  |

### journey readiness

```
jevitate journey readiness [options] <id>
```

report a Journey's (or a linked pair's) technical readiness: static checks, and with --mode replay/prove a baseline replay and fresh mutation proofs

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--after <cmd>` | operator shell hook run after the mission and every replay (needs --allow-shell-hooks) |  |  |  |  |
| `--allow-shell-hooks` | opt in to running --before/--after (operator commands; never model-chosen) | `false` |  |  |  |
| `--base-url <origin>` | run against this origin (an ad-hoc environment; with --env, replaces its baseUrl) |  |  |  |  |
| `--before <cmd>` | operator shell hook run before the mission and every replay (needs --allow-shell-hooks); may print {vars, secret} |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--env <name>` | run against a named environment from the repo's .jevitate/environments.json (default: the Journey's recorded site) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fixture-identity <name=storageState>` | #243: a named identity fixture steps can authenticate as (`auth.identity`), separate from the mission's own session — e.g. mint an invite as the owner, run the mission cold (repeatable) | `[]` |  |  |  |
| `--fixtures <file>` | mission fixtures JSON {setup:[...], restore:[...]} (#140/#144): HTTP steps to an --allow origin, authenticated from --storage-state/--secret-field, run before the mission and restored after it — and around every replay. Outputs bind as ${setup.<name>} |  |  |  |  |
| `--hook-timeout-ms <ms>` | timeout for each --before/--after hook (default 60000; the process group is killed) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--mode <mode>` | report (static only) \| replay (baseline run/chain) \| prove (replay + verify --mutate) | `report` |  |  |  |
| `--param <kv>` | param as key=value (repeatable; required ones are refused by name before any browser) | `{}` |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--requests <file>` | JSON Lines file of approved requests (required for a pair's replay/prove, as journey chain) |  |  |  |  |
| `--secret-field <binding>` | a secret parameter from the environment, off the command line (repeatable): '<label\|testId\|id\|name>=<value>=env:<VAR>' matched on the recorded step that types it, e.g. 'label=Password=env:APP_PASSWORD', or 'param=<name>=env:<VAR>' for any secret parameter by name, a token in a navigate URL included. With --env/--base-url the environment's secretFields in ~/.jevitate/targets.json apply the same way; --param wins | `[]` |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to start each replay authenticated (as journey run) |  |  |  |  |
| `--with <toId>` | a linked pair: <id> produces, <toId> consumes (#582 handoff is checked) |  |  |  |  |

### journey review

```
jevitate journey review [options] [id]
```

a human-readable review sheet for promotion sign-off: summary, steps, side effects, inputs (names only), proof, change since last approval, content hash. #467: --stale (no id) lists every promoted Journey whose approval is stale, labelling step-id-only changes

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | no |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--base-url <url>` | M5: judge the mutation proof's freshness for this origin, as `journey verify --base-url` ran it; default: the Journey's recorded site |  |  |  |  |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--env <name>` | M5: judge the mutation proof's freshness for this environment's target (environments.json), as `journey verify --env` ran it; default: the Journey's recorded site |  |  |  |  |
| `--full` | #496: show every detail section: catalog analysis, the full lint list, locator health, provenance, the full change diff |  |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope (the schema-checked sheet) |  |  |  |  |
| `--markdown` | render the sheet as Markdown |  |  |  |  |
| `--out <file>` | write the sheet (JSON with --json, Markdown with --markdown, else text) to this file |  |  |  |  |
| `--pre-approval` | read-only native candidate and pending owner actions; requires --json; never grants approval |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--readiness` | #434: add the Readiness section — deterministic checks with INCOSE GtWR rule findings, and (with --real and a judgment key) advisory Jev questions with probabilities |  |  |  |  |
| `--real` | #434/#435: ask Jev (advisory; never blocks on its own) — readiness questions and catalog pair classifications, cached by content hash. Without a judgment key the Jev layer is skipped, the deterministic layer still runs |  |  |  |  |
| `--stale` | #467: instead of one sheet, list every promoted Journey whose approval is stale (needs re-approval), labelling the ones whose only change is minted step ids |  |  |  |  |
| `--strict` | #523: exit 1 (defects) when the sheet has any ⚠ attention item, and run the code-only readiness link checks (missing job / persona) even without --readiness; advisory ○ items and Jev never fail it. With --json the envelope also carries strict: { passed, warnings } |  |  |  |  |

### journey run

```
jevitate journey run [options] <id>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--action-deltas` | opt-in (#303): record what each replayed step changed on the page (redacted, a code verdict per step) and compare it with the delta its Recording stored — returned as actionDeltas |  |  |  |  |
| `--after <cmd>` | operator shell hook run after the mission and every replay (needs --allow-shell-hooks) |  |  |  |  |
| `--allow <origin>` | an extra origin the replay may reach, e.g. the API of a split-origin app (repeatable; added to the recorded site, the environment's origins and the Journey's metadata.allowedOrigins) | `[]` |  |  |  |
| `--allow-shell-hooks` | opt in to running --before/--after (operator commands; never model-chosen) | `false` |  |  |  |
| `--base-url <origin>` | run against this origin (an ad-hoc environment; with --env, replaces its baseUrl) |  |  |  |  |
| `--before <cmd>` | operator shell hook run before the mission and every replay (needs --allow-shell-hooks); may print {vars, secret} |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--change-note <text>` | #453: a change note that explains a break (e.g. 'renamed "Create New" to "Create"'; repeatable) — needs --self-heal hybrid\|full | `[]` |  |  |  |
| `--changes <range>` | #453: the git range that explains a break (e.g. HEAD~1..HEAD, main...HEAD; read-only, in the journeys dir's repo) — needs --self-heal hybrid\|full |  |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--env <name>` | run against a named environment from the repo's .jevitate/environments.json (default: the Journey's recorded site) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fake-ai` | use deterministic fake gateways for self-heal (pipeline smoke only) | `false` |  |  |  |
| `--fixture-identity <name=storageState>` | #243: a named identity fixture steps can authenticate as (`auth.identity`), separate from the mission's own session — e.g. mint an invite as the owner, run the mission cold (repeatable) | `[]` |  |  |  |
| `--fixtures <file>` | mission fixtures JSON {setup:[...], restore:[...]} (#140/#144): HTTP steps to an --allow origin, authenticated from --storage-state/--secret-field, run before the mission and restored after it — and around every replay. Outputs bind as ${setup.<name>} |  |  |  |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--headed` | show the browser window (demo mode); also JEVITATE_HEADED=1. Default: headless. Needs a display — else use --record-video |  |  |  |  |
| `--heal-max-attempts <n>` | #453: candidates tried per broken step (default 2) |  |  |  |  |
| `--heal-max-model-calls <n>` | #453: model calls per broken step (default 6) |  |  |  |  |
| `--heal-max-ms <ms>` | #453: healing time per broken step in ms (default 60000) |  |  |  |  |
| `--heal-max-run-attempts <n>` | #453: candidates tried in the whole run (default 4) |  |  |  |  |
| `--heal-max-run-ms <ms>` | #453: healing time in the whole run in ms (default 180000) |  |  |  |  |
| `--hook-timeout-ms <ms>` | timeout for each --before/--after hook (default 60000; the process group is killed) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--no-done-check` | #800: skip the linked job's done check (two fresh-session readings, before step 1 and after the end state); the job reads unverified (basis no-check), which exits 2 unless project.json doneCheckPolicy is advisory |  |  |  |  |
| `--param <kv>` | param as key=value (repeatable); a secret one is on the command line: use --secret-field | `{}` |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--real` | use live Jev + OpenRouter gateways for self-heal (requires keys) | `false` |  |  |  |
| `--record-video [dir]` | record a video of each browser context (works headless too); default: next to the run's result; listed as videoPaths |  |  |  |  |
| `--require-done-check` | #800: an unverified job (no done check, or one already true) exits 2 even when project.json doneCheckPolicy is advisory |  |  |  |  |
| `--retry` | #795: this run retries an earlier attempt: the job's done check is read first, in a fresh session, and a job that already reads true is not run again (E_RECONCILE_ALREADY_DONE, exit 2; an unreadable check is E_RECONCILE_UNREADABLE, exit 2) |  |  |  |  |
| `--screenshots [mode|dir]` | masked screenshots + index.md: one per distinct screen (default), `steps` one per step; `screens:<dir>`/`steps:<dir>`/`<dir>` set the folder (default: next to the run's result); listed as screenshotPaths |  |  |  |  |
| `--secret-field <binding>` | a secret parameter from the environment, off the command line (repeatable): '<label\|testId\|id\|name>=<value>=env:<VAR>' matched on the recorded step that types it, e.g. 'label=Password=env:APP_PASSWORD', or 'param=<name>=env:<VAR>' for any secret parameter by name, a token in a navigate URL included. With --env/--base-url the environment's secretFields in ~/.jevitate/targets.json apply the same way; --param wins | `[]` |  |  |  |
| `--secret-mode <mode>` | 0.30.0: how a handback step (or a secret nobody supplied) is met on an automation-mode target: auto (the target's targets.json secretFields type it on its own origin, else the run holds for a person: jevitate inbox resume <holdId> opens it headed) \| vault-autofill (the binding, or refuse E_SECRET_MODE_UNAVAILABLE) \| visible-handback (always hold for a person) \| fail-closed (never wait: quarantine at the step). A test-mode target never waits: E_HUMAN_STEP_IN_TEST_MODE | `auto` | `auto`, `fail-closed`, `vault-autofill`, `visible-handback` |  |  |
| `--self-heal <mode>` | self-heal policy mode: fail-closed \| hybrid \| full (#453: hybrid/full need --changes and/or --change-note; a heal is proposed for review, exit 5 — never a pass) | `fail-closed` |  |  |  |
| `--slow-mo <ms>` | slow every browser operation by this many ms (default 250 with --headed, else 0) |  |  |  |  |
| `--step-response-timeout <ms>` | #486: how long a step's responseStatus check waits for a matching request that was sent but has no response yet, e.g. a cold start after a deploy (default 15000). A late 2xx is an advisory slow-step finding (slowSteps), not a quarantine; a non-2xx, or no response within the bound, fails. A step's own responseTimeoutMs overrides it; at most 300000 |  |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to start the session authenticated (#118: required when the journey declares metadata.requiresAuth); must exist |  |  |  |  |
| `--tag <key=value>` | run metadata tag stored in the result, its envelope and the run index (repeatable; key [A-Za-z0-9_.-]; never a secret) | `[]` |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

### journey shorten

```
jevitate journey shorten [options] <id>
```

authoring time: search for a shorter path to the same job by removing steps (no model); every candidate is a full replay with the fixtures reset around it, decided only by the job's done check in a fresh context; never drops a confirm/agree/accept click. Writes an UNPROMOTED draft and reports the shortest found within budget

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--after <cmd>` | operator shell hook run after the mission and every replay (needs --allow-shell-hooks) |  |  |  |  |
| `--allow <origin>` | an extra origin the replay may reach, e.g. the API of a split-origin app (repeatable; added to the recorded site, the environment's origins and the Journey's metadata.allowedOrigins) | `[]` |  |  |  |
| `--allow-shell-hooks` | opt in to running --before/--after (operator commands; never model-chosen) | `false` |  |  |  |
| `--base-url <origin>` | run against this origin (an ad-hoc environment; with --env, replaces its baseUrl) |  |  |  |  |
| `--before <cmd>` | operator shell hook run before the mission and every replay (needs --allow-shell-hooks); may print {vars, secret} |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--budget <n>` | replays the search may spend, the recorded path's included (default 30) |  |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--env <name>` | run against a named environment from the repo's .jevitate/environments.json (default: the Journey's recorded site) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fixture-identity <name=storageState>` | #243: a named identity fixture steps can authenticate as (`auth.identity`), separate from the mission's own session — e.g. mint an invite as the owner, run the mission cold (repeatable) | `[]` |  |  |  |
| `--fixtures <file>` | mission fixtures JSON {setup:[...], restore:[...]} (#140/#144): HTTP steps to an --allow origin, authenticated from --storage-state/--secret-field, run before the mission and restored after it — and around every replay. Outputs bind as ${setup.<name>} |  |  |  |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--hook-timeout-ms <ms>` | timeout for each --before/--after hook (default 60000; the process group is killed) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--job <jobId>` | the catalog job (.jevitate/jobs.json) whose done check decides every candidate |  |  | yes |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--out-id <id>` | the draft Journey's id (default <id>-shortest; refused when it exists) |  |  |  |  |
| `--param <kv>` | param as key=value (repeatable) | `{}` |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--secret-field <binding>` | a secret parameter from the environment, off the command line (repeatable): '<label\|testId\|id\|name>=<value>=env:<VAR>' matched on the recorded step that types it, e.g. 'label=Password=env:APP_PASSWORD', or 'param=<name>=env:<VAR>' for any secret parameter by name, a token in a navigate URL included. With --env/--base-url the environment's secretFields in ~/.jevitate/targets.json apply the same way; --param wins | `[]` |  |  |  |
| `--step-response-timeout <ms>` | #486: how long a step's responseStatus check waits for a matching request that was sent but has no response yet (default 15000; a step's own responseTimeoutMs overrides it; at most 300000), as journey run |  |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to start each replay (and each done-check reading) authenticated (default: the environment's session) |  |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

### journey verify

```
jevitate journey verify [options] <id>
```

preview or prove that each Journey assertion fails when its outcome is absent

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--after <cmd>` | operator shell hook run after the mission and every replay (needs --allow-shell-hooks) |  |  |  |  |
| `--allow <origin>` | an extra origin the replay may reach, e.g. the API of a split-origin app (repeatable; added to the recorded site, the environment's origins and the Journey's metadata.allowedOrigins) | `[]` |  |  |  |
| `--allow-shell-hooks` | opt in to running --before/--after (operator commands; never model-chosen) | `false` |  |  |  |
| `--app-version <label>` | the app's release label the proof runs against, bound into its receipt (1-64 of [A-Za-z0-9._+-]); also JEVITATE_APP_VERSION. A reader that sets another reads the proof stale |  |  |  |  |
| `--base-url <origin>` | run against this origin (an ad-hoc environment; with --env, replaces its baseUrl) |  |  |  |  |
| `--before <cmd>` | operator shell hook run before the mission and every replay (needs --allow-shell-hooks); may print {vars, secret} |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--dir <path>` | deprecated: use --journeys-dir <path> (same meaning); default: the repo's .jevitate/journeys, outside a repo ~/.jevitate/journeys |  |  |  |  |
| `--env <name>` | run against a named environment from the repo's .jevitate/environments.json (default: the Journey's recorded site) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fixture-identity <name=storageState>` | #243: a named identity fixture steps can authenticate as (`auth.identity`), separate from the mission's own session — e.g. mint an invite as the owner, run the mission cold (repeatable) | `[]` |  |  |  |
| `--fixtures <file>` | mission fixtures JSON {setup:[...], restore:[...]} (#140/#144): HTTP steps to an --allow origin, authenticated from --storage-state/--secret-field, run before the mission and restored after it — and around every replay. Outputs bind as ${setup.<name>} |  |  |  |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--hook-timeout-ms <ms>` | timeout for each --before/--after hook (default 60000; the process group is killed) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--mutate` | run the mutation proof |  |  |  |  |
| `--param <kv>` | param as key=value (repeatable) | `{}` |  |  |  |
| `--plan` | print the static mutation/assertion plan without opening a browser |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--resume` | with --mutate: continue an interrupted proof of the same Journey and configuration, or one that ended inconclusive on errored replays, reusing finished pairs after the base replay passes again and running errored pairs again; any mismatch, a damaged or over-24h checkpoint, or a live verifier is refused and never starts over |  |  |  |  |
| `--secret-field <binding>` | a secret parameter from the environment, off the command line (repeatable): '<label\|testId\|id\|name>=<value>=env:<VAR>' matched on the recorded step that types it, e.g. 'label=Password=env:APP_PASSWORD', or 'param=<name>=env:<VAR>' for any secret parameter by name, a token in a navigate URL included. With --env/--base-url the environment's secretFields in ~/.jevitate/targets.json apply the same way; --param wins | `[]` |  |  |  |
| `--status` | read a proof's durable progress and whether its verifier is live, exited or stale; no browser, no hook, nothing of the app's |  |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to start each replay authenticated (as journey run) |  |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

### journey waive-proof

```
jevitate journey waive-proof [options] <id>
```

record a person's reasoned waiver of one fresh inconclusive mutation attempt (interactive terminal only)

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--reason <text>` | why this exact inconclusive attempt is acceptable; stored beside the Journey |  |  | yes |  |

## ledger

```
jevitate ledger [command]
```

keep each finding's repro material by fingerprint, so verify-fix works long after the run's output is gone

### ledger add

```
jevitate ledger add [options] <result> <fingerprint>
```

store a finding's redacted repro material (never a session or storage state) in the committed ledger

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `result` | the mission's <stem>.result.json that contains the finding | yes |  |  |
| `fingerprint` | the defect/hang fingerprint | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | regressions directory; the ledger is its ledger/ subdirectory (default: the repo's .jevitate/regressions) |  |  |  |  |
| `--json` | emit a JSON envelope (default: a human summary) |  |  |  |  |
| `--secret <value>` | refuse the entry if its material contains this value (repeatable) | `[]` |  |  |  |
| `--ticket <id>` | the tracker ticket the finding was filed as |  |  |  |  |

### ledger list

```
jevitate ledger list [options]
```

list the ledger's entries (fingerprint, kind, title, ticket, when added)

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | regressions directory; the ledger is its ledger/ subdirectory (default: the repo's .jevitate/regressions) |  |  |  |  |
| `--json` | emit a JSON envelope (default: a human summary) |  |  |  |  |

### ledger verify

```
jevitate ledger verify [options] [fingerprints...]
```

re-check every ledger entry (or the named ones) with verify-fix, from the ledger alone

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `fingerprints...` | only these entries (default: every entry) | no |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--allow-log-cmd` | re-checking a server-log entry whose source is cmd:<command> needs this too | `false` |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--dir <path>` | regressions directory; the ledger is its ledger/ subdirectory (default: the repo's .jevitate/regressions) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--json` | emit a JSON envelope (default: a human summary) |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--replays <n>` | fresh-context replays per entry that confirm a fix (default 3) |  |  |  |  |
| `--storage-state <file>` | the session to replay an authenticated target with (entries never store one) |  |  |  |  |
| `--ticket <id>` | only the entries filed as this ticket |  |  |  |  |

## load

```
jevitate load [command]
```

run a promoted Journey as a load test

### load run

```
jevitate load run [options] <journeyId>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `journeyId` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--authorized-origin <origin>` | allowed load-test target origin (repeatable) — required, fails closed if omitted | `[]` |  |  |  |
| `--base-url <origin>` | run against this origin (an ad-hoc environment; with --env, replaces its baseUrl) |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--concurrency <n>` | pool size | `1` |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--dir <path>` | journeys directory (default: the repo's .jevitate/journeys; outside a repo ~/.jevitate/journeys) |  |  |  |  |
| `--env <name>` | run against a named environment from the repo's .jevitate/environments.json (default: the Journey's recorded site) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--iterations <n>` | iterations per actor | `1` |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--param <kv>` | param as key=value (repeatable) | `{}` |  |  |  |
| `--secret-field <binding>` | a secret parameter from the environment, off the command line (repeatable): '<label\|testId\|id\|name>=<value>=env:<VAR>' matched on the recorded step that types it, e.g. 'label=Password=env:APP_PASSWORD', or 'param=<name>=env:<VAR>' for any secret parameter by name, a token in a navigate URL included. With --env/--base-url the environment's secretFields in ~/.jevitate/targets.json apply the same way; --param wins | `[]` |  |  |  |
| `--seed <n>` | master RNG seed | `1` |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to start every actor's session authenticated (#118: required when the journey declares metadata.requiresAuth); must exist |  |  |  |  |
| `--tag <key=value>` | run metadata tag stored in the result, its envelope and the run index (repeatable; key [A-Za-z0-9_.-]; never a secret) | `[]` |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

## locator-health

```
jevitate locator-health [options]
```

#470: read-only locator health — per step, the selector rung its target resolves by and whether it meets the project's test-id convention (testIdAttributes in project config; default data-testid, data-test; data-tflow-id never counts). Every promoted Journey, one Journey (--journey) or one run (--run). Advisory: never gates

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--baseline <file>` | a previous locator-health --json output (or a run result.json) to report the trend against: steps improved / regressed |  |  |  |  |
| `--dir <path>` | journeys directory (default: the repo's .jevitate/journeys; outside a repo ~/.jevitate/journeys) |  |  |  |  |
| `--journey <id>` | only this Journey |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--run <result.json>` | the steps of this run result instead of the stored Journeys |  |  |  |  |

## login

```
jevitate login [options]
```

#427: sign in as a persona with credentials from environment variables and save its Playwright storage state (mode 0600) — the session `explore --storage-state/--persona` starts from. Credentials are never accepted as values, never printed or recorded

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--allow <origin>` | an origin credentials may be typed into (repeatable; default: the sign-in page's own) — e.g. an SSO provider | `[]` |  |  |  |
| `--api <url>` | #449: sign in through this HTTP endpoint instead of a form: the credentials are POSTed as JSON (must be an authorized origin; redirects are never followed) |  |  |  |  |
| `--api-password-key <key>` | with --api: the JSON body key the password is sent under (default password) |  |  |  |  |
| `--api-user-key <key>` | with --api: the JSON body key the username is sent under (default username) |  |  |  |  |
| `--auth-check <check>` | with --api: how --verify-url proves the session: off \| auto \| urlExcludes:<text> \| selector:<css> (default auto) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--organization-field <field>` | #741: the organization selection control: its label, else a CSS selector (default: a control labelled organization/workspace/tenant/account, else a chooser card) |  |  |  |  |
| `--password-env <VAR>` | environment variable holding the password (its NAME — the value is read from the environment) |  |  |  |  |
| `--password-field <field>` | the password field: its label, else a CSS selector (default: the visible password input) |  |  |  |  |
| `--persona <name>` | the persona being signed in (names it in the result); with a declared persona (--personas or .jevitate/personas.json) its login parameters and storage state path are the defaults |  |  |  |  |
| `--personas <file>` | personas JSON to read --persona's login parameters from (default: the project's .jevitate/personas.json) |  |  |  |  |
| `--role-field <field>` | #741: the role selection control: its label, else a CSS selector (default: a control labelled role, else a chooser card) |  |  |  |  |
| `--save <file>` | where to write the storage state (parent directory created; mode 0600; never inside a repo's .jevitate/) |  |  |  |  |
| `--storage <where>` | with --token-path: local (the only choice — a Playwright storage state has no sessionStorage) |  |  |  |  |
| `--storage-key <key>` | with --token-path: the localStorage key the token is written under (default: the path's last segment) |  |  |  |  |
| `--submit <name>` | the submit button's accessible name (default: the form's submit button, else Enter) |  |  |  |  |
| `--success <check>` | how a successful sign-in is recognised: urlIncludes:<text> \| selector:<css> \| text:<text> (default: the page leaves the sign-in form — no login-like URL, no password field) |  |  |  |  |
| `--timeout <seconds>` | how long each step of the sign-in may take (default 30) |  |  |  |  |
| `--token-path <path>` | with --api: a dotted path into the JSON response whose value is the session token (e.g. token, data.accessToken); without it the response's cookies are the session |  |  |  |  |
| `--url <loginUrl>` | the sign-in page (must be an authorized origin: its own, or --allow) |  |  |  |  |
| `--user-env <VAR>` | environment variable holding the username (its NAME — the value is read from the environment) |  |  |  |  |
| `--user-field <field>` | the username field: its label, else a CSS selector (default: found by autocomplete/type/name) |  |  |  |  |
| `--verify-url <url>` | with --api: the app page the new session is proven on, and whose origin receives the token (default: the endpoint's origin root) |  |  |  |  |

## logs

```
jevitate logs [command]
```

run output under .jevitate/logs (dated; pruned by retention)

### logs prune

```
jevitate logs prune [options]
```

delete runs older than the retention TTL, always keeping the newest runs (config.json logs.ttlDays / logs.keepLatest; defaults 14 and 50)

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <dir>` | logs root to prune (default: the project's .jevitate/logs, else ~/.jevitate/logs) |  |  |  |  |
| `--dry-run` | list what would be deleted, deleting nothing |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |

### logs triage

```
jevitate logs triage [options]
```

#313: re-triage a finished run's signals (<run>.signals.jsonl, written by explore --log-triage): attach to each defect only the lines that relate to it (defects[].relatedLogs) — the lines correlated to its request, then, with --real, the window lines Jev scores relevant (else its error/warning lines). Rewrites the result

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--fake-ai` | no model: keep the correlated lines and the window's error/warning lines (code only) | `false` |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--real` | score relevance with the live Jev gateway (requires keys; log text goes to the judgment model, redacted) | `false` |  |  |  |
| `--result <path>` | the run's <run>.result.json (its <run>.signals.jsonl must sit next to it) |  |  | yes |  |
| `--secret <value|env:VAR>` | a value to keep out of the judgment payload (repeatable; env:VAR reads it from the environment) | `[]` |  |  |  |
| `--threshold <p>` | Jev relevance probability at or above which a line is kept (default 0.5) |  |  |  |  |

## mcp

```
jevitate mcp [options]
```

start an MCP stdio server exposing only the allowlisted Jevitate tools

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | journeys directory (default: the repo's .jevitate/journeys; outside a repo ~/.jevitate/journeys) |  |  |  |  |
| `--print-config <harness>` | print the config snippet to register `jevitate mcp` in a harness (claude \| cursor \| codex \| json) and exit — prints only, writes nothing |  |  |  |  |

## mission

```
jevitate mission [command]
```

manage exploration mission targets and drain the mission queue

### mission queue

```
jevitate mission queue [options] <target>
```

enqueue an exploration mission against a PROMOTED target — only queues; `mission run` drains (MCP queue_exploration)

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `target` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--dir <path>` | mission queue directory (default: ~/.jevitate/missions/queue — the queue `jevitate mcp` and `mission run` use) |  |  |  |  |
| `--evidence-video` | per defect: a captioned evidence clip of its minimal repro + before/at screenshots (defects[].evidence) |  |  |  |  |
| `--feature <name>` | feature: the capability to test (goal-based: the objective) |  |  |  |  |
| `--goal <text>` | goal-based: the objective (exactly one of --goal/--feature/--route) |  |  |  |  |
| `--invariants <file>` | app-declared invariants JSON file (the `explore --invariants` format; probes GET/HEAD on the target's origins; no authFrom.secret) |  |  |  |  |
| `--job <id>` | goal-based with --goal (#800): the catalog job (.jevitate/jobs.json) whose done check verifies the run, read in fresh contexts before the run and after each proposed done (`explore --job`) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-actions <n>` | budget: max actions (bounded by the queue's ceiling) |  |  |  |  |
| `--max-candidates <n>` | budget: max candidates |  |  |  |  |
| `--max-decisions <n>` | budget: max decisions |  |  |  |  |
| `--min-actions <n>` | goal-based (#424): the minimum actions before the model may conclude (capped by the budget; `explore --min-actions`) |  |  |  |  |
| `--min-distinct-states <n>` | goal-based (#424): the minimum distinct page states before the model may conclude (`explore --min-distinct-states`) |  |  |  |  |
| `--persona <name>` | run as this persona: its session in ~/.jevitate/targets.json (personas) for the target's origin — a name, never a path |  |  |  |  |
| `--record-video` | record a video of the run (headless too), written next to its result; listed as videoPaths |  |  |  |  |
| `--require-done-check` | goal-based with --goal (#800): an unverified job (no done check, or one already true) exits 2 even when project.json doneCheckPolicy is advisory |  |  |  |  |
| `--route <glob>` | coverage/exploratory/adversarial/feature: an in-scope route glob, e.g. /thread/** (goal-based: the objective) |  |  |  |  |
| `--screenshots [mode]` | masked screenshots + index.md next to the result: screens (default, one per distinct screen) \| steps (one per step) |  |  |  |  |
| `--strategy <strategy>` | goal-based \| coverage \| exploratory \| adversarial \| feature (required) |  | `goal-based`, `coverage`, `exploratory`, `adversarial`, `feature` |  |  |
| `--success <spec>` | goal-based: the independent success check (required there), e.g. urlIncludes:/done — the `explore --success` page-check forms |  |  |  |  |
| `--targets-dir <path>` | mission targets directory (default: ~/.jevitate/missions/targets) |  |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

### mission result

```
jevitate mission result [options] <id>
```

a mission's status and typed result, by result id or queued missionId, or a queued Journey call's record by callId (MCP get_mission_result); exits with its contract code

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | mission queue directory (default: ~/.jevitate/missions/queue — the queue `jevitate mcp` and `mission run` use) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--results-dir <path>` | read the result file from this directory only (default: where `mission run` writes — .jevitate/logs/<date>, then ~/.jevitate) |  |  |  |  |

### mission run

```
jevitate mission run [options]
```

run queued missions (queue_exploration) through their strategy's runner, then queued Journey calls (queue_journey / journey queue) as run_journey runs them; get_mission_result {id: missionId} then reads a mission's result

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--dir <path>` | mission queue directory (default: ~/.jevitate/missions/queue) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fake-ai` | use deterministic fake gateways (pipeline smoke only) | `false` |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--interval <ms>` | --watch poll interval in ms (default 5000) | `5000` |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--once` | drain the missions queued now, then exit (default) |  |  |  |  |
| `--out <dir>` | where results are written (default: .jevitate/logs/<date> in the project, else ~/.jevitate/logs/<date> — where `jevitate mcp` reads them) |  |  |  |  |
| `--real` | use live Jev + OpenRouter gateways for model-driven missions (requires keys) | `false` |  |  |  |
| `--tag <key=value>` | run metadata tag stored in the result, its envelope and the run index (repeatable; key [A-Za-z0-9_.-]; never a secret) | `[]` |  |  |  |
| `--targets-dir <path>` | mission targets directory (default: ~/.jevitate/missions/targets) |  |  |  |  |
| `--watch` | keep draining: poll the queue every --interval ms until interrupted |  |  |  |  |

### mission target

```
jevitate mission target [command]
```

#### mission target add

```
jevitate mission target add [options] <id>
```

register an exploration mission target (UNPROMOTED — not usable by queue_exploration until promoted)

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--api-origin <origin>` | a further origin the app talks to, e.g. its API on another origin (repeatable) — the queued-mission analogue of a second `explore --allow` | `[]` |  |  |  |
| `--authorized-origin <origin>` | the target's app origin (a bare http(s) origin); --base-url must be on it |  |  |  |  |
| `--base-url <url>` | the base URL a mission starts navigation from |  |  |  |  |
| `--description <text>` | optional human-readable description |  |  |  |  |
| `--dir <path>` | mission targets directory (default: ~/.jevitate/missions/targets) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--name <name>` | human-readable target name |  |  |  |  |
| `--save-storage-state [file]` | #175: write the rotated session back after each queued mission — to --storage-state (no value) or to <file>; for rotating refresh tokens |  |  |  |  |
| `--secret-field <spec>` | #175: '<label\|testId\|type\|id\|name>=<value>=env:<VAR>' typed by queued goal missions (repeatable); the value is read from the environment at run time |  |  |  |  |
| `--storage-state <file>` | #175: Playwright storageState JSON queued missions on this target start from (must exist; wins over targets.json) |  |  |  |  |

#### mission target list

```
jevitate mission target list [options]
```

list ALL mission targets (promoted and unpromoted) — a local/dev-facing listing

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | mission targets directory (default: ~/.jevitate/missions/targets) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |

#### mission target promote

```
jevitate mission target promote [options] <id>
```

promote a registered target so queue_exploration can resolve it

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | mission targets directory (default: ~/.jevitate/missions/targets) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |

#### mission target update

```
jevitate mission target update [options] <id>
```

set a registered target's operator-declared auth for queued missions (#175); keeps its promotion state

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--clear-auth` | drop the target's storage state, save-back and secret fields first |  |  |  |  |
| `--dir <path>` | mission targets directory (default: ~/.jevitate/missions/targets) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--save-storage-state [file]` | #175: write the rotated session back after each queued mission — to --storage-state (no value) or to <file>; for rotating refresh tokens |  |  |  |  |
| `--secret-field <spec>` | #175: '<label\|testId\|type\|id\|name>=<value>=env:<VAR>' typed by queued goal missions (repeatable); the value is read from the environment at run time |  |  |  |  |
| `--storage-state <file>` | #175: Playwright storageState JSON queued missions on this target start from (must exist; wins over targets.json) |  |  |  |  |

## persona

```
jevitate persona [command]
```

#433: catalog personas (.jevitate/personas.json) — review a persona's sheet, approve it (a person's sign-off, bound to its content hash)

### persona approve

```
jevitate persona approve [options] <id>
```

approve a persona (a person's sign-off; CLI only, never an MCP tool): shows its review sheet, runs the pre-approval findings, then records {contentHash, at} in personas.json. Editing it later makes it — and its Journeys — "needs re-review"

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-findings <reason>` | approve although pre-approval findings need an acknowledgment, recording the reason with the approval |  |  |  |  |
| `--dir <path>` | deprecated: use --project <path> (same meaning); the project data dir holding personas.json and jobs.json (default: the repo's .jevitate/) |  |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--non-interactive-approval <reason>` | #437: approve without a terminal confirmation (a scripted setup), recorded as channel non-interactive (ci under a CI marker) with the reason — never as a person's; check --require-approvals fails it. A coding agent never uses this |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--real` | #434/#435: ask Jev (advisory; never blocks on its own) — readiness questions and catalog pair classifications, cached by content hash. Without a judgment key the Jev layer is skipped, the deterministic layer still runs; a conflicting/duplicate pair classification at or above the documented threshold then needs --accept-findings |  |  |  |  |
| `--reviewed-hash <hash>` | the content hash of the review sheet you read; refused (E_CATALOG_REVIEW_STALE) if the persona changed since |  |  |  |  |

### persona review

```
jevitate persona review [options] <id>
```

a persona's review sheet: who it is, the jobs it serves, the Journeys linked to it, its approval state (stale = needs re-review), the pre-approval findings, its content hash

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | deprecated: use --project <path> (same meaning); the project data dir holding personas.json and jobs.json (default: the repo's .jevitate/) |  |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit a JSON envelope (the schema-checked sheet) |  |  |  |  |
| `--markdown` | render the sheet as Markdown |  |  |  |  |
| `--out <file>` | write the sheet (JSON with --json, Markdown with --markdown, else text) to this file |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
| `--readiness` | #434: add the Readiness section — deterministic checks with INCOSE GtWR rule findings, and (with --real and a judgment key) advisory Jev questions with probabilities |  |  |  |  |
| `--real` | #434/#435: ask Jev (advisory; never blocks on its own) — readiness questions and catalog pair classifications, cached by content hash. Without a judgment key the Jev layer is skipped, the deterministic layer still runs |  |  |  |  |

## profile

```
jevitate profile [command]
```

manage jevitate profiles (isolated credential/data sets)

### profile create

```
jevitate profile create [options] <name>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `name` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--json` | emit a JSON envelope |  |  |  |  |

### profile status

```
jevitate profile status [options] <name>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `name` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--json` | emit a JSON envelope |  |  |  |  |

## publish

```
jevitate publish [command]
```

#464: publish this project's catalog to a connected service

### publish journeeze

```
jevitate publish journeeze [options]
```

#464: export the catalog bundle and upload it to the connected Journeeze product (key from jevitate's secret store, or JOURNEEZE_UPLOAD_KEY in CI — never an argument), then wait for it to be imported or refused. Never approves

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--dir <path>` | the project data dir holding personas.json and jobs.json (default: the repo's .jevitate/); its journeys/ are the Journeys |  |  |  |  |
| `--dry-run` | export and validate the bundle and resolve the connection, but send nothing |  |  |  |  |
| `--json` | emit a JSON envelope (never contains the key) |  |  |  |  |
| `--product-name <name>` | the bundle's product.name (default: the connected Journeeze product's name) |  |  |  |  |

### publish journeeze-ax-bridge

```
jevitate publish journeeze-ax-bridge
```

Bridge host-configured Journeeze AX pilot tools to MCP stdio

### publish journeeze-help

```
jevitate publish journeeze-help [options]
```

Read published guidance from a configured Journeeze project and site

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--journey <uuid>` | read the instructions of one published guide |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--project <uuid>` | Journeeze project ID |  |  | yes |  |
| `--query <text>` | filter published guides by title or goal |  |  |  |  |
| `--site <uuid>` | Journeeze site ID |  |  | yes |  |

### publish journeeze-observations

```
jevitate publish journeeze-observations [options] <file>
```

Send AX observations or a saved journey run to the host-configured Journeeze MCP endpoint

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `file` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--job <id>` | catalog job for run evidence |  |  |  |  |
| `--journey <id>` | catalog journey for run evidence |  |  |  |  |
| `--journey-hash <hash>` | exact approved journey content hash for run evidence |  |  |  |  |
| `--local-product <id>` | product ID in the source evidence |  |  | yes |  |
| `--local-tenant <id>` | tenant ID in the source evidence |  |  | yes |  |
| `--outcome <id>` | catalog outcome for run evidence |  |  |  |  |
| `--project <uuid>` | Journeeze project ID |  |  | yes |  |
| `--run-evidence` | derive observations from a saved Jevitate run evidence file |  |  |  |  |
| `--source-kind <kind>` | explicit real or synthetic cohort for run evidence |  |  |  |  |
| `--tenant <uuid>` | Journeeze tenant ID |  |  | yes |  |

### publish journeeze-replay-work

```
jevitate publish journeeze-replay-work [options] <fixture-id>
```

Replay a host-authorized saved Journeeze Work read and verify its state independently

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `fixture-id` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--ax-report-out <file>` | write a new local AX observation file for ax-report |  |  |  |  |
| `--json` | emit the replay evidence as JSON |  |  |  |  |

## record

```
jevitate record [options]
```

record a demonstrated flow into a `{recording, values}` take file (authoring plane)

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--allow <origin>` | authorized origin (repeatable); REPLACES the default allowlist when given (the URL's own origin is used only when --allow is omitted entirely) -- include the URL's own origin explicitly if you still need it | `[]` |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json); its chrome-extension://<id> origin is allowed | `[]` |  |  |  |
| `--headless` | run headless (default: headed — a record session is a live demonstration) | `false` |  |  |  |
| `--intent <text>` | your framing of the journey (carried to Recording.intent) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--out <dir>` | directory to write the take file `{recording, values}` for 'recording diff'/'postdoc'/'promote' (default: .jevitate/logs/<date> in the project, else ~/.jevitate/logs/<date>) |  |  |  |  |
| `--retro <text>` | optional retrospective note (carried to Recording.retro) |  |  |  |  |
| `--url <url>` | start URL to demonstrate from (must be an authorized origin) |  |  |  |  |

## recording

```
jevitate recording [command]
```

inspect and edit recorded takes (promote, edit steps, diff, postdoc)

### recording diff

```
jevitate recording diff [options] <takeA> <takeB> [more...]
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `takeA` |  | yes |  |  |
| `takeB` |  | yes |  |  |
| `more...` |  | no |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--json` | emit a JSON envelope |  |  |  |  |

### recording fit

```
jevitate recording fit [options] <file>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `file` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--json` | emit a JSON envelope |  |  |  |  |

### recording postdoc

```
jevitate recording postdoc [options] <take> [more...]
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `take` |  | yes |  |  |
| `more...` |  | no |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--decisions <file>` | path to a PostdocDecision[] JSON file (non-interactive mode) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--out <file>` | write the resulting Recording to this file instead of stdout |  |  |  |  |

### recording promote

```
jevitate recording promote [options] <file>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `file` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--page <n>` | page index |  |  | yes |  |
| `--step <n>` | step index within the page |  |  | yes |  |
| `--var <name>` | variable name to bind |  |  | yes |  |

### recording propose

```
jevitate recording propose [options] <take> [more...]
```

propose parameters, outputs, {var} checks, credential handbacks and where to stop from two or more takes of the same flow (#566); saves an UNPROMOTED draft Journey for review — ambiguities stay for a person to decide

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `take` |  | yes |  |  |
| `more...` |  | no |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--id <id>` | the draft Journey's id (default: proposed-draft) |  |  |  |  |
| `--journeys-dir <dir>` | journeys store directory (default: the repo's .jevitate/journeys; outside a repo ~/.jevitate/journeys) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--name <name>` | the draft Journey's name (default: the first take's intent) |  |  |  |  |
| `--no-draft` | propose only: build and save no draft Journey |  |  |  |  |
| `--out <file>` | write the draft Journey JSON to this file instead of saving it in the journeys store |  |  |  |  |

## regression

```
jevitate regression [command]
```

capture, run and manage regression tests from discovered failures

### regression capture

```
jevitate regression capture [options]
```

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--after <cmd>` | operator shell hook run after the mission and every replay (needs --allow-shell-hooks) |  |  |  |  |
| `--allow-shell-hooks` | opt in to running --before/--after (operator commands; never model-chosen) | `false` |  |  |  |
| `--attempts <n>` | reproduction attempts before labeling flaky | `3` |  |  |  |
| `--before <cmd>` | operator shell hook run before the mission and every replay (needs --allow-shell-hooks); may print {vars, secret} |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--dir <path>` | regressions directory (default: the repo's .jevitate/regressions; outside a repo ~/.jevitate/regressions) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fingerprint <fp>` | pin the required failure — a structural step signature (alone, restricts --from to failing at exactly that step), or (with --result, #119/#129) a defect/invariant fingerprint from the mission's own findings; with --result alone, cross-checks the derived oracle |  |  |  |  |
| `--fixture-identity <name=storageState>` | #243: a named identity fixture steps can authenticate as (`auth.identity`), separate from the mission's own session — e.g. mint an invite as the owner, run the mission cold (repeatable) | `[]` |  |  |  |
| `--fixtures <file>` | mission fixtures JSON {setup:[...], restore:[...]} (#140/#144): HTTP steps to an --allow origin, authenticated from --storage-state/--secret-field, run before the mission and restored after it — and around every replay. Outputs bind as ${setup.<name>} |  |  |  |  |
| `--force` | overwrite an existing regression id's committed files (default: refused, #213) | `false` |  |  |  |
| `--from <file>` | path to the schema-valid failing Recording JSON to capture |  |  | yes |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--headed` | show the browser window (demo mode); also JEVITATE_HEADED=1. Default: headless. Needs a display |  |  |  |  |
| `--hook-timeout-ms <ms>` | timeout for each --before/--after hook (default 60000; the process group is killed) |  |  |  |  |
| `--id <id>` | regression id (used for the committed <id>.recording.json/<id>.meta.json filenames) |  |  | yes |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--param <kv>` | #293: a Journey param as key=value (repeatable) for a failure found from a Journey branch point — every replay goes through the same prefix; a secret param (never persisted) must be given again: --secret-field keeps it off the command line | `{}` |  |  |  |
| `--result <file>` | mission result JSON (as written alongside --from by `jevitate explore`) — supplies a failure oracle when the Recording alone never fails on replay |  |  |  |  |
| `--secret-field <binding>` | a secret parameter from the environment, off the command line (repeatable): '<label\|testId\|id\|name>=<value>=env:<VAR>' matched on the recorded step that types it, e.g. 'label=Password=env:APP_PASSWORD', or 'param=<name>=env:<VAR>' for any secret parameter by name, a token in a navigate URL included. With --env/--base-url the environment's secretFields in ~/.jevitate/targets.json apply the same way; --param wins | `[]` |  |  |  |
| `--slow-mo <ms>` | slow every browser operation by this many ms (default 250 with --headed, else 0) |  |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to open the reproduce/minimize browser sessions authenticated (#129); must exist |  |  |  |  |
| `--summary <text>` | optional human-readable bug summary recorded in the meta sidecar |  |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

### regression run

```
jevitate regression run [options] <id>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `id` | the committed regression id (its <id>.recording.json/<id>.meta.json) | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--attempts <n>` | fresh-context replays for a declared-invariant oracle (default 3) |  |  |  |  |
| `--base-url <origin>` | run against this origin (an ad-hoc environment; with --env, replaces its baseUrl) |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--dir <path>` | regressions directory (default: the repo's .jevitate/regressions; outside a repo ~/.jevitate/regressions) |  |  |  |  |
| `--env <name>` | run against a named environment from the repo's .jevitate/environments.json (default: the Journey's recorded site) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--headed` | show the browser window (demo mode); also JEVITATE_HEADED=1. Default: headless. Needs a display |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--param <kv>` | #293: a Journey param as key=value (repeatable) for a failure found from a Journey branch point — every replay goes through the same prefix; a secret param (never persisted) must be given again: --secret-field keeps it off the command line | `{}` |  |  |  |
| `--secret-field <binding>` | a secret parameter from the environment, off the command line (repeatable): '<label\|testId\|id\|name>=<value>=env:<VAR>' matched on the recorded step that types it, e.g. 'label=Password=env:APP_PASSWORD', or 'param=<name>=env:<VAR>' for any secret parameter by name, a token in a navigate URL included. With --env/--base-url the environment's secretFields in ~/.jevitate/targets.json apply the same way; --param wins | `[]` |  |  |  |
| `--slow-mo <ms>` | slow every browser operation by this many ms (default 250 with --headed, else 0) |  |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to open the replay session authenticated (#129); must exist |  |  |  |  |
| `--tag <key=value>` | run metadata tag stored in the result, its envelope and the run index (repeatable; key [A-Za-z0-9_.-]; never a secret) | `[]` |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

## report

```
jevitate report [options]
```

one deduped defect list for a target across every mode and run (markdown + JSON envelope)

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--baseline <run|tag|last>` | add a diff section against a baseline: a run, a `baseline tag`, or `last` (the previous run per target+mode) |  |  |  |  |
| `--dir <dir>` | results dir to read (repeatable). Default: this project's runs — its .jevitate/logs plus every run recorded for it in ~/.jevitate/run-index.jsonl (including --out dirs); with --target, every .jevitate/logs dir (project and ~/.jevitate) and the 0.1.0 recordings/ux-reports dirs too | `[]` |  |  |  |
| `--json` | emit the JSON envelope instead of markdown |  |  |  |  |
| `--out <dir>` | also write report.md and report.json here |  |  |  |  |
| `--since <run|date>` | only runs that started at/after this ISO date or this run |  |  |  |  |
| `--tag <key=value>` | only runs carrying this tag (repeatable; every tag must match) | `[]` |  |  |  |
| `--target <origin|name>` | the target: an origin (or URL on it), a suite target name, or a registered mission target |  |  |  |  |

## site

```
jevitate site [command]
```

per-site policies for Journey runs: human-like pacing, throttles, run budgets and quiet hours

### site policy

```
jevitate site policy [command]
```

read or set a site's policy (the site is the Journey's origin, e.g. https://app.example.com)

#### site policy get

```
jevitate site policy get [options] <site>
```

print the policy for a site (an origin) and account

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `site` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--account <account>` | account id | `primary` |  |  |  |
| `--db <path>` | sqlite db path |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |

#### site policy rules

```
jevitate site policy rules [options]
```

#428: list the control safety rules every run applies — built-in heuristics (ids, what they match, their regex), operator patterns and hard boundaries — and whether --allow-control can waive each (only the soft 'may cost money' heuristic). A refusal names the rule id it matched

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--json` | emit a JSON envelope |  |  |  |  |

#### site policy set

```
jevitate site policy set [options] <site>
```

set the policy for a site (an origin): Journey runs there are paced, throttled, budgeted and kept out of quiet hours (journey run, source run, check, MCP run_journey); load run applies the pacing only

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `site` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--account <account>` | account id | `primary` |  |  |  |
| `--db <path>` | sqlite db path |  |  |  |  |
| `--file <path>` | path to a policy JSON file |  |  | yes |  |
| `--json` | emit a JSON envelope |  |  |  |  |

### site simulate

```
jevitate site simulate [options] <site>
```

estimate, offline, how long a planned step script takes under a site's pacing policy

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `site` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--account <account>` | account id | `primary` |  |  |  |
| `--db <path>` | sqlite db path |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--script <path>` | path to a planned-step script JSON file |  |  | yes |  |
| `--seed <n>` | deterministic RNG seed | `0` |  |  |  |

## source

```
jevitate source [command]
```

manage distributed Journey sources (git-backed collections of Journeys)

### source add

```
jevitate source add [options] <name> <gitUrl>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `name` |  | yes |  |  |
| `gitUrl` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-tou` | acknowledge the source's declared Terms of Use (required before its Journeys can run) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |

### source list

```
jevitate source list [options]
```

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--json` | emit a JSON envelope |  |  |  |  |

### source pull

```
jevitate source pull [options] <name>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `name` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--json` | emit a JSON envelope |  |  |  |  |

### source remove

```
jevitate source remove [options] <name>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `name` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--json` | emit a JSON envelope |  |  |  |  |

### source run

```
jevitate source run [options] <name> <journeyId>
```

run a Journey from a trusted remote source through the run-gate

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `name` |  | yes |  |  |
| `journeyId` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--param <kv>` | param as key=value (repeatable) | `{}` |  |  |  |
| `--secret-field <binding>` | a secret parameter from the environment, off the command line (repeatable): '<label\|testId\|id\|name>=<value>=env:<VAR>' matched on the recorded step that types it, e.g. 'label=Password=env:APP_PASSWORD', or 'param=<name>=env:<VAR>' for any secret parameter by name, a token in a navigate URL included. --param wins | `[]` |  |  |  |
| `--storage-state <file>` | Playwright storageState JSON to start the session authenticated (#118: required when the journey declares metadata.requiresAuth); must exist |  |  |  |  |
| `--tag <key=value>` | run metadata tag stored in the result, its envelope and the run index (repeatable; key [A-Za-z0-9_.-]; never a secret) | `[]` |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

### source trust

```
jevitate source trust [options] <name> <journeyId>
```

explicitly trust one Journey in a source, bound to its current content hash

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `name` |  | yes |  |  |
| `journeyId` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--json` | emit a JSON envelope |  |  |  |  |

### source update

```
jevitate source update [options] <name>
```

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `name` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--json` | emit a JSON envelope |  |  |  |  |

## sweep

```
jevitate sweep [options]
```

run many explore missions — one per target in a targets file (.tsv or .json: id, url|route, persona, strategy, goal, tags, explore options) — with bounded concurrency, resumable, and write ONE sweep.result.json: per-target outcomes and depth, defects deduped by fingerprint across targets, environment causes grouped. Every run is tagged target=<id> plus the sweep's and the target's tags

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--allow-control <regex>` | exempt a control whose name matches from the soft 'may cost money' heuristic only (repeatable, #428) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--allow-destructive` | let missions click session-ending, destructive and paid controls (a --deny pattern still holds) (forwarded to every mission, as explore's) |  |  |  |  |
| `--allow-log-cmd` | a --log-source cmd:<command> may run as a subprocess (forwarded to every mission, as explore's) |  |  |  |  |
| `--allow-writes` | let a find-out mission change the app (forwarded to every mission, as explore's) |  |  |  |  |
| `--base-url <url>` | resolve each target's route against this origin (wins over --env and the file's baseUrl; else JEVITATE_BASE_URL) |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--concurrency <n>` | runs at once (default 1, at most 16; the machine-wide browser cap still applies) |  |  |  |  |
| `--deny <pattern>` | a control no mission may click (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--env <name>` | resolve each target's route against this named environment's base URL (.jevitate/environments.json) |  |  |  |  |
| `--evidence-video` | per defect: a captioned repro clip and before/at screenshots (forwarded to every mission, as explore's) |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fake-ai` | use deterministic fake gateways for every run (pipeline smoke only) |  |  |  |  |
| `--fixture <path>` | the upload fixture for every target without its own options.fixture (a file inside the project, confined like explore --fixture; checked before any run) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--invariants <file>` | app-declared invariants JSON (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--json` | emit the JSON envelope (default: a human summary) |  |  |  |  |
| `--log-correlation-header <name>` | another header carrying a correlation id (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--log-defect <level|/regex/>` | backend log lines matching this become a server-log defect (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--log-id-pattern </regex/>` | how a correlation id is written in log lines (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--log-ignore <regex|substring>` | known-noise backend log lines to exclude (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--log-quiet-ok <spec>` | compatibility only since 0.8.0 (#420): quiet sources are always healthy (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--log-scope <regex|substring>` | attribute only backend log lines matching this (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--log-source <spec>` | backend log source: file:<path> \| docker:<container> \| cmd:<command> (needs --allow-log-cmd) (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--log-triage` | record each mission's signal timeline and attach only the related lines to each defect (#313) (forwarded to every mission, as explore's) |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--no-host-starved-retry` | record a target whose run stalled on a starved host (failure.kind host-starved) as is; by default it is retried ONCE after the host's load drops (bounded wait, #452) |  |  |  |  |
| `--out <dir>` | the sweep directory: <id>/ per target and sweep.result.json (default .jevitate/logs/<date>/sweep-<stamp>; required with --resume) |  |  |  |  |
| `--paid <pattern>` | an app control that costs money or credits (repeatable) (forwarded to every mission, as explore's) | `[]` |  |  |  |
| `--real` | use live Jev + OpenRouter gateways for every run (requires keys) |  |  |  |  |
| `--record-video [dir]` | record a video of each mission's browser context (forwarded to every mission, as explore's) |  |  |  |  |
| `--resume` | skip every target whose run already finished in --out (its run.envelope.json); re-run the rest | `false` |  |  |  |
| `--screenshots [mode|dir]` | masked screenshots + index.md: one per distinct screen (default), `steps` one per step; `screens:<dir>`/`steps:<dir>`/`<dir>` set the folder (default: next to the run's result); listed as screenshotPaths |  |  |  |  |
| `--server-log-drain-ms <ms>` | how long to keep tailing --log-source after a mission's last action (default 3000) (forwarded to every mission, as explore's) |  |  |  |  |
| `--stop-on-env-failure <k>` | stop starting runs when the first K runs ALL failed for environment/setup reasons (auth expired, target unreachable, crash, a run that could not start) |  |  |  |  |
| `--tag <key=value>` | run metadata tag stored in the result, its envelope and the run index (repeatable; key [A-Za-z0-9_.-]; never a secret) | `[]` |  |  |  |
| `--targets <file>` | the targets file (.tsv with a header row, or .json: an array or {baseUrl?, defaults?, targets}) |  |  | yes |  |

## ui

```
jevitate ui [options]
```

start the local HITL approval dashboard (loopback-only HTTP server)

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--inbox-dir <path>` | inbox store directory (default: ~/.jevitate/inbox — same dir `jevitate mcp` serves) |  |  |  |  |
| `--no-open` | do not open the dashboard URL in the default browser |  |  |  |  |
| `--port <n>` | explicit port (fails on conflict; default 4180, retries on conflict) |  |  |  |  |

## ux

```
jevitate ux [options] <recording>
```

offline UX review of a saved Recording — ranked, cited usability findings

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `recording` |  | yes |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--app-class <class>` | app class for calibration (required), e.g. consumer\|admin\|internal |  |  |  |  |
| `--evidence <file>` | a live usability run's evidence sidecar (screens as analyzed + run signals); default: <stem>.evidence.json next to the Recording — with it, offline review reproduces the live run's findings |  |  |  |  |
| `--fake-ai` | use deterministic fake gateways | `false` |  |  |  |
| `--jev-provider <provider>` | with --real: which key judgment (Jev) uses — typesafe (TYPESAFE_API_KEY) or openrouter (OPENROUTER_API_KEY, Jev through OpenRouter). Default: JEVITATE_JEV_PROVIDER, else the TypeSafe key when both are set |  |  |  |  |
| `--job <text>` | the job the flow pursues (improves relevance) |  |  |  |  |
| `--json` | emit a JSON envelope |  |  |  |  |
| `--max-findings-per-page <n>` | cap on UX findings per route/page, highest-confidence first; the rest are counted in report.suppressed as per-page-cap, never dropped silently; default JEVITATE_UX_MAX_FINDINGS_PER_PAGE, then ~/.jevitate/config.json ux.maxFindingsPerPage, then 5 |  |  |  |  |
| `--min-confidence <n>` | findings below this FINDING confidence (0..1, a finding's own violation/applicability/grounding score — NOT its quality-grade confidence, a separate independent-grader number shown as finding.quality.confidence) are suppressed and counted in report.suppressed; default JEVITATE_UX_MIN_CONFIDENCE, then ~/.jevitate/config.json ux.minConfidence, then 0.3 |  |  |  |  |
| `--out <dir>` | directory to write the UX report |  |  |  |  |
| `--persona <p>` | optional persona for calibration |  |  |  |  |
| `--polish` | polish each verified finding's recommendation with one generation call (opt-in; the default prose is built from templates) |  |  |  |  |
| `--product <file>` | product facts JSON (plans/prices, key journeys, each page's intended next step) the review checks screens against in code; default .jevitate/product.json in the project when present (docs/ux-findings.md) |  |  |  |  |
| `--real` | use live Jev gateways (requires keys) | `false` |  |  |  |
| `--result <file>` | mission result JSON (as written alongside the Recording by `jevitate explore`) — supplies blocked/disabled-target evidence the Recording alone cannot carry; default: <stem>.result.json, else <stem>.transcript.json, next to the Recording |  |  |  |  |
| `--show <labels>` | opt-in filter on the quality grade (comma list of actionable,relevant-minor,generic,wrong); others are suppressed and counted; default JEVITATE_UX_SHOW, then ~/.jevitate/config.json ux.show, then ALL grades — the grader is uncalibrated (#133), so by default every finding is shown with its grade |  |  |  |  |

## verify-fix

```
jevitate verify-fix [options] [fingerprint]
```

replay a defect's repro from a mission result (or the ledger); passes only if the defect signal is absent on every replay

**Arguments**

| Argument | Description | Required | Default | Choices |
| --- | --- | --- | --- | --- |
| `fingerprint` | the defect/hang fingerprint to verify (same as --fingerprint) | no |  |  |

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--accept-local-dev-cert <origin>` | #872: accept the self-signed certificate of this local dev server (repeatable; an https origin on localhost, 127.0.0.0/8 or [::1], e.g. https://localhost:5173). Its current public key is pinned at launch, so only that server's certificate is accepted; every other host is validated as usual | `[]` |  |  |  |
| `--action-deltas` | opt-in (#303): record what each replayed step changed and compare the defect step's delta with the one the Recording stored — a mismatch is evidence on each attempt (never the verdict) |  |  |  |  |
| `--after <cmd>` | operator shell hook run after the mission and every replay (needs --allow-shell-hooks) |  |  |  |  |
| `--allow <origin...>` | #484: replay with these origins instead of the allow list stored with the result (explicit only; recorded on the report) |  |  |  |  |
| `--allow-emulation-override` | replay at --viewport/--device even though it differs from the finding's recorded emulation (#149); default: refused (fails closed) |  |  |  |  |
| `--allow-log-cmd` | re-checking a server-log defect whose --log-source includes cmd:<command> needs this too (operator-declared only) | `false` |  |  |  |
| `--allow-shell-hooks` | opt in to running --before/--after (operator commands; never model-chosen) | `false` |  |  |  |
| `--before <cmd>` | operator shell hook run before the mission and every replay (needs --allow-shell-hooks); may print {vars, secret} |  |  |  |  |
| `--browser-arg <arg>` | extra Chromium switch (repeatable); extends the Linux defaults --no-sandbox --disable-dev-shm-usage | `[]` |  |  |  |
| `--browser-channel <name>` | Playwright browser channel to launch, e.g. chrome \| msedge |  |  |  |  |
| `--browser-executable <path>` | launch this Chromium binary instead of Playwright's pinned one |  |  |  |  |
| `--device <name>` | emulate a Playwright registered device by name, e.g. --device "iPhone 13" (viewport + scale + mobile/touch + UA; mutually exclusive with --viewport) |  |  |  |  |
| `--env <name>` | #484: replay with this environment's CURRENT allow list (.jevitate/environments.json) instead of the stored one |  |  |  |  |
| `--extension <dir>` | load this unpacked browser extension (repeatable; a directory with manifest.json). Its chrome-extension://<id> pages are allowed and navigable, e.g. --url chrome-extension://<id>/sidepanel.html; headless uses Chromium's new headless | `[]` |  |  |  |
| `--fingerprint <fp>` | the defect/hang fingerprint to verify |  |  |  |  |
| `--fixture-identity <name=storageState>` | #243: a named identity fixture steps can authenticate as (`auth.identity`), separate from the mission's own session — e.g. mint an invite as the owner, run the mission cold (repeatable) | `[]` |  |  |  |
| `--fixtures <file>` | mission fixtures JSON {setup:[...], restore:[...]} (#140/#144): HTTP steps to an --allow origin, authenticated from --storage-state/--secret-field, run before the mission and restored after it — and around every replay. Outputs bind as ${setup.<name>} |  |  |  |  |
| `--geolocation <lat,lng>` | place the browser at this position, e.g. --geolocation 41.6376,-70.9036 (optional third value: accuracy in metres); the geolocation permission is granted to the run's allowed origins only |  |  |  |  |
| `--hang-replay-writes` | let a hang's replay re-send a paid/destructive write the run sent (default: the verdict is inconclusive, never replayed) |  |  |  |  |
| `--headed` | show the browser window (demo mode); also JEVITATE_HEADED=1. Default: headless. Needs a display — else use --record-video |  |  |  |  |
| `--hook-timeout-ms <ms>` | timeout for each --before/--after hook (default 60000; the process group is killed) |  |  |  |  |
| `--ignore-host-load` | start even when the host is starved (load >= 4/core or < 512 MiB free) instead of refusing with E_HOST_STARVED; the run is throttled and its result records it |  |  |  |  |
| `--invariants <file>` | re-check a declared-invariant defect with these invariant files (repeatable) instead of the spec saved with the mission | `[]` |  |  |  |
| `--json` | emit the JSON envelope (default: a human summary) |  |  |  |  |
| `--max-browser-memory <MiB>` | memory ceiling of this run's browsers (browser + renderers); over it the run ends inconclusive with failure kind resource-limit (default: JEVITATE_MAX_BROWSER_MEMORY_MB, else 4096 or half the RAM) |  |  |  |  |
| `--max-browsers <n>` | machine-wide cap on jevitate runs with a browser open at once, shared by every jevitate on this machine (default: JEVITATE_MAX_BROWSERS, else cores/4 within 2..6; halved while the host is loaded) |  |  |  |  |
| `--param <kv>` | #293: a Journey param as key=value (repeatable) for a finding found from a Journey branch point — its replays go through the same prefix; a secret param (never persisted with the result) must be given again (--secret-field keeps it off the command line); redacted like --secret | `{}` |  |  |  |
| `--record-video [dir]` | record a video of each browser context (works headless too); default: next to the run's result; listed as videoPaths |  |  |  |  |
| `--regressions-dir <path>` | regressions directory whose ledger/ is searched when --result is omitted (default: .jevitate/regressions) |  |  |  |  |
| `--replays <n>` | fresh-context replays that confirm a fix (default 3) |  |  |  |  |
| `--result <path>` | the mission's <stem>.result.json (written next to its Recording); default: the fingerprint's ledger entry (#195) |  |  |  |  |
| `--screenshots [mode|dir]` | masked screenshots + index.md: one per distinct screen (default), `steps` one per step; `screens:<dir>`/`steps:<dir>`/`<dir>` set the folder (default: next to the run's result); listed as screenshotPaths |  |  |  |  |
| `--secret <value|env:VAR>` | REDACTION ONLY: a value kept out of the fixture log (repeatable), e.g. one a --before hook prints; env:VAR reads it from the environment | `[]` |  |  |  |
| `--secret-field <binding>` | a secret parameter from the environment, off the command line (repeatable): '<label\|testId\|id\|name>=<value>=env:<VAR>' matched on the recorded step that types it, e.g. 'label=Password=env:APP_PASSWORD', or 'param=<name>=env:<VAR>' for any secret parameter by name, a token in a navigate URL included. With --env/--base-url the environment's secretFields in ~/.jevitate/targets.json apply the same way; --param wins | `[]` |  |  |  |
| `--slow-mo <ms>` | slow every browser operation by this many ms (default 250 with --headed, else 0) |  |  |  |  |
| `--storage-state <file>` | override the storageState the mission ran with |  |  |  |  |
| `--tag <key=value>` | run metadata tag stored in the result, its envelope and the run index (repeatable; key [A-Za-z0-9_.-]; never a secret) | `[]` |  |  |  |
| `--viewport <WxH>` | emulate a viewport of this size, e.g. --viewport 375x812 (mutually exclusive with --device) |  |  |  |  |

## where

```
jevitate where [options]
```

#585: the resolved project layout — project, catalog, journeys and logs dirs, and where each came from; paths only, no file contents

**Options**

| Flags | Description | Default | Choices | Required | Env |
| --- | --- | --- | --- | --- | --- |
| `--journeys-dir <path>` | the Journey store only; wins over --project for journeys, while the catalog still comes from --project |  |  |  |  |
| `--json` | emit the ResolvedLayout (plus the logs dir) as a JSON envelope |  |  |  |  |
| `--project <path>` | the project: a .jevitate directory or the directory containing it; sets the catalog dir and the default journeys dir |  |  |  |  |
