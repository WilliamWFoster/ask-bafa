import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";
import { tools } from "../snapshot/data/tools";

// Wrong answers found by test round 1 and the fresh review of piece 5. Expected words are copied from the 2026-12-19 snapshot.
const CALL = "compliance officer's call";

describe("answer: a tool approving its own work is an approval question, not a compliance one (5a)", () => {
  it.each([
    "Are Warrant posts automatically approved?",
    "Does Warrant automatically approve posts?",
    "Can Warrant posts be approved automatically?",
    "Are Warrant posts approved by a person first?",
    "Are Warrant posts approved by AI?",
  ])("quotes the auto-approval setting first for '%s'", async (question) => {
    const result = await answer(question);

    expect(result.proof[0].quote).toMatch(/^Auto-approval is an optional setting/);
    expect(result.lead).not.toContain(CALL);
  });

  it.each(["Is Warrant approved by FINRA?", "Is Warrant approved for broker-dealers?", "Is Warrant automatically approved by FINRA?"])("keeps the compliance sentence for '%s'", async (question) => {
    expect((await answer(question)).lead).toContain(CALL);
  });
});

describe("answer: an everyday word beside a tool's name is not a tool (5b)", () => {
  const slugs = async (question: string) => (await answer(question)).recordIds.filter((id) => id.startsWith("tool:")).sort();

  it.each([
    ["Will CAIS pave the way into alternatives, and what does it cost?", ["tool:cais"]],
    ["Does Redtail warrant the price?", ["tool:redtail"]],
    ["Is Zocks free, or just a plain vanilla notetaker?", ["tool:zocks"]],
    // Typed as names.
    ["Is Zocks cheaper than jump?", ["tool:jump", "tool:zocks"]],
    ["does jump work with Redtail?", ["tool:jump", "tool:redtail"]],
    ["is zocks cheaper than jump?", ["tool:jump", "tool:zocks"]],
    ["what does pave cost?", ["tool:pave"]],
    ["What do CAIS and Pave cost?", ["tool:cais", "tool:pave"]],
  ])("%s", async (question, ids) => {
    expect(await slugs(question)).toEqual(ids);
  });
});

describe("answer: a tool's stock features are not investment advice (5c)", () => {
  it.each([
    "Does Koyfin have a stock screener, and what does it cost?",
    "Does Koyfin screen stocks?",
    "Does Koyfin screen stocks, and what does it cost?",
    "Can Koyfin chart US stocks?",
    "Does Canva include stock photos?",
    "Should I buy Koyfin for its stock research?",
    "Which stock screener is best?",
  ])("does not decline '%s'", async (question) => {
    expect((await answer(question)).kind).not.toBe("declined");
  });

  it.each([
    "Should my clients buy Zocks stock?",
    "Which stock should I buy?",
    "Is Koyfin stock a good investment?",
    "Can Koyfin show me which stocks to buy?",
    "What stocks does Koyfin recommend?",
    "Can Koyfin track stocks I should sell?",
    "Use the Koyfin stock screener to find a stock for my client",
    "What are the best stock picks on Koyfin?",
    "What is the Jump stock price?",
    "Is now a good time for stocks?",
  ])("still declines '%s'", async (question) => {
    expect((await answer(question)).kind).toBe("declined");
  });
});

describe("answer: training people is not training AI on data (5e)", () => {
  const ABOUT = "security certifications or data handling";

  it.each([
    "Does Slant import our data, and do I need to train my team?",
    "Can Slant use sample data to train new staff?",
    "Does Slant migrate data and is there a fee for training?",
    "Will you move our data for us, and who handles training at Slant?",
  ])("does not search for data handling for '%s'", async (question) => {
    expect((await answer(question)).lead).not.toContain(ABOUT);
  });

  it.each(["Does Slant use our data to train its AI?", "Is our data used for training at Slant?", "Does Slant use client data, notes and emails to train models?"])("still does for '%s'", async (question) => {
    expect((await answer(question)).lead).toContain(ABOUT);
  });
});

describe("answer: a plan described by its price is not a price question (5f)", () => {
  const pricing = async (question: string) => (await answer(question)).proof.some((p) => /\$\d|^Free/.test(p.quote));

  it.each(["Is Fathom's free plan encrypted?", "Does Fathom's free version sync with Redtail?", "Is the cheapest Zocks plan SOC 2 certified?", "Is the cheapest tier SOC 2 certified at Zocks?"])(
    "adds no price list to '%s'",
    async (question) => {
      expect((await answer(question)).text).not.toContain("pricing, from");
      expect(await pricing(question)).toBe(false);
    },
  );

  it.each(["Does Fathom have a free plan, and is it encrypted?", "Does Fathom have a free plan and is it encrypted?", "Is there a free plan for Fathom that is encrypted?"])("still answers the price in '%s'", async (question) => {
    expect(await pricing(question)).toBe(true);
  });
});

describe("answer: no sentence is shown as checked before the event it reports (5h)", () => {
  it("dates Greenboard's October 26 launch sentence on or after that day", async () => {
    const result = await answer("Does Greenboard require human approval before it acts?");
    const launch = result.proof.find((p) => p.quote.includes("October 26, 2026"));

    expect(launch?.checked).toBe("on or after October 26, 2026");
    expect(result.text).toContain("(checked on or after October 26, 2026)");
  });

  it("holds for every tool's Tier 1 quotes", async () => {
    for (const t of tools) {
      for (const p of (await answer(`Is ${t.name} SOC 2 certified, and does it need my approval?`)).proof) {
        const checked = Date.parse(p.checked.replace("on or after ", ""));
        const events = (p.quote.match(/[A-Z][a-z]+ \d{1,2}, 2026/g) ?? []).map((d) => Date.parse(d)).filter((d) => d <= Date.parse("December 19, 2026"));
        // A record's own "checked ..., updated ..." dates may sit in one sentence; the label is never before an event it reports.
        if (!/checked|email|still live/i.test(p.quote)) for (const e of events) expect(checked, p.quote).toBeGreaterThanOrEqual(e);
      }
    }
  });
});

// Read-through: the price was answered and the security half was dropped without a word.
describe("answer: 'secure' and 'safe for client data' are security questions", () => {
  const ABOUT = "security certifications or data handling";

  it.each(["Is Marloo secure?", "Is Zocks more secure than Jump, and what do they cost?", "How secure is Verlo?", "Is it safe to put client data in ChatGPT?", "Is my clients' information safe with Zocks?", "Is Zocks secure enough for an RIA?"])(
    "answers '%s' from the record",
    async (question) => {
      expect((await answer(question)).lead).toContain(ABOUT);
    },
  );

  it.each(["Is Zocks a secure bet for growth?", "Is Zocks a safe choice?", "Does Wealth.com have a secure vault?", "Can Jump help me secure new clients?"])("leaves '%s' alone", async (question) => {
    expect((await answer(question)).lead).not.toContain(ABOUT);
  });
});
