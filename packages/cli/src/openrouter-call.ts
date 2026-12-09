import { failureClass, openRouterProviderSettings, type OpenRouterCall, type UsageSink } from "@jevitate/ai-core";
import { clock } from "@jevitate/domain";
import { resolveOpenRouterGatewayBaseUrl } from "./openrouter-config.js";

/** The slice of the AI SDK's `generateText` result/error this seam reads for usage accounting. */
interface TokenUsage {
  readonly inputTokens?: number;
  readonly outputTokens?: number;
}

function tokensOf(v: unknown): { inputTokens: number; outputTokens: number } | undefined {
  if (typeof v !== "object" || v === null) return undefined;
  const u = v as TokenUsage;
  const inputTokens = typeof u.inputTokens === "number" && Number.isFinite(u.inputTokens) ? u.inputTokens : 0;
  const outputTokens = typeof u.outputTokens === "number" && Number.isFinite(u.outputTokens) ? u.outputTokens : 0;
  return { inputTokens, outputTokens };
}

/** OpenRouter's usage-accounting cost (`providerMetadata.openrouter.usage.cost`), when reported. */
export function openRouterReportedCost(providerMetadata: unknown): number | undefined {
  const cost = (providerMetadata as { openrouter?: { usage?: { cost?: unknown } } } | undefined)?.openrouter?.usage?.cost;
  return typeof cost === "number" && Number.isFinite(cost) ? cost : undefined;
}

/**
 * The AI SDK's structured-output call — `generateText` with an `output` built from the Zod
 * `schema` — injectable so the accounting is testable without a network. The real seam
 * (`realOpenRouterCall`) wraps the SDK's `generateText` and `Output.object`.
 */
export type GenerateTextFn = (args: {
  model: unknown;
  schema: unknown;
  prompt: string;
  maxRetries: number;
  providerOptions: unknown;
  temperature?: number;
}) => Promise<{ output: unknown; usage?: unknown; providerMetadata?: unknown }>;

/**
 * Wraps a structured `generateText` call into the OpenRouter seam with usage accounting (#100,
 * #163). Every attempt is recorded — including one that throws (the AI SDK's own retries are
 * disabled with `maxRetries: 0`, so `RetryingGenerationPort`'s re-invocations are the only retries
 * and each is counted here). A failed attempt carries its token usage when the SDK error reports
 * one (a model response that failed schema validation was still billed), and is otherwise recorded
 * unpriced. Usage accounting never itself breaks a call: a malformed usage/metadata counts as 0
 * tokens. The parsed object is read from the result's `output` field (`generateObject` is
 * deprecated in AI SDK 7).
 */
export function openRouterCallWith(generateText: GenerateTextFn, createOpenRouter: (s: { apiKey: string; baseURL: string }) => (model: string) => unknown, usage?: UsageSink, baseUrl?: string): OpenRouterCall {
  return async ({ model, schema, body, authHeader, temperature, task }) => {
    const openrouter = createOpenRouter(openRouterProviderSettings(authHeader, baseUrl));
    const start = clock.now();
    const label = { model, ...(task === undefined ? {} : { task }) };
    let out: Awaited<ReturnType<GenerateTextFn>>;
    try {
      out = await generateText({
        model: openrouter(model),
        schema,
        prompt: JSON.stringify(body),
        maxRetries: 0,
        // Asks OpenRouter to include usage accounting (incl. `cost`) in providerMetadata.openrouter.usage.
        providerOptions: { openrouter: { usage: { include: true } } },
        ...(temperature === undefined ? {} : { temperature }),
      });
    } catch (e) {
      const tokens = tokensOf((e as { usage?: unknown } | null)?.usage) ?? { inputTokens: 0, outputTokens: 0 };
      usage?.recordGeneration({ ...tokens, ...label, failure: failureClass(e) });
      throw e;
    }
    const cost = openRouterReportedCost(out.providerMetadata);
    usage?.recordGeneration({
      ...(tokensOf(out.usage) ?? { inputTokens: 0, outputTokens: 0 }),
      ...label,
      ...(cost === undefined ? {} : { usd: cost }),
    });
    return { object: out.output, latencyMs: clock.now() - start };
  };
}

/** Real OpenRouter seam (lazy import) — the key reaches the provider only as `apiKey`; the host is the resolved `OPENROUTER_BASE_URL` / `ai.openrouter.baseUrl` (#893). */
export async function realOpenRouterCall(usage?: UsageSink, env: Readonly<Record<string, string | undefined>> = process.env): Promise<OpenRouterCall> {
  const baseUrl = resolveOpenRouterGatewayBaseUrl(env); // #893: fail closed before any call
  const { generateText, Output } = await import("ai");
  const { createOpenRouter } = await import("@openrouter/ai-sdk-provider");
  const generateTextWithOutput: GenerateTextFn = async ({ schema, ...settings }) =>
    generateText({ ...settings, output: Output.object({ schema: schema as never }) } as Parameters<typeof generateText>[0]);
  return openRouterCallWith(
    generateTextWithOutput,
    (s) => {
      const provider = createOpenRouter(s);
      return (model: string) => provider(model);
    },
    usage,
    baseUrl,
  );
}
