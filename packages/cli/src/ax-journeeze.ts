import {
  publishToJourneeze,
  type PublishDeps,
  type PublishJourneezeRequest,
  type PublishJourneezeResult,
} from "./journeeze-api.js";

/**
 * AX (agent experience) → Journeeze: the THIN approved-catalog publish bridge.
 *
 * This module adds no publishing machinery of its own. It exists so an AX surface can publish the
 * already-approved catalog through the ONE existing network path:
 *
 *  - `publishToJourneeze` (journeeze-api.ts) owns the bundle export, the approval validation done by
 *    the exporter, the connection/key resolution and the polling. This bridge never re-implements,
 *    wraps or bypasses any of it;
 *  - the upload key and the bound origin are CONNECTION AUTHORITY: they are resolved inside
 *    `publishToJourneeze` from trusted host state (the saved connection and the host environment /
 *    secret sources). They are threaded here only through `AxPublishDeps` (a superset of the
 *    existing `PublishDeps`), never through the request;
 *  - a request is a tool argument. It may carry WHERE the approved catalog lives and how to render
 *    it, and nothing else. An authorization-shaped field (a key, token, credential, grant or a
 *    fabricated consent object) is refused by name before anything runs.
 *
 * Consequently this bridge never approves anything: approval is the catalog's own recorded state,
 * validated by the existing export path, and consent is a person's act outside any tool argument.
 */

/**
 * What an AX caller may say about the publish. Deliberately authorization-free: there is no key,
 * token, credential, grant, principal or consent field, and there must never be one.
 */
export interface AxPublishRequest {
  /** The project catalog dir (`--dir`, else the repo's `.jevitate/`); null outside a project. */
  readonly catalogDir: string | null;
  readonly journeysDir: string;
  /** `--product-name`: overrides the connected product's name (validated by the existing path). */
  readonly productName?: string;
  /** Export and validate, resolve the connection, send nothing. */
  readonly dryRun?: boolean;
}

/**
 * Trusted host dependencies. The optional `publish` port is the seam for tests/hosts; it defaults
 * to the real `publishToJourneeze`. Every other field is the existing `PublishDeps` the boundary
 * already accepts (env, homedir, sources, http, sleep, exportBundle, pollBudgetMs), so authorization
 * reaches the transport only from here — never from `AxPublishRequest`.
 */
export interface AxPublishDeps extends PublishDeps {
  readonly authorize: (request: Readonly<PublishJourneezeRequest>) => Promise<boolean>;
  readonly publish?: (req: PublishJourneezeRequest, deps: PublishDeps) => Promise<PublishJourneezeResult>;
}

/** A stable, machine-readable AX refusal. `retryable` says whether the same call may be retried. */
export class AxError extends Error {
  override readonly name = "AxError";
  constructor(
    readonly code: string,
    message: string,
    readonly retryable: boolean,
    readonly nextAction: string,
  ) {
    super(message);
  }
}

const PUBLISH_FIELDS = new Set(["catalogDir", "journeysDir", "productName", "dryRun"]);

export function assertNoSuppliedAuthorization(raw: unknown): void {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    throw new AxError("E_AX_INVALID_REQUEST", "Expected a publish request object.", false, "Provide the catalog and Journeys paths.");
  }
  if (Object.keys(raw).some((key) => !PUBLISH_FIELDS.has(key))) {
    throw new AxError(
      "E_AX_AUTHORIZATION_NOT_ACCEPTED",
      "The publish request contains fields outside its schema. Authorization comes from the host.",
      false,
      "Provide only catalogDir, journeysDir, productName and dryRun.",
    );
  }
}

/**
 * Publish the approved catalog through `publishToJourneeze`. Thin by construction: it checks that
 * the request carries no authorization, maps the catalog location onto the existing request shape,
 * and delegates. Approval validation and connection authority stay entirely with the boundary.
 */
export async function publishApprovedCatalog(
  req: AxPublishRequest,
  deps: AxPublishDeps,
): Promise<PublishJourneezeResult> {
  assertNoSuppliedAuthorization(req);
  const { authorize, publish = publishToJourneeze, ...publishDeps } = deps;
  const publishReq: PublishJourneezeRequest = {
    catalogDir: req.catalogDir,
    journeysDir: req.journeysDir,
    dryRun: req.dryRun ?? false,
    ...(req.productName === undefined ? {} : { productName: req.productName }),
  };
  if (typeof authorize !== "function" || !await authorize(publishReq)) {
    throw new AxError(
      "E_AX_PUBLISH_NOT_AUTHORIZED",
      "The host has no publish approval for the requested catalog and destination.",
      false,
      "Obtain approval through the existing Journeeze connection and host policy.",
    );
  }
  return publish(publishReq, publishDeps);
}
