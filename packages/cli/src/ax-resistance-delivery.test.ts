import { expect, it } from "vitest";
import type { AxEvent } from "@jevitate/journey";
import { deliverResistanceObservations } from "./ax-resistance-delivery.js";

it("separates sources, preserves local proof, and matches receipts to both index and ID", async () => {
  const common = {
    contract_version: "1.0", tenant_id: "local", product_id: "catalog",
    job_id: "job", outcome_id: "outcome", journey_id: null, step_id: null,
    operation_id: null, guidance: null, actor_kind: "agent", surface: "mcp",
    recorded_at: "2026-12-11T12:00:00.000Z", run_id: "run",
  } as const;
  const events: AxEvent[] = [
    { ...common, event_id: "first", source_kind: "real", event_kind: "success" },
    { ...common, event_id: "proof", source_kind: "real", event_kind: "outcome-verified", verified: true },
    { ...common, event_id: "last", source_kind: "synthetic", event_kind: "success" },
  ];
  const seen: unknown[] = [];
  const receipts = await deliverResistanceObservations({
    async callTool(params) {
      seen.push(params.arguments?.source_kind);
      return {
        content: [],
        structuredContent: { acknowledgments: [
          { index: 0, eventId: "first", status: "duplicate" },
        ] },
      };
    },
  }, { localTenantId: "local", localProductId: "catalog", tenantId: "remote", projectId: "project" }, events);
  expect(seen).toEqual(["real", "synthetic"]);
  expect(receipts).toEqual([
    { index: 0, status: "duplicate" },
    { index: 1, status: "local_only" },
    { index: 2, status: "pending" },
  ]);
});
