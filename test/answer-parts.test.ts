import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";
import { tools } from "../snapshot/data/tools";

// A1 (William, Dec 15, 2026): every answer has four parts, added one field at a time (seam 2).
// Part 1 sentences are Claude's drafts until William writes his own (handoff 2026-12-16 16:22).
describe("answer: part 1, the straight answer (A1)", () => {
  // Review fix 3 (William, Dec 16, 2026): no "Yes," so "Is Zocks free?" doesn't read as "yes, it's free".
  it.each(["What does Zocks cost?", "Is Zocks free?"])("opens a published-price answer to '%s' with the published template", async (question) => {
    const result = await answer(question);

    expect(result.lead).toBe("Zocks publishes its prices. Here they are as BAFA last checked them.");
  });

  it("opens an unpublished-price answer with the 'not published' template", async () => {
    const result = await answer("How much is Addepar?");

    expect(result.lead).toBe("Addepar doesn't publish its prices, so you'll need to ask Addepar for a quote.");
  });
});

// A1 part 2 and L13: the vendor's words quoted, each with its record and its own check date.
// Expected values come from Zocks's pricing record as BAFA copied it (checked December 17, 2026).
describe("answer: part 2, the proof (A1, L13)", () => {
  it("quotes each published plan with its record, check date and source", async () => {
    const result = await answer("What does Zocks cost?");

    expect(result.proof).toHaveLength(4);
    expect(result.proof[0]).toEqual({
      quote: "Essentials: $67/user/month billed annually or $80 monthly",
      recordId: "pricing:zocks",
      checked: "December 17, 2026",
      url: "https://www.zocks.io/pricing",
    });
  });

  // WealthFeed's record reads its WebLeads plan from its own page (wealthfeed.com/webleads/).
  it("links a plan read from its own page to that page", async () => {
    const result = await answer("What does WealthFeed cost?");

    expect(result.proof).toContainEqual(expect.objectContaining({
      quote: "WebLeads Website Concierge: From $365/year plus $1 per chat",
      url: "https://www.wealthfeed.com/webleads/",
    }));
  });

  // Second review fix 5 (William, Dec 16, 2026): on path C, each "$" price the model quotes is
  // shown as the plan line it came from, with that record's check date (L13).
  it("quotes the plan behind each price the model uses on the AI path", async () => {
    const generate: Generate = async () => ({
      text: JSON.stringify({ answer: "Zocks Essentials is $67/user/month billed annually.", recordIds: ["tool:zocks", "pricing:zocks"], notFound: false }),
      inputTokens: 1,
      outputTokens: 1,
    });

    const result = await answer("Is Zocks right for a small firm?", { generate });

    expect(result.proof).toEqual([
      {
        quote: "Essentials: $67/user/month billed annually or $80 monthly",
        recordId: "pricing:zocks",
        checked: "December 17, 2026",
        url: "https://www.zocks.io/pricing",
      },
    ]);
  });

  it("quotes nothing when the vendor publishes no price", async () => {
    expect((await answer("How much is Addepar?")).proof).toEqual([]);
  });
});

// A1 part 3: one or two links to the BAFA pages that cover it. A3: not-found and needs-context
// replies keep the /talk/ link (free calls).
describe("answer: part 3, where to go on BAFA (A1)", () => {
  const TALK = "https://bestaiforadvisors.com/talk/";

  it("links a price answer to the tool's BAFA page only", async () => {
    const result = await answer("What does Zocks cost?");

    expect(result.links).toEqual([{ label: "Zocks on Best AI for Advisors", url: "https://bestaiforadvisors.com/pricing/zocks/" }]);
  });

  it("links a needs-context reply to /talk/", async () => {
    expect((await answer("What should I focus on this year?")).links.map((l) => l.url)).toEqual([TALK]);
  });

  // Second review fix 3 (William, Dec 16, 2026): a path C answer citing only a pricing record
  // (a vendor URL) still links the tool's BAFA page.
  it("links the tool's BAFA page when the model cites only its pricing record", async () => {
    const generate: Generate = async () => ({
      text: JSON.stringify({ answer: "Zocks Essentials is $67/user/month billed annually.", recordIds: ["pricing:zocks"], notFound: false }),
      inputTokens: 1,
      outputTokens: 1,
    });

    const result = await answer("Is Zocks right for a small firm?", { generate });

    expect(result.links).toEqual([{ label: "Zocks on Best AI for Advisors", url: "https://bestaiforadvisors.com/pricing/zocks/" }]);
  });

  it("keeps /talk/ within two links when a not-found reply names two tools", async () => {
    const result = await answer("Do Wealthbox and GRworks both have a mobile app?");

    expect(result.links.map((l) => l.url)).toEqual(["https://bestaiforadvisors.com/tools/wealthbox/", TALK]);
  });
});

// A1 part 4: two or three follow-up questions as buttons, each a complete new question (A2, L15).
// Context prompts are always safe; any tool they name must come from a cited record. A3: the
// needs-context buttons use category words only.
describe("answer: part 4, what to ask next (A1)", () => {
  const toolsNamedIn = (text: string) =>
    tools.filter((t) => new RegExp(`(?<![a-z0-9])${t.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z0-9])`).test(text.toLowerCase())).map((t) => t.slug);

  it("suggests the tool's best use and its first listed alternative after a price answer", async () => {
    // Zocks's record lists alternatives ["jump", "zeplyn", "finmate"].
    const result = await answer("What does Zocks cost?");

    expect(result.next.map((n) => n.question)).toEqual(["What is Zocks best for?", "What does Jump cost?"]);
  });

  it("suggests category questions that name no tool after a needs-context reply", async () => {
    const result = await answer("What should I focus on this year?");

    expect(result.next.length).toBeGreaterThanOrEqual(2);
    for (const n of result.next) expect(toolsNamedIn(n.question)).toEqual([]);
    // Each button gets a real answer from code.
    for (const n of result.next) expect((await answer(n.question)).kind, n.question).toBe("answer");
  });

  it("names only cited tools on the AI path", async () => {
    const generate: Generate = async () => ({
      text: JSON.stringify({ answer: "Zocks and Finmate AI both write meeting summaries.", recordIds: ["tool:zocks", "tool:finmate"], notFound: false }),
      inputTokens: 1,
      outputTokens: 1,
    });

    // Neither name is a family name or a common word, so L8 adds no button here.
    const result = await answer("Do Finmate and Zocks both write meeting summaries?", { generate });

    expect(result.next.map((n) => n.question)).toEqual(["What does Zocks cost?", "What does Finmate AI cost?"]);
  });

  // Second review fix 7: a tool named in the question but not cited gets no button.
  it("leaves out a named tool the model did not cite", async () => {
    const generate: Generate = async () => ({
      text: JSON.stringify({ answer: "Zocks writes meeting summaries.", recordIds: ["tool:zocks"], notFound: false }),
      inputTokens: 1,
      outputTokens: 1,
    });

    const result = await answer("Do Finmate and Zocks both write meeting summaries?", { generate });

    expect(result.next.map((n) => n.question)).toEqual(["What does Zocks cost?"]);
  });
});
