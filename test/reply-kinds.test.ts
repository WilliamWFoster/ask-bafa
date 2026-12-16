import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// Piece 2, answer shape. A3 (William, Dec 15, 2026): "not found" and "needs context" are
// separate reply kinds, and both offer the site's /talk/ page. L9 (Dec 16, 2026): no model call
// unless the question names a tool or a category word.
describe("answer: reply kinds on the code path", () => {
  it("answers a category question with no tool named as not found, with a link to /talk/", async () => {
    // "Notetaker" is a category word (meeting notes). Rankings (L7) are piece 4, so until then
    // the code path has nothing to quote for it.
    const result = await answer("Which notetaker is best?");

    expect(result.kind).toBe("not found");
    expect(result.path).toBe("A");
    expect(result.text).toMatch(/not found/i);
    expect(result.citations).toEqual([expect.objectContaining({ url: "https://bestaiforadvisors.com/talk/" })]);
    expect(result.costUsd).toBe(0);
  });
});
