import { executeSavedWorkReplay, SavedReplayRefusal } from "./ax-saved-work-replay.js";
import { registerJourneezeHelp } from "./journeeze-help-cli.js";
import { createJourneezeAxClient } from "./journeeze-ax-client.js";
import { startJourneezeAxBridge } from "./journeeze-ax-bridge.js";
import type { Command } from "commander";
import { parseSavedAxEvents, readSavedAxInput } from "./ax-saved-events.js";
import { runEvidenceObservations } from "./ax-run-observations.js";
import { deliverResistanceObservations } from "./ax-resistance-delivery.js";
import { emitCommandResult, emitJson } from "./cli-shared.js";
import { inMcpInvocation } from "./approval-provenance.js";
import { fail, ok } from "./envelope.js";
import { EXIT_CODES } from "./exit-codes.js";

interface EvidenceOptions {
  localTenant: string;
  localProduct: string;
  tenant: string;
  project: string;
  runEvidence?: boolean;
  job?: string;
  journey?: string;
  journeyHash?: string;
  outcome?: string;
  sourceKind?: string;
}

export function registerResistanceDelivery(publish: Command, program: Command): void {
  publish.command("journeeze-replay-work <fixture-id>")
    .description("Replay a host-authorized saved Journeeze Work read and verify its state independently")
    .option("--json", "emit the replay evidence as JSON")
    .option("--ax-report-out <file>", "write a new local AX observation file for ax-report")
    .action(async function (this: Command, fixtureId: string) {
      if (inMcpInvocation()) {
        emitJson(program, fail("E_AX_REPLAY_HOST_ONLY", "Run the saved replay from the configured host."));
        process.exitCode = EXIT_CODES.usage;
        return;
      }
      try {
        const opts = this.opts<{ json?: boolean; axReportOut?: string }>();
        const result = await executeSavedWorkReplay(fixtureId, process.env, undefined, opts.axReportOut);
        emitCommandResult(program, ok(result), {
          json: opts.json === true,
          human: (outcome) => `Saved Work read: ${outcome.state} (independent check ${outcome.doneCheck}).`,
        });
        process.exitCode = result.doneCheck === "passed" ? EXIT_CODES.ok : EXIT_CODES.inconclusive;
      } catch (error) {
        const message = error instanceof SavedReplayRefusal ? error.message : "The saved Work replay could not start.";
        emitJson(program, fail("E_AX_REPLAY_REFUSED", message));
        process.exitCode = EXIT_CODES.usage;
      }
    });
  publish.command("journeeze-ax-bridge")
    .description("Bridge host-configured Journeeze AX pilot tools to MCP stdio")
    .action(async () => {
      if (inMcpInvocation()) {
        emitJson(program, fail("E_AX_DELIVERY_HOST_ONLY", "Start the bridge from the configured host."));
        process.exitCode = EXIT_CODES.usage;
        return;
      }
      let remote: ReturnType<typeof createJourneezeAxClient>;
      try {
        remote = createJourneezeAxClient();
      } catch {
        emitJson(program, fail("E_AX_DELIVERY_CONFIG", "Configure an HTTPS JOURNEEZE_MCP_URL and a host-provided JOURNEEZE_MCP_BEARER."));
        process.exitCode = EXIT_CODES.usage;
        return;
      }
      try {
        await startJourneezeAxBridge(remote);
      } catch {
        process.stderr.write("Could not start the host-configured Journeeze AX bridge.\n");
        process.exitCode = EXIT_CODES.inconclusive;
      }
    });
  publish.command("journeeze-observations <file>")
    .description("Send AX observations or a saved journey run to the host-configured Journeeze MCP endpoint")
    .requiredOption("--local-tenant <id>", "tenant ID in the source evidence")
    .requiredOption("--local-product <id>", "product ID in the source evidence")
    .requiredOption("--tenant <uuid>", "Journeeze tenant ID")
    .requiredOption("--project <uuid>", "Journeeze project ID")
    .option("--run-evidence", "derive observations from a saved Jevitate run evidence file")
    .option("--job <id>", "catalog job for run evidence")
    .option("--journey <id>", "catalog journey for run evidence")
    .option("--journey-hash <hash>", "exact approved journey content hash for run evidence")
    .option("--outcome <id>", "catalog outcome for run evidence")
    .option("--source-kind <kind>", "explicit real or synthetic cohort for run evidence")
    .action(async function (this: Command, file: string) {
      function refuse(code: string, message: string, exitCode = EXIT_CODES.usage as number) {
        emitJson(program, fail(code, message));
        process.exitCode = exitCode;
      }
      if (inMcpInvocation()) {
        return refuse("E_AX_DELIVERY_HOST_ONLY", "Run observation delivery from the configured host.");
      }
      let raw: unknown;
      try {
        raw = await readSavedAxInput(file);
      } catch {
        return refuse("E_AX_DELIVERY_INPUT", "Expected a readable JSON observation file.");
      }
      const opts = this.opts<EvidenceOptions>();
      if (opts.runEvidence) {
        if (!opts.job || !opts.journey || !opts.journeyHash || !opts.outcome ||
            (opts.sourceKind !== "real" && opts.sourceKind !== "synthetic")) {
          return refuse("E_AX_DELIVERY_INPUT", "Run evidence needs job, journey, journey hash, outcome, and explicit source kind.");
        }
        try {
          raw = runEvidenceObservations(raw, {
            tenantId: opts.localTenant, productId: opts.localProduct,
            jobId: opts.job, journeyId: opts.journey, journeyHash: opts.journeyHash,
            outcomeId: opts.outcome, source: opts.sourceKind,
          });
        } catch {
          return refuse("E_AX_DELIVERY_INPUT", "Run evidence is invalid or does not match the selected catalog coordinates.");
        }
      }
      const events = parseSavedAxEvents(raw);
      if (!events.success) {
        return refuse("E_AX_DELIVERY_INPUT", "Expected an array of valid AX events.");
      }
      let remote: ReturnType<typeof createJourneezeAxClient>;
      try {
        remote = createJourneezeAxClient();
      } catch {
        return refuse("E_AX_DELIVERY_CONFIG", "Configure an HTTPS JOURNEEZE_MCP_URL and a host-provided JOURNEEZE_MCP_BEARER.");
      }
      const { client, transport } = remote;
      try {
        await client.connect(transport);
        const receipts = await deliverResistanceObservations(client, {
          localTenantId: opts.localTenant, localProductId: opts.localProduct,
          tenantId: opts.tenant, projectId: opts.project,
        }, events.data);
        emitJson(program, ok({ receipts }));
        process.exitCode = receipts.some(({ status }) => status === "pending" || status === "rejected")
          ? EXIT_CODES.inconclusive : EXIT_CODES.ok;
      } catch {
        refuse("E_AX_DELIVERY_CONNECTION", "Could not connect to the configured Journeeze MCP endpoint.", EXIT_CODES.inconclusive);
      } finally {
        await client.close().catch(() => undefined);
      }
    });
  registerJourneezeHelp(publish, program);
}
