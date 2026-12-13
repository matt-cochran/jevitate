import { Command } from "commander";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runAsMcpInvocation } from "./approval-provenance.js";
import { registerJourneezeHelp } from "./journeeze-help-cli.js";

const fixture = vi.hoisted(() => ({
  create: vi.fn(),
  connect: vi.fn(),
  callTool: vi.fn(),
  close: vi.fn(),
}));
vi.mock("./journeeze-ax-client.js", () => ({ createJourneezeAxClient: fixture.create }));

const project = "11111111-1111-4111-8111-111111111111";
const site = "22222222-2222-4222-8222-222222222222";
const journey = "33333333-3333-4333-8333-333333333333";
const scoped = ["--project", project, "--site", site];
const summary = { journey_id: journey, title: "Review evidence", goal: null };
const toolName = "get_published_help";
let exitCode: typeof process.exitCode;

beforeEach(() => {
  exitCode = process.exitCode;
  vi.resetAllMocks();
  fixture.close.mockResolvedValue(undefined);
  fixture.create.mockReturnValue({ client: fixture, transport: {} });
});

afterEach(() => { process.exitCode = exitCode; });

async function run(args: string[]) {
  const program = new Command().exitOverride();
  let output = "";
  program.configureOutput({ writeOut: text => { output += text; } });
  registerJourneezeHelp(program.command("publish"), program);
  await program.parseAsync(["publish", "journeeze-help", ...args, "--json"], { from: "user" });
  return { output: JSON.parse(output), exitCode: process.exitCode };
}

describe("host-scoped published help", () => {
  it("lists published guidance and projects a scoped detail without passing through extra payload fields", async () => {
    fixture.callTool.mockResolvedValueOnce({ structuredContent: { guides: [summary], more_matches: true } });
    const list = await run([...scoped, "--query", "review"]);
    expect(fixture.callTool).toHaveBeenLastCalledWith({
      name: toolName, arguments: { project_id: project, site_id: site, query: "review" },
    }, undefined, { timeout: 15_000 });
    expect(list.output.data).toEqual({ source: "journeeze", guides: [summary], more_matches: true });
    expect(list.exitCode).toBe(0);

    const step = { index: 1, title: "Open guide", instruction: "Review the current guidance." };
    fixture.callTool.mockResolvedValueOnce({ structuredContent: { ...summary, steps: [step], hidden: "opaque" } });
    const detail = await run([...scoped, "--journey", journey]);
    expect(fixture.callTool).toHaveBeenLastCalledWith({
      name: toolName, arguments: { project_id: project, site_id: site, journey_id: journey },
    }, undefined, { timeout: 15_000 });
    expect(detail.output.data).toEqual({ source: "journeeze", guide: { ...summary, steps: [step] } });
    expect(fixture.close).toHaveBeenCalledTimes(2);
  });

  it("keeps empty, unavailable and unconfigured results distinct and gives an offline local command", async () => {
    fixture.callTool.mockResolvedValueOnce({ structuredContent: { guides: [], more_matches: false } });
    const empty = await run([...scoped, "--query", "--local-looking"]);
    expect(empty).toMatchObject({
      exitCode: 2,
      output: { error: { code: "E_AX_HELP_EMPTY" }, fallback: {
        source: "local", argv: ["journey", "find", "--json", "--", "--local-looking"],
      } },
    });
    fixture.callTool.mockRejectedValueOnce(new Error("private transport response"));
    const unavailable = await run(scoped);
    expect(unavailable.output.error.code).toBe("E_AX_HELP_UNAVAILABLE");
    expect(JSON.stringify(unavailable)).not.toContain("private transport response");
    fixture.create.mockImplementationOnce(() => { throw new Error("missing bearer"); });
    const unconfigured = await run(scoped);
    expect(unconfigured).toMatchObject({ exitCode: 64, output: { error: { code: "E_AX_HELP_CONFIG" } } });
    expect(unconfigured.output.fallback.argv).toEqual(["journey", "find", "--json", "--", ""]);
  });

  it("refuses mixed lookup modes or embedded MCP invocation before opening a connection", async () => {
    const invalid = await run([...scoped, "--query", "review", "--journey", journey]);
    expect(invalid).toMatchObject({ exitCode: 64, output: { error: { code: "E_AX_HELP_ARGS" } } });
    const mcp = await runAsMcpInvocation(() => run(scoped));
    expect(mcp).toMatchObject({ exitCode: 64, output: { error: { code: "E_AX_HELP_HOST_ONLY" } } });
    expect(fixture.create).not.toHaveBeenCalled();
  });
});
