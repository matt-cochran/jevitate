import { DEFAULT_OPENROUTER_BASE_URL, openRouterJevBaseUrl } from "./openrouter-base-url.js";
import { describe, expect, it } from "vitest";
import {
  OpenRouterBaseUrlError,
  openRouterProviderSettings,
  resolveOpenRouterBaseUrl,
} from "./index.js";

describe("resolveOpenRouterBaseUrl (#893)", () => {
  it("defaults to the global host when nothing is set (a blank env var counts as unset)", () => {
    expect(resolveOpenRouterBaseUrl({})).toBe("https://openrouter.ai/api/v1");
    expect(resolveOpenRouterBaseUrl({ OPENROUTER_BASE_URL: "  " })).toBe(DEFAULT_OPENROUTER_BASE_URL);
  });

  it("takes the env override, and strips a trailing slash", () => {
    expect(resolveOpenRouterBaseUrl({ OPENROUTER_BASE_URL: "https://us.openrouter.ai/api/v1/" })).toBe("https://us.openrouter.ai/api/v1");
  });

  it("takes the config value when env is unset", () => {
    expect(resolveOpenRouterBaseUrl({}, "https://eu.openrouter.ai/api/v1")).toBe("https://eu.openrouter.ai/api/v1");
  });

  it("env beats config", () => {
    expect(resolveOpenRouterBaseUrl({ OPENROUTER_BASE_URL: "https://us.openrouter.ai/api/v1" }, "https://eu.openrouter.ai/api/v1")).toBe("https://us.openrouter.ai/api/v1");
  });

  it.each([
    ["not a url", "not a url"],
    ["http", "http://openrouter.ai/api/v1"],
    ["credentials in the url", "https://user:pw@openrouter.ai/api/v1"],
    ["a query", "https://openrouter.ai/api/v1?x=1"],
    ["a non-http scheme", "ftp://openrouter.ai/api/v1"],
  ])("refuses a bad value (%s) with a typed error, never the default", (_name, bad) => {
    expect(() => resolveOpenRouterBaseUrl({ OPENROUTER_BASE_URL: bad })).toThrow(OpenRouterBaseUrlError);
    expect(() => resolveOpenRouterBaseUrl({}, bad)).toThrow(OpenRouterBaseUrlError);
  });

  it("refuses a non-string or blank config value, and names the source", () => {
    expect(() => resolveOpenRouterBaseUrl({}, 42)).toThrow(/ai\.openrouter\.baseUrl/);
    expect(() => resolveOpenRouterBaseUrl({}, "")).toThrow(OpenRouterBaseUrlError);
    expect(() => resolveOpenRouterBaseUrl({ OPENROUTER_BASE_URL: "nope" })).toThrow(/OPENROUTER_BASE_URL/);
    expect(new OpenRouterBaseUrlError("x").code).toBe("E_OPENROUTER_BASE_URL");
  });

  it("omits invalid URL credentials and configuration values from errors", () => {
    const credential = "sensitive-token";
    expect(() => resolveOpenRouterBaseUrl({ OPENROUTER_BASE_URL: `https://user:${credential}@openrouter.ai/api/v1` }))
      .toThrow(/^OPENROUTER_BASE_URL must be a plain https URL \(no credentials, query or fragment\) such as https:\/\/openrouter\.ai\/api\/v1$/);
    expect(() => resolveOpenRouterBaseUrl({}, { token: credential }))
      .toThrow(/^ai\.openrouter\.baseUrl must be an https URL string$/);
  });

  it("feeds the provider settings and the Jev route from the one resolved value", () => {
    const base = resolveOpenRouterBaseUrl({ OPENROUTER_BASE_URL: "https://us.openrouter.ai/api/v1" });
    expect(openRouterProviderSettings("Bearer k", base)).toEqual({ apiKey: "k", baseURL: "https://us.openrouter.ai/api/v1" });
    expect(openRouterProviderSettings("Bearer k").baseURL).toBe(DEFAULT_OPENROUTER_BASE_URL);
    expect(openRouterJevBaseUrl(base)).toBe("https://us.openrouter.ai/api");
  });
});
