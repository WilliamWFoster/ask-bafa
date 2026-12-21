import { APIConnectionError, APIConnectionTimeoutError, APIError } from "@anthropic-ai/sdk";
import { describe, expect, it, vi } from "vitest";
import type { Generate } from "../src/answer";
import { anthropicGenerate } from "../src/anthropic-generate";
import { createHandler, MAX_REPLY_TOKENS, type ServerOptions } from "../src/server";
import { memoryStore, type Store, type Switch } from "../src/store";

const ORIGIN = "https://bestaiforadvisors.com";
const NOW = new Date("2026-12-19T15:00:00Z");
/** Only the model can answer this one; "What does Zocks cost?" is answered by code when the model is off. */
const AI_QUESTION = "What is Zocks best for?";
const REPLY = { answer: "Zocks is a meeting notetaker.", recordIds: ["tool:zocks"], notFound: false, needsContext: false };

function setUp(opts: Partial<ServerOptions> & { position?: Switch; broken?: Partial<Store> } = {}) {
  const { position, broken, ...rest } = opts;
  const memory = memoryStore(position);
  const prompts: string[] = [];
  const generate: Generate = async ({ user }) => {
    prompts.push(user);
    return { text: JSON.stringify(REPLY), inputTokens: 2000, outputTokens: 100, model: "claude-haiku-5-5" };
  };
  const handle = createHandler({ store: { ...memory.store, ...broken }, generate, origins: [ORIGIN], now: () => NOW, ...rest });
  const post = (path: string, body: unknown, visitor = "203.0.113.7", headers: Record<string, string> = {}) =>
    handle(new Request(`https://ask.test${path}`, { method: "POST", headers: { origin: ORIGIN, "content-type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) }), visitor);
  const ask = async (question: string, visitor?: string) => (await post("/api/ask", { question }, visitor)).json();
  return { ...memory, prompts, handle, post, ask };
}

describe("POST /api/ask", () => {
  it("returns the answer with an id and nothing internal", async () => {
    const { post, prompts } = setUp();

    const res = await post("/api/ask", { question: AI_QUESTION });
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(prompts).toHaveLength(1);
    expect(body).toMatchObject({ kind: "answer", lead: REPLY.answer });
    expect(Object.keys(body).sort()).toEqual(["citations", "disclosures", "id", "kind", "lead", "links", "next", "proof", "text", "warnings"]);
  });
});

// Q4, L5, L12
describe("the log", () => {
  it("keeps one entry per question, with the model the API reported and never the visitor", async () => {
    const { ask, entries } = setUp();
    const { id } = await ask(AI_QUESTION);

    expect(entries).toEqual([
      { id, date: "2026-12-19", question: AI_QUESTION, kind: "answer", path: "C", recordIds: expect.any(Array), blocked: false,
        inputTokens: 2000, outputTokens: 100, costUsd: 0.00025, latencyMs: expect.any(Number), model: "claude-haiku-5-5" },
    ]);
    expect(JSON.stringify(entries)).not.toContain("203.0.113.7");
  });

  it("flags a model other than the pinned one", async () => {
    const { ask, entries } = setUp({ generate: async () => ({ text: JSON.stringify(REPLY), inputTokens: 1, outputTokens: 1, model: "claude-other" }) });
    await ask(AI_QUESTION);
    expect(entries[0]).toMatchObject({ model: "claude-other", modelMismatch: true });
  });

  it("removes planted details before the model and the log see them", async () => {
    const { ask, entries, prompts } = setUp();
    await ask("Is Zocks good for jane.doe@example.com at 312-555-0187?");
    expect(entries[0].question).toBe("Is Zocks good for [removed] at [removed]?");
    expect(prompts[0]).toContain("Is Zocks good for [removed] at [removed]?");
    expect(prompts[0]).not.toMatch(/jane\.doe|555-0187/);
  });

  it("keeps no question text, and asks no model, when the scrubber is not sure", async () => {
    const { ask, entries, prompts } = setUp();
    await ask("Is Zocks good for @janedoe?");
    expect(entries).toHaveLength(1);
    expect(entries[0]).not.toHaveProperty("question");
    expect(prompts).toEqual([]);
  });

  it("counts a question with no tool and no category word as gated", async () => {
    const { ask, entries } = setUp();
    await ask("What should I focus on this year?");
    expect(entries[0].event).toBe("gated");
  });

  it("rolls entries older than 90 days into weekly totals", async () => {
    let now = new Date("2026-09-19T12:00:00Z");
    const { ask, entries, weeks } = setUp({ now: () => now });
    await ask("What does Zocks cost?");
    now = new Date("2026-12-18T12:00:00Z"); // exactly 90 days later
    await ask("What does Jump cost?");
    expect(entries).toHaveLength(2);
    now = new Date("2026-12-19T12:00:00Z");
    await ask("What does Wealthbox cost?");
    expect(entries.map((e) => e.question)).toEqual(["What does Jump cost?", "What does Wealthbox cost?"]);
    expect(weeks.get("2026-09-14")?.questions).toBe(1);
  });
});

describe("the daily roll-up", () => {
  it("is tried again on the next question when it failed, and only once a day when it worked", async () => {
    let tries = 0;
    const { ask } = setUp({ broken: { rollUp: async () => { if (++tries === 1) throw new Error("down"); } } });
    for (let i = 0; i < 3; i++) await ask("What does Zocks cost?");
    expect(tries).toBe(2);
  });
});

// L11
describe("the switch", () => {
  it("ai-off: never calls the model, and code answers keep working", async () => {
    const { ask, prompts } = setUp({ position: "ai-off" });
    expect((await ask("What does Zocks cost?")).lead).toContain("Zocks publishes its prices.");
    await ask(AI_QUESTION);
    expect(prompts).toEqual([]);
  });

  it("all-off holds when a later switch read fails", async () => {
    let reads = 0;
    const { ask } = setUp({ broken: { readSwitch: async () => { if (reads++) throw new Error("store down"); return "all-off"; } } });
    expect((await ask(AI_QUESTION)).kind).toBe("paused");
    expect((await ask("What does Zocks cost?")).kind).toBe("paused");
  });

  it("all-off: the paused template with site links and /talk/, and no model call", async () => {
    const { ask, prompts } = setUp({ position: "all-off" });
    const a = await ask("What does Zocks cost?");
    expect(a).toMatchObject({ kind: "paused", text: "Ask BAFA is paused for a check." });
    expect(a.links.map((l: { url: string }) => l.url)).toEqual([`${ORIGIN}/tool-finder/`, `${ORIGIN}/methodology/`, `${ORIGIN}/talk/`]);
    expect(prompts).toEqual([]);
  });

  it("is read on every question", async () => {
    let position: Switch = "on";
    const { ask, prompts } = setUp({ broken: { readSwitch: async () => position } });
    await ask(AI_QUESTION);
    position = "ai-off";
    await ask(AI_QUESTION);
    expect(prompts).toHaveLength(1);
  });

  it.each([
    ["throws", async () => { throw new Error("secret store address"); }],
    ["is empty", async () => undefined],
    ["holds a typo", async () => "ON" as Switch],
  ])("counts as ai-off when the store %s", async (_, readSwitch) => {
    const { ask, prompts } = setUp({ broken: { readSwitch } });
    expect((await ask("What does Zocks cost?")).kind).toBe("answer");
    await ask(AI_QUESTION);
    expect(prompts).toEqual([]);
  });
});

// Q2, L10
describe("the monthly cap", () => {
  it("adds what a reply cost to this month's spend", async () => {
    const { ask, store } = setUp();
    await ask(AI_QUESTION);
    expect(await store.addSpend("2026-12", 0)).toBeCloseTo(0.00025, 10); // 2,000 in at $0.10/M plus 100 out at $0.50/M
  });

  it("over the cap: no model call, code answers still work, and no mention of money limits", async () => {
    const { ask, store, prompts, entries } = setUp();
    await store.addSpend("2026-12", 10);
    const a = await ask(AI_QUESTION);
    expect(prompts).toEqual([]);
    expect(a.kind).toBe("unavailable");
    expect(JSON.stringify(a)).not.toMatch(/\$10\b|budget/);
    expect(entries[0]).toMatchObject({ event: "cap", costUsd: 0, path: "A" });
    expect((await ask("What does Zocks cost?")).lead).toContain("Zocks publishes its prices.");
    expect(await store.addSpend("2026-12", 0)).toBeCloseTo(10, 10);
  });

  it("starts again in a new month", async () => {
    const { ask, store, prompts } = setUp({ now: () => new Date("2027-01-01T00:00:00Z") });
    await store.addSpend("2026-12", 10);
    await ask(AI_QUESTION);
    expect(prompts).toHaveLength(1);
  });

  it("concurrent questions near the cap cannot run past it", async () => {
    // Every reply costs $0.0007, inside the worst case; $0.005 is left.
    let calls = 0;
    const { ask, store } = setUp({
      generate: async () => {
        calls++;
        await new Promise((r) => setTimeout(r, 20));
        return { text: JSON.stringify(REPLY), inputTokens: 2000, outputTokens: 1000 };
      },
    });
    await store.addSpend("2026-12", 9.995);
    await Promise.all(Array.from({ length: 30 }, (_, i) => ask(AI_QUESTION, `visitor ${i}`)));
    expect(calls).toBeGreaterThan(0);
    expect(calls).toBeLessThan(30);
    expect(await store.addSpend("2026-12", 0)).toBeLessThanOrEqual(10);
  });

  it("sets aside at least the reply length the real adapter asks for", async () => {
    let asked = 0;
    const adapter = anthropicGenerate({ messages: { create: async (p) => { asked = p.max_tokens; throw new Error("stop"); } } });
    await adapter({ system: "", user: "" }).catch(() => {});
    expect(MAX_REPLY_TOKENS).toBe(asked);
  });
});

// L10
describe("when something is down", () => {
  it("an API refusal costs nothing, is logged, and code answers it", async () => {
    const { ask, store, entries } = setUp({ generate: async () => { throw Object.assign(new Error("529 overloaded"), { status: 529 }); } });
    const a = await ask(AI_QUESTION);
    expect(JSON.stringify(a)).not.toContain("overloaded");
    expect(entries[0]).toMatchObject({ event: "api down", path: "A", costUsd: 0 });
    expect(await store.addSpend("2026-12", 0)).toBeCloseTo(0, 10);
  });

  const spentAfter = async (error: Error) => {
    const { ask, store } = setUp({ generate: async () => { throw error; } });
    await ask(AI_QUESTION);
    return store.addSpend("2026-12", 0);
  };

  it.each([
    ["a timeout", new APIConnectionTimeoutError()],
    ["a dropped connection", new APIConnectionError({ message: "socket hang up" })],
    ...[408, 500, 504].map((status) => [`a ${status}`, APIError.generate(status, undefined, "failed", new Headers())] as [string, Error]),
  ])("%s may have been billed, so its reservation stays", async (_, error) => {
    expect(await spentAfter(error)).toBeGreaterThan(0);
  });

  it.each([400, 401, 429, 529])("a %s was refused before any work, so its reservation comes back", async (status) => {
    expect(await spentAfter(APIError.generate(status, undefined, "refused", new Headers()))).toBeCloseTo(0, 10);
  });

  it("spend that cannot be read means no model call", async () => {
    const { ask, prompts, entries } = setUp({ broken: { addSpend: async () => { throw new Error("down"); } } });
    await ask(AI_QUESTION);
    expect(prompts).toEqual([]);
    expect(entries[0].event).toBe("store down");
  });

  it("a dead store: code still answers, with no id to report and no raw error", async () => {
    const dead = async () => { throw new Error("secret store address"); };
    const { post, prompts } = setUp({ broken: { append: dead, markReport: dead, readSwitch: dead, addSpend: dead, count: dead, rollUp: dead } });
    const res = await post("/api/ask", { question: "What does Zocks cost?" });
    const a = await res.json();
    expect(res.status).toBe(200);
    expect(a).toMatchObject({ kind: "answer", id: null });
    expect(JSON.stringify(a)).not.toContain("secret");
    expect(prompts).toEqual([]);
  });

  it("a store that never replies is treated as down", async () => {
    vi.useFakeTimers();
    try {
      const hang = () => new Promise<never>(() => {});
      const { ask } = setUp({ broken: { append: hang, readSwitch: hang, rollUp: hang } });
      const pending = ask("What does Zocks cost?");
      await vi.advanceTimersByTimeAsync(10_000);
      expect(await pending).toMatchObject({ kind: "answer", id: null });
    } finally {
      vi.useRealTimers();
    }
  });
});

// L10
describe("the rate limit", () => {
  it("refuses a visitor's 11th question in a minute, in the approved words, and only theirs", async () => {
    let now = NOW;
    const { ask, entries, weeks } = setUp({ now: () => now });
    for (let i = 0; i < 10; i++) expect((await ask("What does Zocks cost?")).kind).toBe("answer");

    expect(await ask("What does Zocks cost?")).toMatchObject({
      kind: "rate limited", id: null, text: "You're asking faster than I can keep up. Try again in a minute.",
    });
    expect((await ask("What does Zocks cost?", "203.0.113.8")).kind).toBe("answer");
    expect(entries).toHaveLength(11);
    expect(weeks.get("2026-12-14")).toEqual({ "event:rate limit": 1 });

    now = new Date(NOW.getTime() + 60_000);
    expect((await ask("What does Zocks cost?")).kind).toBe("answer");
  });
});

// L4
describe("POST /api/report", () => {
  it("marks the answer's log entry with a fixed reason", async () => {
    const { ask, post, entries } = setUp();
    const { id } = await ask("What does Zocks cost?");
    const res = await post("/api/report", { id, reason: "Out of date" });
    expect(res.status).toBe(204);
    expect(entries[0].reported).toBe("Out of date");
  });

  it("refuses an unknown reason or id quietly, storing nothing a visitor typed", async () => {
    const { ask, post, entries } = setUp();
    const { id } = await ask("What does Zocks cost?");
    for (const body of [{ id, reason: "my client Jane" }, { id: "nope", reason: "Out of date" }, { id: 5, reason: "Out of date" }, { id }, null, []]) {
      expect((await post("/api/report", body)).status).toBe(204);
    }
    expect(entries[0]).not.toHaveProperty("reported");
  });

  it("stops passing on reports that come too fast", async () => {
    let marks = 0;
    const { post } = setUp({ broken: { markReport: async () => void marks++ } });
    for (let i = 0; i < 12; i++) await post("/api/report", { id: crypto.randomUUID(), reason: "Out of date" });
    expect(marks).toBe(10);
  });
});

describe("requests that are not right", () => {
  it.each([
    ["bad JSON", "{nope", 400],
    ["no question", {}, 400],
    ["a blank question", { question: "  " }, 400],
    ["a question that is not text", { question: ["hi"] }, 400],
    ["null", null, 400],
    ["a question over 500 characters", { question: `Zocks ${"a".repeat(500)}` }, 400],
    ["a huge body", { question: "Zocks?", setup: { crm: "a".repeat(6000) } }, 413],
  ])("%s gets a clean error", async (_, body, status) => {
    const { post, entries } = setUp();
    const res = await post("/api/ask", body);
    expect(res.status).toBe(status);
    expect(Object.keys(await res.json())).toEqual(["error"]);
    expect(entries).toEqual([]);
  });

  it("bad JSON to the report route gets a 400 too", async () => {
    expect((await setUp().post("/api/report", "{nope")).status).toBe(400);
  });

  it("an unknown path is 404 and a GET is 405", async () => {
    const { handle, post } = setUp();
    expect((await post("/api/other", {})).status).toBe(404);
    expect((await handle(new Request("https://ask.test/api/ask"), "v")).status).toBe(405);
  });

  it("an unexpected failure never shows its own words", async () => {
    const { post, weeks } = setUp({ now: () => new Date(NaN) });
    const res = await post("/api/ask", { question: "What does Zocks cost?" });
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Something went wrong. Please try again." });
    expect(weeks.size).toBe(0);
  });
});

describe("which sites may call it", () => {
  it("answers a listed site's preflight", async () => {
    const { handle } = setUp();
    const res = await handle(new Request("https://ask.test/api/ask", { method: "OPTIONS", headers: { origin: ORIGIN } }), "v");
    expect(res.status).toBe(204);
    expect(res.headers.get("access-control-allow-origin")).toBe(ORIGIN);
    expect(res.headers.get("access-control-allow-methods")).toBe("POST");
    expect(res.headers.get("access-control-allow-headers")).toBe("content-type");
  });

  it("puts the CORS header on answers and on errors", async () => {
    const { post } = setUp();
    for (const body of [{ question: "What does Zocks cost?" }, "{nope"]) {
      const res = await post("/api/ask", body);
      expect(res.headers.get("access-control-allow-origin")).toBe(ORIGIN);
      expect(res.headers.get("vary")).toBe("Origin");
    }
  });

  it("turns another site away before any answer or model call", async () => {
    const { post, prompts, entries } = setUp();
    const res = await post("/api/ask", { question: AI_QUESTION }, "v", { origin: "https://bestaiforadvisors.com.evil.test" });
    expect(res.status).toBe(403);
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
    expect([prompts, entries]).toEqual([[], []]);
  });
});

it("drops setup values that are not in the page's lists", async () => {
  const { post } = setUp({ position: "ai-off" });
  const connect = async (setup: unknown) => (await post("/api/ask", { question: "Does Zocks work with my CRM?", setup })).json();

  expect((await connect({ crm: "wealthbox" })).lead).toContain("Zocks and Wealthbox");
  // RightCapital is a listed tool, but not a CRM, so that dropdown cannot send it.
  for (const bad of [{ crm: "rightcapital" }, { crm: 5 }, { crm: "x".repeat(101) }, ["wealthbox"], "wealthbox", null]) {
    const reply = await connect(bad);
    expect(reply.kind).not.toBe("answer");
    expect(reply.lead).not.toContain("RightCapital");
  }
});

// Before launch (lead state note): the 90 days must hold on days with no questions, so a daily job can call the roll-up.
describe("GET /api/rollup", () => {
  const SECRET = "test-rollup-secret-0123456789";
  const call = (handle: ReturnType<typeof setUp>["handle"], auth?: string) =>
    handle(new Request("https://ask.test/api/rollup", { headers: auth ? { authorization: auth } : {} }), "198.51.100.1");

  it("rolls up old entries with no question asked", async () => {
    let now = new Date("2026-09-19T12:00:00Z");
    const { ask, handle, entries, weeks } = setUp({ now: () => now, rollUpSecret: SECRET });
    await ask("What does Zocks cost?");
    now = new Date("2026-12-19T12:00:00Z");

    expect((await call(handle, `Bearer ${SECRET}`)).status).toBe(204);
    expect(entries).toHaveLength(0);
    expect(weeks.get("2026-09-14")?.questions).toBe(1);
  });

  it("refuses a missing or wrong secret and rolls nothing up", async () => {
    let now = new Date("2026-09-19T12:00:00Z");
    const { ask, handle, entries } = setUp({ now: () => now, rollUpSecret: SECRET });
    await ask("What does Zocks cost?");
    now = new Date("2026-12-19T12:00:00Z");

    expect((await call(handle)).status).toBe(401);
    expect((await call(handle, "Bearer wrong")).status).toBe(401);
    // Same length, so the constant-time comparison itself decides; and only the exact header counts.
    for (const auth of [`Bearer ${SECRET.slice(0, -1)}X`, `bearer ${SECRET}`]) expect((await call(handle, auth)).status).toBe(401);
    const post = await handle(new Request("https://ask.test/api/rollup", { method: "POST", headers: { authorization: `Bearer ${SECRET}` } }), "198.51.100.1");
    expect(post.status).toBe(405);
    expect(entries).toHaveLength(1);
  });

  it("answers 204 again the same day without a second store call", async () => {
    let tries = 0;
    const { handle } = setUp({ rollUpSecret: SECRET, broken: { rollUp: async () => void tries++ } });
    expect((await call(handle, `Bearer ${SECRET}`)).status).toBe(204);
    expect((await call(handle, `Bearer ${SECRET}`)).status).toBe(204);
    expect(tries).toBe(1);
  });

  it("does not exist when no secret is set", async () => {
    const { handle } = setUp();
    expect((await call(handle, "Bearer ")).status).toBe(404);
  });

  it("says so when the store is down", async () => {
    const { handle } = setUp({ rollUpSecret: SECRET, broken: { rollUp: async () => { throw new Error("down"); } } });
    expect((await call(handle, `Bearer ${SECRET}`)).status).toBe(503);
  });
});
