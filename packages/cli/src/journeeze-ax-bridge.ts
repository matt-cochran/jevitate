import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import type { createJourneezeAxClient } from "./journeeze-ax-client.js";

const PILOT_TOOLS = new Set([
  "work_get_work_item",
  "work_decide_work_item",
  "submit_resistance_observations",
  "get_published_help",
]);

export function createJourneezeAxBridge(remote: Pick<Client, "callTool" | "listTools">): Server {
  const server = new Server({ name: "jevitate-journeeze-ax-bridge", version: "1.0.0" }, {
    capabilities: { tools: {} },
  });
  server.setRequestHandler(ListToolsRequestSchema, async ({ params }) => {
    const page = await remote.listTools(params);
    return { tools: page.tools.filter(({ name }) => PILOT_TOOLS.has(name)), nextCursor: page.nextCursor };
  });
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    if (!PILOT_TOOLS.has(params.name)) {
      return { isError: true, content: [{ type: "text", text: "This tool is outside the configured pilot." }] };
    }
    try {
      return await remote.callTool(params);
    } catch {
      return { isError: true, content: [{ type: "text", text: "The configured Journeeze endpoint did not acknowledge the request." }] };
    }
  });
  return server;
}

export async function startJourneezeAxBridge(
  { client, transport }: ReturnType<typeof createJourneezeAxClient>,
): Promise<void> {
  const server = createJourneezeAxBridge(client);
  server.onclose = () => { void client.close().catch(() => undefined); };
  try {
    await client.connect(transport);
    await server.connect(new StdioServerTransport());
  } catch (error) {
    await client.close().catch(() => undefined);
    throw error;
  }
}
