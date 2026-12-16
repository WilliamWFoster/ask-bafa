import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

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

describe("answer: needs context (A3, L9)", () => {
  it("replies needs context with no model call when the question names no tool and no category", async () => {
    let modelCalls = 0;
    const generate: Generate = async () => {
      modelCalls++;
      return { text: "{}", inputTokens: 0, outputTokens: 0 };
    };

    const result = await answer("What should I focus on this year?", { generate });

    expect(result.kind).toBe("needs context");
    expect(modelCalls).toBe(0);
    expect(result.path).toBe("A");
    expect(result.costUsd).toBe(0);
    // A3: it cites no record; it offers /talk/.
    expect(result.citations).toEqual([expect.objectContaining({ url: "https://bestaiforadvisors.com/talk/" })]);
  });
});
