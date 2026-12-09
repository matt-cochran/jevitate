import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { UsageTracker } from "@jevitate/ai-core";
import { FakeClock, installClock, resetClock } from "@jevitate/domain";
import { BrowserPool } from "@jevitate/playwright";
import { FsJourneyStore } from "@jevitate/journey";
import { BudgetMeter, affectedBy, runCheck, type CheckGateways, type CheckRunners } from "./check-api.js";
import { parseSuite, SuiteError } from "./check-suite.js";
import { loadRunFile, tagBaseline } from "./report-api.js";
import { createEvidenceManifest } from "./check-evidence.js";

/**
 * #137 — the CI gate's decision logic over fake runners (no browser): the budget fails closed,
 * hard findings gate and advisory ones do not, a baseline gates only new findings, and
 * `--changed-routes` skips unaffected Journeys/goals.
 */

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "jevitate-check-"));
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

const URL0 = "https://shop.example/app";
const evidenceInput = { app: { build: "build-a", target: "shop", origins: ["https://shop.example"] }, suite: { name: "ci", policyHash: "sha256:policy", changedRoutes: ["/app"] }, inputs: { journeys: {}, fixtures: "sha256:fixtures", parameters: "sha256:params", invariants: "sha256:invariants", goals: "sha256:goals", missions: "sha256:missions" } } as const;

/** A fake feature runner: writes a result like the real one, spending `spend` actions (capped by bounds unless `ignoreBounds`). */
function featureRunner(script: Array<{ spend: number; defects?: unknown[]; advisories?: unknown[]; outcome?: string; ignoreBounds?: boolean }>): {
  runner: CheckRunners["feature"];
  calls: Array<{ maxActions?: number }>;
} {
  const calls: Array<{ maxActions?: number }> = [];
  let i = 0;
  const runner = (async (o: { outDir?: string; seedUrl: string; bounds?: { maxActions?: number } }) => {
    const s = script[Math.min(i, script.length - 1)] ?? { spend: 0 };
    i += 1;
    calls.push({ ...(o.bounds?.maxActions === undefined ? {} : { maxActions: o.bounds.maxActions }) });
    const spend = s.ignoreBounds === true ? s.spend : Math.min(s.spend, o.bounds?.maxActions ?? Infinity);
    const transcript = Array.from({ length: spend }, (_, k) => ({ step: k, op: "click" }));
    const missionOutcome = s.outcome ?? ((s.defects?.length ?? 0) > 0 ? "defects-found" : "clean");
    const resultPath = join(o.outDir ?? dir, `feature-2026-09-24T10-00-0${i}-000Z.result.json`);
    // #211: strategy comes from content, never the file name — a fake runner must set it like the real one does.
    const result = {
      strategy: "feature",
      target: { seedUrl: o.seedUrl, allowlist: ["https://shop.example"] },
      transcript,
      defects: s.defects ?? [],
      advisories: s.advisories ?? [],
      hangs: [],
    };
    writeFileSync(resultPath, JSON.stringify({ missionOutcome, exitCode: 0, result }));
    return { ...result, resultPath, missionOutcome, exitCode: 0 };
  }) as unknown as CheckRunners["feature"];
  return { runner, calls };
}

const invariantDefect = (fp: string) => ({
  fingerprint: fp,
  related: [fp],
  kind: "invariant",
  title: `Invariant "${fp}" violated on /app`,
  route: "/app",
  url: URL0,
  invariant: { id: fp, action: { op: "click", control: "Import" }, evidence: [] },
  occurrences: 1,
  repro: { recordingStepIndex: 1 },
});

function suite(missions: number, extra: Record<string, unknown> = {}, target: Record<string, unknown> = {}) {
  return parseSuite(
    {
      version: 1,
      name: "ci",
      ...extra,
      targets: [
        {
          name: "shop",
          url: URL0,
          missions: Array.from({ length: missions }, (_, k) => ({ name: `m${k + 1}`, strategy: "feature", feature: `f${k + 1}` })),
          ...target,
        },
      ],
    },
    join(dir, "suite.json"),
  );
}

function junit(path: string): string {
  return readFileSync(path, "utf8");
}

