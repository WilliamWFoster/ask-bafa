import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";

// Step 0 item 6 (Dec 16, 2026): "Does Zocks integrate with Redtail?" returned Redtail's prices.
// Seam 5 (William, Dec 16, 2026): the code path quotes prices only for price questions; any other
// question naming tools is "not found" with the tools' BAFA pages, until pieces 3 and 4 answer it.
// URLs from the site's consolidation map (snapshot a6e1d1e): Zocks moved to its pricing page,
// Redtail keeps its tool page.
describe("answer: a question that is not about price, code path", () => {
  it("does not quote prices for 'Does Zocks integrate with Redtail?'", async () => {
    const result = await answer("Does Zocks integrate with Redtail?");

    // Only a ranking page mentions both (third review of piece 4, item 8).
    expect(result.kind).toBe("answer");
    expect(result.proof.map((p) => p.recordId)).toEqual(["roundup:crm-with-ai"]);
    expect(result.text).not.toContain("$");
    expect(result.citations.map((c) => c.url).sort()).toEqual([
      "https://bestaiforadvisors.com/best/crm/",
      "https://bestaiforadvisors.com/pricing/zocks/",
      "https://bestaiforadvisors.com/tools/redtail/",
    ]);
  });
});

// Review fix 2 (William, Dec 16, 2026): price words must not match advisor wording that is not
// about price, and must catch common price wording.
describe("answer: which questions are price questions, code path", () => {
  it.each([
    "Does Wealthbox work for fee-only advisors?",
    "Does Altruist track cost basis?",
    "Does RightCapital handle 529 plans?",
    "Does Altruist do fee billing?",
    // Review fix 4 (William, Dec 16, 2026): "how much" and "fees" in questions not about price.
    "How much time does Zocks save?",
    "How does Altruist calculate advisory fees?",
    "Can Altruist bill management fees?",
    // Second review fix 2 (William, Dec 16, 2026: "Yes, 1-7"): phrasings the blocklist missed.
    "How much does Zocks save?",
    "Can Altruist bill my fees?",
    "Does Altruist handle fee schedules?",
    "Does Altruist track cost-basis?",
    "Does Zocks free up time?",
    // Third review fix 1 (William, Dec 16, 2026: "Yes, 1 and 2").
    "Can Altruist calculate advisory fees for households?",
    "Can Jump cut my compliance costs?",
    "Who is in charge of onboarding at Zocks?",
    // Fourth review fix 1 (William, Dec 16, 2026: "Yes, 1–3"): "cost"/"charge" only when the
    // tool itself is what costs or charges, not anywhere after "does".
    "Does Zocks lower my compliance cost?",
    "Does Zocks help me charge clients for planning?",
    "Does Zocks put anyone in charge of onboarding?",
    // Fifth review fix A (William, Dec 17, 2026: "Yes, all three"): "the cost of"/"a charge for"
    // also follows words that are not about the tool's price, so those phrasings stay "not found"
    // (fail safe). Fresh review of piece 5, fix E: "the cost of <the tool>" itself is now caught below.
    "Does Zocks lower the cost of compliance?",
    "What is the cost of switching from Redtail to Zocks?",
    "Is there a charge for exporting data from Zocks?",
    // Fifth review fix C (William, Dec 17, 2026: "Yes, all three"): a tool's name is removed only
    // as a whole word, so "Sofia" is not read as "SOFI" plus "a". Contrived; no real phrasing found.
    "What does SOFI Sofia cost?",
    // Sixth review fix 1 (William, Dec 17, 2026: "Yes, all three"): any word before "plan" is not
    // filler, so a client's plan is not read as the tool's plan.
    "Does a 529 plan charge fees when held at Altruist?",
    "Will our plan cost more if we add Zocks?",
    "Does the retirement plan charge clients more with RightCapital?",
    // Fix E: near misses for the new wordings.
    "What does a 529 plan cost with Altruist?",
    "What does Altruist's 529 plan cost?",
    "What does RightCapital's retirement plan cost clients?",
    "What is the cost of compliance with Zocks?",
    "What is the cost of Zocks mistakes to my clients?",
    "Does Jump cut the cost of Redtail data entry?",
    "What are the advisory fees for Altruist clients?",
    "Is there a charge for closing an account at Altruist?",
    "Is Zocks free of bugs?",
    "Is Zocks free to share notes with clients?",
    // Near misses for 5g.
    "Can you tell me what compliance costs Zocks cuts?",
    "Does Zocks show what each meeting costs?",
    "Can RightCapital show clients what retirement costs?",
    "Does Altruist report cost?",
    // Sixth review fix 2 (William, Dec 17, 2026: "Yes, all three").
    "Can Zocks help small firms do it cost-effectively?",
    // Piece 3 routing eval set (William, Dec 17, 2026: "Yes, all 12", item 2): the 8 questions the
    // last pre-push review found still quoting prices (tsx probe, same at 2d8ba6d).
    "Does Altruist charge advisory fees from client accounts?",
    "How does Altruist charge my clients' fees?",
    "Does Altruist support fee-based pricing?",
    "Can RightCapital help me price my planning fees?",
    "What fees can I bill through Altruist?",
    "Do Altruist users charge clients more?",
    "Will the plan cost more with RightCapital?",
    "How much is automated in Zocks?",
    // Review fix 5 (William, Dec 17, 2026: "Yes, 1–6").
    "Does Altruist support fee based pricing?",
    "Does Altruist support tiered pricing for my clients?",
    "Can RightCapital help me with pricing my planning fees?",
  ])("does not quote prices for %s", async (question) => {
    const result = await answer(question);

    // Security quotes may answer a compliance question; a price never does.
    expect(result.proof.some((p) => p.recordId.startsWith("pricing:"))).toBe(false);
    expect(result.text).not.toContain("$");
  });

  it.each([
    "How expensive is Zocks?",
    "Is Zocks free?",
    "What fees does Zocks charge?",
    "How much is Zocks?",
    "How much does Zocks charge?",
    "Does Zocks charge a fee?",
    // Fifth review fix B (William, Dec 17, 2026: "Yes, all three"): a few more words may sit
    // between "does" and the verb, and a later "does ... cost" in the question counts too.
    "What does a Zocks subscription cost?",
    "Does Zocks also charge a setup fee?",
    "How much does Zocks currently cost?",
    "Does Zocks work for small firms, and what does it cost?",
    // Review fix 5 (William, Dec 17, 2026: "Yes, 1–6").
    "How much is Zocks per month?",
    "How much is Zocks per user?",
    "Does Zocks charge monthly?",
    // Fresh review of piece 5, fix E.
    "What is the cost of Zocks?",
    "What's the monthly cost of Zocks?",
    "What are the fees for Zocks?",
    "Is there a charge for Zocks?",
    "What does Zocks's Pro plan cost?",
    "What does the Zocks Essentials plan cost?",
    "How much is Zocks's Professional tier?",
    // Round 1, bug 5g.
    "Then tell me what Zocks costs.",
    "Do you know how much Zocks costs?",
    "Tell me the cost of Zocks.",
    "Zocks cost?",
    "Is Zocks free, or is there a fee?",
    "Cost of Zocks?",
  ])(
    "quotes Zocks's plans for %s",
    async (question) => {
      const result = await answer(question);

      expect(result.kind).toBe("answer");
      expect(result.text).toContain("Essentials: $67/user/month");
    },
  );
});
