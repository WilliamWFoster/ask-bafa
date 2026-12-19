import { describe, expect, it } from "vitest";
import { tools } from "../snapshot/data/tools";
import { answer, SHORT_NAMES, type Generate } from "../src/answer";

// Four short names, fixed in code, nothing fuzzy (approved Dec 19, 2026).
const FSC = "Salesforce Financial Services Cloud";
const readingOf = (lead: string) => [...lead.matchAll(/Reading "([^"]+)" as ([^,]+), from BAFA's/g)].map((m) => [m[1], m[2]]);
const toolIds = (ids: string[]) => ids.filter((id) => id.startsWith("tool:"));

describe("answer: short names", () => {
  it.each([
    ["What does Salesforce cost?", "Salesforce", FSC, "salesforce-financial-services-cloud"],
    ["what does salesforce cost?", "salesforce", FSC, "salesforce-financial-services-cloud"],
    ["What does LinkedIn cost?", "LinkedIn", "LinkedIn Sales Navigator", "linkedin-sales-navigator"],
    ["How much is Copilot?", "Copilot", "Microsoft 365 Copilot", "microsoft-copilot"],
    ["How much is M365 Copilot?", "M365 Copilot", "Microsoft 365 Copilot", "microsoft-copilot"],
    ["What does Riskalyze cost?", "Riskalyze", "Nitrogen", "nitrogen"],
    ["Is Riskalyze's data encrypted?", "Riskalyze", "Nitrogen", "nitrogen"],
  ])("reads the name in '%s' and says so", async (question, said, name, slug) => {
    const result = await answer(question);

    expect(readingOf(result.lead)).toEqual([[said, name]]);
    expect(toolIds(result.recordIds)).toEqual([`tool:${slug}`]);
  });

  it("reads a short name as one of two tools", async () => {
    const result = await answer("Is Riskalyze cheaper than Salesforce?");

    expect(toolIds(result.recordIds).sort()).toEqual(["tool:nitrogen", "tool:salesforce-financial-services-cloud"]);
    expect(readingOf(result.lead)).toHaveLength(2);
  });

  it("says how it read the name in a connection answer", async () => {
    const result = await answer("Does Zocks sync with Salesforce?");

    expect(result.lead).toContain("Zocks");
    expect(readingOf(result.lead)).toEqual([["Salesforce", FSC]]);
  });

  it.each([`What does ${FSC} cost?`, "What does Microsoft 365 Copilot cost?", "What does Microsoft Copilot cost?", "What does LinkedIn Sales Navigator cost?"])("adds no line for a full name in '%s'", async (question) => {
    expect(readingOf((await answer(question)).lead)).toEqual([]);
  });

  it.each([
    // The network, an ordinary word, and products BAFA has no record of.
    ["Does Buffer post to LinkedIn, and what does it cost?", ["tool:buffer"]],
    ["Can Buffer schedule Facebook and LinkedIn posts for free?", ["tool:buffer"]],
    ["What does it cost to advertise on LinkedIn?", []],
    ["Is Zocks an AI copilot, and what does it cost?", ["tool:zocks"]],
    ["What does GitHub Copilot cost?", []],
    ["What does Salesforce Marketing Cloud cost?", []],
    ["What does risk cost?", []],
  ])("reads no tool into '%s'", async (question, ids) => {
    const result = await answer(question);

    expect(toolIds(result.recordIds)).toEqual(ids);
    expect(result.lead).not.toMatch(/Reading "(?:LinkedIn|copilot|Copilot|Salesforce)"/);
  });

  // Third review item 6: "X's Y" is looked up like "X Y".
  it.each([
    ["What's the price of Wealthbox's AI Notetaker?", ["tool:wealthbox-ai-notetaker"]],
    ["What does Orion\u2019s Risk Intelligence cost?", ["tool:orion-risk-intelligence"]],
    ["How much is Microsoft's Copilot?", ["tool:microsoft-copilot"]],
    ["What's the price of Salesforce's Financial Services Cloud?", ["tool:salesforce-financial-services-cloud"]],
    ["What's Copilot's price?", ["tool:microsoft-copilot"]],
    ["What's the price of Salesforce's Marketing Cloud?", []],
    ["Does Vanilla's copilot train on client data?", ["tool:vanilla"]],
  ])("reads the possessive in '%s'", async (question, ids) => {
    expect(toolIds((await answer(question)).recordIds)).toEqual(ids);
  });

  it("sends the model the full name", async () => {
    let sent = "";
    const generate: Generate = async (request) => {
      sent = JSON.stringify(request);
      throw new Error("stop");
    };
    await answer("What is Riskalyze best for?", { generate }).catch(() => undefined);

    expect(sent).toContain("Nitrogen");
  });

  // A new tool whose name shares a short name makes it ambiguous: the reply must then ask, not pick.
  it.each(Object.entries(SHORT_NAMES))("means one tool in the snapshot: %s", (short, slug) => {
    const matches = tools.filter((t) => t.slug === slug || new RegExp(`\\b${short}\\b`, "i").test(t.name));

    expect(matches.map((t) => t.slug)).toEqual([slug]);
  });
});