describe("check budget fails closed (#137)", () => {
  it("#704 reuses matching evidence before a runner can open a browser", async () => {
    const f = featureRunner([{ spend: 1 }]);
    const r = await runCheck({ suite: suite(1), outDir: join(dir, "out"), journeysDir: dir, runners: { feature: f.runner }, evidence: { input: evidenceInput, manifest: createEvidenceManifest(evidenceInput, {}) } });
    expect(f.calls).toEqual([]);
    expect(r.evidence).toMatchObject({ decision: "skip", reasons: ["matching-evidence"] });
    expect(r.items[0]).toMatchObject({ status: "skipped", verdict: "skipped", actions: 0 });
    expect(r.changedRoutes).toEqual([]);
    expect(JSON.parse(readFileSync(r.sarifPath, "utf8")).runs[0].properties).toMatchObject({ evidenceDecision: "skip", changedRoutes: [] });
    expect(junit(r.junitPath)).toContain('<property name="evidenceDecision" value="skip"/>');
  });

  it("passes each item the remaining actions, and never runs an item once the budget is spent", async () => {
    const f = featureRunner([{ spend: 3 }, { spend: 3 }, { spend: 3 }]);
    const r = await runCheck({ suite: suite(3, { budget: { maxActions: 5 } }), outDir: join(dir, "out"), journeysDir: dir, runners: { feature: f.runner } });
    expect(f.calls).toEqual([{ maxActions: 5 }, { maxActions: 2 }]); // the third never ran
    expect(r.items.map((i) => [i.name, i.verdict, i.actions])).toEqual([
      ["m1", "passed", 3],
      ["m2", "passed", 2],
      ["m3", "error", 0],
    ]);
    expect(r.items[2]?.error).toEqual({ type: "budget-exceeded", message: "not run: action budget exhausted: 5/5" });
    expect(r.budget).toMatchObject({ used: { actions: 5 }, exceeded: "action budget exhausted: 5/5" });
    expect(r).toMatchObject({ verdict: "fail", exitCode: 2 });
    expect(junit(r.junitPath)).toContain('<error message="not run: action budget exhausted: 5/5" type="budget-exceeded"/>');
  });

  it("fails when an item overshoots the budget, even if every item passed", async () => {
    const f = featureRunner([{ spend: 9, ignoreBounds: true }]);
    const r = await runCheck({ suite: suite(1, { budget: { maxActions: 5 } }), outDir: join(dir, "out"), journeysDir: dir, runners: { feature: f.runner } });
    expect(r.items[0]?.verdict).toBe("passed");
    expect(r.budget.exceeded).toBe("action budget exceeded: 9 > 5");
    expect(r).toMatchObject({ verdict: "fail", exitCode: 2 });
    // The overrun is a JUnit error of its own, so CI shows why a green list still failed.
    expect(junit(r.junitPath)).toContain('name="total budget"');
  });

  it("time: an item that starts after the wall-clock budget is spent is not run", async () => {
    let t = 0;
    const f = featureRunner([{ spend: 1 }]);
    const clocked = (async (o: Parameters<CheckRunners["feature"]>[0]) => {
      t += 90_000; // each item takes 1.5 minutes
      return f.runner(o);
    }) as CheckRunners["feature"];
    const r = await runCheck({ suite: suite(2, { budget: { maxMinutes: 1 } }), outDir: join(dir, "out"), journeysDir: dir, runners: { feature: clocked }, now: () => t });
    expect(r.items.map((i) => i.verdict)).toEqual(["passed", "error"]);
    expect(r.budget.exceeded).toMatch(/^time budget exceeded: 1\.50 > 1 min$/);
    expect(r.exitCode).toBe(2);
  });

  it("usd: a real gateway whose provider reports no cost makes a maxUsd budget unmeasurable — fail closed", () => {
    const usage = new UsageTracker();
    usage.recordGeneration({ inputTokens: 10, outputTokens: 5 });
    const real = new BudgetMeter({ maxUsd: 1 });
    expect(real.charge(0, usage.snapshot())).toMatch(/not measurable/);
    const fake = new BudgetMeter({ maxUsd: 1 }, { costKnownZero: true });
    expect(fake.charge(0, usage.snapshot())).toBeUndefined();
    const priced = new UsageTracker();
    priced.recordGeneration({ inputTokens: 10, outputTokens: 5, usd: 1.5 });
    expect(new BudgetMeter({ maxUsd: 1 }).charge(0, priced.snapshot())).toBe("usd budget exceeded: $1.5000 > $1");
  });

  it("#163: maxUsd counts Jev + generation, and fails closed when the total is partial (an unknown model)", () => {
    const full = new UsageTracker();
    full.recordJudgment({ inputTokens: 10_000_000, outputTokens: 0, model: "jev-1.13.0" }); // $0.42 from the Jev table
    full.recordGeneration({ inputTokens: 10, outputTokens: 5, usd: 0.7, model: "openai/gpt-4o-mini" });
    // Generation alone ($0.70) is under $1 — only the full total ($1.12) exceeds it.
    expect(new BudgetMeter({ maxUsd: 1 }).charge(0, full.snapshot())).toBe("usd budget exceeded: $1.1200 > $1");

    const partial = new UsageTracker();
    partial.recordJudgment({ inputTokens: 10, outputTokens: 0, model: "jev-9.0.0" });
    partial.recordGeneration({ inputTokens: 10, outputTokens: 5, usd: 0.01, model: "openai/gpt-4o-mini" });
    expect(partial.snapshot().priced).toBe("partial");
    const meter = new BudgetMeter({ maxUsd: 100 });
    expect(meter.blocked(partial.snapshot())).toMatch(/only partially priced — missing: jev: no price for model jev-9\.0\.0/);
    expect(meter.charge(0, partial.snapshot())).toMatch(/usd budget set but the model spend is only partially priced .*\(spend not measurable\)$/);
    expect(meter.report(partial.snapshot(), undefined).used.usd).toBeUndefined();
  });
});

