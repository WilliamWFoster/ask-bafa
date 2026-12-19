import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Fresh review of piece 5, fixes A, B and D, and round 1 bug 5d: the reply prices the tools asked about, no more and no fewer.
const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};
const priced = async (question: string) => {
  const result = await answer(question, { generate: neverCalled });
  return [...new Set(result.recordIds.filter((id) => id.startsWith("pricing:")))].sort();
};

describe("answer: prices only the tool the price is asked of (fix A)", () => {
  it.each([
    ["We use Redtail CRM. What does Zocks cost?", ["pricing:zocks"]],
    ["We use Redtail CRM. How much is Zocks?", ["pricing:zocks"]],
    ["What does Zocks cost and does it work with Redtail CRM?", ["pricing:zocks"]],
    ["What does Zocks cost and how much is Jump?", ["pricing:jump", "pricing:zocks"]],
  ])("%s", async (question, ids) => {
    expect(await priced(question)).toEqual(ids);
  });
});

describe("answer: prices every tool in a comparison or a list (fix B, bug 5d)", () => {
  it.each([
    ["Which is cheaper, Zocks or Jump?", ["pricing:jump", "pricing:zocks"]],
    ["Is Zocks cheaper than Jump?", ["pricing:jump", "pricing:zocks"]],
    ["Compare Zocks and Jump pricing", ["pricing:jump", "pricing:zocks"]],
    ["What does Jump cost compared to Zocks?", ["pricing:jump", "pricing:zocks"]],
    ["How much are Zocks, Jump and Wealthbox?", ["pricing:jump", "pricing:wealthbox", "pricing:zocks"]],
    ["What do Zocks, Jump, and Wealthbox cost?", ["pricing:jump", "pricing:wealthbox", "pricing:zocks"]],
  ])("%s", async (question, ids) => {
    expect(await priced(question)).toEqual(ids);
  });

  it("never says which one is cheaper", async () => {
    const { lead } = await answer("Is Zocks cheaper than Jump?");

    expect(lead).not.toMatch(/cheaper|\bless\b|\bmore\b|\byes\b/i);
  });

  it("still reads a comma as the end of the subject when no tool follows it", async () => {
    expect(await priced("How much is Zocks, for a team of 5?")).toEqual(["pricing:zocks"]);
  });
});

describe("answer: a proof line names its tool when the reply covers several (fix D)", () => {
  const namesOf = async (question: string) => [...new Set((await answer(question)).proof.map((p) => `${p.recordId.split(":")[1]}=${p.tool}`))].sort();

  it("names the tool beside the quote, and leaves the vendor's words alone", async () => {
    expect(await namesOf("What do Klap and OpusClip cost?")).toEqual(["klap=Klap", "opus-clip=OpusClip"]);
    expect((await answer("What do Klap and OpusClip cost?")).proof.every((p) => !/Klap|OpusClip/.test(p.quote))).toBe(true);
  });

  it("names the tool whose record mentions the other", async () => {
    expect(await namesOf("Does Income Lab work with Redtail?")).toEqual(["income-lab=Income Lab"]);
  });

  it("adds no name when the reply covers one tool", async () => {
    expect((await answer("What does Klap cost?")).proof.every((p) => p.tool === undefined)).toBe(true);
  });
});

// "We use Redtail" is the asker's setup, not what they ask about.
describe("answer: a tool the asker already uses is not the one asked about", () => {
  it.each([
    ["We use Redtail. Is Zocks free?", ["pricing:zocks"]],
    ["We currently use Redtail CRM and Wealthbox, is Zocks expensive?", ["pricing:zocks"]],
    ["I'm on Redtail. Any free trial for Zocks?", ["pricing:zocks"]],
    ["Is Zocks free? We use Redtail.", ["pricing:zocks"]],
    // "It" could be either, so both are priced.
    ["We use Redtail. Is it free, and does it sync with Zocks?", ["pricing:redtail", "pricing:zocks"]],
    ["We use Redtail. Is Zocks cheaper?", ["pricing:redtail", "pricing:zocks"]],
    ["We use Zocks. Is it free?", ["pricing:zocks"]],
    ["Can we use Zocks and Redtail for free?", ["pricing:redtail", "pricing:zocks"]],
  ])("prices the right tools for '%s'", async (question, ids) => {
    expect(await priced(question)).toEqual(ids);
  });

  it("quotes the security record of the tool asked about", async () => {
    const result = await answer("We use Redtail CRM. Is Marloo SOC 2 certified?");

    expect(result.proof[0].recordId).toBe("tool:marloo");
  });

  it("still connects the two", async () => {
    expect((await answer("We use Redtail. Does Income Lab sync with it?")).lead).toContain("Redtail CRM and Income Lab");
  });
});

describe("answer: an old price's warning names its tool when the reply covers several (L13)", () => {
  const today = new Date(2027, 5, 1);

  it("names each tool", async () => {
    const { warnings } = await answer("What do Zocks and Jump cost?", { today });

    expect(warnings.filter((w) => /^(?:Zocks|Jump) price checked .*; it may have changed\.$/.test(w))).toHaveLength(2);
  });

  it("names the one priced tool when another is covered too", async () => {
    expect((await answer("What does Zocks cost and does it work with Redtail?", { today })).warnings[0]).toMatch(/^Zocks price checked /);
  });
});
