import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Findings 2 to 12 of the fresh review of test round 1's fixes (December 19, 2026).
const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};
const ask = (question: string) => answer(question, { generate: neverCalled });
const prices = (a: { proof: { recordId: string; quote: string }[] }) => a.proof.filter((p) => p.quote.startsWith("Starting price:"));
const slugs = (ps: { recordId: string }[]) => ps.map((p) => p.recordId.split(":")[1]);

describe("2: the order follows the monthly price in the quote", () => {
  it.each(["What does prospecting software cost?", "What do prospecting tools cost?", "Cheapest prospecting tool?"])("%s", async (question) => {
    const a = await ask(question);

    expect(slugs(prices(a))).toEqual(["aptacall", "finny", "indyfin", "linkedin-sales-navigator", "catchlight"]);
    expect(a.lead).toContain("That order doesn't cover Catchlight and WealthFeed, which go last");
  });

  it("reads US$ but no other currency", async () => {
    expect(slugs(prices(await ask("What does portfolio analytics software cost?"))).slice(0, 2)).toEqual(["onpointe", "vision-prism"]);
    expect((await ask("What do notetakers cost?")).lead).toContain("That order doesn't cover TakeNote, which goes last");
  });

  it("every kind: placed prices rise and the rest are named", async () => {
    for (const kind of ["AI assistants", "notetakers", "CRMs", "planning software", "compliance software", "client communication tools", "content marketing tools", "document analysis tools", "website builders"]) {
      const a = await ask(`What do ${kind} cost?`);
      const shown = prices(a).map((p) => Number(/(?:(?<![A-Z£] ?)|US)\$([\d,.]+)(?:\/[a-z ]+?)?\/mo\b/.exec(p.quote.split(". ")[0])?.[1].replace(",", "") ?? Infinity));
      expect(shown.length, kind).toBeGreaterThan(0);
      expect(shown, kind).toEqual([...shown].sort((x, y) => (x === y ? 0 : x - y)));
      if (shown.includes(Infinity)) expect(a.lead, kind).toContain("That order doesn't cover");
    }
  });
});

describe("3: billing terms and minimums are shown", () => {
  it.each(["What do notetakers cost?", "Cheapest AI notetaker?", "How much is a meeting notetaker?"])("%s", async (question) => {
    const quotes = prices(await ask(question)).map((p) => p.quote);

    expect(quotes[0]).toBe("Starting price: Free; Pro from $8.33/user/mo. Pro: $8.33/user/month billed annually; $16.99 monthly");
    expect(quotes[1]).toBe("Starting price: Free; Pro from $10/seat/mo (annual). Pro: $10/seat/month billed annually, or $18 monthly (8,000 minutes of storage per seat)");
  });

  it("points to the BAFA page when only the notes hold the terms", async () => {
    expect((await ask("What does planning software cost?")).lead).toContain("BAFA's notes on RightCapital say the price comes with annual terms, so check its BAFA page.");
    expect((await ask("What do notetakers cost?")).lead).not.toContain("BAFA's notes on");
  });
});

describe("4: the AI notetaker in Wealthbox is a product", () => {
  it.each(["Is the AI notetaker in Wealthbox SOC 2 certified?", "What is the price of the AI notetaker in Wealthbox?", "What does Wealthbox's own notetaker cost?", "Is the notetaker built into Wealthbox secure?"])("%s", async (question) => {
    const a = await ask(question);

    expect(a.recordIds).toContain("tool:wealthbox-ai-notetaker");
    expect(a.recordIds.filter((id) => id.startsWith("tool:"))).toEqual(["tool:wealthbox-ai-notetaker"]);
  });

  it("other notetakers for Wealthbox stay a kind of tool", async () => {
    expect((await ask("Which notetaker works with Wealthbox?")).lead).toContain("for 8 of the 14 tools on BAFA's meeting notes list");
  });
});

describe("5: cheapest among the tools found", () => {
  it.each(["Cheapest notetaker that works with Redtail?", "What's the cheapest AI notetaker that syncs with Redtail?", "Which notetakers integrate with Redtail and what do they cost?"])("%s", async (question) => {
    const a = await ask(question);

    expect(slugs(prices(a))).toEqual(["fireflies", "finmate", "mili", "zocks", "greminders"]);
    expect(a.lead).toContain("lowest monthly starting price first: Fireflies.ai, Finmate AI, Mili");
  });

  it("keeps Wealthbox AI Notetaker for Wealthbox", async () => {
    expect(slugs(prices(await ask("Cheapest notetaker that works with Wealthbox?")))).toContain("wealthbox-ai-notetaker");
  });
});

