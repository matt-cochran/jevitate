import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

export function createJourneezeAxClient(env: NodeJS.ProcessEnv = process.env) {
  const endpoint = env.JOURNEEZE_MCP_URL;
  const token = env.JOURNEEZE_MCP_BEARER;
  const url = endpoint === undefined ? undefined : URL.parse(endpoint);
  if (!url || url.protocol !== "https:" || url.username || url.password || url.search || url.hash ||
      !token || !/^[A-Za-z0-9._~+/=-]{1,8192}$/.test(token)) {
    throw new Error("Configure an HTTPS JOURNEEZE_MCP_URL and a host-provided JOURNEEZE_MCP_BEARER.");
  }
  const client = new Client({ name: "jevitate", version: "1.0.0" });
  const transport = new StreamableHTTPClientTransport(url, {
    requestInit: { headers: { Authorization: `Bearer ${token}` } },
    fetch: (input, init) => fetch(input, { ...init, redirect: "error" }),
  });
  return { client, transport };
}
