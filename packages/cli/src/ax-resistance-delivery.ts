import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import {
  projectJourneezeObservation,
  type JourneezeEvidenceBinding,
  type JourneezeObservation,
} from "@jevitate/journey";
import type { AxEvent } from "@jevitate/journey";

export interface ResistanceDeliveryReceipt {
  index: number;
  status: "accepted" | "duplicate" | "rejected" | "pending" | "local_only";
  retryable?: boolean;
}

/** The host owns the authenticated MCP connection and selects the catalog binding. */
export async function deliverResistanceObservations(
  client: Pick<Client, "callTool">,
  binding: JourneezeEvidenceBinding,
  events: readonly AxEvent[],
): Promise<ResistanceDeliveryReceipt[]> {
  const receipts: ResistanceDeliveryReceipt[] = [];
  const cohorts = new Map<JourneezeObservation["source_kind"], { index: number; event: JourneezeObservation }[]>();
  for (const [index, event] of events.entries()) {
    const observation = projectJourneezeObservation(event, binding);
    receipts.push({ index, status: observation ? "pending" : "local_only" });
    if (!observation) continue;
    const cohort = cohorts.get(observation.source_kind) ?? [];
    cohort.push({ index, event: observation });
    cohorts.set(observation.source_kind, cohort);
  }
  for (const [source, cohort] of cohorts) {
    for (let offset = 0; offset < cohort.length; offset += 50) {
      const batch = cohort.slice(offset, offset + 50);
      try {
        const result = await client.callTool({
          name: "submit_resistance_observations",
          arguments: { project_id: binding.projectId, source_kind: source, events: batch.map(({ event }) => event) },
        });
        const body = result.structuredContent;
        if (result.isError || typeof body !== "object" || body === null ||
            !("acknowledgments" in body) || !Array.isArray(body.acknowledgments)) continue;
        const acknowledgments: unknown[] = body.acknowledgments;
        const seen = new Set<number>();
        for (const item of acknowledgments) {
          if (typeof item !== "object" || item === null || !("index" in item) ||
              typeof item.index !== "number" || !Number.isInteger(item.index)) continue;
          const original = batch[item.index];
          if (!original || !("eventId" in item) || item.eventId !== original.event.event_id ||
              !("status" in item)) continue;
          if (seen.has(item.index)) {
            receipts[original.index] = { index: original.index, status: "pending" };
            continue;
          }
          seen.add(item.index);
          if (item.status === "accepted" || item.status === "duplicate") {
            receipts[original.index] = { index: original.index, status: item.status };
          } else if (item.status === "rejected" && "retryable" in item && typeof item.retryable === "boolean") {
            receipts[original.index] = { index: original.index, status: "rejected", retryable: item.retryable };
          }
        }
      } catch {
        // This chunk remains pending. The source evaluation already holds the original events.
      }
    }
  }
  return receipts;
}
