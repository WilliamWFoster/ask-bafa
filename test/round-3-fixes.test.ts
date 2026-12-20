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
