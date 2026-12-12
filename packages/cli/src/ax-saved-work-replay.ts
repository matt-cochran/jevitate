import { createHash } from "node:crypto";
import { open } from "node:fs/promises";
import { isAbsolute } from "node:path";
import { AxEvidenceIdSchema, AxExecutionDescriptorSchema, executeAxReplay, type AxReplayOutcome } from "@jevitate/journey";
import { z } from "zod";
import { createJourneezeAxClient } from "./journeeze-ax-client.js";
import { writeWorkObservations } from "./ax-work-observations.js";

const WORK_READ = "work_get_work_item";
const DONE_CHECK = "journeeze.work.state";
const MAX_FIXTURE_BYTES = 32_768;
const UUID = "[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}";
const WorkState = z.number().int().min(1).max(10);
const SavedFixture = z.object({
  version: z.literal(1),
  fixtureId: z.string().regex(/^[a-z0-9][a-z0-9._-]{0,127}$/),
  authorityRef: z.string().min(1),
  resource: z.string().url(),
  expectedState: WorkState,
  descriptor: AxExecutionDescriptorSchema,
}).strict();

export class SavedReplayRefusal extends Error {}

type WorkCall = (projectId: string, itemId: string) => Promise<unknown>;

async function readHostedFixture(env: NodeJS.ProcessEnv) {
  const filePath = env.JOURNEEZE_AX_REPLAY_FIXTURE;
  const expected = env.JOURNEEZE_AX_REPLAY_FIXTURE_SHA256;
  if (!filePath || !isAbsolute(filePath) || !expected || !/^[a-f0-9]{64}$/.test(expected)) {
    throw new SavedReplayRefusal("A host must configure an absolute saved fixture and its reviewed SHA-256 digest.");
  }
  const handle = await open(filePath, "r");
  try {
    const info = await handle.stat();
    if (!info.isFile() || info.size > MAX_FIXTURE_BYTES) throw new SavedReplayRefusal("The saved fixture is invalid.");
    const buffer = Buffer.alloc(MAX_FIXTURE_BYTES + 1);
    const { bytesRead } = await handle.read(buffer);
    const bytes = buffer.subarray(0, bytesRead);
    if (bytesRead !== info.size || createHash("sha256").update(bytes).digest("hex") !== expected) {
      throw new SavedReplayRefusal("The saved fixture differs from its reviewed digest.");
    }
    const parsed = SavedFixture.safeParse(JSON.parse(bytes.toString("utf8")));
    if (!parsed.success) throw new SavedReplayRefusal("The saved fixture is invalid.");
    return parsed.data;
  } finally {
    await handle.close();
  }
}

async function readWorkItem(env: NodeJS.ProcessEnv, projectId: string, itemId: string): Promise<unknown> {
  const { client, transport } = createJourneezeAxClient(env);
  try {
    await client.connect(transport, { timeout: 15_000 });
    const result = await client.callTool({
      name: WORK_READ, arguments: { project_id: projectId, item_id: itemId },
    }, undefined, { timeout: 15_000 });
    return result.isError ? undefined : result.structuredContent;
  } finally {
    await client.close().catch(() => undefined);
  }
}

const WorkProjection = z.object({ detail: z.object({
  item: z.object({ item_id: z.string(), state: z.number().int() }),
}) });

/** Run the one digest-bound, host-authorized read. Fresh MCP sessions separate the two observations. */
export async function executeSavedWorkReplay(
  fixtureId: string,
  env: NodeJS.ProcessEnv = process.env,
  observe: WorkCall = (projectId, itemId) => readWorkItem(env, projectId, itemId),
  observationsFile?: string,
): Promise<AxReplayOutcome> {
  let fixture;
  try {
    fixture = await readHostedFixture(env);
  } catch (error) {
    if (error instanceof SavedReplayRefusal) throw error;
    throw new SavedReplayRefusal("The saved fixture could not be read.");
  }
  const descriptor = fixture.descriptor;
  if (fixtureId !== fixture.fixtureId || fixture.resource !== env.JOURNEEZE_MCP_URL ||
      descriptor.operationId !== WORK_READ || descriptor.doneCheckRef !== DONE_CHECK ||
      descriptor.actorKind !== "agent" || descriptor.sourceKind === undefined ||
      descriptor.authorityRef !== fixture.authorityRef || descriptor.surface !== "mcp") {
    throw new SavedReplayRefusal("The fixture does not authorize this Work read.");
  }
  const readInputs = z.tuple([
    z.object({ name: z.literal("project_id"), value: z.string().length(36).regex(new RegExp(`^${UUID}$`)) }).strict(),
    z.object({ name: z.literal("item_id"), value: z.string().length(42).regex(new RegExp(`^guide:${UUID}$`)) }).strict(),
  ]).safeParse(descriptor.inputs);
  if (!readInputs.success) throw new SavedReplayRefusal("The saved Work read requires a project and guide Work item.");
  const [{ value: projectId }, { value: itemId }] = readInputs.data;
  if (observationsFile !== undefined) {
    const required = [descriptor.tenantId, descriptor.productId, descriptor.jobId, descriptor.outcomeId, descriptor.runId];
    const optional = [descriptor.journeyId, descriptor.stepId].filter((id) => id !== undefined);
    if (observationsFile.length === 0 || descriptor.productId !== projectId ||
        [...required, ...optional].some((id) => !AxEvidenceIdSchema.safeParse(id).success)) {
      throw new SavedReplayRefusal("AX report export requires a saved tenant, exact Work project, job, outcome and run binding.");
    }
  }
  const projectWorkItem = async () => WorkProjection.safeParse(await observe(projectId, itemId));
  const recorded = new Set<string>();

  let measuredDone: boolean | undefined;
  const replay = await executeAxReplay(descriptor, {
    authorization: { authorityRef: fixture.authorityRef, fixtureIds: [fixture.fixtureId] },
    fixture: { fixtureId, contractVersion: fixture.version, surfaces: ["mcp"], recordingRef: fixtureId },
    execution: {
      async execute() {
        try {
          const reply = await projectWorkItem();
          return reply.success && reply.data.detail.item.item_id === itemId
            ? { status: "ok" }
            : { status: "terminal", code: "E_AX_WORK_ITEM_UNAVAILABLE" };
        } catch {
          return { status: "retryable", code: "E_AX_WORK_READ_CONNECTION" };
        }
      },
    },
    doneCheck: {
      async check() {
        try {
          const observed = await projectWorkItem();
          if (!observed.success || observed.data.detail.item.item_id !== itemId) return { done: false };
          const state = observed.data.detail.item.state;
          const done = state === fixture.expectedState;
          if (WorkState.safeParse(state).success) measuredDone = done;
          return { done };
        } catch {
          return { done: false, code: "E_AX_WORK_CHECK_UNAVAILABLE" };
        }
      },
    },
    credentials: {
      async assertResolvable() { throw new SavedReplayRefusal("This Work read has no credential bindings."); },
      async fetch() { throw new SavedReplayRefusal("This Work read has no credential bindings."); },
    },
    // The CLI returns the core's ordered event stream as its replay evidence. It does not ingest it.
    recording: {
      async record({ eventId }) {
        if (recorded.has(eventId)) return { status: "duplicate", eventId };
        recorded.add(eventId);
        return { status: "accepted", eventId };
      },
    },
  });
  if (observationsFile !== undefined) {
    try {
      await writeWorkObservations(observationsFile, replay, measuredDone);
    } catch {
      throw new SavedReplayRefusal("Could not write a new AX observation file. Existing files are preserved.");
    }
  }
  return replay;
}
