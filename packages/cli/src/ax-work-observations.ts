import { createHash } from "node:crypto";
import { link, mkdtemp, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import {
  AX_CONTRACT_VERSION,
  AxEventSchema,
  type AxEvent,
  type AxReplayOutcome,
} from "@jevitate/journey";

/** This projection accepts only our host-executed Work replay and its separate state measurement. */
function workObservations(replay: AxReplayOutcome, measuredDone: boolean | undefined): AxEvent[] {
  return replay.events.flatMap((event) => {
    const base = {
      contract_version: AX_CONTRACT_VERSION,
      event_id: `work:${createHash("sha256").update(event.eventId).digest("hex")}`,
      recorded_at: event.recordedAt,
      tenant_id: event.tenantId,
      product_id: event.productId,
      job_id: event.jobId,
      journey_id: event.journeyId,
      step_id: event.stepId,
      outcome_id: event.outcomeId,
      operation_id: event.operationId,
      run_id: event.runId,
      actor_kind: event.actorKind,
      surface: event.surface,
      source_kind: event.sourceKind,
      guidance: null,
    };
    switch (event.eventKind) {
      case "attempt":
        return event.code === undefined || event.code === "E_AX_WORK_ITEM_UNAVAILABLE"
          ? [AxEventSchema.parse({ ...base, event_kind: "tool-result", success: event.code === undefined })]
          : [];
      case "retry":
        return [AxEventSchema.parse({ ...base, event_kind: "retry", reason: event.code })];
      case "done-check":
        return measuredDone === undefined ? [] :
          [AxEventSchema.parse({ ...base, event_kind: "outcome-verified", verified: measuredDone })];
      case "outcome":
        return [];
    }
  });
}

/** Commit complete private bytes without replacing an existing output path. */
export async function writeWorkObservations(file: string, replay: AxReplayOutcome, measuredDone: boolean | undefined): Promise<void> {
  const contents = JSON.stringify(workObservations(replay, measuredDone)) + "\n";
  const staging = await mkdtemp(join(dirname(file), ".jevitate-work-ax-"));
  try {
    const pending = join(staging, "observations.json");
    await writeFile(pending, contents, { flag: "wx", mode: 0o600, flush: true });
    await link(pending, file);
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}
