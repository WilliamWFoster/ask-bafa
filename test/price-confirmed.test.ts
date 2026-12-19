import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { confirmedGenerate } from "../src/anthropic-generate";
import { pricesConfirmed } from "../src/prices";
import { createHandler } from "../src/server";
import { memoryStore } from "../src/store";

const LIVE = { checkedOn: "2026-12-20", checkedFrom: "live pricing page" };
const CACHED = { checkedOn: "2026-11-03", checkedFrom: "cached reference, not yet the live page" };

// S4: the cap is counted in dollars, so it means nothing until William has checked the prices on the live page.
describe("prices confirmed on the live page", () => {
  it("needs both a new date and the live page as the source", () => {
    expect(pricesConfirmed(LIVE)).toBe(true);
    expect(pricesConfirmed(CACHED)).toBe(false);
    expect(pricesConfirmed({ ...LIVE, checkedOn: "2026-11-03" })).toBe(false);
    expect(pricesConfirmed({ ...CACHED, checkedOn: "2026-12-20" })).toBe(false);
    expect(pricesConfirmed({ ...LIVE, checkedFrom: "not yet checked" })).toBe(false);
  });

  it("without it, the server runs with the AI off and code still answers", async () => {
    let calls = 0;
    const client = { messages: { create: async () => { calls++; throw new Error("no reply"); } } };
    const askWith = async (price: typeof LIVE, question: string) => {
      const handle = createHandler({ store: memoryStore().store, generate: confirmedGenerate(() => client, price), origins: [] });
      return (await handle(new Request("https://ask.test/api/ask", { method: "POST", body: JSON.stringify({ question }) }), "v")).json();
    };

    expect((await askWith(CACHED, "What does Zocks cost?")).lead).toContain("Zocks publishes its prices.");
    expect((await askWith(CACHED, "What is Zocks best for?")).kind).toBe("unavailable");
    expect(calls).toBe(0);
    await askWith(LIVE, "What is Zocks best for?");
    expect(calls).toBe(1);
  });

  // A made-up key and a dead address: if the price check were gone, this would fail without reaching the API.
  it.skipIf(pricesConfirmed())("eval:live refuses on unconfirmed prices even with a key", () => {
    const env = { ...process.env, ANTHROPIC_API_KEY: "test-only", ANTHROPIC_BASE_URL: "http://127.0.0.1:9" };
    expect(() => execFileSync(process.execPath, ["--import", "tsx", "scripts/eval-live.ts"], { encoding: "utf8", env, stdio: "pipe" })).toThrow(/src\/prices\.ts/);
  }, 30_000); // it starts a process, which can take over five seconds on a busy computer
});
