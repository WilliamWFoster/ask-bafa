import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Second fresh review of test round 1's fixes (December 19, 2026).
const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};
const ask = (question: string) => answer(question, { generate: neverCalled });
const priced = (a: { proof: { recordId: string; quote: string }[] }) => a.proof.filter((p) => p.quote.startsWith("Starting price:")).map((p) => p.recordId.split(":")[1]);

describe("1: only Wealthbox's own notetaker is read as Wealthbox AI Notetaker", () => {
  it.each(["What does the Jump notetaker in Wealthbox cost?", "What does the Zocks AI notetaker inside Wealthbox cost?", "How much does it cost to sync my notetaker into Wealthbox?", "Does our AI notetaker in Wealthbox cost extra?"])("%s", async (question) => {
    const a = await ask(question);
    expect(`${a.lead} ${a.text}`).not.toContain("Wealthbox AI Notetaker pricing");
  });

  it.each(["What does the AI notetaker in Wealthbox cost?", "What does the notetaker built into Wealthbox cost?", "What does Wealthbox's own notetaker cost?"])("%s", async (question) => {
    expect((await ask(question)).text).toContain("$49/user/month");
  });
});

describe("2 and 3: 'or' takes a tool that fits either, 'both' takes only tools that fit both", () => {
  it("a denial for one tool doesn't drop a match for the other", async () => {
    expect(priced(await ask("What's the cheapest notetaker that works with Redtail or Wealthbox?")).slice(0, 3)).toEqual(["fireflies", "finmate", "wealthbox-ai-notetaker"]);
    expect(priced(await ask("Cheapest notetaker that works with Redtail?"))).not.toContain("wealthbox-ai-notetaker");
  });

  it("an 'or' elsewhere in the question doesn't widen it", async () => {
    const both = priced(await ask("Which CRMs connect to both Redtail and Wealthbox, and what's the price, monthly or annual?"));
    expect(both).toEqual(priced(await ask("Which CRMs connect to both Redtail and Wealthbox, and what's the price?")));
    expect(both).not.toContain("bloks");
  });
});

it.each(["What do notetakers for advisors charge per user?", "What do notetakers for financial advisors charge?"])("4: the tool's price, not the advisor's fee: %s", async (question) => {
  expect(priced(await ask(question)).length).toBeGreaterThan(0);
});
it("4: the advisor's own fee is still not a tool's price", async () => {
  expect(priced(await ask("How much do advisors charge for financial planning?"))).toEqual([]);
});

it.each(["What does Zocks cost, and does it record my clients' calls?", "Does Zocks record a client's meetings?"])("5: %s", async (question) => {
  expect((await ask(question)).text).toContain("without recording");
});

it("6 and 7: says a starting plan may lack the feature, and only that the starting price isn't monthly", async () => {
  expect((await ask("What's the cheapest proposal software?")).lead).toContain("A starting plan may not include what you need, and billing units differ");
  expect((await ask("What does tax software cost?")).lead).not.toContain("no starting price");
});
