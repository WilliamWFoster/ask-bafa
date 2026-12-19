import { describe, expect, it } from "vitest";
import { answer, CATEGORY_WORDS } from "../src/answer";
import { categories } from "../snapshot/data/categories";

// Seam 6 and review fix 4 (William, Dec 16, 2026): category words are a fixed list in code, one
// entry per site category. A category added or renamed on the site fails here until it has words.
describe("answer: category words", () => {
  it("has a word list for exactly the site's categories", () => {
    expect(Object.keys(CATEGORY_WORDS).sort()).toEqual(categories.map((c) => c.slug).sort());
    for (const words of Object.values(CATEGORY_WORDS)) expect(words.length).toBeGreaterThan(0);
  });

  it.each(categories.map((c) => [c.slug, c.short]))("treats the %s label '%s' as a category word", async (_slug, short) => {
    const result = await answer(`Which ${short} tool is best?`);

    expect(result.kind).not.toBe("needs context");
  });

  // Review fix 3: phrasings the first list missed.
  it.each([
    // L7 (piece 4): a published ranking now answers these; tax return software has none.
    ["Best compliance software?", "answer"],
    ["Any lead gen tools?", "answer"],
    ["Is there an AI notetaking app?", "answer"],
    ["A tool to write client emails?", "answer"],
    ["What tax software reads returns?", "not found"],
  ])("recognizes '%s' as a category question", async (question, kind) => {
    expect((await answer(question)).kind).toBe(kind);
  });

  it("does not treat the everyday word 'content' as a category", async () => {
    expect((await answer("Can you summarize this content for me?")).kind).toBe("needs context");
  });
});
