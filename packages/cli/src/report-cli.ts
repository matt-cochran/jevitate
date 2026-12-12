import { registerAxReport } from "./ax-report-cli.js";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Command } from "commander";
import { RunTagError, parseRunTagSpecs } from "@jevitate/domain";
import { ok, fail, type JsonEnvelope } from "./envelope.js";
import { emitJsonOrRefusal } from "./cli-refusal.js";
import { formatBaselineListHuman, formatBaselineShowHuman, formatBaselineTagHuman } from "./cli-output.js";
import { loadJourneezeHintPreference, renderJourneezeHint } from "./journeeze-hint.js";
import {
  ReportInputError,
  buildReport,
  defaultLookupDirs,
  diffRunRefs,
  listBaselines,
  readBaseline,
  resolveRunRefs,
  summarizeRun,
  tagBaseline,
} from "./report-api.js";

/**
 * `jevitate report` (#139), `jevitate diff` and `jevitate baseline` (#138). Read-only over persisted
 * results (already redacted); `baseline tag` writes a findings snapshot under `~/.jevitate/baselines`.
 */

export interface ReportCliDeps {
  /** Mission targets dir used to resolve `--target <name>` (default `~/.jevitate/missions/targets`). */
  readonly missionTargetsDir: string;
  /** Baselines dir (default `~/.jevitate/baselines`). */
  readonly baselinesDir?: string;
}

/** The envelope (success, or a refusal with --json); a refusal without --json is a human stderr line (#218). */
function emit(program: Command, envelope: JsonEnvelope<unknown>, exitCode?: number): void {
  emitJsonOrRefusal(program, envelope, exitCode);
}

function failure(program: Command, err: unknown, code: string): void {
  if (err instanceof ReportInputError || err instanceof RunTagError) emit(program, fail(err.code, err.message));
  else emit(program, fail(code, err instanceof Error ? err.message : String(err)));
}

const collect = (v: string, prev: string[]): string[] => [...prev, v];

/** A project lock is sufficient local evidence of shared Journey work; parsing it never affects reporting. */
async function hasSharedSource(): Promise<boolean> {
  try {
    const raw: unknown = JSON.parse(await readFile(join(process.cwd(), "jevitate.lock"), "utf8"));
    return raw !== null && typeof raw === "object" && !Array.isArray(raw) && Array.isArray((raw as Record<string, unknown>).sources) && (raw as { sources: unknown[] }).sources.length > 0;
  } catch {
    return false;
  }
}

async function reportJourneezeHint(json: boolean | undefined): Promise<string> {
  try {
    return (
      renderJourneezeHint(
        { sharedSource: await hasSharedSource(), journeyAuthors: [], unresolvedFindings: 0, strictReviewApproved: false },
        await loadJourneezeHintPreference(),
        { isTTY: process.stdout.isTTY === true, json },
      ) ?? ""
    );
  } catch {
    return "";
  }
}

