import { describe, expect, it } from "vitest";
import { answer, broadLabel, type Generate } from "../src/answer";
import { tools } from "../snapshot/data/tools";

const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};

// Test round 3, item 1 (William, December 20, 2026): the records say "Salesforce", not Financial Services Cloud, so the reply counts by what they say.
describe("a question about Salesforce Financial Services Cloud", () => {
  it("counts the quotes as Salesforce and says none names Financial Services Cloud", async () => {
    const a = await answer("We're a 35 person RIA on Salesforce Financial Services Cloud. Which meeting note tools write straight into Salesforce, and does an advisor have to review the note before it's saved to the client record?", { generate: neverCalled });

    expect(a.lead).toMatch(/I found a sentence about Salesforce for \d+ of the 14 tools/);
    expect(a.lead).not.toContain("about Salesforce Financial Services Cloud");
    expect(a.lead).toContain("None of these quotes names Financial Services Cloud; ask the vendor.");
  });
});

describe("broadLabel (review of item 1)", () => {
  const fsc = tools.find((t) => t.slug === "salesforce-financial-services-cloud")!;
  it("keeps the full name when a counted quote names Financial Services Cloud", () => {
    expect(broadLabel(fsc, ["Syncs notes to Salesforce.", "Writes into Salesforce Financial Services Cloud."])).toEqual({ about: "Salesforce Financial Services Cloud", check: "Check with the vendor." });
  });
  it("says Salesforce when no counted quote names it", () => {
    expect(broadLabel(fsc, ["Syncs notes to Salesforce."])).toEqual({ about: "Salesforce", check: "None of these quotes names Financial Services Cloud; ask the vendor." });
  });
  it("leaves other tools alone", () => {
    const wb = tools.find((t) => t.slug === "wealthbox")!;
    expect(broadLabel(wb, [])).toEqual({ about: wb.name, check: "Check with the vendor." });
  });
});

it("a question that says only Salesforce gets the same line", async () => {
  const a = await answer("Which meeting notetakers write notes into Salesforce?", { generate: neverCalled });
  expect(a.lead).toMatch(/I found a sentence about Salesforce for \d+ of the 14 tools/);
  expect(a.lead).toContain("None of these quotes names Financial Services Cloud; ask the vendor.");
});

// Test round 3, p4-q06 (William, December 20, 2026, NOT OK): a draft "for advisor review" is not a person approving before the work goes out.
describe("an approval question about letters and meeting notes", () => {
  it("counts approval and review-before sentences, not drafts made for advisor review", async () => {
    const a = await answer("If the AI writes a letter or meeting notes, does somebody have to approve it before it goes out? I am not putting anything in front of a client that I have not read.", { generate: neverCalled });

    expect(a.lead).toMatch(/SOFI, TakeNote, and Verlo/);
    expect(a.lead).not.toMatch(/Hazel|Zeplyn/);
  });
});

// Test round 3, D2 (William, December 20, 2026, NOT OK): "not found" was untrue; the meeting notes list has approval sentences.
// William's choice: an approval question that names no kind of tool is answered from the meeting notes list.
describe("an approval question that names no kind of tool", () => {
  it.each([
    "when an AI tool drafts a follow-up email or a CRM note, does it get sent on its own or do I have to approve it first?",
    "Who approves what the AI writes before it goes into the CRM or out to a client? Is there a review step, or does it just post automatically?",
    "Is there any AI tool where nothing gets sent to a client or saved to the CRM until a person clicks approve? Our exam risk is the AI emailing something on its own.",
    "Can an advisor review and approve what the AI writes before it goes into the CRM or gets sent to a client? Which tools have that kind of approval step?",
  ])("%s", async (question) => {
    const a = await answer(question, { generate: neverCalled });
    expect(a.kind).toBe("answer");
    expect(a.lead).toContain("on BAFA's meeting notes list");
    expect(a.lead).not.toContain("don't answer this yet");
  });
});

// Review of the D2 fix: the meeting notes default is only for approval of what the AI writes or sends.
describe("an approval question that is not about the AI's own work", () => {
  it.each(["Who has to approve a new AI tool at our firm?", "What should I review before I pick an AI tool?"])("still asks for context: %s", async (question) => {
    expect((await answer(question, { generate: neverCalled })).kind).toBe("needs context");
  });
  it("a compliance approval question still gets the compliance officer line", async () => {
    expect((await answer("Who approves AI notes for SEC compliance?", { generate: neverCalled })).lead).toContain("compliance officer's call");
  });
});