describe("check gating (#137)", () => {
  it("a violated invariant fails the gate; an advisory finding does not, unless the suite opts in", async () => {
    const advisory = { fingerprint: "adv", kind: "console-error", title: "403 console error", route: "/app", url: URL0, status: 403, occurrenceSteps: [1] };
    const f = featureRunner([{ spend: 1, defects: [invariantDefect("inv1")] }, { spend: 1, advisories: [advisory] }]);
    const r = await runCheck({ suite: suite(2), outDir: join(dir, "out"), journeysDir: dir, runners: { feature: f.runner }, targetBuild: "build-42" });
    expect(r.items.map((i) => i.verdict)).toEqual(["failed", "passed"]);
    expect(r).toMatchObject({ verdict: "fail", exitCode: 1, targetBuild: "build-42", summary: { gatingFindings: 1, failed: 1, passed: 1 } });
    expect(r.findings.map((x) => [x.category, x.gating])).toEqual([
      ["invariant", true],
      ["advisory", false],
    ]);
    // Every result carries the engine and the caller's target build.
    const stamped = JSON.parse(readFileSync(r.results[0] ?? "", "utf8")) as { result: { targetBuild: string; suite: unknown; engine: { commit: string } } };
    expect(stamped.result).toMatchObject({ targetBuild: "build-42", suite: { name: "ci", target: "shop", item: "m1" } });
    expect(typeof stamped.result.engine.commit).toBe("string");
    expect(loadRunFile(r.results[0] ?? "")?.targetBuild).toBe("build-42");

    const opted = featureRunner([{ spend: 1, advisories: [advisory] }]);
    const r2 = await runCheck({ suite: suite(1, { gateAdvisory: true }), outDir: join(dir, "out2"), journeysDir: dir, runners: { feature: opted.runner } });
    expect(r2).toMatchObject({ verdict: "fail", exitCode: 1 });
  });

  it("a crashed or inconclusive run is an error, never a pass", async () => {
    const f = featureRunner([{ spend: 0, outcome: "inconclusive" }]);
    const r = await runCheck({ suite: suite(1), outDir: join(dir, "out"), journeysDir: dir, runners: { feature: f.runner } });
    expect(r.items[0]).toMatchObject({ verdict: "error", error: { type: "inconclusive" } });
    expect(r).toMatchObject({ verdict: "fail", exitCode: 2 });
  });

  it("with a baseline, only findings not in the baseline gate", async () => {
    const first = featureRunner([{ spend: 1, defects: [invariantDefect("known")] }]);
    const before = await runCheck({ suite: suite(1), outDir: join(dir, "before"), journeysDir: dir, runners: { feature: first.runner } });
    await tagBaseline({ name: "main", runs: before.results.map((p) => loadRunFile(p)).filter((x): x is NonNullable<typeof x> => x !== null), dir: join(dir, "baselines") });

    const same = featureRunner([{ spend: 1, defects: [invariantDefect("known")] }]);
    const r = await runCheck({
      suite: suite(1),
      outDir: join(dir, "after"),
      journeysDir: dir,
      runners: { feature: same.runner },
      baseline: "main",
      baselinesDir: join(dir, "baselines"),
    });
    expect(r).toMatchObject({ verdict: "pass", exitCode: 0, diff: { summary: { "still-present": 1, new: 0 } } });
    expect(r.findings[0]).toMatchObject({ gating: false, status: "still-present" });

    const worse = featureRunner([{ spend: 1, defects: [invariantDefect("known"), invariantDefect("fresh")] }]);
    const r2 = await runCheck({
      suite: suite(1),
      outDir: join(dir, "worse"),
      journeysDir: dir,
      runners: { feature: worse.runner },
      baseline: "main",
      baselinesDir: join(dir, "baselines"),
    });
    expect(r2).toMatchObject({ verdict: "fail", exitCode: 1, summary: { gatingFindings: 1 } });
    expect(r2.findings.find((x) => x.gating)?.title).toContain("fresh");
    const sarif = JSON.parse(readFileSync(r2.sarifPath, "utf8")) as { runs: Array<{ results: Array<{ level: string; properties: { status: string } }> }> };
    expect(sarif.runs[0]?.results.map((x) => [x.level, x.properties.status]).sort()).toEqual([
      ["error", "new"],
      ["warning", "still-present"],
    ]);
  });

  it("a suite needing a model gateway with none selected is refused before anything runs", async () => {
    const f = featureRunner([{ spend: 1 }]);
    const s = suite(0, {}, { goals: [{ goal: "buy", success: ["urlIncludes:/done"] }] });
    await expect(runCheck({ suite: s, outDir: join(dir, "out"), journeysDir: dir, runners: { feature: f.runner } })).rejects.toMatchObject({
      code: "E_AI_SETUP_REQUIRED",
    });
    expect(f.calls).toEqual([]);
  });

  it("--changed-routes skips an unaffected goal (never reported as passing)", async () => {
    const usage = new UsageTracker();
    const gw: CheckGateways = { judge: {} as CheckGateways["judge"], gen: {} as CheckGateways["gen"], usage };
    const goals: string[] = [];
    const goal = (async (o: { goal: string; outDir?: string }) => {
      goals.push(o.goal);
      const resultPath = join(o.outDir ?? dir, `explore-2026-09-24T10-00-00-000Z.result.json`);
      writeFileSync(resultPath, JSON.stringify({ missionOutcome: "clean", exitCode: 0, result: { strategy: "goal", missionOutcome: "clean", goalOutcome: "succeeded", outcome: "succeeded", checks: [], target: { seedUrl: URL0 } } }));
      return { missionOutcome: "clean", goalOutcome: "succeeded", outcome: "succeeded", actions: 2, resultPath };
    }) as unknown as CheckRunners["goal"];
    const s = suite(0, {}, {
      goals: [
        { name: "settings", goal: "change settings", success: ["urlIncludes:/settings"], routes: ["/settings/**"] },
        { name: "cart", goal: "check out", success: ["urlIncludes:/done"], url: "https://shop.example/cart" },
      ],
    });
    const r = await runCheck({ suite: s, outDir: join(dir, "out"), journeysDir: dir, runners: { goal }, gateways: async () => gw, aiMode: "fake", changedRoutes: ["/cart/**"] });
    expect(goals).toEqual(["check out"]);
    expect(r.items.map((i) => [i.name, i.verdict])).toEqual([
      ["settings", "skipped"],
      ["cart", "passed"],
    ]);
    expect(r.exitCode).toBe(0);
    expect(junit(r.junitPath)).toContain('<skipped message="not affected by --changed-routes"/>');
  });

  it("#217: a goal item reports the canonical verdict as its outcome and the goal's own ending beside it", async () => {
    const usage = new UsageTracker();
    const gw: CheckGateways = { judge: {} as CheckGateways["judge"], gen: {} as CheckGateways["gen"], usage };
    const goal = (async (o: { goal: string; outDir?: string }) => {
      const resultPath = join(o.outDir ?? dir, `explore-2026-09-24T10-00-00-000Z.result.json`);
      const result = {
        strategy: "goal",
        missionOutcome: "defects-found",
        goalOutcome: "failed",
        outcome: "failed",
        stop: "done",
        checks: [{ check: "urlIncludes:/done", passed: false, detail: "url was /cart" }],
        target: { seedUrl: URL0 },
      };
      writeFileSync(resultPath, JSON.stringify({ missionOutcome: "defects-found", exitCode: 1, result }));
      return { ...result, actions: 2, resultPath };
    }) as unknown as CheckRunners["goal"];
    const s = suite(0, {}, { goals: [{ name: "cart", goal: "check out", success: ["urlIncludes:/done"] }] });
    // #213: this folding test is about `--real`'s canonical verdict — a real judgment IS trusted to
    // gate. The `--fake-ai` case (never gates on the judge) is covered separately below.
    const r = await runCheck({ suite: s, outDir: join(dir, "out"), journeysDir: dir, runners: { goal }, gateways: async () => gw, aiMode: "real" });
    expect(r.items.map((i) => [i.name, i.status, i.outcome, i.goalOutcome, i.verdict])).toEqual([["cart", "ran", "defects-found", "failed", "failed"]]);
    expect(r.exitCode).toBe(1);
  });

  it("#213: `ai: \"fake\"` never gates a goal on the fake judge's own ending — it is honestly inconclusive, not FAILED", async () => {
    const usage = new UsageTracker();
    const gw: CheckGateways = { judge: {} as CheckGateways["judge"], gen: {} as CheckGateways["gen"], usage };
    const goal = (async (o: { goal: string; outDir?: string }) => {
      const resultPath = join(o.outDir ?? dir, `explore-2026-09-24T10-00-00-000Z.result.json`);
      const result = {
        strategy: "goal",
        missionOutcome: "defects-found",
        goalOutcome: "failed",
        outcome: "failed",
        stop: "done",
        checks: [{ check: "urlIncludes:/done", passed: false, detail: "url was /cart" }],
        target: { seedUrl: URL0 },
        defects: [],
        defectOutcome: { status: "none", byKind: {} },
      };
      writeFileSync(resultPath, JSON.stringify({ missionOutcome: "defects-found", exitCode: 1, result }));
      return { ...result, actions: 2, resultPath };
    }) as unknown as CheckRunners["goal"];
    const s = suite(0, {}, { goals: [{ name: "cart", goal: "check out", success: ["urlIncludes:/done"] }] });
    const r = await runCheck({ suite: s, outDir: join(dir, "out"), journeysDir: dir, runners: { goal }, gateways: async () => gw, aiMode: "fake" });
    expect(r.items.map((i) => [i.name, i.status, i.outcome, i.verdict]))
      .toEqual([["cart", "error", "inconclusive", "error"]]);
    expect(r.items[0]?.error).toMatchObject({ type: "inconclusive" });
    expect(r.items[0]?.error?.message).toMatch(/goal not verified.*--fake-ai/);
    // No hard `goal-check` finding, so nothing gates: exit 2 (an item errored), never 1.
    expect(r.findings.filter((f) => f.gating)).toEqual([]);
    expect(r.exitCode).toBe(2);
    // The result file itself is stamped `aiMode: "fake"` — read back by `@jevitate/findings`.
    const raw = JSON.parse(readFileSync(r.items[0]?.resultPath ?? "", "utf8")) as { result: { aiMode?: string } };
    expect(raw.result.aiMode).toBe("fake");
  });

  it("#423: under `ai: \"fake\"` a goal-only miss on a run that ALSO found a defect still gates on the defect", async () => {
    const usage = new UsageTracker();
    const gw: CheckGateways = { judge: {} as CheckGateways["judge"], gen: {} as CheckGateways["gen"], usage };
    const goal = (async (o: { goal: string; outDir?: string }) => {
      const resultPath = join(o.outDir ?? dir, `explore-2026-09-24T10-00-00-000Z.result.json`);
      const defect = { kind: "http-5xx", fingerprint: "0123456789abcdef", route: "/cart", title: "PUT /api/cart → 500" };
      const result = {
        strategy: "goal",
        missionOutcome: "defects-found",
        goalOutcome: "blocked",
        goalReason: "gave-up",
        outcome: "blocked",
        stop: "blocked",
        checks: [{ check: "urlIncludes:/done", passed: false, detail: "url was /cart" }],
        target: { seedUrl: URL0 },
        defects: [defect],
        defectOutcome: { status: "defects", byKind: { "http-5xx": 1 } },
      };
      writeFileSync(resultPath, JSON.stringify({ missionOutcome: "defects-found", exitCode: 1, result }));
      return { ...result, actions: 2, resultPath };
    }) as unknown as CheckRunners["goal"];
    const s = suite(0, {}, { goals: [{ name: "cart", goal: "check out", success: ["urlIncludes:/done"] }] });
    const r = await runCheck({ suite: s, outDir: join(dir, "out"), journeysDir: dir, runners: { goal }, gateways: async () => gw, aiMode: "fake" });
    expect(r.items.map((i) => [i.name, i.status, i.outcome, i.goalOutcome, i.verdict])).toEqual([["cart", "ran", "defects-found", "blocked", "failed"]]);
    expect(r.findings.some((f) => f.gating && f.identity.signal === "http-5xx")).toBe(true);
    expect(r.exitCode).toBe(1);
  });
});