export function registerReportCommands(program: Command, deps: ReportCliDeps): void {
  registerAxReport(program);
  program
    .command("report")
    .description("one deduped defect list for a target across every mode and run (markdown + JSON envelope)")
    .option("--target <origin|name>", "the target: an origin (or URL on it), a suite target name, or a registered mission target")
    .option("--since <run|date>", "only runs that started at/after this ISO date or this run")
    .option("--dir <dir>", "results dir to read (repeatable). Default: this project's runs — its .jevitate/logs plus every run recorded for it in ~/.jevitate/run-index.jsonl (including --out dirs); with --target, every .jevitate/logs dir (project and ~/.jevitate) and the 0.1.0 recordings/ux-reports dirs too", collect, [] as string[])
    .option("--baseline <run|tag|last>", "add a diff section against a baseline: a run, a `baseline tag`, or `last` (the previous run per target+mode)")
    .option("--tag <key=value>", "only runs carrying this tag (repeatable; every tag must match)", collect, [] as string[])
    .option("--out <dir>", "also write report.md and report.json here")
    .option("--json", "emit the JSON envelope instead of markdown")
    .action(async function (this: Command) {
      const o = this.opts<{ target?: string; since?: string; dir: string[]; tag: string[]; baseline?: string; out?: string; json?: boolean }>();
      try {
        const tags = parseRunTagSpecs(o.tag);
        const report = await buildReport({
          ...(Object.keys(tags).length === 0 ? {} : { tags }),
          missionTargetsDir: deps.missionTargetsDir,
          dirs: o.dir,
          ...(o.target === undefined ? {} : { target: o.target }),
          ...(o.since === undefined ? {} : { since: o.since }),
          ...(o.baseline === undefined ? {} : { baseline: o.baseline }),
          ...(deps.baselinesDir === undefined ? {} : { baselinesDir: deps.baselinesDir }),
        });
        if (o.out !== undefined) {
          await mkdir(o.out, { recursive: true });
          await writeFile(join(o.out, "report.md"), report.markdown, "utf8");
          await writeFile(join(o.out, "report.json"), `${JSON.stringify(ok(report), null, 2)}\n`, "utf8");
        }
        if (o.json) emit(program, ok(report), 0);
        else {
          program.configureOutput().writeOut?.(`${report.markdown}${await reportJourneezeHint(o.json)}`);
          process.exitCode = 0;
        }
      } catch (err) {
        failure(program, err, "E_REPORT");
      }
    });

  program
    .command("diff <runA> <runB>")
    .description("classify findings new / resolved / still-present / flaky / not-rerun between two runs (runA = baseline)")
    .option("--dir <dir>", "results dir to look run ids up in (repeatable)", collect, [] as string[])
    .option("--tag <key=value>", "compare only runs carrying this tag, on both sides (repeatable; every tag must match)", collect, [] as string[])
    .option("--json", "emit the JSON envelope instead of markdown")
    .action(async function (this: Command, runA: string, runB: string) {
      const o = this.opts<{ dir: string[]; tag: string[]; json?: boolean }>();
      try {
        const tags = parseRunTagSpecs(o.tag);
        const r = diffRunRefs(runA, runB, {
          ...(Object.keys(tags).length === 0 ? {} : { tags }),
          dirs: o.dir.length > 0 ? o.dir : defaultLookupDirs(),
          ...(deps.baselinesDir === undefined ? {} : { baselinesDir: deps.baselinesDir }),
        });
        if (o.json) emit(program, ok({ baseline: r.baseline, current: r.current, summary: r.diff.summary, entries: r.diff.entries }), 0);
        else {
          program.configureOutput().writeOut?.(r.markdown);
          process.exitCode = 0;
        }
      } catch (err) {
        failure(program, err, "E_DIFF");
      }
    });

  const baseline = program.command("baseline").description("named baselines for `diff`, `report --baseline` and `check --baseline`");
  baseline
    .command("tag <name> <runs...>")
    .description("snapshot runs (result files, run ids, check records or other tags) as a named baseline")
    .option("--dir <dir>", "results dir to look run ids up in (repeatable)", collect, [] as string[])
    .option("--json", "emit a JSON envelope")
    .action(async function (this: Command, name: string, runs: string[]) {
      const o = this.opts<{ dir: string[]; json?: boolean }>();
      try {
        const dirs = o.dir.length > 0 ? o.dir : defaultLookupDirs();
        const resolved = resolveRunRefs(runs, { dirs, ...(deps.baselinesDir === undefined ? {} : { baselinesDir: deps.baselinesDir }) });
        const { tag, path } = await tagBaseline({ name, runs: resolved, ...(deps.baselinesDir === undefined ? {} : { dir: deps.baselinesDir }) });
        const data = { name: tag.name, path, createdAt: tag.createdAt, runs: tag.runs.map(summarizeRun) };
        // #227: a human summary without --json — this used to print the raw envelope unconditionally.
        if (o.json) emit(program, ok(data), 0);
        else {
          program.configureOutput().writeOut?.(formatBaselineTagHuman(data));
          process.exitCode = 0;
        }
      } catch (err) {
        failure(program, err, "E_BASELINE");
      }
    });
  baseline
    .command("list")
    .option("--json", "emit a JSON envelope")
    .action(async function (this: Command) {
      const o = this.opts<{ json?: boolean }>();
      try {
        const listing = await listBaselines(deps.baselinesDir);
        // #227: `--json` was never read here before — success always printed the raw envelope.
        if (o.json) emit(program, ok(listing), 0);
        else {
          program.configureOutput().writeOut?.(formatBaselineListHuman(listing));
          process.exitCode = 0;
        }
      } catch (err) {
        failure(program, err, "E_BASELINE");
      }
    });
  baseline
    .command("show <name>")
    .option("--json", "emit a JSON envelope")
    .action(async function (this: Command, name: string) {
      const o = this.opts<{ json?: boolean }>();
      try {
        const tag = readBaseline(name, deps.baselinesDir);
        if (tag === null) {
          emit(program, fail("E_BASELINE_NOT_FOUND", `no baseline tag named ${JSON.stringify(name)}`));
        } else {
          const data = { name: tag.name, createdAt: tag.createdAt, sources: tag.sources, runs: tag.runs.map(summarizeRun) };
          if (o.json) emit(program, ok(data), 0);
          else {
            program.configureOutput().writeOut?.(formatBaselineShowHuman(data));
            process.exitCode = 0;
          }
        }
      } catch (err) {
        failure(program, err, "E_BASELINE");
      }
    });
}
