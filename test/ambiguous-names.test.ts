import { describe, expect, it } from "vitest";
import { answer, type Generate, CATEGORY_WORDS, COMMON_WORDS, FAMILIES } from "../src/answer";
import { tools } from "../snapshot/data/tools";

// L8 (William, Dec 15, 2026): when a family name or a common word is matched, part 1 says which
// tool it read, and a family's sibling becomes a follow-up button that asks the full question again.
// The reading sentence is Claude's draft until William writes his own.
describe("answer: family names (L8)", () => {
  it("says it read 'Orion' as Orion and offers Orion Risk Intelligence as a button", async () => {
    const result = await answer("What does Orion cost?");

    expect(result.lead).toMatch(/^Reading "Orion" as Orion, from BAFA's portfolio analytics and proposals list\. /);
    expect(result.next[0]).toEqual({
      label: "Did you mean Orion Risk Intelligence?",
      question: "What does Orion Risk Intelligence cost?",
    });
  });
});

// Review fix 6 (William, Dec 16, 2026).
describe("answer: family names, more cases (L8)", () => {
  it("rewrites only the whole name for the sibling button", async () => {
    const result = await answer("Is Orionvest like Orion?");

    expect(result.next[0].question).toBe("Is Orionvest like Orion Risk Intelligence?");
  });

  it("answers the sibling button's question about the sibling, with no reading sentence", async () => {
    const first = await answer("What does Orion cost?");
    const second = await answer(first.next[0].question);

    expect(second.lead).toMatch(/^Orion Risk Intelligence /);
    expect(second.next.some((n) => n.label.startsWith("Did you mean"))).toBe(false);
  });

  it("says which tool it read on the AI path too", async () => {
    const generate: Generate = async () => ({
      text: JSON.stringify({ answer: "Orion includes a client portal.", recordIds: ["tool:orion"], notFound: false }),
      inputTokens: 1,
      outputTokens: 1,
    });

    const result = await answer("Does Orion have a client portal?", { generate });

    expect(result.path).toBe("C");
    expect(result.lead).toBe(`Reading "Orion" as Orion, from BAFA's portfolio analytics and proposals list. Orion includes a client portal.`);
    expect(result.next[0].label).toBe("Did you mean Orion Risk Intelligence?");
  });
});

// Second review fix 1 (William, Dec 16, 2026: "Yes, 1-7"): the reading sentence names only tools
// the reply covers, never a tool named in the question but not cited (hard rule).
describe("answer: reading sentences name only covered tools (L8)", () => {
  it("does not read 'Jump' when the code path answers for Zocks", async () => {
    const result = await answer("What does Jump cost compared to Zocks?");

    expect(result.lead).not.toContain("Jump");
  });

  it("does not read 'Jump' when the model cites only Redtail", async () => {
    const generate: Generate = async () => ({
      text: JSON.stringify({ answer: "Redtail CRM is a CRM for advisors.", recordIds: ["tool:redtail"], notFound: false }),
      inputTokens: 1,
      outputTokens: 1,
    });

    const result = await answer("Do Jump and Redtail both have a mobile app?", { generate });

    expect(result.path).toBe("C");
    expect(result.lead).not.toContain("Jump");
  });
});

describe("answer: common-word names (L8)", () => {
  it.each([
    ["How much is Jump?", 'Reading "Jump" as Jump, from BAFA\'s meeting notes list. '],
    ["What does Vise cost?", 'Reading "Vise" as Vise, from BAFA\'s portfolio analytics and proposals list. '],
    // "Advisor websites" is both a category word and the tool Advisor Websites (handoff, Dec 16).
    // Review fix 2 (William, Dec 16, 2026): "trust and will" is an everyday phrase (ENGINEERING.md).
    ["How much does a trust and will cost?", 'Reading "trust and will" as Trust & Will, from BAFA\'s tax return and document analysis list. '],
    ["What do advisor websites cost?", 'Reading "advisor websites" as Advisor Websites, from BAFA\'s advisor websites list. '],
  ])("says which tool '%s' was read as, with no sibling button", async (question, reading) => {
    const result = await answer(question);

    expect(result.lead.startsWith(reading)).toBe(true);
    expect(result.next.some((n) => n.label.startsWith("Did you mean"))).toBe(false);
  });
});

// L8: the lists are fixed in code, and this test, built from the records, fails when a new clash
// appears (a tool added or renamed on the site).
describe("answer: name clashes in the records (L8)", () => {
  const wholeWord = (term: string, text: string) =>
    new RegExp(`(?<![a-z0-9])${term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9])`).test(text.toLowerCase());

  it("lists every tool whose name starts another tool's name as a family", () => {
    const families = Object.fromEntries(
      tools.flatMap((a) => tools.filter((b) => a !== b && wholeWord(a.name, b.name)).map((b) => [a.slug, b.slug])),
    );

    expect(families).toEqual(FAMILIES);
  });

  // The whole name must be the category word: "Wealthbox AI Notetaker" only contains one.
  it("lists every tool whose whole name is a category word as a common word", () => {
    const words = Object.values(CATEGORY_WORDS).flat().flatMap((w) => [w, `${w}s`]);
    const clashes = tools.filter((t) => words.includes(t.name.toLowerCase()));

    expect(clashes.map((t) => t.slug)).toEqual(["advisor-websites"]);
    for (const t of clashes) expect(COMMON_WORDS.has(t.slug), t.slug).toBe(true);
  });
});
