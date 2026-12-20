import { describe, expect, it } from "vitest";
import { PICKS_SHOWN, rankingReply } from "../src/rankings";
import { extras } from "../snapshot/data/pricing";

// Checklist piece 4 (L7). Expected order, reasons and dates are copied from the 2026-12-19 snapshot of BAFA's published pages.
const SITE = "https://bestaiforadvisors.com";
const today = new Date("2026-12-19T12:00:00");
const rank = (q: string, setup = {}) => rankingReply(q, { today, setup })!;

describe("rankingReply: BAFA's published order, quoted", () => {
  it("answers 'best CRM for a 3-advisor RIA' with the published picks, reasons, date and page", () => {
    const r = rank("What is the best CRM for a 3-advisor RIA?");

    expect(r.kind).toBe("answer");
    expect(r.lead).toBe(`BAFA's published ranking "Best CRMs with AI for financial advisors" (updated December 17, 2026) starts with Wealthbox, Slant, and FinTurk, in that order. The reasons are quoted as published. Its page has all 7 picks.`);
    expect(r.proof).toHaveLength(PICKS_SHOWN);
    expect(r.proof[0]).toEqual({
      quote: "1. Wealthbox: Wealthbox is a CRM built for advisors with a single view of each client, task and workflow tracking, integrations with common advisor tools and built-in AI features; Wealthbox's pricing page lists AI Agents (ready-made, or describe your own) on every plan. It also sells a native Wealthbox AI Notetaker add-on, so meeting notes and tasks are captured in the same system. Plans are published per user, which makes it easy to price before a demo.",
      recordId: "roundup:crm-with-ai",
      checked: "December 17, 2026",
      url: `${SITE}/best/crm/`,
    });
    expect(r.citations[0]).toEqual({ label: "Best CRMs with AI for financial advisors", url: `${SITE}/best/crm/` });
    expect(r.text).toContain("$150 per user per month billed annually");
    expect(r.next.map((n) => n.question)).toEqual(["What does Wealthbox cost?", "What does Slant cost?", "What does FinTurk cost?"]);
  });

  it.each([
    ["Which meeting notetaker works with my CRM?", "/best/meeting-notes/", "Jump, Zocks, and Wealthbox AI Notetaker"],
    ["Best financial planning software?", "/best/financial-planning/", "Income Lab, DeepVest, and Conquest Planning"],
    ["Is there an AI notetaking app?", "/best/meeting-notes/", "Jump, Zocks, and Wealthbox AI Notetaker"],
    ["Best compliance software?", "/best/compliance/", "Greenboard, Red Oak, and Luna Compliance"],
    ["A tool to write client emails?", "/best/client-communication/", "Grammarly, Levitate, and Bento Engine"],
    ["Any lead gen tools?", "/best/prospecting/", "FINNY, Catchlight, and LinkedIn Sales Navigator"],
    ["Which chatbot should I use?", "/best/general-ai-assistants/", "ChatGPT, Claude, and Microsoft 365 Copilot"],
    ["Top social media tools for advisors", "/best/content-marketing/", "Canva, Descript, and OpusClip"],
    ["Best tool for investment research?", "/best/portfolio-analytics/", "StratiFi, Koyfin, and Kwanti"],
    ["Best AI tool for client onboarding?", "/best/client-onboarding/", "Jump, Zocks, and PreciseFP"],
    ["What should I use for our client onboarding?", "/best/client-onboarding/", "Jump, Zocks, and PreciseFP"],
    ["Which portfolio risk software do you recommend?", "/best/portfolio-risk-ai/", "StratiFi, Nitrogen, and Orion Risk Intelligence"],
    ["What is the best AI for tax planning?", "/best-ai-tools-for/tax-planners/", "Holistiplan, FP Alpha, and Nitrogen"],
    ["What are the best free AI tools?", "/best/free-ai-tools/", "ChatGPT, Claude, and Gemini"],
    ["Best AI tools for a small RIA", "/best-ai-tools-for/rias/", "Jump, Zocks, and Wealthbox"],
    ["What are the best AI tools for financial advisors?", "/best/ai-tools-for-financial-advisors/", "Jump, Wealthbox, and Zocks"],
    ["CRM for a small RIA", "/best/crm/", "Wealthbox, Slant, and FinTurk"],
  ])("finds the matching published page: %s", (question, path, order) => {
    const r = rank(question);

    expect(r.citations[0].url).toBe(`${SITE}${path}`);
    expect(r.lead).toContain(`starts with ${order}, in that order.`);
  });

  it.each([
    "What does a CRM for advisors cost?",
    "Which CRM is cheapest?",
    "How much is a meeting notetaker?",
    "What is the best price for a CRM?",
    "Which CRMs have a free trial?",
    "How do I switch CRMs?",
    "What does a CRM do?",
    "Is there a way to export my CRM data?",
    "Does my notetaker need to talk to my CRM?",
    "Which CRMs are SEC approved?",
    "Best SOC 2 certified notetaker?",
    "Which CRMs comply with SEC rules?",
    "What is the best thing about Mondays?",
    // Third review item 3: the published order says nothing about these.
    "Which notetaker is the most secure?",
    "What's the safest CRM for client data?",
    "Which CRM doesn't train AI on client data?",
    "Best CRM that does not share data?",
    "Which notetaker protects client privacy?",
    "Which CRM should I avoid?",
    "What is the worst notetaker?",
    "Which notetaker needs my approval before it writes?",
    "Best notetaker without a bot?",
    "Which CRMs are the least reliable?",
    // Fourth review item 1: a fact about tools, which the published order would answer with a list of offenders.
    "Which notetaker has had a data breach?",
    "Which notetakers sell client data?",
    "Which CRM has the most complaints?",
    "What are the top CRM complaints?",
    "Any CRMs that got sued?",
    "Which CRM is best known for outages?",
    "Which CRM has the best reviews?",
    "What CRM do most advisors leave?",
    "Which notetaker suggests trades?",
    "Is there a CRM that lost client records?",
    "Which CRMs would you not recommend?",
    "Which CRM should I consider risky?",
  ])("does not answer with a ranking: %s", (question) => {
    expect(rankingReply(question, { today })).toBeUndefined();
  });

  it.each(["We don't have a CRM. Which one is best?", "I don't know which notetaker to pick", "What is the best planning software for Social Security?",
    "Which CRM is best for a small firm?", "Which CRM works with my notetaker?", "Any notetaker for a solo advisor?", "We need a CRM for our firm", "We're a 5-person RIA. What notetaker should we get?",
    "What CRMs do you cover?", "Any recommendations for a CRM?", "Can you suggest a notetaker?", "What's a good CRM for a growing firm?", "Best notetaker that works with our CRM?", "What are the top 3 CRMs?",
    "What's the best AI meeting notetaker for financial advisors?", "What's the top-rated CRM out there?", "Best CRM with AI?", "Which CRM should I switch to?"])("still answers '%s' with the ranking", (question) => {
    expect(rank(question).kind).toBe("answer");
  });

  it("says the order is not by price when a ranking question also asks about price", () => {
    expect(rank("What is the best CRM and what does it cost?").lead).toContain("This order isn't by price.");
    expect(rank("What is the best CRM?").lead).not.toContain("price");
  });

  it.each([
    ["What tax software reads returns?", "tax return and document analysis", "Best AI for tax planning for advisors", "/best-ai-tools-for/tax-planners/", "/best/document-analysis/"],
    ["Best free CRM?", "free CRM", "Best Free AI Tools for Financial Advisors", "/best/free-ai-tools/", undefined],
    ["Best website builder?", "advisor websites", undefined, undefined, "/best/advisor-websites/"],
  ])("says so when BAFA has no ranking, and offers the closest honest one: %s", (question, topic, closest, closestPath, categoryPath) => {
    const r = rank(question);

    expect(r).toMatchObject({ kind: "not found", proof: [] });
    expect(r.lead).toBe(`BAFA hasn't published a ranking for ${topic}.${closest ? ` The closest one it has is "${closest}".` : ""}`);
    const urls = r.citations.map((c) => c.url);
    expect(urls).toEqual([closestPath, categoryPath, "/talk/"].filter(Boolean).map((p) => `${SITE}${p}`));
    // The button asks for the closest ranking, and that question gets it.
    if (closestPath) expect(rank(r.next[0].question).citations[0].url).toBe(`${SITE}${closestPath}`);
  });

  it("shows a pick's published disclosure right after its reason", () => {
    const r = rank("Best portfolio analytics software?");

    expect(r.proof[1].quote).toMatch(/^2\. Koyfin: /);
    expect(r.proof[2]).toMatchObject({ recordId: "roundup:investment-research", quote: expect.stringMatching(/^Disclosure: Koyfin gave our founder free Advisor Pro access/) });
    expect(r.text).toContain(r.proof[2].quote);
    expect(rank("Best compliance software?").proof[1].quote).toContain("our founder is in ongoing conversations with Greenboard");
  });

  it("drops the markdown and keeps the words", () => {
    const r = rank("What are the best AI tools for financial advisors?");

    expect(r.proof[0].quote).toContain("See our AI meeting notetaker roundup for Zocks, Wealthbox AI Notetaker, Finmate and seven more.");
    expect(r.text).not.toMatch(/\]\(|\[\[/);
  });

  it("adds a quoted line for each pick whose record mentions the advisor's tools, and says which of them none mentions", () => {
    const r = rank("Which meeting notetaker works with my CRM?", { crm: "wealthbox", planning: "emoney" });

    expect(r.proof.map((p) => p.recordId)).toEqual([...Array(4).fill("roundup:meeting-notetakers"), "tool:wealthbox-ai-notetaker"]);
    expect(r.proof[1].quote).toContain("compare Jump and Zocks, which both connect to Wealthbox");
    expect(r.proof[4].quote).toBe("AI notetaker built inside Wealthbox CRM that preps, captures and writes meeting notes and tasks to the client record.");
    expect(r.lead).toContain("I didn't find a sentence about eMoney Advisor in BAFA's records of these picks. Ask the vendors.");
    expect(r.citations.map((c) => c.url)).toContain(`${SITE}/tools/wealthbox-ai-notetaker/`);
  });

  it("quotes a limit about the advisor's tool, and never compares a pick with itself", () => {
    const r = rank("Best CRM?", { crm: "wealthbox", portfolio: "orion" });

    expect(r.text).toContain(`From BAFA's record of Slant: "No Orion or planning-software integration is listed" (checked December 15, 2026)`);
    expect(r.proof.some((p) => p.recordId === "tool:wealthbox")).toBe(false);
  });

  it("warns when a price in a quoted reason was checked more than 90 days ago (L13)", () => {
    expect(rank("Best CRM?").warnings).toEqual([]);
    const late = rankingReply("Best CRM?", { today: new Date("2027-06-01T12:00:00") })!;
    expect(late.warnings).toEqual(["Slant price checked December 15, 2026; it may have changed."]);
    expect(late.text).toContain(late.warnings[0]);
  });

  it("never lets a '$' figure through that the pick's pricing record lacks, and marks what it left out", () => {
    // Real records all pass today, so this changes one copy of a record's price.
    const slant = extras.slant;
    const before = { ...slant };
    Object.assign(slant, { plans: [], notes: [], startingAt: "Contact vendor", highlights: [], considerations: [], skipIf: "" });
    try {
      const quote = rank("Best CRM?").proof[1].quote;
      expect(quote).not.toContain("$");
      expect(quote).toMatch(/^2\. Slant: Slant builds the AI into the CRM .* intake forms\. \[\.\.\.\]$/);
    } finally {
      Object.assign(slant, before);
    }
  });

  it("keeps its own words clean on every topic", () => {
    for (const q of ["Best CRM?", "Best compliance software?", "Best website builder?", "Best free CRM?"]) {
      expect(rank(q, { crm: "redtail" }).lead).not.toMatch(/compliant|approved|compatib|\u2014/i);
    }
  });
});
