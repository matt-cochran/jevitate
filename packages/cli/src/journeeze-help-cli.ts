import type { Command } from "commander";
import { z } from "zod";
import { inMcpInvocation } from "./approval-provenance.js";
import { emitCommandResult, emitJson } from "./cli-shared.js";
import { fail, ok } from "./envelope.js";
import { EXIT_CODES } from "./exit-codes.js";
import { createJourneezeAxClient } from "./journeeze-ax-client.js";

export const PUBLISHED_HELP_TOOL = "get_published_help";

const title = z.string().min(1).max(400).refine(value => !/\p{Cc}/u.test(value));
const helpText = z.string().max(4000).refine(value => !/\p{Cc}/u.test(value.replace(/[\n\t]/g, "")));
const GuideSummary = z.object({
  journey_id: z.uuid(),
  title,
  goal: helpText.nullable(),
});

const GuideList = z.object({ guides: z.array(GuideSummary).max(30), more_matches: z.boolean() });
const GuideDetail = GuideSummary.extend({
  steps: z.array(z.object({
    index: z.number().int().min(1).max(200),
    title,
    instruction: helpText.nullable(),
  })).max(200),
});

interface HelpOptions {
  project: string;
  site: string;
  query?: string;
  journey?: string;
  json?: boolean;
}

export function registerJourneezeHelp(publish: Command, program: Command): void {
  publish.command("journeeze-help")
    .description("Read published guidance from a configured Journeeze project and site")
    .requiredOption("--project <uuid>", "Journeeze project ID")
    .requiredOption("--site <uuid>", "Journeeze site ID")
    .option("--query <text>", "filter published guides by title or goal")
    .option("--journey <uuid>", "read the instructions of one published guide")
    .option("--json", "emit a JSON envelope")
    .action(async (opts: HelpOptions) => {
      if (inMcpInvocation()) {
        emitJson(program, fail("E_AX_HELP_HOST_ONLY", "Run host-configured help retrieval from the configured host."));
        process.exitCode = EXIT_CODES.usage;
        return;
      }
      if (!z.uuid().safeParse(opts.project).success || !z.uuid().safeParse(opts.site).success ||
          (opts.journey !== undefined && (!z.uuid().safeParse(opts.journey).success || opts.query !== undefined)) ||
          (opts.query !== undefined && opts.query.length > 1000)) {
        emitJson(program, fail("E_AX_HELP_ARGS", "Supply project and site UUIDs and optionally a query of up to 1000 characters or one journey UUID."));
        return;
      }
      const refuseWithLocalHelp = (code: string, message: string, exitCode: number) => {
        const response = {
          ...fail(code, `${message} Use jevitate journey find for approved local Journeys.`),
          fallback: { source: "local", argv: ["journey", "find", "--json", "--", opts.query ?? ""] },
        };
        emitJson(program, response);
        process.exitCode = exitCode;
      };
      let remote: ReturnType<typeof createJourneezeAxClient>;
      try {
        remote = createJourneezeAxClient();
      } catch {
        refuseWithLocalHelp("E_AX_HELP_CONFIG", "Configure the Journeeze HTTPS endpoint and host-provided bearer.", EXIT_CODES.usage);
        return;
      }
      const arguments_ = {
        project_id: opts.project,
        site_id: opts.site,
        ...(opts.journey !== undefined ? { journey_id: opts.journey } : {}),
        ...(opts.query !== undefined ? { query: opts.query } : {}),
      };
      try {
        await remote.client.connect(remote.transport, { timeout: 15_000 });
        const reply = await remote.client.callTool({ name: PUBLISHED_HELP_TOOL, arguments: arguments_ }, undefined, { timeout: 15_000 });
        if (reply.isError) {
          refuseWithLocalHelp("E_AX_HELP_UNAVAILABLE", "Published Journeeze guidance is unavailable for this request.", EXIT_CODES.inconclusive);
          return;
        }
        if (opts.journey !== undefined) {
          const guide = GuideDetail.parse(reply.structuredContent);
          if (guide.journey_id.toLowerCase() !== opts.journey.toLowerCase()) throw new Error("Mismatched guide");
          emitCommandResult(program, ok({ source: "journeeze", guide }), {
            json: opts.json === true,
            human: ({ guide }) => [guide.title, ...(guide.goal ? [guide.goal] : []),
              ...guide.steps.map(step => `${step.index}. ${step.title}${step.instruction ? `\n   ${step.instruction}` : ""}`)].join("\n"),
          });
          return;
        }
        const list = GuideList.parse(reply.structuredContent);
        if (list.guides.length === 0) {
          if (list.more_matches) throw new Error("Empty guide page with more results");
          refuseWithLocalHelp("E_AX_HELP_EMPTY", "No published guides matched in this project and site.", EXIT_CODES.inconclusive);
          return;
        }
        emitCommandResult(program, ok({ source: "journeeze", ...list }), {
          json: opts.json === true,
          human: ({ guides, more_matches }) => [
            ...guides.map(guide => `${guide.journey_id}\t${guide.title}`),
            ...(more_matches ? ["More guides are available. Narrow the query to see other matches."] : []),
          ].join("\n"),
        });
      } catch {
        refuseWithLocalHelp("E_AX_HELP_UNAVAILABLE", "Published Journeeze guidance is unavailable for this request.", EXIT_CODES.inconclusive);
      } finally {
        await remote.client.close().catch(() => undefined);
      }
    });
}
