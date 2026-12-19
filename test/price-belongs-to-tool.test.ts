import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// L14 (William, Dec 16, 2026): on path C a "$" figure passes only if it appears in the pricing
// record of the tool it is said about, and that record is cited. Fresh review of piece 5, fix C: reading which tool a
// sentence means let wrong prices through, so a price passes only when the question names one tool and the answer no other.
// Prices from the 2026-12-19 snapshot: Zocks Essentials $67 or $80, Jump Meet $100 or $120,
// Wealthbox Basic $65, Wealthbox AI Notetaker $49, Koyfin's record "under $100M in AUM".
const BOTH = ["pricing:zocks", "pricing:jump"];
const ask = async (question: string, text: string, recordIds: string[]) => {
  const generate: Generate = async () => ({ text: JSON.stringify({ answer: text, recordIds, notFound: false }), inputTokens: 1, outputTokens: 1 });
  return answer(question, { generate });
};
const compare = (text: string, recordIds = BOTH) => ask("Do Zocks and Jump both write meeting notes?", text, recordIds);

describe("answer: a price belongs to the tool it is said about (L14)", () => {
  it.each([
    ["swapped prices", "Zocks costs $100 and Jump costs $67."],
    ["swapped prices in two sentences", "Zocks starts at $100. Jump starts at $67."],
    ["a price whose clause names no tool", "Jump, unlike Zocks, costs $67."],
    ["a price whose clause names two tools", "Jump costs less than Zocks at $67."],
    ["a list matched by order", "Jump and Zocks cost $67 and $100."],
    ["\"it\" after two tools", "Zocks and Jump both write notes. It costs $67."],
    ["\"it\" beside the other tool's name", "Zocks writes notes. Compared with Jump it costs $100."],
    ["a price that is only the start of a real one", "Zocks starts at $6."],
    // Fix C: both of these passed.
    ["\"its\" after the other tool", "Zocks writes notes. Like Jump, its plans start at $100."],
    ["\"the other\"", "Zocks starts at $67. The other starts at $80."],
    // Right prices, but code can't tell them from wrong ones. Code answers price questions itself.
    ["a correct comparison in two clauses", "Zocks costs $67 and Jump costs $100."],
    ["a correct comparison in two sentences", "Zocks starts at $67/user/month billed annually or $80 monthly. Jump starts at $100, or $120 billed monthly."],
    ["a correct price beside the other tool's name", "Unlike Jump, Zocks starts at $67."],
    ["correct prices in brackets", "Zocks ($67) and Jump ($100) both write notes."],
    ["a correct price when only one of the two tools is named", "Zocks writes notes. It starts at $67."],
  ])("blocks %s", async (_name, text) => {
    expect((await compare(text)).blocked).toBe(true);
  });

  describe("when the question names one tool", () => {
    const one = (text: string, recordIds = ["pricing:zocks"]) => ask("Is Zocks right for a small firm?", text, recordIds);

    it.each(["It starts at $67.", "Zocks starts at $67/user/month billed annually or $80 monthly."])("lets its own price through: %s", async (text) => {
      const result = await one(text);

      expect(result.blocked).toBeUndefined();
      expect(result.text).toBe(text);
    });

    it.each([
      ["a price its record lacks", "It starts at $100."],
      ["any price once the answer names another tool", "Zocks starts at $67, unlike Jump."],
      ["a price for a tool the question never named", "Jump starts at $100."],
    ])("blocks %s", async (_name, text) => {
      expect((await one(text)).blocked).toBe(true);
    });

    it("blocks its price when its pricing record is not cited", async () => {
      expect((await one("It starts at $67.", ["tool:zocks"])).blocked).toBe(true);
    });
  });

  it("blocks every price when the question names no tool, only a setup", async () => {
    const generate: Generate = async () => ({ text: JSON.stringify({ answer: "It starts at $65.", recordIds: ["pricing:wealthbox"], notFound: false }), inputTokens: 1, outputTokens: 1 });

    expect((await answer("What am I missing?", { generate, setup: { crm: "wealthbox" } })).blocked).toBe(true);
  });

  it("tells the model not to give prices when several tools are named", async () => {
    let system = "";
    await answer("Do Zocks and Jump both write meeting notes?", { generate: async (prompt) => ((system = prompt.system), { text: "", inputTokens: 1, outputTokens: 1 }) });

    expect(system).toContain("If the question names more than one tool, or none, do not give any prices.");
  });

  it("blocks a price when the tool's pricing record is not cited", async () => {
    expect((await compare("Jump costs $100.", ["tool:jump"])).blocked).toBe(true);
    expect((await compare("Zocks costs $67 and Jump costs $100.", ["pricing:zocks", "tool:jump"])).blocked).toBe(true);
  });

  // Nevis's tool record says "a $70 million Series B"; no pricing record does.
  it("blocks a funding figure from a tool record", async () => {
    expect((await ask("Who backs Nevis?", "Nevis raised $70 million.", ["tool:nevis", "pricing:nevis"])).blocked).toBe(true);
  });

  it("does not let a price back the same number with a size word, or the other way round", async () => {
    expect((await compare("Zocks raised $67 million.")).blocked).toBe(true);
    expect((await compare("Zocks raised $67M.")).blocked).toBe(true);
  });

  it("reads a longer tool name as one tool, not also as the shorter name inside it", async () => {
    const result = await ask("Is Wealthbox AI Notetaker right for a small firm?", "Wealthbox AI Notetaker is $49.", ["pricing:wealthbox-ai-notetaker"]);

    expect(result.blocked).toBeUndefined();
  });
});
