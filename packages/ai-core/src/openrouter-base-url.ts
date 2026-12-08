/**
 * #893: the one place that decides which OpenRouter host every gateway call goes to. A key whose
 * workspace is restricted to a regional host (e.g. `https://us.openrouter.ai/api/v1`) is refused on
 * the default host, so the base URL is a setting: `OPENROUTER_BASE_URL` (env) beats the config
 * value (`ai.openrouter.baseUrl` in `~/.jevitate/config.json`, passed in by the caller) beats the
 * default. A malformed value fails closed with `OpenRouterBaseUrlError` — never a silent fallback to
 * the default host.
 */

export const DEFAULT_OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";
export const OPENROUTER_BASE_URL_ENV = "OPENROUTER_BASE_URL";

export class OpenRouterBaseUrlError extends Error {
  readonly code = "E_OPENROUTER_BASE_URL" as const;
  constructor(message: string) {
    super(message);
    this.name = "OpenRouterBaseUrlError";
  }
}

/** Validates one candidate; returns it without a trailing slash. `where` names the source in the error. */
function validate(raw: string, where: string): string {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new OpenRouterBaseUrlError(`${where} must be an https URL such as ${DEFAULT_OPENROUTER_BASE_URL}, got ${JSON.stringify(raw)}`);
  }
  if (url.protocol !== "https:" || url.hostname === "" || url.username !== "" || url.password !== "" || url.search !== "" || url.hash !== "") {
    throw new OpenRouterBaseUrlError(`${where} must be a plain https URL (no credentials, query or fragment) such as ${DEFAULT_OPENROUTER_BASE_URL}, got ${JSON.stringify(raw)}`);
  }
  return `${url.origin}${url.pathname}`.replace(/\/+$/, "");
}

/**
 * The OpenRouter API base URL (including `/v1`): env, else `configured`, else the default.
 * A blank env var counts as unset; a blank or non-string config value is a refusal.
 */
export function resolveOpenRouterBaseUrl(env: Readonly<Record<string, string | undefined>>, configured?: unknown): string {
  const fromEnv = env[OPENROUTER_BASE_URL_ENV];
  if (fromEnv !== undefined && fromEnv.trim() !== "") return validate(fromEnv, OPENROUTER_BASE_URL_ENV);
  if (configured !== undefined) {
    if (typeof configured !== "string") throw new OpenRouterBaseUrlError(`ai.openrouter.baseUrl must be an https URL string, got ${JSON.stringify(configured)}`);
    return validate(configured, "ai.openrouter.baseUrl");
  }
  return DEFAULT_OPENROUTER_BASE_URL;
}

/** The base URL the TypeSafe SDK's OpenRouter Jev route takes: it appends `/v1/systemone` itself. */
export function openRouterJevBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/v1$/, "");
}
