import { createHash } from "node:crypto";
import { RunEvidenceSchema } from "@jevitate/adjudicator";
import { AxEventSchema, type AxEvent } from "@jevitate/journey";

export interface RunObservationBinding {
  tenantId: string;
  productId: string;
  jobId: string;
  journeyId: string;
  journeyHash: string;
  outcomeId: string;
  source: "real" | "synthetic";
}

const digest = (value: string): string => createHash("sha256").update(value).digest("hex");

/** Export bounded observations from a recorded run, without promoting its claims to server proof. */
export function runEvidenceObservations(raw: unknown, binding: RunObservationBinding): AxEvent[] {
  const evidence = RunEvidenceSchema.parse(raw);
  const { subject, run } = evidence;
  if (subject.kind !== "journey-run" || subject.job?.id !== binding.jobId ||
      subject.journey?.id !== binding.journeyId || subject.journey.hash !== binding.journeyHash) {
    throw new Error("Run evidence does not match the selected job and journey revision");
  }

  const runId = digest(JSON.stringify([
    binding.tenantId, binding.productId, subject.job.id, subject.job.hash,
    subject.journey.hash, evidence.producedAt, run.paramsDigest,
  ]));
  const base = {
    recorded_at: evidence.producedAt,
    contract_version: "1.0" as const,
    tenant_id: binding.tenantId,
    product_id: binding.productId,
    job_id: binding.jobId,
    journey_id: binding.journeyId,
    outcome_id: binding.outcomeId,
    operation_id: "jevitate.journey.run",
    run_id: runId,
    actor_kind: "agent" as const,
    surface: run.channel === "cli" ? "cli" as const : "mcp" as const,
    source_kind: binding.source,
    guidance: null,
  };
  const completed = evidence.steps.filter(({ outcome }) => outcome === "ok" || outcome === "failed");
  const observations = completed.map(({ index, outcome }) => AxEventSchema.parse({
    ...base,
    event_id: digest(`${runId}:step:${index}`),
    step_id: null,
    event_kind: "tool-result",
    success: outcome === "ok",
  }));
  if (evidence.boundary?.signal === "http-401" || evidence.boundary?.signal === "http-403") {
    observations.push(AxEventSchema.parse({
      ...base,
      event_id: digest(`${runId}:authority:${evidence.boundary.step}`),
      step_id: null,
      event_kind: "authority-denied",
      reason: evidence.boundary.signal === "http-401" ? "E_AUTHENTICATION" : "E_INSUFFICIENT_AUTHORITY",
    }));
  }
  return observations;
}