describe("a target's session reaches every item (#170)", () => {
  async function authedSuite(extraTarget: Record<string, unknown> = {}) {
    await new FsJourneyStore(dir).put({
      metadata: { id: "plan-status", name: "Plan status", promoted: true, params: [], createdAtIso: "2026-09-24T00:00:00.000Z" },
      recording: { version: "1.0.0", site: "https://shop.example", pages: [{ url: "/settings", steps: [{ step: { kind: "navigate", url: "/settings", expect: { kind: "urlIncludes", text: "/settings" } } }] }] },
    });
    writeFileSync(join(dir, "state.json"), JSON.stringify({ cookies: [], origins: [] }));
    writeFileSync(
      join(dir, "fixtures.json"),
      JSON.stringify({ setup: [{ method: "POST", url: "/api/reset", json: { password: "${secretField.SHOP_PASSWORD}" } }] }),
    );
    return suite(0, {}, {
      storageState: "state.json",
      secretFields: ["label=Password=env:SHOP_PASSWORD"],
      fixtures: "fixtures.json",
      journeys: [{ id: "plan-status", routes: ["/settings"] }],
      goals: [{ name: "plan", goal: "find the plan", success: ["urlIncludes:/settings"] }],
      ...extraTarget,
    });
  }

  it.each([false, true])("#890: an authenticated item's context startup is attributed when it fails=%s", async (fails) => {
    const s = await authedSuite({ goals: [], fixtures: undefined, secretFields: [] });
    const fake = new FakeClock();
    const pool = new BrowserPool({
      signals: { sample: async () => ({ memAvailableBytes: 4 * 1024 ** 3, source: "fixture" }) },
    });
    installClock(fake);
    try {
      const journey: CheckRunners["journey"] = async (opts) => {
        expect(opts.storageState).toBe(join(dir, "state.json"));
        const lease = await pool.acquire("fixture", async () => ({
          close: async () => undefined,
          on: () => undefined,
          async newContext() {
            await fake.advanceBy(40);
            if (fails) throw new Error("context startup failed");
            return { close: async () => undefined };
          },
        }), { storageState: opts.storageState });
        await lease.release();
        return { outcome: "ok", output: null };
      };
      const result = await runCheck({ suite: s, outDir: join(dir, "out"), journeysDir: dir, runners: { journey } });
      expect(result.items[0]?.timings).toEqual({ totalMs: 40, phases: { contextStart: 40 }, unattributedMs: 0 });
      expect(result.items[0]?.status).toBe(fails ? "error" : "ran");
    } finally {
      await pool.close();
      resetClock();
    }
  });

  it("a Journey item runs with the target's storageState and fixtures; a goal also gets its secret fields", async () => {
    const s = await authedSuite();
    const journeyCalls: Array<Record<string, unknown>> = [];
    const journey = (async (o: Record<string, unknown>) => {
      journeyCalls.push(o);
      return { outcome: "ok" };
    }) as unknown as CheckRunners["journey"];
    const goalCalls: Array<Record<string, unknown>> = [];
    const goal = (async (o: Record<string, unknown> & { outDir?: string }) => {
      goalCalls.push(o);
      const resultPath = join(o.outDir ?? dir, "explore-2026-09-24T10-00-00-000Z.result.json");
      writeFileSync(resultPath, JSON.stringify({ missionOutcome: "clean", exitCode: 0, result: { strategy: "goal", missionOutcome: "clean", goalOutcome: "succeeded", outcome: "succeeded", checks: [], target: { seedUrl: URL0 } } }));
      return { missionOutcome: "clean", goalOutcome: "succeeded", outcome: "succeeded", actions: 1, resultPath };
    }) as unknown as CheckRunners["goal"];
    const fetched: string[] = [];
    const realFetch = globalThis.fetch;
    globalThis.fetch = (async (url: string, init: { body?: string }) => {
      fetched.push(`${url} ${init.body ?? ""}`);
      return new Response("{}", { status: 200 });
    }) as unknown as typeof fetch;
    const gw: CheckGateways = { judge: {} as CheckGateways["judge"], gen: {} as CheckGateways["gen"], usage: new UsageTracker() };
    let r: Awaited<ReturnType<typeof runCheck>>;
    try {
      r = await runCheck({
        suite: s,
        outDir: join(dir, "out"),
        journeysDir: dir,
        runners: { journey, goal },
        gateways: async () => gw,
        aiMode: "fake",
        env: { SHOP_PASSWORD: "hunter2-secret" },
      });
    } finally {
      globalThis.fetch = realFetch;
    }
    expect(r.items.map((i) => [i.kind, i.name, i.verdict])).toEqual([
      ["journey", "plan-status", "passed"],
      ["goal", "plan", "passed"],
    ]);
    expect(journeyCalls[0]).toMatchObject({ id: "plan-status", storageState: join(dir, "state.json") });
    const fx = (journeyCalls[0]?.fixtures as (site: string) => { specHash: string } | undefined)("https://shop.example");
    expect(fx?.specHash).toMatch(/^[0-9a-f]{16}$/);
    expect(goalCalls[0]).toMatchObject({ storageState: join(dir, "state.json"), secretFields: [{ name: "SHOP_PASSWORD", kind: "value" }] });
    expect(goalCalls[0]?.fixtures).toBeDefined();
    // The goal's fixture ran (the secret only in the request body) and nothing written holds it.
    expect(fetched).toEqual(['https://shop.example/api/reset {"password":"hunter2-secret"}']);
    for (const f of [r.junitPath, r.sarifPath, r.jsonPath, r.reportPath, ...r.results]) expect(readFileSync(f, "utf8")).not.toContain("hunter2-secret");
  });

  it("an unset secret-field variable is a preflight refusal naming it, before anything runs", async () => {
    const s = await authedSuite();
    const journeyCalls: unknown[] = [];
    const journey = (async (o: unknown) => {
      journeyCalls.push(o);
      return { outcome: "ok" };
    }) as unknown as CheckRunners["journey"];
    await expect(runCheck({ suite: s, outDir: join(dir, "out"), journeysDir: dir, runners: { journey }, env: {} })).rejects.toThrow(/SHOP_PASSWORD is not set/);
    expect(journeyCalls).toEqual([]);
  });
});

