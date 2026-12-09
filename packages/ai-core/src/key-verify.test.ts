import { describe, expect, it } from "vitest";
import { describeVerdict, verifyGenerationKey, verifyKey, type VerifyFetch } from "./index.js";

const KEY = "sk-or-v1-0123456789abcdef0123456789abcdef";

function fetchReturning(status: number, bodyText?: string): { fetch: VerifyFetch; calls: Array<{ url: string; method: string; body?: string }> } {
  const calls: Array<{ url: string; method: string; body?: string }> = [];
  return {
    calls,
    fetch: async (url, init) => {
      calls.push({ url, method: init.method, ...(init.body === undefined ? {} : { body: init.body }) });
      return { status, ...(bodyText === undefined ? {} : { bodyText }) };
    },
  };
}

describe("verifyGenerationKey (#893)", () => {
  it("sends one minimal generation request (max_tokens 1) to the resolved host and reports 2xx as valid", async () => {
    const { fetch, calls } = fetchReturning(200, "{}");
    expect(await verifyGenerationKey(KEY, fetch, "https://us.openrouter.ai/api/v1")).toEqual({ status: "valid" });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe("https://us.openrouter.ai/api/v1/chat/completions");
    expect(calls[0]?.method).toBe("POST");
    expect(JSON.parse(calls[0]?.body ?? "{}")).toMatchObject({ max_tokens: 1 });
    expect(calls[0]?.body).not.toContain(KEY);
  });

  it("classifies a region refusal as unusable with the provider's message, not valid", async () => {
    const body = JSON.stringify({ error: { message: `This workspace is restricted to us.openrouter.ai (key ${KEY})`, code: 403 } });
    const { fetch } = fetchReturning(403, body);
    const verdict = await verifyGenerationKey(KEY, fetch);
    expect(verdict).toMatchObject({ status: "unusable", httpStatus: 403 });
    const text = describeVerdict(verdict);
    expect(text).toContain("UNUSABLE for generation (HTTP 403: This workspace is restricted to us.openrouter.ai");
    expect(text).not.toContain(KEY);
  });

  it("treats 401/402 as unusable, and 429/5xx/other 4xx/network errors as unreachable (never a verdict on the key)", async () => {
    expect((await verifyGenerationKey(KEY, fetchReturning(402, '{"error":{"message":"insufficient credits"}}').fetch)).status).toBe("unusable");
    expect((await verifyGenerationKey(KEY, fetchReturning(401).fetch)).status).toBe("unusable");
    expect(await verifyGenerationKey(KEY, fetchReturning(429).fetch)).toEqual({ status: "unreachable", reason: "rate limited (HTTP 429)" });
    expect((await verifyGenerationKey(KEY, fetchReturning(503, "down").fetch)).status).toBe("unreachable");
    expect((await verifyGenerationKey(KEY, fetchReturning(400, "bad").fetch)).status).toBe("unreachable");
    const boom: VerifyFetch = async () => {
      throw new Error(`connect failed for ${KEY}`);
    };
    const v = await verifyGenerationKey(KEY, boom);
    expect(v.status).toBe("unreachable");
    expect(JSON.stringify(v)).not.toContain(KEY);
  });

  it("a blank key makes no request", async () => {
    const { fetch, calls } = fetchReturning(200);
    expect(await verifyGenerationKey("  ", fetch)).toEqual({ status: "missing" });
    expect(calls).toHaveLength(0);
  });
});

describe("verifyKey host (#893)", () => {
  it("checks the key against the resolved OpenRouter host", async () => {
    const { fetch, calls } = fetchReturning(200);
    await verifyKey("OPENROUTER_API_KEY", KEY, fetch, undefined, "https://us.openrouter.ai/api/v1");
    expect(calls[0]?.url).toBe("https://us.openrouter.ai/api/v1/key");
  });
});
