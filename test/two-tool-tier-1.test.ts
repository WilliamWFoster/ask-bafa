import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Security and approval questions naming two tools answer for each (approved Dec 19, 2026). Expected words are from the 2026-12-19 snapshot.
const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};
const CALL = "Whether a tool is compliant for your firm is your compliance officer's call.";
const toolsOf = async (question: string) => [...new Set((await answer(question, { generate: neverCalled })).recordIds.filter((id) => id.startsWith("tool:")))];

describe("answer: Tier 1 questions about two tools", () => {
  it("quotes each tool's own record, each quote with its tool's name", async () => {
    const result = await answer("Are Marloo and Verlo SOC 2 certified?", { generate: neverCalled });

    expect(result.kind).toBe("answer");
    expect(new Set(result.proof.map((p) => p.tool))).toEqual(new Set(["Marloo", "Verlo"]));
    for (const p of result.proof) expect(p.recordId.split(":")[1]).toBe(p.tool!.toLowerCase());
    expect(result.lead).toContain("BAFA's record of Marloo says");
    expect(result.lead).toContain("BAFA's record of Verlo says");
  });

  it("says so for the tool with no sentence, and never lets the other's quote stand for it", async () => {
    const result = await answer("Are Fathom and Marloo SOC 2 certified?");

    expect(result.lead).toContain("I didn't find a sentence about security certifications or data handling in BAFA's record of Fathom. Ask Fathom directly.");
    expect(result.proof.every((p) => p.tool === "Marloo")).toBe(true);
    // The line that introduces the links comes last.
    expect(result.text).toMatch(/You can also talk it through on a free call:$/);
    expect(result.text.split("free call").length - 1).toBe(1);
  });

  it("gives the compliance sentence once", async () => {
    const result = await answer("Are Marloo and Verlo compliant?");

    expect(result.lead.split(CALL).length - 1).toBe(1);
    expect(result.text.split(CALL).length - 1).toBe(1);
    expect(result.links.map((l) => l.url)).toContain("https://bestaiforadvisors.com/ai-tool-checklist/");
  });

  it.each([
    // Every tool named, rather than guessing which one is only what the other works on.
    ["Does Jump need my approval before it updates Redtail?", ["tool:jump", "tool:redtail"]],
    ["Does Jump ask for approval before writing notes to Redtail and Wealthbox?", ["tool:jump", "tool:redtail", "tool:wealthbox"]],
    ["Is Zocks encrypted inside Redtail?", ["tool:zocks", "tool:redtail"]],
    ["We use Redtail CRM. Is Marloo SOC 2 certified?", ["tool:marloo"]],
    ["Is Wealthbox AI Notetaker SOC 2 certified?", ["tool:wealthbox-ai-notetaker"]],
    ["Who has better security, Zocks or Jump?", ["tool:zocks", "tool:jump"]],
    ["How is client data encrypted in Zocks and Jump?", ["tool:zocks", "tool:jump"]],
    ["Compare the security of Zocks with Jump", ["tool:zocks", "tool:jump"]],
  ])("answers '%s' for the tools asked about", async (question, ids) => {
    expect(await toolsOf(question)).toEqual(ids);
  });
});