describe("changed-route matching", () => {
  it("matches concrete routes and globs both ways; unknown routes always run", () => {
    expect(affectedBy(["/cart"], ["/cart/**"])).toBe(true);
    expect(affectedBy(["/cart/checkout"], ["/cart/**"])).toBe(true);
    expect(affectedBy(["/cart/**"], ["/cart/checkout"])).toBe(true);
    expect(affectedBy(["/settings/**"], ["/cart/**"])).toBe(false);
    expect(affectedBy(undefined, ["/cart/**"])).toBe(true);
  });
});

describe("suite validation", () => {
  const refuse = (raw: unknown): string => {
    try {
      parseSuite(raw, "s.json");
    } catch (e) {
      expect(e).toBeInstanceOf(SuiteError);
      return (e as Error).message;
    }
    throw new Error("accepted");
  };

  it("refuses a typo'd field, a goal without success checks or a bad budget, and resolves paths against the suite file", () => {
    expect(refuse({ version: 1, targets: [{ name: "a", url: URL0, jouneys: [] }] })).toBe(
      "s.json: $.targets[0].jouneys: unknown field (allowed: name, url, allow, storageState, secretFields, fixtures, invariants, journeysDir, journeys, goals, missions, verifyFix, viewport, device, geolocation; and explore's options by camelCase name, e.g. deny, apiPrefix, logSource)",
    );
    expect(refuse({ version: 1, targets: [{ name: "a", url: URL0, goals: [{ goal: "g" }] }] })).toMatch(/goals\[0\]\.success: at least one success check/);
    expect(refuse({ version: 2, targets: [{ name: "a", url: URL0 }] })).toBe("s.json: $.version: must be 1");
    expect(refuse({ version: 1, budget: { maxActions: -1 }, targets: [{ name: "a", url: URL0 }] })).toBe("s.json: $.budget.maxActions: must be a positive integer");
    mkdirSync(join(dir, "inv"));
    const ok = parseSuite({ version: 1, targets: [{ name: "a", url: URL0, invariants: ["inv/x.json"] }] }, join(dir, "s.json"));
    expect(ok.targets[0]?.invariants).toEqual([join(dir, "inv/x.json")]);
  });

  it("#213: reports every problem, not just the first — a bad root field, a bad budget field and a target's own bad field all together", () => {
    const msg = refuse({
      version: 2,
      budget: { maxActions: -1 },
      targets: [
        { name: "a", url: URL0, jouneys: [] },
        { name: "b", url: "not-a-url" },
      ],
    });
    expect(msg).toContain("s.json: $.version: must be 1");
    expect(msg).toContain("s.json: $.budget.maxActions: must be a positive integer");
    expect(msg).toContain("s.json: $.targets[0].jouneys: unknown field");
    expect(msg).toContain("s.json: $.targets[1].url: not a URL");
  });

  it("#213: within one target, an invalid goal's problem does not hide an invalid mission's — both sibling items are validated independently", () => {
    const msg = refuse({
      version: 1,
      targets: [
        {
          name: "a",
          url: URL0,
          goals: [{ goal: "g" }],
          missions: [{ strategy: "bogus" }],
        },
      ],
    });
    expect(msg).toContain("$.targets[0].goals[0].success: at least one success check is required");
    expect(msg).toContain("$.targets[0].missions[0].strategy: must be one of");
  });
});

