/**
 * AX (agent experience) discovery for Jevitate/Journeeze.
 *
 * This module is the READ-ONLY, transport-agnostic discovery descriptor for the approved-catalog
 * publish slice. It is pure data plus pure lookups: it performs no I/O, opens no socket, reads no
 * credential and writes no evidence. Its only job is to tell a client, machine-readably, which AX
 * operations exist, how they are authorized, and what still has to be wired for them to be served.
 *
 * It deliberately imports nothing from `@jevitate/cli` (the dependency runs the other way: the CLI
 * depends on `@jevitate/mcp-facade`). The CLI bridge lives in `packages/cli/src/ax-journeeze.ts` and
 * advertises the same `catalog.publish_approved` id.
 *
 * Authorization model, stated in the descriptor itself: an operation's authorization is NEVER a
 * client argument. `catalog.publish_approved` resolves its upload key and bound origin from trusted
 * host dependencies inside the existing `publishToJourneeze` boundary.
 */

export const AX_CONTRACT_VERSION = "1.0" as const;
export const AX_CONTRACT_MAJOR = 1 as const;

/** Where a capability can be reached. */
export type AxSurface = "cli" | "mcp" | "api";

/** A read is safe; a write changes approved or remote state. */
export type AxRisk = "read" | "write";

/**
 * Where an operation's authorization comes from. `trusted-host-dependency` means the host resolves
 * it (the saved connection / environment), never the caller's arguments; `none` means it needs none.
 */
export type AxAuthorizationSource = "none" | "trusted-host-dependency";

/** One machine-readable argument of a capability. */
export interface AxCapabilityArgument {
  readonly name: string;
  readonly type: "string" | "boolean";
  readonly required: boolean;
  readonly description: string;
}

/** One operation an AX client can discover, with its exact arguments and authorization source. */
export interface AxCapability {
  readonly id: string;
  /** The stable MCP tool identifier (snake_case). */
  readonly toolName: string;
  readonly title: string;
  readonly description: string;
  readonly surfaces: readonly AxSurface[];
  readonly risk: AxRisk;
  readonly authorization: AxAuthorizationSource;
  readonly arguments: readonly AxCapabilityArgument[];
  readonly sinceMajor: number;
}

/**
 * The canonical discovery manifest for this slice. Frozen at the top level so a reader can rely on
 * it being read-only. There is deliberately no `evidence.feed` entry here: this slice does not write
 * evidence and does not open a network path of its own.
 */
export const AX_CAPABILITIES: readonly AxCapability[] = Object.freeze([
  Object.freeze({
    id: "capabilities.discover",
    toolName: "ax_capabilities",
    title: "Discover AX capabilities",
    description: "List the AX operations this surface offers, with exact argument names and the source of each operation's authorization.",
    surfaces: Object.freeze(["mcp"] as const),
    risk: "read" as const,
    authorization: "none" as const,
    arguments: Object.freeze([
      Object.freeze({ name: "query", type: "string" as const, required: false, description: "Optional free-text filter over id, title and description." }),
    ]),
    sinceMajor: AX_CONTRACT_MAJOR,
  }),
  Object.freeze({
    id: "catalog.publish_approved",
    toolName: "publish_to_journeeze",
    title: "Publish the approved catalog",
    description:
      "Publish the already-approved catalog through the existing publishToJourneeze boundary. Never approves; the upload key and destination come only from trusted host dependencies.",
    surfaces: Object.freeze(["mcp"] as const),
    risk: "write" as const,
    authorization: "trusted-host-dependency" as const,
    arguments: Object.freeze([
      Object.freeze({ name: "productName", type: "string" as const, required: false, description: "Overrides the connected product's name; validated by the existing boundary." }),
      Object.freeze({ name: "dryRun", type: "boolean" as const, required: false, description: "Export and validate but send nothing." }),
    ]),
    sinceMajor: AX_CONTRACT_MAJOR,
  }),
]);

/** Discover capabilities, optionally filtered by free text and/or surface. Pure and read-only. */
export function discoverAxCapabilities(query?: string, surface?: AxSurface): readonly AxCapability[] {
  const needle = query?.trim().toLowerCase();
  return AX_CAPABILITIES.filter((c) => (surface === undefined ? true : c.surfaces.includes(surface))).filter((c) => {
    if (needle === undefined || needle === "") return true;
    return `${c.id} ${c.title} ${c.description}`.toLowerCase().includes(needle);
  });
}

/** A capability's stable MCP tool identifier, or undefined for an unknown id. */
export function axToolName(capabilityId: string): string | undefined {
  return AX_CAPABILITIES.find((c) => c.id === capabilityId)?.toolName;
}

/** The read-only discovery descriptor a client can fetch without any authorization. */
export interface AxDiscoveryDescriptor {
  readonly contractVersion: string;
  readonly contractMajor: number;
  readonly capabilities: readonly AxCapability[];
}

/** The frozen descriptor: the machine-readable discovery payload for this slice. */
export const AX_DISCOVERY_DESCRIPTOR: AxDiscoveryDescriptor = Object.freeze({
  contractVersion: AX_CONTRACT_VERSION,
  contractMajor: AX_CONTRACT_MAJOR,
  capabilities: AX_CAPABILITIES,
});
