import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// William, December 19, 2026: a ranking question that names the asker's own tool gets the ranking and a line about its scope.
describe("a ranking question that names the asker's own tool", () => {
  it.each([
    ["We use Wealthbox. Which meeting notetaker fits best?", "Wealthbox"],
    ["Our firm runs on Wealthbox. Which meeting notetaker fits best?", "Wealthbox"],
    ["We use Redtail. Are there notetakers that work with it?", "Redtail CRM"],
    ["We use Redtail and Income Lab. Which notetaker works with both?", "Redtail CRM and Income Lab"],
    ["We use Redtail and Income Lab. Is there a notetaker that works with both?", "Redtail CRM and Income Lab"],
  ])("%s", async (question, own) => {
    const result = await answer(question, {});
    expect(result.kind).toBe("answer");
    expect(result.lead).toContain("starts with Jump, Zocks, and Wealthbox AI Notetaker");
    expect(result.lead).toContain(`This ranking isn't specific to ${own}.`);
  });

  it("quotes the pick's limit with that tool", async () => {
    const result = await answer("We use Redtail. Which meeting notetaker fits best?", {});
    expect(result.proof.some((p) => p.quote.includes("only works inside Wealthbox"))).toBe(true);
  });

  it.each(["We use Wealthbox. Which notetaker is the most secure?", "We use Wealthbox. Which notetaker had a data breach?", "We use Wealthbox. Which notetaker is SEC compliant?"])("gives no ranking for '%s'", async (question) => {
    expect((await answer(question, {})).lead).not.toContain("published ranking");
  });
});
