import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// L19 (William, Dec 15, 2026): code alone answers price questions, even when a model is passed.
describe("answer: price questions never reach the model (L19)", () => {
  const neverCalled: Generate = async () => {
    throw new Error("the model must not be called");
  };

  it.each(["What does Zocks cost?", "Is Zocks free?", "Does Zocks work for small firms, and what does it cost?", "How much is Addepar?"])("answers '%s' by code, with no model call", async (question) => {
    let calls = 0;
    const generate: Generate = async () => {
      calls++;
      return { text: "{}", inputTokens: 600, outputTokens: 10 };
    };

    const result = await answer(question, { generate });

    expect(calls).toBe(0);
    expect(result).toMatchObject({ kind: "answer", path: "A", costUsd: 0 });
  });

  // The model used to combine two tools' prices, so code must not answer for only one of them.
  it.each(["What do Zocks and Jump cost?", "How much are Zocks and Jump?"])("quotes both tools for '%s'", async (question) => {
    const result = await answer(question, { generate: neverCalled });

    expect(result.text).toContain("Essentials: $67/user/month");
    expect(result.text).toContain("Meet (core plan): $100/advisor/month");
    expect([...new Set(result.proof.map((p) => p.recordId))].sort()).toEqual(["pricing:jump", "pricing:zocks"]);
    expect(result.links.map((l) => l.url)).toHaveLength(2);
  });

  it("quotes one tool when its name contains another tool's name", async () => {
    const result = await answer("What does Wealthbox AI Notetaker cost?", { generate: neverCalled });

    expect([...new Set(result.proof.map((p) => p.recordId))]).toEqual(["pricing:wealthbox-ai-notetaker"]);
  });
});

// Third review of piece 4: plan prices are not what a move costs.
describe("answer: what moving between tools costs", () => {
  const pricesOf = async (question: string) => (await answer(question)).text.split(" pricing, from").length - 1;

  it.each([
    "How much does it cost to move from Redtail to Wealthbox?",
    "Is it expensive to migrate to Wealthbox?",
    "Does Wealthbox charge for moving our data from Redtail?",
    "What is the cost of switching from Redtail to Zocks?",
  ])("says the records don't give it: %s", async (question) => {
    const result = await answer(question);

    expect(result.kind).toBe("not found");
    expect(result.lead).toContain("Not found: I didn't find a cost for moving from one tool to another in BAFA's records.");
    expect(result.text).not.toContain("$");
    expect(result.links.map((l) => l.url)).toContain("https://bestaiforadvisors.com/talk/");
  });

  it("still answers a price asked beside it", async () => {
    expect(await pricesOf("What does Wealthbox cost, and how much does it cost to move from Redtail?")).toBe(1);
    expect(await pricesOf("If we switch from Redtail to Wealthbox, what does Wealthbox cost?")).toBeGreaterThan(0);
  });
});