describe("check suites: viewport/device and the exploratory strategy (surface-wiring audit)", () => {
  it("parses a target default and item overrides; refuses an unknown device or viewport+device, naming the path", () => {
    const s = suite(0, {}, {
      viewport: "1280x800",
      missions: [
        { name: "home", strategy: "feature", feature: "home" },
        { name: "mobile", strategy: "exploratory", device: "iPhone 13" },
      ],
    });
    const t = s.targets[0]!;
    expect(t.emulation).toEqual({ viewport: { width: 1280, height: 800 } });
    expect(t.missions.map((m) => [m.strategy, m.emulation])).toEqual([
      ["feature", undefined],
      ["exploratory", { device: "iPhone 13" }],
    ]);
    expect(() => suite(0, {}, { device: "Nokia 3310" })).toThrow(/\$\.targets\[0\]: .*Nokia 3310/);
    expect(() => suite(0, {}, { missions: [{ strategy: "coverage", viewport: "375x812", device: "iPhone 13" }] })).toThrow(SuiteError);
  });

  // #213: two verifyFix items that both omit `name` and share a fingerprint would otherwise both
  // default to `verify-<fingerprint>`, colliding in the JUnit output (same classname AND name).
  it("refuses (SuiteError) two verifyFix items with the same default name — give one an explicit name", () => {
    const fp = "0123456789abcdef";
    expect(() =>
      suite(0, {}, { missions: [], verifyFix: [{ result: "a.result.json", fingerprint: fp }, { result: "b.result.json", fingerprint: fp }] }),
    ).toThrow(SuiteError);
    expect(() =>
      suite(0, {}, { missions: [], verifyFix: [{ result: "a.result.json", fingerprint: fp }, { result: "b.result.json", fingerprint: fp }] }),
    ).toThrow(/duplicate verifyFix name/);
    // An explicit name on either one disambiguates it.
    const s = suite(0, {}, { missions: [], verifyFix: [{ name: "a", result: "a.result.json", fingerprint: fp }, { result: "b.result.json", fingerprint: fp }] });
    expect(s.targets[0]!.verifyFix.map((v) => v.name)).toEqual(["a", `verify-${fp}`]);
  });

  it("each item runs under its own emulation, else the target's; exploratory runs the coverage runner as exploratory", async () => {
    const usage = new UsageTracker();
    const gw: CheckGateways = { judge: {} as CheckGateways["judge"], gen: {} as CheckGateways["gen"], usage };
    const f = featureRunner([{ spend: 1 }]);
    const featureSeen: unknown[] = [];
    const feature = (async (o: { emulation?: unknown }) => {
      featureSeen.push(o.emulation);
      return f.runner(o as never);
    }) as unknown as CheckRunners["feature"];
    const coverageSeen: Array<{ strategy?: string; emulation?: unknown }> = [];
    const coverage = (async (o: { strategy?: string; emulation?: unknown; outDir?: string }) => {
      coverageSeen.push({ ...(o.strategy === undefined ? {} : { strategy: o.strategy }), emulation: o.emulation });
      const resultPath = join(o.outDir ?? dir, "coverage-2026-09-24T10-00-00-000Z.result.json");
      // #211: strategy comes from content, never the file name.
      const result = { strategy: o.strategy ?? "coverage", target: { seedUrl: URL0, allowlist: ["https://shop.example"] }, transcript: [], defects: [], hangs: [] };
      writeFileSync(resultPath, JSON.stringify({ missionOutcome: "clean", exitCode: 0, result }));
      return { ...result, resultPath, missionOutcome: "clean", exitCode: 0 };
    }) as unknown as CheckRunners["coverage"];
    const s = suite(0, {}, {
      viewport: "1280x800",
      missions: [
        { name: "home", strategy: "feature", feature: "home" },
        { name: "mobile", strategy: "exploratory", device: "iPhone 13" },
      ],
    });
    await runCheck({ suite: s, outDir: join(dir, "out"), journeysDir: dir, runners: { feature, coverage }, gateways: async () => gw, aiMode: "fake" });
    expect(featureSeen).toEqual([{ viewport: { width: 1280, height: 800 } }]);
    expect(coverageSeen).toEqual([{ strategy: "exploratory", emulation: { device: "iPhone 13" } }]);
  });
});

describe("#225: a usability mission's success checks are honoured, never ignored", () => {
  it("parses success/successWhen on a usability mission (refused on any other strategy) and passes them to the usability runner", async () => {
    const s = suite(0, {}, {
      missions: [
        { name: "bio", strategy: "usability", goal: "save a bio", appClass: "consumer", success: ["requestMade:PUT /api/profile"], successWhen: "held", allowVacuousChecks: true },
      ],
    });
    expect(s.targets[0]?.missions[0]).toMatchObject({ success: ["requestMade:PUT /api/profile"], successWhen: "held" });
    expect(() => suite(0, {}, { missions: [{ strategy: "coverage", success: ["urlIncludes:/x"] }] })).toThrow(/success: applies only to goal items and usability missions/);
    expect(() => suite(0, {}, { missions: [{ strategy: "usability", goal: "g", appClass: "consumer", successWhen: "held" }] })).toThrow(/successWhen: needs at least one success check/);

    const usage = new UsageTracker();
    const gw: CheckGateways = { judge: {} as CheckGateways["judge"], gen: {} as CheckGateways["gen"], usage };
    const seen: Array<{ successChecks?: unknown; successWhen?: unknown; allowVacuousChecks?: unknown }> = [];
    const usability = (async (o: { successChecks?: unknown; successWhen?: unknown; allowVacuousChecks?: unknown }) => {
      seen.push({ successChecks: o.successChecks, successWhen: o.successWhen, allowVacuousChecks: o.allowVacuousChecks });
      const resultPath = join(dir, "usability-2026-09-25T10-00-00-000Z.recording.result.json");
      writeFileSync(resultPath, JSON.stringify({ missionOutcome: "clean", exitCode: 0, result: { strategy: "usability", report: null } }));
      return { missionOutcome: "clean", exitCode: 0, resultPath, reportPath: null, transcriptPath: join(dir, "none.transcript.json"), analysisUnavailable: "fake" };
    }) as unknown as CheckRunners["usability"];
    await runCheck({ suite: s, outDir: join(dir, "out-225"), journeysDir: dir, runners: { usability }, gateways: async () => gw, aiMode: "fake" });
    expect(seen).toEqual([{ successChecks: [{ kind: "requestMade", method: "PUT", pathGlob: "/api/profile" }], successWhen: "held", allowVacuousChecks: true }]);
  });
});

