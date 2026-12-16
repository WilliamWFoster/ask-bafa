import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";
import { categories } from "../snapshot/data/categories";

// Seam 6 (William, Dec 16, 2026): category words are a fixed list in code, checked against the
// site's categories. A category added on the site fails this test until it has words.
describe("answer: category words", () => {
  it.each(categories.map((c) => [c.slug, c.short]))("treats the %s label '%s' as a category word", async (_slug, short) => {
    const result = await answer(`Which ${short} tool is best?`);

    expect(result.kind).not.toBe("needs context");
  });
});
