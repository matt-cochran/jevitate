import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { OpenRouterBaseUrlError } from "@jevitate/ai-core";
import { resolveOpenRouterGatewayBaseUrl } from "./openrouter-config.js";

const dirs: string[] = [];
function configWith(content: string | undefined): string {
  const dir = mkdtempSync(join(tmpdir(), "jev-or-config-"));
  dirs.push(dir);
  const path = join(dir, "config.json");
  if (content !== undefined) writeFileSync(path, content);
  return path;
}
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

describe("resolveOpenRouterGatewayBaseUrl (#893)", () => {
  it("defaults when the file or key is absent", () => {
    expect(resolveOpenRouterGatewayBaseUrl({}, configWith(undefined))).toBe("https://openrouter.ai/api/v1");
    expect(resolveOpenRouterGatewayBaseUrl({}, configWith('{"usage":{}}'))).toBe("https://openrouter.ai/api/v1");
  });

  it("reads ai.openrouter.baseUrl; the env var beats it", () => {
    const path = configWith('{"ai":{"openrouter":{"baseUrl":"https://eu.openrouter.ai/api/v1"}}}');
    expect(resolveOpenRouterGatewayBaseUrl({}, path)).toBe("https://eu.openrouter.ai/api/v1");
    expect(resolveOpenRouterGatewayBaseUrl({ OPENROUTER_BASE_URL: "https://us.openrouter.ai/api/v1" }, path)).toBe("https://us.openrouter.ai/api/v1");
  });

  it.each([
    ["invalid JSON", "{"],
    ["a non-object file", "[]"],
    ["a non-object ai", '{"ai":3}'],
    ["a non-object ai.openrouter", '{"ai":{"openrouter":"x"}}'],
    ["a garbage baseUrl", '{"ai":{"openrouter":{"baseUrl":"nope"}}}'],
    ["an http baseUrl", '{"ai":{"openrouter":{"baseUrl":"http://openrouter.ai/api/v1"}}}'],
  ])("fails closed on %s", (_n, content) => {
    expect(() => resolveOpenRouterGatewayBaseUrl({}, configWith(content))).toThrow(OpenRouterBaseUrlError);
  });
});
