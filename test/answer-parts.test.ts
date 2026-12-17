import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// A1 (William, Dec 15, 2026): every answer has four parts, added one field at a time (seam 2).
// Part 1 sentences are Claude's drafts until William writes his own (handoff 2026-12-16 16:22).
describe("answer: part 1, the straight answer (A1)", () => {
  it("opens a published-price answer with the 'yes' template", async () => {
    const result = await answer("What does Zocks cost?");

    expect(result.lead).toBe("Yes, Zocks publishes its prices. Here they are as BAFA last checked them.");
  });

  it("opens an unpublished-price answer with the 'not published' template", async () => {
    const result = await answer("How much is Addepar?");

    expect(result.lead).toBe("Addepar doesn't publish its prices, so you'll need to ask Addepar for a quote.");
  });
});
