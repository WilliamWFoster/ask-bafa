import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Checklist piece 4, L7 and L2 through answer(). Expected order and dates are copied from the 2026-12-19 snapshot.
const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};
const CALL = "Whether a tool is compliant for your firm is your compliance officer's call. BAFA can't make it.";
const urls = (links: { url: string }[]) => links.map((l) => l.url.replace("https://bestaiforadvisors.com", ""));

describe("answer: a category question quotes BAFA's published ranking (L7)", () => {
  it("answers 'Which notetaker is best?' with no model call", async () => {
    const result = await answer("Which notetaker is best?", { generate: neverCalled });

    expect(result).toMatchObject({ kind: "answer", path: "A", costUsd: 0 });
    expect(result.lead).toContain("starts with Jump, Zocks, and Wealthbox AI Notetaker, in that order");
    expect(urls(result.links)).toEqual(["/best/meeting-notes/"]);
    expect(result.recordIds).toContain("roundup:meeting-notetakers");
  });
});

// L2 stays first: a ranking does not say which picks meet a firm's rules.
describe("answer: compliance words with no tool named (L2)", () => {
  it.each([
    "Which CRM is SEC compliant?",
    "What is the best notetaker approved by FINRA?",
    "What's the best AI for passing an SEC audit?",
    "Are we allowed to use AI notetakers?",
    "Is any AI compliant?",
  ])("gives '%s' the compliance sentence and the checklist, never a ranking", async (question) => {
    const result = await answer(question, { generate: neverCalled });

    expect(result.lead).toContain(CALL);
    expect(result.lead).not.toContain("ranking");
    expect(urls(result.links)).toContain("/ai-tool-checklist/");
    expect(urls(result.links)).toContain("/talk/");
  });

  it("still gives the ranking for the category itself", async () => {
    expect((await answer("Best compliance software?")).lead).toContain("starts with Greenboard, Red Oak, and Luna Compliance");
  });
});

describe("answer: category questions no ranking answers (L7)", () => {
  it("says it has no ranking, and links the closest one and /talk/", async () => {
    const result = await answer("What tax software reads returns?");

    expect(result.kind).toBe("not found");
    expect(result.lead).toContain("BAFA hasn't published a ranking for tax return and document analysis.");
    expect(urls(result.links)).toEqual(["/best-ai-tools-for/tax-planners/", "/talk/"]);
  });

  // Test round 1, fix 1 (William, Dec 19, 2026): this was "not found".
  it("quotes the starting prices of a whole category, and links the category page", async () => {
    const result = await answer("What does a CRM cost?");

    expect(result.kind).toBe("answer");
    expect(result.lead).not.toContain("ranking");
    expect(urls(result.links)[0]).toBe("/best/crm/");
  });
});

// Third review item 3: the best-of order would read as a security list, or as a list to avoid.
describe("answer: security, approval and 'avoid' questions with no tool named", () => {
  // Test round 1, fix 1 (William, Dec 19, 2026): these were "not found". The records are quoted A to Z, never in the published order.
  it.each(["Which notetaker is the most secure?", "Which CRM doesn't train AI on client data?", "Which notetaker needs my approval before it writes?"])("quotes the records for '%s', with no ranking", async (question) => {
    const result = await answer(question, { generate: neverCalled });
    const named = result.proof.map((p) => p.tool ?? "");

    expect(result.kind).toBe("answer");
    expect(result.lead).not.toContain("ranking");
    expect(named).toEqual([...named].sort((a, b) => a.localeCompare(b, "en")));
  });

  it.each(["Which CRM should I avoid?"])("says '%s' is not found, and names no tool", async (question) => {
    const result = await answer(question, { generate: neverCalled });

    expect(result.kind).toBe("not found");
    expect(result.lead).toBe("Not found: BAFA's records don't answer this yet.");
    expect(result.recordIds).toEqual([]);
    expect(urls(result.links)).toContain("/talk/");
  });
});

describe("answer: a ranking with the advisor's setup (L7, A2)", () => {
  it("quotes BAFA's ranking pages when no pick's own record mentions the advisor's CRM", async () => {
    const result = await answer("Which notetaker is best?", { setup: { crm: "redtail" } });

    expect(result.lead).not.toContain("I didn't find a sentence");
    expect(result.proof.filter((p) => p.quote.includes("can write notes and tasks into Redtail"))).toHaveLength(1);
    expect(result.proof.every((p) => p.recordId.startsWith("roundup:"))).toBe(true);
  });

  it("quotes the pick whose record does", async () => {
    const result = await answer("Which notetaker is best?", { setup: { crm: "wealthbox" } });

    expect(result.proof.filter((p) => p.recordId === "tool:wealthbox-ai-notetaker").map((p) => p.quote)).toEqual([expect.stringContaining("built inside Wealthbox CRM")]);
    expect(result.lead).not.toContain("I didn't find a sentence");
  });

  it("drops a setup value that is not in the dropdowns", async () => {
    const result = await answer("Which notetaker is best?", { setup: { crm: "zocks" } });

    expect(result.lead).toBe((await answer("Which notetaker is best?")).lead);
  });
});
