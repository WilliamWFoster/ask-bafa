import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Piece 2, answer shape. A3 (William, Dec 15, 2026): "not found" and "needs context" are
// separate reply kinds, and both offer the site's /talk/ page. L9 (Dec 16, 2026): no model call
// unless the question names a tool or a category word.
describe("answer: reply kinds on the code path", () => {
  it("answers a category question with no tool named as not found, with a link to /talk/", async () => {
    // "CRM" is a category word, and no ranking or record answers this (L7, piece 4; test round 1, fix 1).
    const result = await answer("Which CRM should I avoid?");

    expect(result.kind).toBe("not found");
    expect(result.path).toBe("A");
    expect(result.text).toMatch(/not found/i);
    expect(result.citations).toEqual([expect.objectContaining({ url: "https://bestaiforadvisors.com/best/crm/" }), expect.objectContaining({ url: "https://bestaiforadvisors.com/talk/" })]);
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

// Review fix 1 (William, Dec 16, 2026): on path C, a reply the model marks notFound, and the
// verifier's "could not check" fallback, both count as "not found", not "answer".
describe("answer: reply kinds on the AI path", () => {
  const replying = (reply: object): Generate => async () => ({ text: JSON.stringify(reply), inputTokens: 1, outputTokens: 1 });

  it("labels a model reply with notFound set as not found", async () => {
    const generate = replying({ answer: "Not found in BAFA's records.", recordIds: [], notFound: true });

    const result = await answer("Does Zocks support Spanish?", { generate });

    expect(result.path).toBe("C");
    expect(result.kind).toBe("not found");
    // Review fix (William, Dec 16, 2026: "Yes, all six"): A3's /talk/ link on path C too.
    expect(result.links.at(-1)?.url).toBe("https://bestaiforadvisors.com/talk/");
  });

  it("labels the verifier's fallback as not found", async () => {
    // "$1" is in no Zocks record, so the verifier blocks it.
    const generate = replying({ answer: "Zocks costs $1.", recordIds: ["tool:zocks"], notFound: false });

    const result = await answer("Is Zocks right for a small firm?", { generate });

    expect(result.text).toMatch(/could not check/);
    expect(result.kind).toBe("not found");
    expect(result.links.map((l) => l.url)).toEqual(["https://bestaiforadvisors.com/pricing/zocks/", "https://bestaiforadvisors.com/talk/"]);
    // Second review fix 4 (William, Dec 16, 2026): nothing is cited, so the buttons name no tool.
    expect(result.next).toEqual((await answer("What should I focus on this year?")).next);
  });
});

// Third review fix 2 (William, Dec 16, 2026: "Yes, 1 and 2"): a blocked answer covers no tool,
// so it says nothing about how a name was read and offers no sibling button.
describe("answer: verifier fallback with a family name", () => {
  it("adds no reading sentence and no sibling button", async () => {
    // "$1" is in no Orion record, so the verifier blocks it.
    const generate: Generate = async () => ({
      text: JSON.stringify({ answer: "Orion costs $1.", recordIds: ["tool:orion"], notFound: false }),
      inputTokens: 1,
      outputTokens: 1,
    });

    const result = await answer("Is Orion right for a small firm?", { generate });

    expect(result.lead).toBe("Ask BAFA could not check this answer.");
    expect(result.next.some((n) => n.label.startsWith("Did you mean"))).toBe(false);
    // Fourth review fix 3 (William, Dec 16, 2026: "Yes, 1–3"): a typed flag, not the lead's wording,
    // marks a blocked answer, so rewording part 1 cannot bring the reading sentence back.
    expect(result.blocked).toBe(true);
  });
});

// A3 (William, Dec 15, 2026) and second review fix 6 (Dec 16, 2026: "Yes, 1-7"): when the model
// raises the needs-context flag, the code template replies and the model's own text is thrown away.
describe("answer: needs context raised by the model (A3)", () => {
  it("replaces the model's text with the needs-context template, citing no record", async () => {
    let system = "";
    const generate: Generate = async (prompt) => {
      system = prompt.system;
      return {
        text: JSON.stringify({ answer: "Zocks is perfect for you.", recordIds: ["tool:zocks"], notFound: false, needsContext: true }),
        inputTokens: 10,
        outputTokens: 5,
      };
    };

    const result = await answer("Is Zocks right for me?", { generate });
    const template = await answer("What should I focus on this year?");

    expect(system).toMatch(/needsContext/);
    expect(result.kind).toBe("needs context");
    expect(result.path).toBe("C");
    expect(result.text).toBe(template.text);
    expect(result.citations).toEqual(template.citations);
    expect(result.next).toEqual(template.next);
    expect(result.costUsd).toBeGreaterThan(0);
  });
});
