import { describe, expect, it } from "vitest";
import { answer, type Answer } from "../src/answer";

// Review 2 fixes 1-8 (approved by William in the Brain and Organization chat, Dec 19, 2026, relayed to this thread). One table: a question and
// the reply type it must get. Expected words are copied from the 2026-12-17 snapshot, not from the code.
/** The reply types a reader would see, read from the reply's own words. */
function typeOf(a: Answer): string {
  const types = [
    /pricing, from|pricing: not found/.test(a.text) && "price",
    a.lead.includes("compliance officer's call") ? "compliance" : [
      a.lead.includes("security certifications or data handling") && "security",
      /a person (?:approving its work|reviewing meeting notes)/.test(a.lead) && "approval",
    ],
  ];
  return types.flat().filter(Boolean).join("+") || "none";
}

describe("answer: the reply type each question gets", () => {
  it.each([
    // Fix 1: "Social Security" is not a security question.
    ["Does Income Lab handle Social Security claiming?", "none"],
    ["Does Income Lab handle Social Security, and what about its data security?", "security"],
    // Fix 2: a tool's own name is not a compliance word.
    ["How much does Luna Compliance cost?", "price"],
    ["What is Luna Compliance best for?", "none"],
    ["Is Luna Compliance SOC 2 certified?", "security"],
    ["Is Luna Compliance compliant for my firm?", "compliance"],
    // Fix 7: these go to the record.
    ["Does Zocks train its AI on client data?", "security"],
    ["Does Zocks use my client data to train its models?", "security"],
    ["How does Jump handle approvals before notes reach my CRM?", "approval"],
    ["Am I allowed to use ChatGPT with client data?", "compliance"],
    ["Are we allowed to use Zocks?", "compliance"],
    // Fix 8: two topics about one tool get both answers.
    ["What does Zocks cost and is it SOC 2?", "price+security"],
    ["How much is Marloo and is it SOC 2?", "price+security"],
    ["Is Marloo compliant, and what does it cost?", "price+compliance"],
    ["Is Marloo SOC 2 certified and does it need my approval?", "security+approval"],
    ["What does Vanilla cost, is it SOC 2, and does it need my approval?", "price+security+approval"],
    ["How much is Zocks? Is it SOC 2?", "price+security"],
    ["How much is Zocks, is it SOC 2?", "price+security"],
    ["How much is Zocks and what security does it have?", "price+security"],
    // "Auto-approved" asks about approval; "approved" alone is a compliance word.
    ["Can Warrant posts be auto-approved?", "approval"],
    ["Is Warrant approved by FINRA?", "compliance"],
    ["Is Zocks trained on our client data?", "security"],
    ["Is my client data used for training at Zocks?", "security"],
    ["Does Marloo train its LLM on our data?", "security"],
    ["Does Marloo train on our clients' financial data?", "security"],
    // Near misses that stay out: staff training, plan limits.
    ["Is there training on Zocks?", "none"],
    ["Can I train my staff on client data entry in Zocks?", "none"],
    ["Does Slant include data migration and staff training?", "none"],
    ["Does Zocks train new staff on data entry?", "none"],
    ["Is there training on how to import data into Zocks?", "none"],
    ["How many users are allowed on Zocks's Pro plan?", "none"],
  ])("%s -> %s", async (question, type) => {
    expect(typeOf(await answer(question))).toBe(type);
  });
});

