import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Test round 1, fixes 2 to 6 (William, December 19, 2026). Expected words are copied from the 2026-12-19 snapshot.
const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};
const ask = (question: string) => answer(question, { generate: neverCalled });

describe("the asker's own tool is not the subject (fix 2)", () => {
  it.each([
    "is there a free trial or can I just try it on a weekend before paying, and does it work with Wealthbox on the trial",
    "Cheapest tool that works with Salesforce FSC? Need real pricing not 'contact sales'",
    "Is there a cheap tool that syncs with Redtail?",
    "We use Wealthbox. What is the cheapest app that connects to it?",
    "How much is something that writes notes into Redtail?",
    "Is there software that integrates with Redtail and is SOC 2 certified?",
  ])("asks which kind of tool: %s", async (question) => {
    const a = await ask(question);

    expect(a.kind).toBe("needs context");
    expect(a.lead).toContain("which tool, or what kind of tool");
    expect(a.text).not.toContain("$");
  });

  it.each([
    ["Is Redtail free, and does it work with Zocks?", "pricing:redtail"],
    ["We use Redtail. Is it free, and does it sync with Zocks?", "pricing:redtail"],
    ["What does Zocks cost, and does it work with Redtail?", "pricing:zocks"],
    ["Does Zocks work with Redtail, and is there a free trial?", "pricing:zocks"],
  ])("still prices the tool asked about: %s", async (question, id) => {
    expect((await ask(question)).recordIds).toContain(id);
  });
});

describe("a reply says which part it doesn't answer (fix 3)", () => {
  it.each([
    ["what does Jump cost per advisor per month, and is there a minimum number of seats", "a minimum number of seats"],
    ["What does Jump cost, and is there a seat minimum?", "a minimum number of seats"],
    ["How much does Jump cost per advisor, and how many integrations does it have?", "the number of integrations"],
    ["What does Zocks cost and how many CRM integrations are there?", "the number of integrations"],
    ["Does Koyfin have a stock screener, and what does it cost?", "a stock screener"],
    ["Does Koyfin screen stocks, and what does it cost?", "a stock screener"],
    ["What does Zocks cost, and has it had a data breach?", "a data breach"],
  ])("%s", async (question, part) => {
    const a = await ask(question);

    expect(a.kind).toBe("answer");
    expect(a.lead).toContain(`I didn't answer the part about ${part}. Ask the vendor.`);
    expect(a.text).toContain(`I didn't answer the part about ${part}.`);
  });

  it.each(["Is Zocks cheaper than Jump?", "Which is cheaper, Zocks or Jump?", "Does Zocks cost less than Jump?"])("doesn't pick on price: %s", async (question) => {
    const a = await ask(question);

    expect(a.lead).toContain("I don't pick one on price, because their plans differ.");
    expect(a.text).toContain("I don't pick one on price, because their plans differ.");
  });

  it.each([
    "What does Jump cost?",
    "What do Zocks and Jump cost?",
    // The plan note answers it.
    "What does Claude for Financial Advisors cost, and is there a minimum number of seats?",
    "Is Zocks cheaper than Advyzon?",
    "We use Zocks. What is the cheapest plan?",
  ])("adds nothing to '%s'", async (question) => {
    const { text } = await ask(question);

    expect(text).not.toContain("I didn't answer the part");
    expect(text).not.toContain("I don't pick");
  });

  it("works for a kind of tool", async () => {
    expect((await ask("Which notetaker is the most secure?")).lead).toContain("These quotes don't show which one is most secure.");
    expect((await ask("We're a 2-person RIA and only need meeting notes. Which advisor-built notetaker has the lowest published price?")).lead).toContain("I didn't limit this to tools built only for advisors.");
  });
});