describe("6: a denial is not a match", () => {
  it.each(["Which compliance software has SOC 2?", "Is any compliance software SOC 2 certified?", "Which compliance tools have a SOC 2 report?"])("%s", async (question) => {
    const a = await ask(question);

    expect(a.lead).toContain("I found a sentence about SOC 2 for 4 of the 10 tools");
    expect(a.lead).toContain("Not counted, because the quote says no or not yet: Luna Compliance.");
    expect(a.lead).toContain("A quote can be a limit, so read each one.");
    expect(a.text).toContain("does not yet have a SOC 2 report");
  });

  it("covers connections, and training sentences are not called a yes", async () => {
    expect((await ask("Which compliance software works with Redtail?")).lead).toMatch(/Not counted, because the quote says no or not yet: [^.]*Luna Compliance/);
    const none = await ask("Which compliance software works with Wealthbox?");
    expect(none.lead).toContain("I didn't count a match on Wealthbox for any of the 10 tools");
    // An investor is not a connection.
    expect((await ask("Which compliance software works with Salesforce?")).text).not.toContain("invested in");
    const a = await ask("Which CRMs train their AI on client data?");
    expect(a.lead).toContain("about whether the tool trains AI on client data");
    expect(a.lead).not.toContain("Not counted");
  });

  it("quotes the finished audit over the one in progress", async () => {
    expect((await ask("Which compliance software has SOC 2?")).proof.find((p) => p.tool === "Warrant")!.quote).toContain("complete");
  });
});

describe("7: a free trial and a price are two questions", () => {
  it.each(["Which CRMs have a free trial and what do they cost?", "Which CRMs offer a free trial, and how much are they?", "Are there CRMs with a free trial, and what do they cost after?"])("%s", async (question) => {
    const a = await ask(question);

    expect(a.lead).toContain("a free plan or trial for 5 of the 12 tools");
    expect(a.lead).toContain("a published starting price for 4 of those 5 tools");
    expect(slugs(prices(a))[0]).toBe("redtail");
  });

  it("one question gets one answer", async () => {
    expect(prices(await ask("Which CRMs have a free trial?"))).toEqual([]);
    expect((await ask("What do CRMs cost?")).lead).not.toContain("free plan or trial");
  });
});

describe("sweep: prices cover the tools the question is about", () => {
  it("a free tool that connects is asked two things", async () => {
    const a = await ask("Is there a free notetaker that works with Redtail?");
    expect(a.lead).toContain("a free plan or trial for 6 of those 6 tools");
  });

  it("the cheapest with a free trial has a free trial", async () => {
    expect(slugs(prices(await ask("Cheapest CRM with a free trial?")))).toEqual(["redtail", "wealthbox", "marloo", "bloks"]);
  });

  it("'and' needs both connections, 'or' needs one", async () => {
    expect(slugs(prices(await ask("Cheapest notetaker that works with Redtail and Salesforce?")))).not.toContain("otter");
    expect(slugs(prices(await ask("Cheapest notetaker that works with Redtail or Salesforce?")))).toContain("otter");
  });

  it("says when there is no match to price", async () => {
    const a = await ask("Which compliance software is cheapest and works with Wealthbox?");
    expect(a.lead).toContain("I left out prices, because I found no match to price.");
    expect(prices(a)).toEqual([]);
  });
});

describe("8: no 'didn't answer' line when the text covers it", () => {
  it.each(["What does ChatGPT cost, and is there a minimum number of seats?", "ChatGPT pricing? Any seat minimum?", "How much is ChatGPT and what is the minimum number of users?"])("%s", async (question) => {
    const a = await ask(question);

    expect(a.text).toContain("from 1 seat");
    expect(a.text).not.toContain("I didn't answer the part");
  });

  it("stays when the text does not cover it", async () => {
    expect((await ask("What does Jump cost, and is there a minimum number of seats?")).lead).toContain("I didn't answer the part about a minimum number of seats.");
  });
});

describe("9: preparing for a meeting is not approving the tool's work", () => {
  it.each(["Which notetaker helps me review the last meeting notes before a meeting?", "Which notetaker lets me review past notes before my next client call?", "Which CRM helps me review the household before I meet with them?"])("%s", async (question) => {
    expect((await ask(question)).text).not.toContain("a person approving its work");
  });

  it("reviewing the note before it is saved still is", async () => {
    expect((await ask("Which notetakers let me review the note before it's saved to the CRM?")).lead).toContain("a person reviewing meeting notes before they're saved");
  });
});

describe("10: client birthdays are not a recording", () => {
  it.each(["Does Slant record client birthdays?", "Can Wealthbox record client preferences?", "Does Redtail record clients' anniversaries?"])("%s", async (question) => {
    expect((await answer(question)).lead).not.toContain("recording meetings");
  });

  it.each(["Does Zocks record client meetings?", "Does Zocks record clients?"])("%s", async (question) => {
    expect((await ask(question)).lead).toContain("recording meetings");
  });
});

describe("11: the advisor's own fee", () => {
  it.each(["How should I price financial planning for clients?", "How much should I charge for financial planning?", "What's a fair price for financial planning for my clients?"])("%s", async (question) => {
    expect((await answer(question)).lead).not.toContain("starting price");
  });

  it("planning software is still priced", async () => {
    expect((await ask("What does financial planning software cost for a firm with 50 clients?")).lead).toContain("a published starting price");
  });
});

describe("12: the tool after 'for' is the subject", () => {
  it.each(["How much is it for Zocks to sync with Redtail?", "What does it cost for Zocks to sync with Redtail?", "Is there an extra charge for Zocks to connect to Redtail?"])("%s", async (question) => {
    const a = await ask(question);

    expect(a.kind).toBe("answer");
    expect(a.text).toContain("$67/user/month");
    expect(a.text).not.toContain("$39/user/month");
    expect(a.lead).toContain("Zocks and Redtail CRM");
  });

  it("an unnamed tool still needs a name", async () => {
    expect((await ask("How much is it for a tool that syncs with Redtail?")).kind).toBe("needs context");
  });
});
