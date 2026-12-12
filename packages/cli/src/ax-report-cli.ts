import { Command, Option } from "commander";
import { AX_SOURCE_KINDS, baselineBeforeThresholds, compareAx, type AxComparisonDimension } from "@jevitate/journey";
import { parseSavedAxEvents, readSavedAxInput } from "./ax-saved-events.js";
import { inMcpInvocation } from "./approval-provenance.js";
import { emitJsonOrRefusal } from "./cli-refusal.js";
import { fail, ok } from "./envelope.js";
import { EXIT_CODES } from "./exit-codes.js";

const GROUPS = ["surface", "actor_kind", "guidance"] as const satisfies readonly AxComparisonDimension[];

interface AxReportOptions {
  tenant: string;
  product: string;
  job: string;
  outcome: string;
  by: (typeof GROUPS)[number];
  baseline?: string;
  json?: boolean;
}

async function matchingEvents(file: string, { tenant, product, job, outcome }: AxReportOptions) {
  const parsed = parseSavedAxEvents(await readSavedAxInput(file));
  if (!parsed.success) throw new Error("Expected a readable JSON array of valid AX events.");
  return parsed.data.filter((event) =>
    event.tenant_id === tenant && event.product_id === product && event.job_id === job && event.outcome_id === outcome,
  );
}

async function buildAxReport(file: string, opts: AxReportOptions) {
  const [events, baselineEvents] = await Promise.all([
    matchingEvents(file, opts),
    opts.baseline === undefined ? Promise.resolve(undefined) : matchingEvents(opts.baseline, opts),
  ]);
  return AX_SOURCE_KINDS.map((source) => {
    const current = events.filter((event) => event.source_kind === source);
    const comparison = compareAx(current, opts.by);
    if (baselineEvents === undefined) return { source, comparison };
    const baseline = baselineEvents.filter((event) => event.source_kind === source);
    return { source, comparison, baseline: baselineBeforeThresholds(baseline, current, []) };
  });
}

export function registerAxReport(program: Command): void {
  program.command("ax-report <file>")
    .description("compare saved AX observations for one job outcome (local and read-only)")
    .requiredOption("--tenant <id>", "exact tenant ID in the saved observations")
    .requiredOption("--product <id>", "exact product ID in the saved observations")
    .requiredOption("--job <id>", "exact catalog job ID")
    .requiredOption("--outcome <id>", "exact catalog outcome ID")
    .addOption(new Option("--by <dimension>", "comparison dimension").choices(GROUPS).default("surface"))
    .option("--baseline <file>", "compare metrics with a saved AX observation baseline")
    .option("--json", "emit the JSON envelope")
    .action(async function (this: Command, file: string) {
      if (inMcpInvocation()) {
        emitJsonOrRefusal(program, fail("E_AX_REPORT_HOST_ONLY", "Select the saved evidence file from the host CLI."));
        return;
      }
      const opts = this.opts<AxReportOptions>();
      let cohorts: Awaited<ReturnType<typeof buildAxReport>>;
      try {
        cohorts = await buildAxReport(file, opts);
      } catch {
        emitJsonOrRefusal(program, fail("E_AX_REPORT_INPUT", "Expected readable JSON arrays of valid AX events."));
        return;
      }
      const { tenant, product, job, outcome } = opts;
      const matched = cohorts.some(({ comparison }) => comparison.denominator > 0);
      const code = matched ? EXIT_CODES.ok : EXIT_CODES.inconclusive;
      if (opts.json) {
        emitJsonOrRefusal(program, ok({ cohort: { tenant, product, job, outcome }, matched, cohorts }), code);
      } else {
        const lines = cohorts.flatMap(({ source, comparison, baseline }) => {
          const summary = `${source}: ${comparison.denominator} runs by ${comparison.dimension}`;
          const groups = comparison.groups.map(({ key, runs, resistance, outcome }) =>
            `  ${key}: ${runs} runs, ${outcome.verified_achieved} verified outcomes, ${resistance.avoidable_retries} avoidable retries`,
          );
          if (baseline === undefined) return [summary, ...groups];
          return [summary, ...groups,
            `  Baseline: ${baseline.baseline.resistance.runs} runs, ${baseline.baseline.outcome.verified_achieved} verified outcomes, ${baseline.baseline.resistance.avoidable_retries} avoidable retries`];
        });
        program.configureOutput().writeOut?.(`${lines.join("\n")}\n`);
        process.exitCode = code;
      }
    });
}
