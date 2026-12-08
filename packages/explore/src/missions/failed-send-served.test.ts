import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { FakeGenerationGateway } from "@jevitate/ai-core";
import { BrowseTheWeb, CastActor } from "@jevitate/screenplay";
import { runGoalBasedMission, type GoalBasedResult } from "./goal-based.js";
import { PreferenceJudge, withSession, useSkippingTime } from "../testkit.js";

// #304: Node and page time skip idle waits (settle windows, hang ceilings, polls); assertions unchanged.
useSkippingTime({ per: "all" });

/**
 * #241 — a `send` into "Start a new inquiry" sent nothing (Enter there does nothing; the real action
 * is a separate Continue button), yet the loop waited ~15 minutes on "the reply is still on its way"
 * while only the page's background balance poll ran. A send that started no request and changed
 * nothing is a failed send (the model is told), and waits with nothing of the send's in flight are
 * quiet waits that end the run — background polling is not the reply being worked on.
 */

const HTML = `<!doctype html><html><body>
<h1>Workspace</h1>
<p>Balance: <span id="bal">0</span> credits</p>
<label>Start a new inquiry <input id="inq" type="text"></label>
<button id="go" disabled>Continue in this context →</button>
<script>
  setInterval(() => fetch("/api/balance").then((r) => r.json()).then((b) => { document.getElementById("bal").textContent = String(b.credits); }).catch(() => {}), 2000);
</script>
</body></html>`;

const LOCAL_COMPOSER = `<!doctype html><html><body>
<p id="counter">Previous unrelated page status</p>
<section aria-label="Help">
  <div role="log"><p>Old assistant reply: What would you like to report?</p></div>
  <form id="composer"><textarea aria-label="Message"></textarea></form>
  <button form="composer" type="submit">Add</button>
  <button id="close" type="button">Send and close</button>
</section>
<script>
  const log = document.querySelector('[role="log"]');
  const field = document.querySelector('textarea');
  document.querySelector('#composer').onsubmit = (event) => {
    event.preventDefault();
    const row = document.createElement('p');
    row.textContent = field.value;
    log.append(row);
    document.querySelector('#counter').textContent = 'Unrelated status updated after submit';
    if (location.pathname === '/local-reply') {
      const reply = document.createElement('p');
      reply.textContent = 'Added. Send this to the team before you go?';
      log.append(reply);
    }
  };
  document.querySelector('#close').onclick = () => document.body.setAttribute('data-closed', 'yes');
</script>
</body></html>`;

let server: Server;
let origin: string;
beforeAll(async () => {
  server = createServer((req, res) => {
    if (req.url?.startsWith("/api/balance")) return void res.writeHead(200, { "content-type": "application/json" }).end("{\"credits\":0}");
    res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(req.url?.startsWith("/local-") ? LOCAL_COMPOSER : HTML);
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

async function run(path = "/workspace", name = "Start a new inquiry"): Promise<{
  result: GoalBasedResult;
  judge: PreferenceJudge;
  ms: number;
  closed: string | null;
}> {
  // Sends once, then only waits — the model in the report.
  const judge = new PreferenceJudge((n) => (n === 0 ? [{ op: "send", name }] : [{ op: "wait" }]));
  const t0 = Date.now();
  const { result, closed } = await withSession(
    "failed-send-",
    async (session) => {
      const actor = CastActor.named("owner").whoCan(new BrowseTheWeb(session, [origin]));
      const result = await runGoalBasedMission({
        actor,
        judge,
        gen: new FakeGenerationGateway(),
        goal: "Apply for the startup program plan for your workspace and submit the application.",
        allowlist: [origin],
        startUrl: `${origin}${path}`,
        waitOpMs: 500,
        replyWaitMs: 6_000,
        replyCeilingMs: 6_000,
        bounds: { maxDecisions: 30 },
      });
      return { result, closed: await session.page.locator("body").getAttribute("data-closed") };
    },
    origin,
  );
  return { result, judge, closed, ms: Date.now() - t0 };
}

describe("#241 — a send that started nothing is a failed send, not a pending reply", () => {
  it(
    "the model is told its message was not sent, and the waits after it end the run instead of listening on",
    async () => {
      const { result, judge, ms } = await run();
      const send = result.transcript.find((e) => e.op === "send");
      expect(send?.actOk).toBe(false);
      expect(send?.reason).toMatch(/message was not sent/);
      expect(judge.states.some((s) => s.history.some((h) => /message was not sent: .*look for a send \/ continue control/.test(h)))).toBe(true);
      expect(result.transcript.some((e) => /the reply is still on its way/.test(e.reason ?? ""))).toBe(false);
      expect(result.run.stop).toBe("no-progress");
      // The page's first balance poll, landing in a wait after the failed send, is not the send's
      // work: no wait reads as "still working", so the quiet-wait cap ends the run after exactly 3.
      const waits = result.transcript.filter((e) => e.op === "wait");
      expect(waits.filter((e) => /the app is still working/.test(e.reason ?? ""))).toEqual([]);
      expect(waits.length).toBe(3);
      // Never the reply ceiling per wait: bounded well below the old listen-on loop (generous under load).
      expect(ms).toBeLessThan(120_000);
    },
    180_000,
  );
});

describe("#891 — local composer submission", () => {
  it("uses the associated Add submitter and recognizes a local reply without a request", async () => {
    const { result, judge, closed } = await run("/local-reply", "Message");
    const send = result.transcript.find((entry) => entry.op === "send");
    expect(send?.actOk).toBe(true);
    expect(judge.states.some((state) => state.history.some((line) => line.includes('via "Add" → reply:') && line.includes("Added.")))).toBe(true);
    expect(closed).toBeNull();
  }, 120_000);

  it("recognizes a local echo as sent without treating unrelated status as a reply", async () => {
    const { result, closed } = await run("/local-no-reply", "Message");
    const send = result.transcript.find((entry) => entry.op === "send");
    expect(send?.actOk).toBe(true);
    expect(send?.reply).toMatchObject({ received: false, text: "" });
    expect(closed).toBeNull();
  }, 120_000);
});
