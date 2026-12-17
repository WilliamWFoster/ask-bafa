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
