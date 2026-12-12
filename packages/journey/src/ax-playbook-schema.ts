import { z } from "zod";

const id = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._:-]{0,149}$/);
const text = z.string().min(1).max(1000);
const stepRef = id.nullable();
const scalar = z.union([text, z.number(), z.boolean(), z.null()]);
const equals = z.object({ field: id, equals: scalar }).strict();
const atLeast = z.object({ field: id, atLeast: z.number() }).strict();
const atMost = z.object({ field: id, atMost: z.number() }).strict();
const condition = z.union([equals, atLeast, atMost]);
const predicate = z.union([equals, atLeast, atMost, z.object({ field: id, present: z.literal(true) }).strict()]);
const binding = z.object({
  name: id,
  type: z.enum(["string", "number", "boolean", "json", "secret"]),
  required: z.boolean(),
  description: text.optional(),
}).strict();
const step = z.object({
  id,
  title: text,
  prerequisites: z.array(z.object({
    id,
    kind: z.enum(["input-present", "authority-granted", "prior-step", "state-equals"]),
    description: text,
    ref: id.optional(),
    value: scalar.optional(),
  }).strict()).max(50),
  operation: z.object({
    operationId: id,
    type: z.enum(["read", "write", "post", "verify", "human-confirm"]),
    authorityRef: id,
    requiresHumanApproval: z.boolean(),
    bindings: z.array(binding).max(50),
    bounds: z.object({
      maxItems: z.number().int().min(0).max(1000),
      maxBytes: z.number().int().min(0).max(1_048_576),
      allowedPosts: z.array(id).max(50),
      requiresDryRun: z.boolean(),
    }).strict(),
  }).strict(),
  expectedState: text,
  doneCheck: z.object({ id, description: text, predicate }).strict(),
  branches: z.array(z.object({ label: text, when: condition, next: stepRef }).strict()).max(50),
  alternatives: z.array(z.object({ id, description: text, operationId: id, when: text }).strict()).max(50),
  recovery: z.array(z.object({ code: id, description: text, safe: z.boolean(), next: stepRef }).strict()).max(50),
  requiresHumanApproval: z.boolean(),
}).strict();

/** Reviewed guidance content. The exporter derives provenance from the current Job approval. */
export const AxPlaybookSchema = z.object({
  id,
  version: z.string().regex(/^\d+\.\d+\.\d+$/).max(50),
  title: text,
  refs: z.object({ jobId: id, journeyId: id, outcomeId: id.optional() }).strict(),
  steps: z.array(step).min(1).max(100),
}).strict().refine((playbook) => {
  const ids = new Set(playbook.steps.map((entry) => entry.id));
  return ids.size === playbook.steps.length && playbook.steps.every((entry) =>
    [...entry.branches, ...entry.recovery].every(({ next }) => next === null || ids.has(next)));
}, { message: "step IDs must be unique and all next steps must exist", path: ["steps"] });

export type AxPlaybook = z.infer<typeof AxPlaybookSchema>;