describe("#213: a usability item's resultPath is the persisted result, which carries its UX findings", () => {
  it("points at <stem>.recording.result.json (not the UX report), and its UX findings are read from it", async () => {
    const s = suite(0, {}, { missions: [{ name: "bio", strategy: "usability", goal: "save a bio", appClass: "consumer" }] });
    const usage = new UsageTracker();
    const gw: CheckGateways = { judge: {} as CheckGateways["judge"], gen: {} as CheckGateways["gen"], usage };
    const outDir = join(dir, "out-213-ux");
    mkdirSync(outDir, { recursive: true });
    const stem = join(outDir, "usability-2026-09-25T11-00-00-000Z");
    const report = {
      headline: "h",
      findings: [{ rubricItemId: "nielsen-1", route: "/profile", severity: "major", confidence: 0.9, observation: "No feedback after Save.", citation: { source: "S", ref: "r" } }],
    };
    const usability = (async () => {
      writeFileSync(`${stem}.json`, JSON.stringify(report));
      writeFileSync(
        `${stem}.recording.result.json`,
        JSON.stringify({ missionOutcome: "clean", exitCode: 0, result: { strategy: "usability", target: { seedUrl: URL0 }, report, defects: [] } }),
      );
      return { missionOutcome: "clean", exitCode: 0, resultPath: `${stem}.recording.result.json`, reportPath: `${stem}.json`, transcriptPath: join(dir, "none.transcript.json") };
    }) as unknown as CheckRunners["usability"];
    const r = await runCheck({ suite: s, outDir, journeysDir: dir, runners: { usability }, gateways: async () => gw, aiMode: "fake" });
    const item = r.items.find((i) => i.strategy === "usability");
    expect(item?.resultPath).toBe(`${stem}.recording.result.json`);
    const run = loadRunFile(item!.resultPath!);
    expect(run?.mode).toBe("usability");
    expect(run?.observations.some((o) => JSON.stringify(o).includes("nielsen-1"))).toBe(true);
  });
});

describe("#211: a verifyFix item's strategy comes from its result's content, never its file name", () => {
  it("a renamed result file gives the same verdict as the original — FAILED (exit 1), never an ERROR from a lost identity", async () => {
    const resultsDir = join(dir, "baseline");
    mkdirSync(resultsDir, { recursive: true });
    const fp = "b8b841bad287ceb7";
    // A real adversarial result's content (schemaVersion-era shape, `strategy` set): renaming the
    // file must not change how it is read.
    const content = JSON.stringify({
      missionOutcome: "defects-found",
      exitCode: 1,
      result: {
        strategy: "adversarial",
        target: { seedUrl: URL0, allowlist: ["https://shop.example"] },
        defects: [invariantDefect(fp)],
        hangs: [],
        advisories: [],
      },
    });
    const original = join(resultsDir, "adversarial-2026-09-20T10-00-00-000Z.result.json");
    const renamed = join(resultsDir, "renamed.result.json");
    writeFileSync(original, content);
    writeFileSync(renamed, content);

    // A fake replay that always reports the defect still reproduces, whatever `resultPath` names.
    const verifyFix = (async () => ({
      fingerprint: fp,
      verdict: "still-reproduces",
      observedFingerprints: [fp],
      replay: { outcome: "completed" },
      reason: "the defect reproduced",
      exitCode: 1,
    })) as unknown as CheckRunners["verifyFix"];

    for (const resultPath of [original, renamed]) {
      const s = suite(0, {}, { verifyFix: [{ name: "vf", result: resultPath, fingerprint: fp }] });
      const r = await runCheck({ suite: s, outDir: join(dir, `out-${basename(resultPath)}`), journeysDir: dir, runners: { verifyFix } });
      expect(r.items[0]).toMatchObject({ verdict: "failed", status: "ran" });
      expect(r).toMatchObject({ verdict: "fail", exitCode: 1 });
      expect(r.summary.gatingFindings).toBe(1);
    }
  });
});

describe("#214: `check` never gates on an advisory defect (a Jev judgment alone)", () => {
  const flagged = {
    fingerprint: "a1b2c3d4e5f60718",
    kind: "judgment-flagged-state",
    stateFingerprint: "s1",
    url: `${URL0}?saved=1`,
    title: "judgment flagged defect",
    advisory: true,
  };
  function coverageRunner(extra: unknown[] = [], missionOutcome = "clean"): CheckRunners["coverage"] {
    return (async (o: { strategy?: string; outDir?: string }) => {
      const resultPath = join(o.outDir ?? dir, "coverage-2026-09-26T10-00-00-000Z.result.json");
      const result = {
        strategy: o.strategy ?? "coverage",
        target: { seedUrl: URL0, allowlist: ["https://shop.example"] },
        transcript: [{ step: 0, op: "click" }],
        defects: [flagged, ...extra],
        coverage: { defects: [{ ...flagged, reason: "judgment flagged defect", recording: { version: "1", site: URL0, pages: [] } }] },
        hangs: [],
      };
      const exitCode = missionOutcome === "defects-found" ? 1 : 0;
      writeFileSync(resultPath, JSON.stringify({ missionOutcome, exitCode, result }));
      return { ...result, resultPath, missionOutcome, exitCode };
    }) as unknown as CheckRunners["coverage"];
  }
  const run = (coverage: CheckRunners["coverage"], extra: Record<string, unknown> = {}) => {
    const gw: CheckGateways = { judge: {} as CheckGateways["judge"], gen: {} as CheckGateways["gen"], usage: new UsageTracker() };
    const s = suite(0, extra, { missions: [{ name: "cov", strategy: "coverage" }] });
    return runCheck({ suite: s, outDir: join(dir, "out"), journeysDir: dir, runners: { coverage }, gateways: async () => gw, aiMode: "fake" });
  };

  it("a coverage run whose only defect is judgment-flagged passes: listed as an advisory finding, not gating", async () => {
    const r = await run(coverageRunner());
    expect(r).toMatchObject({ verdict: "pass", exitCode: 0 });
    expect(r.items[0]).toMatchObject({ verdict: "passed", gating: [] });
    expect(r.findings.some((f) => f.severity === "advisory")).toBe(true);
    expect(r.findings.some((f) => f.severity === "hard")).toBe(false);
  });

  it("an advisory defect of any kind is not gating; a hard-signal defect beside it still gates", async () => {
    const advisory5xx = { fingerprint: "0f0e0d0c0b0a0908", kind: "http-5xx", route: "/app", url: URL0, title: "PUT /api → 500", advisory: true };
    expect(await run(coverageRunner([advisory5xx]))).toMatchObject({ verdict: "pass", exitCode: 0 });
    const hard5xx = { ...advisory5xx, fingerprint: "1f1e1d1c1b1a1918", advisory: undefined };
    rmSync(join(dir, "out"), { recursive: true, force: true });
    expect(await run(coverageRunner([hard5xx], "defects-found"))).toMatchObject({ verdict: "fail", exitCode: 1 });
  });
});

