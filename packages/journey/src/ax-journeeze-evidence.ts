import type { AxEvent, AxEventKind } from "./ax-evaluation.js";

/** The Journeeze coordinates resolved by the host for this local catalog. */
export interface JourneezeEvidenceBinding {
  localTenantId: string;
  localProductId: string;
  tenantId: string;
  projectId: string;
}

export interface JourneezeObservation {
  event_id: string;
  run_id: string;
  recorded_at: string;
  contract_version: AxEvent["contract_version"];
  tenant_id: string;
  product_id: string;
  job_id: string;
  outcome_id: string;
  surface: AxEvent["surface"];
  source_kind: AxEvent["source_kind"];
  event_kind: Exclude<AxEventKind, "outcome-verified">;
}

/** Project client observations onto the intake wire contract. Verification has its own writer. */
export function projectJourneezeObservation(
  event: AxEvent,
  binding: JourneezeEvidenceBinding,
): JourneezeObservation | undefined {
  if (event.tenant_id !== binding.localTenantId || event.product_id !== binding.localProductId ||
      event.event_kind === "outcome-verified" || event.outcome_id === null) {
    return undefined;
  }

  return {
    event_id: event.event_id,
    run_id: event.run_id,
    recorded_at: event.recorded_at,
    contract_version: event.contract_version,
    tenant_id: binding.tenantId,
    product_id: binding.projectId,
    job_id: event.job_id,
    outcome_id: event.outcome_id,
    surface: event.surface,
    source_kind: event.source_kind,
    event_kind: event.event_kind,
  };
}
