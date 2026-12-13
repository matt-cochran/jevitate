import { describe, expect, it, vi } from "vitest";
import { publishApprovedCatalog } from "./ax-journeeze.js";
import type { PublishJourneezeResult } from "./journeeze-api.js";

const request = { catalogDir: ".jevitate", journeysDir: ".jevitate/journeys", dryRun: true };

describe("AX catalog publishing", () => {
  it("refuses request-supplied consent before asking the host or publishing", async () => {
    const authorize = vi.fn(async () => true);
    const publish = vi.fn();
    const untrustedRequest = { ...request, consent: { granted: true } };
    await expect(publishApprovedCatalog(untrustedRequest, { authorize, publish }))
      .rejects.toMatchObject({ code: "E_AX_AUTHORIZATION_NOT_ACCEPTED" });
    expect(authorize).not.toHaveBeenCalled();
    expect(publish).not.toHaveBeenCalled();
  });

  it("refuses a publish declined by the trusted host", async () => {
    const authorize = vi.fn(async () => false);
    const publish = vi.fn();
    await expect(publishApprovedCatalog(request, { authorize, publish }))
      .rejects.toMatchObject({ code: "E_AX_PUBLISH_NOT_AUTHORIZED" });
    expect(publish).not.toHaveBeenCalled();
  });

  it("passes the authorized request through the existing publish boundary", async () => {
    const result: PublishJourneezeResult = {
      dryRun: true, baseUrl: "https://example.test", productName: "fixture",
      idempotencyKey: "sha256-fixture", status: "validated", warnings: [], errors: [],
    };
    const authorize = vi.fn(async () => true);
    const publish = vi.fn(async () => result);
    await expect(publishApprovedCatalog(request, { authorize, publish })).resolves.toBe(result);
    expect(authorize).toHaveBeenCalledWith(request);
    expect(publish).toHaveBeenCalledWith(request, {});
  });
});