describe("facts the records hold (fix 4)", () => {
  it.each([
    ["Does Zocks store the meeting recordings, and for how long? What do they say about security?", "notes without recording"],
    ["Does Zocks record the meeting?", "notes without recording"],
    ["Does Zocks keep recordings of client calls?", "notes without recording"],
    ["Does Zeplyn store recordings?", "audio is processed in real time and discarded"],
    ["Does Mili record client meetings?", "without creating or storing recordings"],
    ["Does TakeNote record meetings?", "It records face-to-face meetings"],
    ["Is there a recording when we use Wealthbox AI Notetaker?", "also records in-person meetings"],
  ])("%s", async (question, words) => {
    const a = await ask(question);

    expect(a.kind).toBe("answer");
    expect(a.proof.map((p) => p.quote).join(" ")).toContain(words);
    expect(a.lead).toContain("recording meetings");
  });

  // Jump's record only says "audit-ready records".
  it("does not read other records as recordings", async () => {
    expect(await ask("Does Jump record meetings?")).toMatchObject({ kind: "not found", proof: [] });
  });

  it("still says what it didn't find", async () => {
    const { lead } = await ask("Does Zocks store the meeting recordings, and for how long? What do they say about security?");

    expect(lead).toContain("I didn't find a sentence about security certifications or data handling in BAFA's record of Zocks.");
    expect(lead).toContain("I didn't answer the part about how long recordings are kept.");
  });

  it.each(["Does Smarsh handle recordkeeping?", "Does Wealthbox update the client record?", "Does Marloo fill in client records from calls?"])("leaves '%s' alone", async (question) => {
    expect((await answer(question)).lead).not.toContain("recording meetings");
  });

  it.each([
    ["Is there a free trial of Zocks?", "14-day free trial (credit card required)."],
    ["Does Jump have a free trial?", "Free trial offered on the Meet plan."],
    ["Can I try Mili for free?", "30-day free trial, no credit card required."],
    ["Is there a free trial of JIFFYAI?", "Free trial offered (per the vendor's site)."],
  ])("quotes the free offer: %s", async (question, quote) => {
    const a = await ask(question);

    expect(a.proof[0].quote).toBe(quote);
    expect(a.text).toContain(quote);
  });

  it("says when the record has none, and adds nothing to a plain price question", async () => {
    expect((await ask("Is there a free trial of Slant?")).lead).toContain("I didn't find a free plan or trial in BAFA's record of Slant.");
    expect((await ask("What does Zocks cost?")).text).not.toContain("14-day");
    // Its pricing note settles it, and pricing notes stay out of replies.
    expect((await ask("Does FinTurk have a free trial?")).lead).toContain("I can't say from BAFA's record whether FinTurk has a free plan or trial.");
  });
});

describe("two more phrases (fix 5)", () => {
  it.each(["What does MoneyGuidePro cost?", "How much is moneyguidepro?", "Is MoneyGuide Pro expensive?"])("%s", async (question) => {
    const a = await ask(question);

    expect(a.recordIds).toContain("pricing:moneyguide");
    expect(a.lead).toMatch(/^Reading "MoneyGuide ?Pro" as MoneyGuide, /i);
  });
  it("knows the tool to replace", async () => {
    expect((await answer("What's the best replacement for MoneyGuidePro?")).recordIds).toEqual(["tool:moneyguide"]);
  });

  it.each([
    "I'm a solo RIA. I want my LinkedIn posts checked against the Marketing Rule before I publish. What fits?",
    "What tool checks our marketing against the Marketing Rule?",
    "I need my posts reviewed against the marketing rule. What should I use?",
    "Which software reviews ads for the Marketing Rule?",
  ])("%s", async (question) => {
    const a = await ask(question);

    expect(a.lead).toContain("starts with Greenboard, Red Oak, and Luna Compliance, in that order");
    expect(a.lead).toContain("None of them can promise that your marketing meets the rule.");
  });

  it.each(["What is the Marketing Rule?", "Does the Marketing Rule apply to testimonials?", "Can I check my posts against the Marketing Rule myself?", "We're a 40-advisor firm that wants a highly customizable CRM. What fits?"])("gives no ranking for '%s'", async (question) => {
    expect((await answer(question)).lead).not.toContain("ranking");
  });
});

describe("a client's trust and will is not the product (fix 6)", () => {
  it.each([
    "A new client brought in their trust and will. Which tools summarize existing estate documents?",
    "Can AI read a client's trust and will?",
    "My clients' trust and will are out of date. What helps?",
    "What reads my old trust and will?",
    "How much does a trust and will cost?",
  ])("%s", async (question) => {
    const a = await ask(question);

    expect(a.recordIds).toEqual([]);
    expect(a.text).not.toContain("Trust & Will");
  });

  it.each(["Does trust and will sync with Wealthbox?", "What does Trust & Will cost?", "What does trust and will cost?", "What's trust and will pricing?", "What does Trust and Will cost?"])("is still the product in '%s'", async (question) => {
    expect((await answer(question)).recordIds).toContain("tool:trust-and-will");
  });
});
