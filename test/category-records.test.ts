import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";
import { extras } from "../snapshot/data/pricing";
import { tools } from "../snapshot/data/tools";

// Test round 1, fix 1 (William, December 19, 2026): a question that names a kind of tool is answered from every tool of that kind.
const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};
const ask = (question: string, opts = {}) => answer(question, { generate: neverCalled, ...opts });
const of = (a: { proof: { recordId: string }[] }) => [...new Set(a.proof.map((p) => p.recordId.split(":")[1]))];

describe("prices of a kind of tool (1a)", () => {
  it.each([
    "cheapest AI notetaker for advisors?",
    "what do these AI note takers cost per advisor per month? trying to figure out a number for 2 partners + me",
    "How much is a meeting notetaker?",
    "We use Redtail. Which notetaker is the cheapest?",
    "I'm a solo advisor on Redtail. What does an AI notetaker cost?",
  ])("%s", async (question) => {
    const a = await ask(question);

    expect(a).toMatchObject({ kind: "answer", path: "A", costUsd: 0 });
    expect(a.lead).toContain("BAFA's records have a published starting price for 11 of the 14 tools on BAFA's meeting notes list.");
    expect(a.lead).toContain("billing units differ");
    expect(a.lead).not.toMatch(/cheapest|cheaper/i);
    expect(of(a)).toEqual(["otter", "fireflies", "fathom", "finmate", "wealthbox-ai-notetaker"]);
    expect(a.links[0].url).toBe("https://bestaiforadvisors.com/best/meeting-notes/");
    for (const p of a.proof) {
      const slug = p.recordId.split(":")[1];
      expect(p).toMatchObject({ quote: expect.stringContaining(`Starting price: ${extras[slug].startingAt}. `), url: extras[slug].source, tool: tools.find((t) => t.slug === slug)!.name });
      expect(p.checked).toMatch(/^December \d+, 2026$/);
    }
  });

  it("covers other kinds", async () => {
    expect((await ask("What does a CRM cost?")).lead).toContain("of the 12 tools on BAFA's CRM list");
    expect((await ask("I'm a solo advisor. Which advisor CRM in the directory has the lowest published price?")).proof[0]).toMatchObject({ recordId: "pricing:redtail" });
  });

  it("quotes free plans and trials when that is the question", async () => {
    const a = await ask("Which CRMs have a free trial?");

    expect(a.lead).toContain("BAFA's records have a free plan or trial for 5 of the 12 tools on BAFA's CRM list");
    expect(a.proof.map((p) => p.quote)).toContain("Free trial of the full Growth plan for new users.");
  });

  it("says when a price was checked over 90 days ago", async () => {
    expect((await ask("cheapest AI notetaker?", { today: new Date(2027, 5, 1) })).warnings).toContain("Otter.ai price checked December 17, 2026; it may have changed.");
  });

  it.each(["How do I switch CRMs?", "What does it cost to switch CRMs?", "Is there a planning and proposal tool with a startup price?", "Which notetaker is cheaper than Zocks?", "We use Redtail. What does it cost, and is it a good CRM?"])("lists no prices for a kind in '%s'", async (question) => {
    expect((await answer(question)).lead).not.toContain("published starting price");
  });
});

describe("connections of a kind of tool (1b)", () => {
  it.each([
    "We use Redtail. If an AI meeting notes tool writes the notes and tasks, do they actually land in Redtail on their own or does someone have to copy and paste?",
    "which AI note taker has a real Redtail integration vs one that just says it does",
    "Our firm runs on Redtail. Which meeting notetakers say they write notes or tasks into Redtail?",
    "Which notetaker works with Redtail?",
  ])("%s", async (question) => {
    const a = await ask(question);

    expect(a).toMatchObject({ kind: "answer", path: "A" });
    expect(a.lead).toContain("I found a sentence about Redtail CRM for 6 of the 14 tools on BAFA's meeting notes list.");
    expect(a.lead).toContain("I didn't find a sentence about Redtail CRM in BAFA's records of the other 6.");
    // A quote that says no is shown, not counted.
    expect(a.lead).toContain("Not counted, because the quote says no or not yet: Wealthbox AI Notetaker and Verlo.");
    expect(a.text).toContain("but only works inside Wealthbox");
    expect(a.text).not.toContain("$");
    expect(a.links[0].url).toBe("https://bestaiforadvisors.com/best/meeting-notes/");
  });

  it.each(["I'm a solo advisor on Wealthbox. Which AI note taker actually syncs meeting notes into Wealthbox without me copy pasting?", "Which AI notetakers push notes to Wealthbox?"])("%s", async (question) => {
    const a = await ask(question);

    expect(a.lead).toContain("I found a sentence about Wealthbox for 8 of the 14 tools on BAFA's meeting notes list.");
    expect(of(a)).toContain("wealthbox-ai-notetaker");
  });

  it("limits prices to the tools with a sentence about the asker's tool", async () => {
    const a = await ask("Cheapest notetaker that works with Redtail?");

    expect(a.lead).toContain("a published starting price for 6 of those 6 tools");
    expect(a.proof.map((p) => p.recordId).filter((id) => id.startsWith("pricing:"))).toEqual(expect.arrayContaining(["pricing:finmate", "pricing:mili"]));
    for (const slug of ["otter", "wealthbox-ai-notetaker", "verlo"]) expect(a.proof.some((p) => p.recordId === `pricing:${slug}`)).toBe(false);
  });

  it("says when nothing is found, or a name is not in the directory", async () => {
    const none = await ask("Which notetaker works with Orion?");
    expect(none).toMatchObject({ kind: "not found", proof: [] });
    expect(none.lead).toContain("I didn't find a sentence about Orion in BAFA's records of the 14 tools on BAFA's meeting notes list.");
    expect((await ask("Which notetakers work with Outlook and Redtail?")).lead).toContain("I can only check tools in BAFA's directory.");
    expect((await ask("Which notetaker works with Outlook?")).lead).toBe("Not found: BAFA's records don't answer this yet.");
  });
});

