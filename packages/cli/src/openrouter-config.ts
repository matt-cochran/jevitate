import { readFileSync } from "node:fs";
import { OpenRouterBaseUrlError, resolveOpenRouterBaseUrl } from "@jevitate/ai-core";
import { resolveDataDir } from "./data-dir.js";

/**
 * The OpenRouter slice of `~/.jevitate/config.json` (#893):
 *
 * ```json
 * { "ai": { "openrouter": { "baseUrl": "https://us.openrouter.ai/api/v1" } } }
 * ```
 *
 * For a key whose workspace is restricted to a regional host. `OPENROUTER_BASE_URL` (env) beats the
 * file; both default to `https://openrouter.ai/api/v1`. A malformed file or value fails closed.
 */
function loadConfiguredBaseUrl(path: string): unknown {
  let raw: string;
  try {
    raw = readFileSync(path, "utf8");
  } catch (e) {
    if (typeof e === "object" && e !== null && "code" in e && e.code === "ENOENT") return undefined;
    throw new OpenRouterBaseUrlError(`cannot read ${path}: ${e instanceof Error ? e.message : String(e)}`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new OpenRouterBaseUrlError(`${path} is not valid JSON`);
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) throw new OpenRouterBaseUrlError(`${path} must be a JSON object`);
  const ai = (parsed as Record<string, unknown>).ai;
  if (ai === undefined) return undefined;
  if (ai === null || typeof ai !== "object" || Array.isArray(ai)) throw new OpenRouterBaseUrlError(`${path}: "ai" must be an object`);
  const openrouter = (ai as Record<string, unknown>).openrouter;
  if (openrouter === undefined) return undefined;
  if (openrouter === null || typeof openrouter !== "object" || Array.isArray(openrouter)) throw new OpenRouterBaseUrlError(`${path}: "ai.openrouter" must be an object`);
  return (openrouter as Record<string, unknown>).baseUrl;
}

/** The OpenRouter base URL every CLI gateway call uses: env, else `ai.openrouter.baseUrl`, else the default. */
export function resolveOpenRouterGatewayBaseUrl(
  env: Readonly<Record<string, string | undefined>> = process.env,
  configPath = resolveDataDir(["config.json"]),
): string {
  return resolveOpenRouterBaseUrl(env, loadConfiguredBaseUrl(configPath));
}