describe("#293: a journey-anchored suite mission (fromJourney/atStep)", () => {
  const journey = (promoted = true) => ({
    metadata: { id: "order", name: "Order", promoted, params: ["name"], createdAtIso: "2026-10-01T00:00:00.000Z", anchors: [{ name: "review", step: 2 }] },
    recording: {
      version: "1",
      site: "https://shop.example",
      pages: [
        {
          url: "/app",
          steps: [
            { step: { kind: "navigate" as const, url: "/app", expect: { kind: "urlIncludes" as const, text: "/app" } } },
            { step: { kind: "fill" as const, target: { label: "Name" }, value: { var: "name" }, expect: { kind: "visible" as const, target: { label: "Name" } } }, variableName: "name" },
          ],
        },
      ],
    },
  });

  it("parses the anchored fields and refuses them without their partner, with a url, or on a feature mission", () => {
    const s = suite(0, {}, { missions: [{ name: "a", strategy: "adversarial", fromJourney: "order", atStep: "review", params: { name: "x" } }] });
    expect(s.targets[0]?.missions[0]).toMatchObject({ fromJourney: "order", atStep: "review", params: { name: "x" } });
    expect(suite(0, {}, { missions: [{ strategy: "coverage", fromJourney: "order", atStep: 2 }] }).targets[0]?.missions[0]?.atStep).toBe("2");
    expect(() => suite(0, {}, { missions: [{ strategy: "coverage", fromJourney: "order" }] })).toThrow(/fromJourney and atStep go together/);
    expect(() => suite(0, {}, { missions: [{ strategy: "coverage", fromJourney: "order", atStep: 2, url: URL0 }] })).toThrow(/url: cannot be combined with fromJourney/);
    expect(() => suite(0, {}, { missions: [{ strategy: "feature", feature: "f", fromJourney: "order", atStep: 2 }] })).toThrow(/a feature mission cannot start from a Journey/);
  });

  it("resolves the prefix at preflight and hands it to the runner, which starts where it lands; an unpromoted Journey refuses the suite", async () => {
    await new FsJourneyStore(dir).put(journey());
    const usage = new UsageTracker();
    const gw: CheckGateways = { judge: {} as CheckGateways["judge"], gen: {} as CheckGateways["gen"], usage };
    const seen: Array<{ seedUrl: string; branch?: unknown }> = [];
    const adversarial = (async (o: { seedUrl: string; outDir?: string; journeyPrefix?: { branch: unknown } }) => {
      seen.push({ seedUrl: o.seedUrl, branch: o.journeyPrefix?.branch });
      const resultPath = join(o.outDir ?? dir, "adversarial-2026-10-01T10-00-00-000Z.result.json");
      const result = { strategy: "adversarial", target: { seedUrl: o.seedUrl, allowlist: ["https://shop.example"] }, defects: [], hangs: [], advisories: [] };
      writeFileSync(resultPath, JSON.stringify({ missionOutcome: "clean", exitCode: 0, result }));
      return { ...result, resultPath, outcome: "clean", missionOutcome: "clean", exitCode: 0 };
    }) as unknown as CheckRunners["adversarial"];
    const s = suite(0, {}, { missions: [{ name: "review", strategy: "adversarial", fromJourney: "order", atStep: "review", params: { name: "x" } }] });
    const r = await runCheck({ suite: s, outDir: join(dir, "out-293"), journeysDir: dir, runners: { adversarial }, gateways: async () => gw, aiMode: "fake" });
    expect(r.items.map((i) => [i.name, i.verdict])).toEqual([["review", "passed"]]);
    expect(seen).toEqual([{ seedUrl: "https://shop.example/app", branch: { journeyId: "order", step: 2, anchor: "review", stepLabel: 'fill field "Name" with <param name>' } }]);

    // #293 sweep: atStep "all" runs one item per stop point, its maxActions split evenly over them.
    const sweepSeen: Array<{ step: unknown; maxActions?: number }> = [];
    const sweeping = (async (o: { seedUrl: string; outDir?: string; bounds?: { maxActions?: number }; journeyPrefix?: { branch: { step: number; anchor?: string } } }) => {
      sweepSeen.push({ step: o.journeyPrefix?.branch.anchor ?? o.journeyPrefix?.branch.step, ...(o.bounds?.maxActions === undefined ? {} : { maxActions: o.bounds.maxActions }) });
      return adversarial(o as never);
    }) as unknown as CheckRunners["adversarial"];
    const sw = suite(0, {}, { missions: [{ name: "sweep", strategy: "adversarial", fromJourney: "order", atStep: "all", params: { name: "x" }, maxActions: 6 }] });
    const swept = await runCheck({ suite: sw, outDir: join(dir, "out-293s"), journeysDir: dir, runners: { adversarial: sweeping }, gateways: async () => gw, aiMode: "fake" });
    expect(swept.items.map((i) => i.name)).toEqual(["sweep@1", "sweep@review"]);
    expect(sweepSeen).toEqual([{ step: 1, maxActions: 3 }, { step: "review", maxActions: 3 }]);

    await new FsJourneyStore(dir).put(journey(false));
    await expect(runCheck({ suite: s, outDir: join(dir, "out-293b"), journeysDir: dir, runners: { adversarial }, gateways: async () => gw, aiMode: "fake" })).rejects.toThrow(/mission review: journey 'order' is not promoted/);
  });
});