describe("security and approval for a kind of tool (1c)", () => {
  it.each(["Which AI note-taking tools for advisors have SOC 2 Type II, and can you tell me if that's the report itself or just a claim on their website?", "Are any notetakers SOC 2 certified?", "We use Wealthbox. Which notetaker has SOC 2?"])("%s", async (question) => {
    const a = await ask(question);

    expect(a.kind).toBe("answer");
    expect(a.lead).toContain("I found a sentence about SOC 2 for 9 of the 14 tools on BAFA's meeting notes list.");
    expect(a.lead).toContain("A quote isn't proof of a certification, so ask the vendor for its report.");
    expect(of(a).sort()).toEqual(["finmate", "fireflies", "hazel", "jump", "mili"]);
    for (const p of a.proof) expect(p.quote).toContain("SOC 2");
  });

  it("answers both halves of a two-part question", async () => {
    const a = await ask("We're a 35 person RIA on Salesforce Financial Services Cloud. Which meeting note tools write straight into Salesforce, and does an advisor have to review the note before it's saved to the client record?");

    expect(a.lead).toContain("I found a sentence about Salesforce for 8 of the 14");
    expect(a.lead).toContain("I found a sentence about a person reviewing meeting notes before they're saved for 2 of the 14");
    expect(a.text).not.toContain("$325");
  });

  it("quotes training on client data", async () => {
    expect(of(await ask("Which notetakers train their AI on client data?"))).toEqual(["fireflies", "jump", "otter", "verlo", "zocks"]);
  });

  it.each(["Which notetaker had a data breach?", "Which notetaker had a security breach?", "Which CRM should I avoid?"])("stays not found: %s", async (question) => {
    expect(await ask(question)).toMatchObject({ kind: "not found", proof: [], recordIds: [] });
  });

  it.each(["Which notetaker is SEC compliant?", "Which CRM has SOC 2 and is FINRA approved?", "Are we allowed to use a notetaker that is SOC 2 certified?"])("keeps the compliance reply: %s", async (question) => {
    expect((await ask(question)).lead).toContain("compliance officer's call");
  });

  it.each(["Do any of these vendors say they train their AI on my client conversations?", "How much do these tools cost?"])("asks for context: %s", async (question) => {
    expect((await ask(question)).kind).toBe("needs context");
  });

  // The CRM here is where the work goes, not the kind of tool asked about.
  // Test round 3, D2 (William, December 20, 2026): these are answered from the meeting notes list instead of quoting nothing.
  it.each(["Who approves what the AI writes before it goes into the CRM or out to a client?", "when an AI tool drafts a CRM note, do I have to approve it first?", "Can an AI tool update our CRM without approval?"])("does not answer about CRMs: %s", async (question) => {
    const { lead } = await ask(question);
    expect(lead).toContain("on BAFA's meeting notes list");
    expect(lead).not.toMatch(/BAFA's CRMs? list/);
  });

  it("says what order the tools are in", async () => {
    expect((await answer("Which notetaker works with Redtail?")).lead).toContain("quoted as written, BAFA's published picks first: Jump");
    expect((await answer("Which notetakers are SOC 2 certified?")).lead).toContain("quoted as written, A to Z: Finmate AI");
  });
});
