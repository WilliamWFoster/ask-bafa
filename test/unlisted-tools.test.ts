import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Fourth review items 3 and 5: a tool outside the directory is never answered for with another tool's record.
const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};
const ONLY = "I can only check tools in BAFA's directory.";
const priced = async (question: string) => [...new Set((await answer(question, { generate: neverCalled })).proof.map((p) => p.recordId))].sort();

describe("answer: the setup tool does not stand in for one BAFA doesn't list", () => {
  it.each([
    "We use Redtail. What's Fireflies' pricing?",
    "We use Mili. Is Fireflies SOC 2 certified?",
    "We use Mili. Is Fireflies SOC 2 certified, and does it train on client data?",
    "We use Wealthbox. What's Luna's pricing?",
    "Our CRM is Redtail. How much is fireflies for a small team, any free trial?",
    "We use Redtail. Is Fireflies cheaper?",
    "We use Mili. Does Fireflies need my approval before it sends?",
    "What's Fireflies' pricing? We use Redtail.",
    "We use Redtail. What does it cost to add Fireflies, is there a free plan?",
    "We use Mili. Is Fireflies SEC compliant?",
    "We use Zocks and Jump. Which is cheaper, Fireflies or Calendly?",
    "we use redtail. does fireflies connect to calendly and what does it cost?",
  ])("says '%s' is not found", async (question) => {
    const result = await answer(question, { generate: neverCalled });

    expect(result.kind).toBe("not found");
    expect(result.lead).toContain(ONLY);
    expect(result.proof).toEqual([]);
    expect(result.recordIds).toEqual([]);
  });

  it.each([
    ["We use Redtail. What does it cost?", "pricing:redtail"],
    ["Our CRM is Redtail. What does our CRM cost, is it free?", "pricing:redtail"],
    ["We use Finmate. Is it SOC 2 certified?", "tool:finmate"],
    ["I'm on Redtail, how much is it?", "pricing:redtail"],
    ["We use Zocks and Finmate. Which one is SOC 2 certified?", "tool:finmate"],
    ["We use Zocks and Jump. Which is cheaper?", "pricing:jump"],
    ["We use Finmate. What about SOC 2 certification?", "tool:finmate"],
    ["We use Zocks. What is the cheapest plan?", "pricing:zocks"],
    ["We use Wealthbox. What's the pricing for 10 users?", "pricing:wealthbox"],
    ["We use Mili and Redtail. Do the two integrate?", "tool:mili"],
  ])("still answers '%s'", async (question, id) => {
    expect(await priced(question)).toContain(id);
  });
});

describe("answer: says so when a tool compared or listed is not one BAFA lists", () => {
  it.each([
    "Is Zocks cheaper than Fireflies?",
    "is zocks cheaper than fireflies?",
    "Is Fireflies cheaper than Zocks?",
    "How does Fireflies pricing compare to Zocks?",
    "Which is cheaper, Zocks or Fireflies?",
    "Zocks vs Fireflies pricing",
    "is zocks or fireflies cheaper?",
    "Are Zocks and Fireflies SOC 2 certified?",
    "do zocks and fireflies train on client data?",
    "which is cheaper, fireflies or zocks?",
    "Does Zocks connect to Calendly and what does it cost?",
    "Does Fireflies connect to Zocks and what does it cost?",
  ])("%s", async (question) => {
    const { lead } = await answer(question);

    expect(lead.split(ONLY)).toHaveLength(2);
    expect(lead).toContain("Zocks");
  });

  it.each([
    "Is Zocks cheaper than Jump?",
    "Which is cheaper, Zocks or Jump?",
    "What does Zocks cost, and is it SOC 2 certified?",
    "Is Zocks more than $100 a month?",
    "Does Zocks cost more than it did last year, is it still cheap?",
    "How much is Zocks's Professional plan?",
    "What do Zocks and Jump cost?",
    "We use Zocks. Is it cheaper than Jump?",
    "Which notetaker is cheaper than Zocks?",
    "Is Zocks cheaper for solo or larger teams?",
    "Is Trust and Will cheaper than Vanilla?",
  ])("adds nothing when every tool is listed: %s", async (question) => {
    expect((await answer(question)).lead).not.toContain(ONLY);
  });
});
