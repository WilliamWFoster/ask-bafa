import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// L10 (William, Dec 16, 2026): when the model is off or down, an AI-only question gets this
// template word for word, plus the tool links and /talk/. Everything code answers keeps working.
const TEMPLATE = "I can't put a combined answer together right now. Here are the BAFA pages that cover these tools:";
const QUESTION = "Do Zocks and Redtail both have a mobile app?";
const LINKS = ["https://bestaiforadvisors.com/pricing/zocks/", "https://bestaiforadvisors.com/tools/redtail/", "https://bestaiforadvisors.com/talk/"];
const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};

describe("answer: the model is unavailable (L10)", () => {
  it("gives the template, the tool links and /talk/ when the model is switched off, without calling it", async () => {
    let calls = 0;
    const generate: Generate = async () => {
      calls++;
      return { text: "{}", inputTokens: 1, outputTokens: 1 };
    };

    const result = await answer(QUESTION, { generate, aiOff: true });

    expect(result).toMatchObject({ kind: "unavailable", text: TEMPLATE, lead: "I can't put a combined answer together right now.", costUsd: 0, proof: [] });
    expect(result.citations.map((c) => c.url).sort()).toEqual([...LINKS].sort());
    // A page that shows only the four parts still gets every tool's link.
    expect(result.links).toEqual(result.citations);
    expect(calls).toBe(0);
    expect((await answer(QUESTION, { aiOff: true })).kind).toBe("unavailable");
  });

  it("gives the same reply when the model call throws, with no raw error", async () => {
    const failing: Generate = async () => {
      throw new Error("529 overloaded");
    };

    const result = await answer(QUESTION, { generate: failing });

    expect(result).toMatchObject({ kind: "unavailable", text: TEMPLATE, costUsd: 0 });
    expect(JSON.stringify({ ...result, latencyMs: 0 })).not.toContain("529");
  });

  it.each([["a refusal", ""], ["a reply that does not parse", "Sorry, here is some prose."]])("treats %s as the API being down, and keeps its cost", async (_name, text) => {
    const result = await answer(QUESTION, { generate: async () => ({ text, inputTokens: 600, outputTokens: 12 }) });

    expect(result).toMatchObject({ kind: "unavailable", text: TEMPLATE });
    expect(result.costUsd).toBeGreaterThan(0);
  });

  it.each(["What does Zocks cost?", "Is Zocks SOC 2 certified?", "Is Zocks compliant?", "Which notetaker is best?", "What should I focus on this year?"])(
    "leaves the code answer to '%s' unchanged when the model is off",
    async (question) => {
      const { latencyMs: _a, ...off } = await answer(question, { generate: neverCalled, aiOff: true });
      const { latencyMs: _b, ...codeOnly } = await answer(question);

      expect(off).toEqual(codeOnly);
    },
  );

  it("keeps the 'not found yet' reply in the code-only preview", async () => {
    expect((await answer(QUESTION)).text).toMatch(/^Not found: Ask BAFA can't answer this from BAFA's records yet\./);
  });
});
