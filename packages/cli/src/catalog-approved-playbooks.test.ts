import { afterEach, describe, expect, it } from "vitest";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { contentHash } from "@jevitate/domain";
import { exportCatalogBundle, type ExportCatalogBundleRequest } from "./catalog-bundle-api.js";
import type { ForgePort } from "./forge-verify.js";
import type { GitExec } from "./change-context.js";

const SAMPLE = fileURLToPath(new URL("../test-fixtures/catalog-bundle/sample-project", import.meta.url));
const fakeGit: GitExec = async (args) => ({ stdout: args[0] === "rev-parse" ? "592a7021c4f0be9d3a8e6b1f2c7d4e5a6b7c8d9e\n" : "" });
const deps = { git: fakeGit, version: () => "0.10.0" };

const tmpDirs: string[] = [];
afterEach(() => {
  for (const d of tmpDirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

function project(): { root: string; req: (outDir?: string) => ExportCatalogBundleRequest } {
  const root = mkdtempSync(join(tmpdir(), "jev-bundle-api-"));
  tmpDirs.push(root);
  cpSync(SAMPLE, root, { recursive: true });
  return {
    root,
    req: (outDir = join(root, "out")) => ({ format: "journeeze-bundle", catalogDir: join(root, ".jevitate"), journeysDir: join(root, ".jevitate", "journeys"), outDir }),
  };
}

const PLAYBOOK = {
  id: "confirm-verdict",
  version: "1.0.0",
  title: "Confirm a recorded verdict",
  refs: { jobId: "record-verdict", journeyId: "jz-guide-fixture", outcomeId: "verdict-fast" },
  steps: [{
    id: "check",
    title: "Check the verdict",
    prerequisites: [],
    operation: {
      operationId: "work_get_work_item", type: "read", authorityRef: "scope:work.read",
      requiresHumanApproval: false, bindings: [],
      bounds: { maxItems: 5, maxBytes: 4000, allowedPosts: [], requiresDryRun: false },
    },
    expectedState: "The verdict is present",
    doneCheck: { id: "verdict-recorded", description: "Read the recorded verdict", predicate: { field: "verdict", present: true } },
    branches: [], alternatives: [], recovery: [], requiresHumanApproval: false,
  }],
};

const MERGED = "2".repeat(40);
const HEAD = "9".repeat(40);
const PR = { number: 7, mergedSha: MERGED, author: "alice", reviewer: "bob", forge: "github" };

function addPlaybook(root: string, jobChannel = "tty", journeyChannel = "tty", stale = false): void {
  const data = join(root, ".jevitate");
  const jobPath = join(data, "jobs.json");
  const jobs = JSON.parse(readFileSync(jobPath, "utf8")) as Array<Record<string, unknown>>;
  const selected = jobs.find((job) => job.id === "record-verdict");
  if (selected === undefined) throw new Error("missing Job fixture");
  const provenance = (channel: string) => ({ channel, agentSignals: [], ...(channel === "pr-review" ? { pr: PR } : {}) });
  const at = "2026-12-11T00:00:00.000Z";
  const { approval: _a, ...job } = selected;
  job.extensions = {
    ax: { version: 1, requiredCapabilities: ["playbooks"], actors: [{
      version: 1, actorKind: "agent", surface: "mcp",
      job: "record-verdict", journey: "jz-guide-fixture",
      outcome: "verdict-fast", authority: { kind: "scope", ref: "work.read" },
      inputs: [], doneCheck: { ref: "verdict-recorded", observable: true },
    }], playbooks: [PLAYBOOK] },
  };
  Object.assign(selected, job, { approval: { contentHash: contentHash(stale ? { ...job, revision: 900 } : job), at, provenance: provenance(jobChannel) } });
  writeFileSync(jobPath, JSON.stringify(jobs));
  const journeyPath = join(data, "journeys", "jz-guide-fixture.json");
  const journey = JSON.parse(readFileSync(journeyPath, "utf8")) as { metadata: Record<string, unknown> };
  journey.metadata.approval = { ...(journey.metadata.approval as object), provenance: provenance(journeyChannel) };
  writeFileSync(journeyPath, JSON.stringify(journey));
}

function reviewFixture(root: string): { forge: ForgePort; reviews: { counts: number; state: string }; tampered: Set<string> } {
  mkdirSync(join(root, ".git"));
  writeFileSync(join(root, ".git", "HEAD"), "ref: refs/heads/main\n");
  const files = new Map([".jevitate/jobs.json", ".jevitate/journeys/jz-guide-fixture.json"]
    .map((path) => [path, readFileSync(join(root, path), "utf8")]));
  const reviews = { counts: 0, state: "APPROVED" };
  const tampered = new Set<string>();
  return {
    reviews,
    tampered,
    forge: {
      defaultBranch: async () => "main",
      commitsTouching: async () => [MERGED],
      commitParents: async () => ["1".repeat(40)],
      fileAt: async (path, ref) => ref === MERGED || (ref === HEAD && !tampered.has(path)) ? files.get(path) ?? null : null,
      isAncestor: async (sha) => sha === MERGED,
      pullsForCommit: async () => [{ number: 7, mergedAt: "2026-12-10T00:00:00Z", baseRef: "main", headSha: HEAD, author: "alice" }],
      reviews: async () => {
        reviews.counts++;
        return [{ login: "bob", isBot: false, state: reviews.state, commitId: HEAD, submittedAt: "2026-12-09T00:00:00Z" }];
      },
      pullCommits: async () => [{ authorLogin: "alice", authorId: 1 }],
      permission: async () => "write",
      teamMember: async () => false,
    },
  };
}

const forgeEnv = { GITHUB_ACTIONS: "true", GITHUB_REPOSITORY: "acme/shop", GITHUB_TOKEN: "fixture-token" };

describe("approved playbook export", () => {
  it("writes a Junior playbook companion without changing the UX bundle or its digest", async () => {
    const p = project();
    addPlaybook(p.root);
    const without = await exportCatalogBundle(p.req(), deps);
    const playbooksOut = join(p.root, "approved-playbooks.json");
    const result = await exportCatalogBundle({ ...p.req(), playbooksOut }, deps);
    expect(result.playbooksPath).toBe(playbooksOut);
    expect(result.digest).toBe(without.digest);
    expect(readdirSync(join(p.root, "out"))).toEqual(["bundle.json"]);
    expect(JSON.parse(readFileSync(result.bundlePath, "utf8"))).not.toHaveProperty("extensions");
    expect(JSON.parse(readFileSync(playbooksOut, "utf8"))).toEqual({
      kind: "jevitate.approved-playbooks",
      extensions: { ax: { version: 1, requiredCapabilities: ["playbooks"], playbooks: [{
        ...PLAYBOOK,
        approval: {
          status: "approved", approvedBy: "jevitate-job-review", approvedAt: "2026-12-11T00:00:00.000Z",
          contentHash: `sha256:${contentHash(PLAYBOOK)}`,
        },
      }] } },
    });
  });

  it("re-verifies both exact reviews on every export and refuses a dismissed review", async () => {
    const p = project();
    addPlaybook(p.root, "pr-review", "pr-review");
    const fixture = reviewFixture(p.root);
    const forgeDeps = { ...deps, prReview: { env: forgeEnv, forge: () => fixture.forge } };
    const playbooksOut = join(p.root, "approved-playbooks.json");
    await expect(exportCatalogBundle({ ...p.req(), playbooksOut }, forgeDeps)).resolves.toMatchObject({ playbooksPath: playbooksOut });
    expect(fixture.reviews.counts).toBe(2);
    fixture.reviews.state = "DISMISSED";
    await expect(exportCatalogBundle(p.req(join(p.root, "dismissed")), forgeDeps)).rejects.toThrow(/freshly verified Forge review/);
    expect(fixture.reviews.counts).toBe(4);
  });

  it("refuses an unverified record and a review whose head lacks the exact guidance", async () => {
    const p = project();
    addPlaybook(p.root, "pr-review");
    const fixture = reviewFixture(p.root);
    fixture.tampered.add(".jevitate/jobs.json");
    const req = { ...p.req(), playbooksOut: join(p.root, "approved-playbooks.json") };
    await expect(exportCatalogBundle(req, { ...deps, prReview: { env: {} } })).rejects.toThrow(/freshly verified Forge review/);
    await expect(exportCatalogBundle(req, { ...deps, prReview: { env: forgeEnv, forge: () => fixture.forge } }))
      .rejects.toThrow(/freshly verified Forge review/);
    expect(existsSync(req.playbooksOut)).toBe(false);
  });

  it("rejects a companion inside the bundle directory and preserves unrelated sibling files", async () => {
    const p = project();
    const unrelated = join(p.root, "anything.json");
    writeFileSync(unrelated, "{}");
    await expect(exportCatalogBundle({ ...p.req(), playbooksOut: join(p.root, "out", "playbooks.json") }, deps))
      .rejects.toMatchObject({ code: "E_CATALOG_EXPORT_ARGS" });
    await expect(exportCatalogBundle({ ...p.req(), playbooksOut: unrelated }, deps))
      .rejects.toMatchObject({ code: "E_CATALOG_EXPORT_ARGS" });
    expect(readFileSync(unrelated, "utf8")).toBe("{}");
  });

  it.each([
    ["mcp", "tty", false],
    ["tty", "mcp", false],
    ["tty", "tty", true],
  ] as const)("refuses non-human or stale playbook approvals (%s, %s, %s)", async (jobChannel, journeyChannel, stale) => {
    const p = project();
    addPlaybook(p.root, jobChannel, journeyChannel, stale);
    await expect(exportCatalogBundle({ ...p.req(), playbooksOut: join(p.root, "approved-playbooks.json") }, deps))
      .rejects.toThrow(/current interactive approval|current interactive Job approval/);
    expect(existsSync(join(p.root, "out"))).toBe(false);
  });

});