describe("answer: sentences the word search missed (fix 3)", () => {
  it.each([
    ["Does Greenboard require human approval before it acts?", "a person signs off before anything is final"],
    ["Does Advisor360 need approval before it acts?", "can act with advisor confirmation"],
    ["Does Saifr keep humans in the loop?", "it keeps humans in the loop"],
    ["Does Luna Compliance need human approval?", "the software suggests while a person decides"],
    ["Does Red Oak need human approval?", "a person makes every review decision"],
    ["How does Vanilla handle data privacy?", "client data is never used to train AI models"],
    ["How does Hadrius handle data privacy?", "Hadrius says its AI is zero-data-retention"],
    ["Is Nitrogen ISO 42001 certified?", "ISO 42001 certified AI management framework"],
  ])("%s quotes '%s'", async (question, words) => {
    expect((await answer(question)).proof.map((p) => p.quote).join(" ")).toContain(words);
  });

  // Test round 3, p4-q06 (William, December 20, 2026): a draft "for advisor review" is not a person approving before it acts.
  it("does not quote Zeplyn's draft for advisor review as approval", async () => {
    const a = await answer("Does Zeplyn need human approval?");
    expect(a.kind).toBe("not found");
    expect(a.proof.map((p) => p.quote).join(" ")).not.toContain("returns a draft for advisor review");
  });

  // Consent to record a client is not a person approving the tool's work.
  it("does not quote Slant's client-consent confirmation as approval", async () => {
    const result = await answer("Does Slant require approval before it acts?");

    expect(result.kind).toBe("not found");
    expect(result.text).not.toContain("client-consent");
  });

  it("does not quote Advyzon's 'advisor-trained AI' as data handling", async () => {
    expect((await answer("How does Advyzon handle data privacy?")).text).not.toContain("advisor-trained");
  });

  it("does not quote Saifr's 'what a human reviewer would'", async () => {
    expect((await answer("Does Saifr need human approval?")).text).not.toContain("human reviewer");
  });
});

describe("answer: the named certification is missing (fix 4)", () => {
  it.each([
    ["Is Healthspan Wealth SOC 2 certified?", "SOC 2", "Healthspan Wealth", "encryption in transit and at rest"],
    ["Is Claude for Financial Advisors SOC 2 certified?", "SOC 2", "Claude for Financial Advisors", "does not train its models"],
    ["Is Bloks encrypted?", "encryption", "Bloks", "SOC 2 Type II certified"],
  ])("%s says it found no sentence about %s, then quotes the rest", async (question, term, name, words) => {
    const result = await answer(question);

    expect(result.kind).toBe("answer");
    expect(result.lead).toContain(`I didn't find a sentence about ${term} in BAFA's record of ${name}.`);
    expect(result.text).toContain(`I didn't find a sentence about ${term} in BAFA's record of ${name}.`);
    expect(result.text).toContain(words);
  });

  it("says nothing is missing when a quote has the named certification", async () => {
    const result = await answer("Is Marloo SOC 2 certified?");

    expect(result.text).toContain("SOC 2 Type 2");
    expect(result.text).not.toContain("I didn't find");
  });
});

describe("answer: a quote's own check date (fix 5)", () => {
  it.each([
    // The sentence says "(checked November 20, 2026)"; the pricing highlight says it too.
    ["Is Verlo SOC 2 certified?", "On its homepage and data page", "November 20, 2026"],
    ["Is Verlo SOC 2 certified?", "Vendor states it is SOC 2 Type II certified", "November 20, 2026"],
    // A vendor email's date, not the report's own date in the same sentence.
    ["Is Warrant SOC 2 certified?", "SOC 2 Type II is complete", "November 20, 2026"],
    // "launched October 15, 2026" is not a check date, so the record's date stays.
    ["Does DeepVest require approval before it acts?", "Its PlanLab module", "October 21, 2026"],
  ])("%s dates '%s' %s", async (question, start, checked) => {
    expect((await answer(question)).proof).toContainEqual(expect.objectContaining({ quote: expect.stringMatching(new RegExp(`^${start}`)), checked }));
  });
});

