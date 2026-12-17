import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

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

describe("answer: common-word names (L8)", () => {
  it.each([
    ["How much is Jump?", 'Reading "Jump" as Jump, from BAFA\'s meeting notes list. '],
    ["What does Vise cost?", 'Reading "Vise" as Vise, from BAFA\'s portfolio analytics and proposals list. '],
    // "Advisor websites" is both a category word and the tool Advisor Websites (handoff, Dec 16).
    ["What do advisor websites cost?", 'Reading "advisor websites" as Advisor Websites, from BAFA\'s advisor websites list. '],
  ])("says which tool '%s' was read as, with no sibling button", async (question, reading) => {
    const result = await answer(question);

    expect(result.lead.startsWith(reading)).toBe(true);
    expect(result.next.some((n) => n.label.startsWith("Did you mean"))).toBe(false);
  });
});
