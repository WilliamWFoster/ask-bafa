import { describe, expect, it } from "vitest";
import { rankingReply } from "../src/rankings";

const ONLY_INSIDE = "only works inside Wealthbox";
const rank = (crm: string) => rankingReply("Which meeting notetaker works with my CRM?", { setup: { crm } })!;

describe("a ranking shows a pick's known limit with the asker's own tool", () => {
  it("quotes it for another CRM, and never says the picks do not mention it", () => {
    const r = rank("redtail");
    expect(r.proof.some((p) => p.quote.includes(ONLY_INSIDE))).toBe(true);
    expect(r.lead).not.toContain("records of these picks don't mention");
  });
  it("does not quote it for Wealthbox", () => {
    expect(rank("wealthbox").proof.some((p) => p.quote.includes(ONLY_INSIDE))).toBe(false);
  });
});