describe("answer: the sentence that decides the question comes first (fix 6)", () => {
  it.each(["Does Warrant auto-approve content?", "Does Warrant need human approval before content goes out?"])("%s", async (question) => {
    const quotes = (await answer(question)).proof.map((p) => p.quote);

    // The record's two auto-approval sentences disagree, so both are shown, the setting first.
    expect(quotes[0]).toMatch(/^Auto-approval is an optional setting that a firm admin turns on/);
    expect(quotes[1]).toContain('"the AI does not auto-approve, auto-publish, or auto-distribute content."');
    expect(quotes).toHaveLength(3);
  });

  it("shows Warrant's auto-approval setting first for 'auto-approved' too", async () => {
    expect((await answer("Can Warrant posts be auto-approved?")).proof[0].quote).toMatch(/^Auto-approval is an optional setting/);
  });

  // Kerdora's training sentence comes before its SOC 2 sentence in the record.
  it("puts the sentence with the named certification before the topic's other sentences", async () => {
    expect((await answer("Is Kerdora SOC 2 certified?")).proof[0].quote).toContain("SOC 2");
  });
});

describe("answer: questions now sent to the record (fix 7)", () => {
  it("quotes ChatGPT's sentence on firm approval for 'Am I allowed to use ChatGPT with client data?'", async () => {
    const result = await answer("Am I allowed to use ChatGPT with client data?");

    expect(result.proof[0]).toMatchObject({
      quote: "Advisors should confirm which plan their firm approves before using it with any client information.",
      recordId: "tool:chatgpt",
    });
  });

  it("quotes Claude's sentence on firm policy for 'Am I allowed to use Claude with client data?'", async () => {
    const result = await answer("Am I allowed to use Claude with client data?");

    expect(result.proof[0].quote).toContain("check firm policy before uploading client documents");
    expect(result.text).not.toContain("I didn't find");
  });

  it("counts Descript's 'AI training opt-out' as a sentence about training", async () => {
    const result = await answer("Does Descript train its AI on my data?");

    expect(result.text).toContain("AI training opt-out");
    expect(result.text).not.toContain("I didn't find");
  });

  it("says so when the quotes don't cover training", async () => {
    const result = await answer("Does Income Lab train its AI on client data?");

    expect(result.lead).toContain("I didn't find a sentence about training AI on client data in BAFA's record of Income Lab.");
    expect((await answer("Does Vanilla train its AI on client data?")).proof[0].quote).toContain("client data is never used to train AI models");
  });
});

describe("answer: two topics about one tool (fix 8)", () => {
  it("answers the price and says the security search found nothing", async () => {
    const result = await answer("What does GRworks cost and is it SOC 2?");

    expect(result.kind).toBe("answer");
    expect(result.text).toContain("Essentials: Starts at $69/month");
    expect(result.text).toContain("I didn't find a sentence about security certifications or data handling in BAFA's record of GRworks.");
    expect(result.proof).toContainEqual(expect.objectContaining({ recordId: "pricing:greminders", quote: expect.stringContaining("$69/month") }));
    expect(result.costUsd).toBe(0);
    expect(new Set(result.citations.map((c) => c.url)).size).toBe(result.citations.length);
  });

  it("quotes a sentence for each topic when both are in the record", async () => {
    const result = await answer("Is Verlo SOC 2 certified and does it need my approval?");

    expect(result.proof.some((p) => p.quote.includes("SOC 2"))).toBe(true);
    expect(result.proof.some((p) => p.quote.includes("review before sending"))).toBe(true);
  });

  it("says which topic found nothing when only one has a sentence", async () => {
    const result = await answer("Is Koyfin SOC 2 certified and does it need my approval?");

    expect(result.lead).toContain("I didn't find a sentence about a person approving its work before it acts in BAFA's record of Koyfin.");
    expect(result.lead).toContain("says about security certifications or data handling, quoted as written.");
    expect(result.text).toContain("SOC 2 Type 2");
  });

  it("keeps the age warning for an old price", async () => {
    const result = await answer("What does Zocks cost and is it SOC 2?", { today: new Date(2027, 5, 1) });

    expect(result.warnings.some((w) => w.includes("it may have changed"))).toBe(true);
  });
});
