import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// In "a notetaker that works with both", "that" is the notetaker, not the tools named before it.
describe("a kind of tool that should connect to the setup", () => {
  it.each([
    "We use Redtail and Income Lab. Is there a notetaker that works with both?",
    "We use Redtail and Income Lab. Are there notetakers that work with both?",
    "We use Redtail and Income Lab. Is there a notetaker that works with both, and what does it cost?",
  ])("does not check the two setup tools against each other: %s", async (question) => {
    const result = await answer(question, {});
    expect(result.lead).not.toContain("Redtail CRM and Income Lab, quoted");
    expect(result.recordIds).not.toContain("tool:income-lab");
  });
  it("still reads 'does that work with' as the tool named before", async () => {
    expect((await answer("We use Mili. Does that work with Redtail?", {})).recordIds).toContain("tool:mili");
  });
});
