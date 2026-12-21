import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Test round 2, items 2 to 4 (William, December 19, 2026).
const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};
const ask = (question: string) => answer(question, { generate: neverCalled });
const from = (a: { proof: { recordId: string }[] }) => a.proof.map((p) => p.recordId.split(":")[1]);

describe("2: whether notes are reviewed is answered only from sentences about notes", () => {
  it.each([
    "Which notetakers make an advisor approve the notes before they're saved?",
    "Do AI notetakers let you review the note before it's saved to the CRM?",
  ])("%s", async (question) => {
    const a = await ask(question);
    expect(from(a)).toEqual(expect.arrayContaining(["takenote"]));
    expect(from(a)).not.toContain("verlo");
    expect(from(a)).not.toContain("zeplyn");
    expect(a.lead).toContain("a person reviewing meeting notes before they're saved");
  });

  it("the round 2 question", async () => {
    const a = await ask("We're a 35 person RIA on Salesforce Financial Services Cloud. Which meeting note tools write straight into Salesforce, and does an advisor have to review the note before it's saved to the client record?");
    expect(a.text).not.toContain("draft client emails");
    expect(a.text).not.toContain("draft for advisor review");
    expect(a.text).toMatch(/adviser approves every AI note|reviews and approves before it becomes the record/);
  });

  it("one named tool", async () => {
    expect((await ask("Does Zeplyn make me approve the notes before they're saved?")).text).not.toContain("draft for advisor review");
  });

  it("a question about letters too, or about approval in general, keeps every approval sentence", async () => {
    expect((await ask("If the AI writes a letter or meeting notes, does somebody have to approve it before it goes out?")).text).toContain("draft client emails");
    expect((await ask("Does somebody have to approve what the AI writes before it goes out?")).text).toContain("reviews and approves");
  });
});

describe("3: a replacement for a tool gets the ranking for its kind", () => {
  it.each(["What's the best replacement for MoneyGuidePro?", "What is a good alternative to MoneyGuide?", "Any alternatives to MoneyGuide?", "What should I replace MoneyGuide with?"])("%s", async (question) => {
    const a = await ask(question);
    expect(a.kind).toBe("answer");
    expect(a.lead).toContain("BAFA's published ranking");
    expect(a.lead).toContain("MoneyGuide");
    expect(a.lead).toContain("doesn't compare them with MoneyGuide");
  });

  it("says so when the tool being replaced is in the ranking", async () => {
    expect((await ask("Can you suggest an alternative to Jump?")).lead).toContain("Jump is in this ranking too.");
    expect((await ask("What's the best replacement for MoneyGuidePro?")).lead).toContain("MoneyGuide is in this ranking too.");
    expect((await ask("What's the best alternative to Marloo?")).lead).toMatch(/published ranking(?!.*in this ranking too)/);
  });

  it.each(["Is there a cheaper alternative to MoneyGuide?", "What's the most secure alternative to MoneyGuide?", "Which MoneyGuide alternative is SEC compliant?", "How do I move from MoneyGuide to RightCapital?", "Does MoneyGuide replace a CRM?"])("no ranking: %s", async (question) => {
    expect((await ask(question)).lead).not.toContain("BAFA's published ranking");
  });
});

describe("4: summarizing documents is a kind of tool, and the asker's tool is named back", () => {
  it.each(["A new client brought in their trust and will. Which tools summarize existing estate documents?", "What software can summarise a client's estate documents?"])("%s", async (question) => {
    const a = await ask(question);
    expect(a.kind).toBe("answer");
    expect(from(a)).toEqual(expect.arrayContaining(["vanilla", "wealth-com"]));
    expect(a.lead).not.toContain("as Trust & Will");
    expect(a.proof.every((p) => /estate/i.test(p.quote))).toBe(true);
  });

  it("a tool named on its own is still the subject", async () => {
    expect((await ask("Can Jump summarize documents?")).lead).not.toContain("tools on BAFA's");
  });

  it.each(["Cheapest tool that works with Salesforce FSC? Need real pricing not 'contact sales'", "What's the cheapest app that connects to Salesforce?"])("%s", async (question) => {
    const a = await ask(question);
    expect(a.kind).toBe("needs context");
    expect(a.lead).toMatch(/^What kind of tool should work with Salesforce/);
    expect(a.text).toContain(a.lead);
    expect(a.lead).not.toContain("a CRM");
  });
});
