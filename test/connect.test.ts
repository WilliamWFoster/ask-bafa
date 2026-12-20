import { describe, expect, it } from "vitest";
import { connect, parseSetup, SETUP_OPTIONS } from "../src/connect";
import { tools, toolBySlug } from "../snapshot/data/tools";

// Checklist piece 4 (A2). Expected sentences are copied from the 2026-12-19 snapshot, not from the code.
const talk = (slugs: string[], today = new Date("2026-12-19T12:00:00")) => connect(slugs.map((s) => toolBySlug[s]), { today })!;
const quotes = (slugs: string[]) => talk(slugs).proof.map((p) => p.quote);

describe("connect: can they talk to each other?", () => {
  it("quotes a record that mentions the other tool, with its ID, link and date, and never answers yes itself", () => {
    const r = talk(["income-lab", "redtail"]);

    expect(r.kind).toBe("answer");
    expect(r.proof).toEqual([
      {
        quote: "It lists CRM sync with Redtail, Wealthbox and Salesforce and says it is SOC 2 Type II.",
        recordId: "tool:income-lab",
        checked: "October 21, 2026",
        url: "https://bestaiforadvisors.com/tools/income-lab/",
      },
    ]);
    expect(r.lead).toBe("Here's what BAFA's records say about Income Lab and Redtail CRM, quoted as written. Check with both vendors before you rely on it.");
    expect(r.text).toContain(`From BAFA's record of Income Lab: "It lists CRM sync with Redtail, Wealthbox and Salesforce and says it is SOC 2 Type II." (checked October 21, 2026)`);
  });

  it.each([
    ["nothing recorded", "holistiplan", "wealthbox", "I didn't find a sentence about a connection between Holistiplan and Wealthbox in BAFA's records. Ask both vendors."],
    ["only listed as alternatives", "fathom", "otter", "I didn't find a sentence about a connection between Fathom and Otter.ai in BAFA's records. Ask both vendors."],
    ["only compared", "hootsuite", "buffer", "I didn't find a sentence about a connection between Hootsuite and Buffer in BAFA's records. Ask both vendors."],
    ["only compared in who should skip it", "fp-alpha", "holistiplan", "I didn't find a sentence about a connection between FP Alpha and Holistiplan in BAFA's records. Ask both vendors."],
    ["a family name is not its sibling", "income-lab", "wealthbox-ai-notetaker", "I didn't find a sentence about a connection between Income Lab and Wealthbox AI Notetaker in BAFA's records. Ask both vendors."],
    ["nor the other way round", "cais", "orion", "I didn't find a sentence about a connection between CAIS and Orion in BAFA's records. Ask both vendors."],
    ["Orion is not Orion Risk Intelligence", "koyfin", "orion-risk-intelligence", "I didn't find a sentence about a connection between Koyfin and Orion Risk Intelligence in BAFA's records. Ask both vendors."],
    ["posting to LinkedIn is not Sales Navigator", "klap", "linkedin-sales-navigator", "I didn't find a sentence about a connection between Klap and LinkedIn Sales Navigator in BAFA's records. Ask both vendors."],
    ["a Trust Center is not Trust & Will", "warrant", "trust-and-will", "I didn't find a sentence about a connection between Warrant and Trust & Will in BAFA's records. Ask both vendors."],
  ])("says the records don't mention it: %s", (_why, x, y, lead) => {
    const r = talk([x, y]);

    expect(r).toMatchObject({ kind: "not found", lead, proof: [] });
    expect(r.text).toContain(lead);
    expect(r.citations.map((c) => c.url)).toContain("https://bestaiforadvisors.com/talk/");
  });

  it.each([
    ["Claude, though its record also says Claude for Financial Advisors", "addepar", "claude", "available in Claude"],
    ["Claude for Financial Advisors", "icapital", "claude-for-financial-advisors", "with a Claude for Financial Advisors connector"],
    ["Wealthbox from its own AI Notetaker", "wealthbox-ai-notetaker", "wealthbox", "built inside Wealthbox CRM"],
    ["Orion", "koyfin", "orion", "Interactive Brokers, Orion, Black Diamond or Addepar"],
    ["Salesforce", "nevis", "salesforce-financial-services-cloud", "native connections to Zoom, Salesforce"],
    ["eMoney", "vanilla", "emoney", "integrates with eMoney, Orion"],
    ["GReminders, GRworks' old name", "investipal", "greminders", "Redtail, GReminders, Vega Minds"],
    ["Microsoft Copilot", "performativ", "microsoft-copilot", "Gemini, Microsoft Copilot, Grok"],
    ["a workflow item", "greminders", "redtail", "CRMs such as Redtail"],
  ])("reads the name a record uses: %s", (_why, x, y, words) => {
    expect(quotes([x, y]).join("\n")).toContain(words);
    // The order the tools are named in does not matter.
    expect(quotes([y, x]).join("\n")).toContain(words);
  });

  it("quotes a negative sentence first, once, with its own check date, and the lead implies no yes", () => {
    const r = talk(["warrant", "wealthbox"]);

    expect(r.proof).toEqual([
      {
        quote: "No Wealthbox, Redtail or Orion integration is stated on the integrations page; HubSpot and Salesforce are listed as coming soon (https://www.hellowarrant.com/platform/integrations/, checked November 21, 2026).",
        recordId: "tool:warrant",
        checked: "November 21, 2026",
        url: "https://bestaiforadvisors.com/tools/warrant/",
      },
    ]);
    expect(r.lead).toBe("Here's what BAFA's records say about Warrant and Wealthbox, quoted as written. Check with both vendors before you rely on it.");
    expect(quotes(["verlo", "redtail"])[0]).toContain("Verlo does not sync with Redtail");
  });

  // Third review item 5.
  it.each([
    ["luna-compliance", "wealthbox", "does not integrate with CRMs or portfolio systems today."],
    ["luna-compliance", "orion", "no CRM or portfolio-system integrations today."],
    ["slant", "rightcapital", "No Orion or planning-software integration is listed"],
  ])("quotes a limit that names only the other tool's category: %s and %s", (x, y, words) => {
    const r = talk([y, x]);

    expect(r.kind).toBe("answer");
    expect(r.proof.map((p) => p.quote).join("\n")).toContain(words);
    expect(r.lead).not.toContain("I didn't find a sentence");
  });

  it("adds a category limit only for that category, and only when it is about a connection", () => {
    expect(talk(["luna-compliance", "jump"]).kind).toBe("not found");
    expect(talk(["slant", "wealthbox"]).proof.filter((p) => p.quote.includes("planning-software"))).toEqual([]);
    // Verlo's sentence about a CRM is a limit for Redtail alone.
    expect(talk(["verlo", "practifi"]).kind).toBe("not found");
  });

  it("finds a sentence that only the pricing record has", () => {
    expect(talk(["greenboard", "smarsh"]).proof).toEqual([
      expect.objectContaining({
        quote: "No public Orion, Wealthbox or Smarsh integration was found (checked November 11, 2026); ask how it connects to your CRM and portfolio system",
        recordId: "pricing:greenboard",
        checked: "November 11, 2026",
      }),
    ]);
    expect(quotes(["finturk", "orion"])[0]).toContain("portfolio and account data arrives through Orion");
    expect(quotes(["greminders", "advyzon"])).toEqual(["Salesforce, Microsoft Dynamics and Advyzon integrations are on the Business plan"]);
  });

  it("does not cut a sentence at initials (J.P. Morgan)", () => {
    const [p] = talk(["claude-for-financial-advisors", "jump"]).proof;

    expect(p.quote).toMatch(/^Anthropic's article was updated October 27, 2026 .* J\.P\. Morgan Asset Management \(55ip\), Jump, MSCI and Nevis/);
    expect(p.checked).toBe("November 28, 2026");
  });

  it("never dates a sentence earlier than the event it reports", () => {
    const p = talk(["cais", "claude"]).proof.find((x) => x.quote.startsWith("CAIS launched as an MCP server"));

    expect(p?.checked).toBe("on or after October 27, 2026");
  });

  it("leaves out a sentence whose $ figure is not in that tool's pricing record (L14)", () => {
    const r = talk(["vise", "altruist"]);

    expect(r.proof.map((p) => p.recordId)).toEqual(["pricing:vise"]);
    expect(r.text).not.toContain("$152B");
  });

  it("warns when a quoted price was checked more than 90 days ago (L13)", () => {
    expect(talk(["catchlight", "redtail"]).warnings).toEqual([]);
    const late = talk(["catchlight", "redtail"], new Date("2027-06-01T12:00:00"));
    expect(late.warnings).toEqual(["Catchlight price checked December 7, 2026; it may have changed."]);
    expect(late.text).toContain(late.warnings[0]);
  });

  it("answers each pair of three tools, and names the pair it has nothing on", () => {
    const r = talk(["fathom", "wealthbox", "income-lab"]);

    expect(r.lead).toBe(
      "Here's what BAFA's records say about Wealthbox and Income Lab, quoted as written. Check with both vendors before you rely on it. " +
        "I didn't find a sentence about a connection between Fathom and Wealthbox in BAFA's records. Ask both vendors. " +
        "I didn't find a sentence about a connection between Fathom and Income Lab in BAFA's records. Ask both vendors.",
    );
    expect(r.kind).toBe("answer");
    expect(r.citations.slice(0, 3).map((c) => c.url)).toEqual(["fathom", "wealthbox", "income-lab"].map((s) => `https://bestaiforadvisors.com/tools/${s}/`));
    expect(r.next.map((n) => n.question)).toEqual(["What does Fathom cost?", "What does Wealthbox cost?", "What does Income Lab cost?"]);
  });

  it("needs two different tools, and says so when it only looked at the first three", () => {
    expect(connect([toolBySlug["jump"], toolBySlug["jump"]])).toBeUndefined();
    expect(talk(["jump", "zocks", "wealthbox", "redtail"]).lead).toContain("I checked the first three tools you named.");
  });

  it("never says yes, not compatible or compliant in its own words, for any two tools", () => {
    for (const x of tools) for (const y of tools) {
      if (x.slug >= y.slug) continue;
      const r = talk([x.slug, y.slug]);
      expect(r.lead).not.toMatch(/\byes\b|compatib|compliant|approved|\u2014/i);
      expect(r.proof.length).toBeLessThanOrEqual(3);
      for (const p of r.proof) expect(p.url).toMatch(/^https:/);
    }
  }, 30_000); // Every pair of tools: slow on a busy machine.
});

// Third review item 8 (A2: any record that mentions the other tool). Sentences and dates are copied from the published pages.
describe("connect: BAFA's ranking pages", () => {
  const BOTH_CONNECT = "If you also want onboarding or account-opening automation, or you might change CRMs later, compare Jump and Zocks, which both connect to Wealthbox.";
  const WRITES = "Add AI first if the problem is meeting notes and follow-ups: a notetaker such as Jump, Zocks or GRworks can write notes and tasks into Redtail, Wealthbox or Salesforce.";
  const pageQuotes = (slugs: string[]) => talk(slugs).proof.filter((p) => p.recordId.startsWith("roundup:"));

  it("quotes a page that says one connects to the other, with the page and its own date", () => {
    const r = talk(["jump", "wealthbox"]);

    expect(r.kind).toBe("answer");
    expect(r.proof).toContainEqual({ quote: BOTH_CONNECT, recordId: "roundup:meeting-notetakers", checked: "December 20, 2026", url: "https://bestaiforadvisors.com/best/meeting-notes/" });
    expect(r.proof.map((p) => p.quote)).toContain(WRITES);
    expect(r.text).toContain(`From BAFA's page "Best AI meeting notetakers for financial advisors": "${BOTH_CONNECT}" (updated December 20, 2026)`);
    expect(r.citations).toContainEqual({ label: "Best AI meeting notetakers for financial advisors", url: "https://bestaiforadvisors.com/best/meeting-notes/" });
    expect(r.recordIds).toContain("roundup:meeting-notetakers");
    expect(r.lead).not.toContain("I didn't find a sentence");
  });

  it.each([["jump", "zocks"], ["redtail", "wealthbox"], ["zocks", "greminders"], ["slant", "finturk"]])("never quotes two tools on the same side of the verb: %s and %s", (x, y) => {
    expect(pageQuotes([x, y])).toEqual([]);
  });

  it("puts the tools' own records first and keeps every limit", () => {
    expect(talk(["greminders", "redtail"]).proof[0].recordId).toBe("tool:greminders");
    expect(quotes(["verlo", "redtail"])[0]).toContain("Verlo does not sync with Redtail");
  });

  it("never repeats a page's dollar figure", () => {
    for (const x of tools) for (const y of tools) if (x.slug < y.slug) for (const p of pageQuotes([x.slug, y.slug])) expect(p.quote).not.toContain("$");
  }, 30_000); // Every pair of tools: slow on a busy machine.
});

describe("the Your setup panel", () => {
  it("lists every CRM, planning and portfolio tool by slug and name, A to Z", () => {
    expect(SETUP_OPTIONS.crm).toContainEqual({ slug: "redtail", name: "Redtail CRM" });
    expect(SETUP_OPTIONS.planning).toContainEqual({ slug: "emoney", name: "eMoney Advisor" });
    expect(SETUP_OPTIONS.portfolio).toContainEqual({ slug: "orion", name: "Orion" });
    expect(SETUP_OPTIONS.planning.map((o) => o.name)).toEqual([
      "Asset-Map", "bQuest", "Conquest Planning", "DeepVest", "eMoney Advisor", "Healthspan Wealth", "Income Lab", "Kerdora", "MoneyGuide", "RightCapital",
    ]);
  });

  it.each([
    ["a full setup", { crm: "redtail", planning: "emoney", portfolio: "orion" }, { crm: "redtail", planning: "emoney", portfolio: "orion" }],
    ["an unknown slug", { crm: "nope", planning: "emoney" }, { planning: "emoney" }],
    ["a slug from the wrong category", { crm: "emoney", planning: "jump" }, {}],
    ["extra keys and wrong types", { crm: ["redtail"], planning: 7, portfolio: null, note: "client data" }, {}],
    ["a built-in property name", JSON.parse('{"crm":"constructor","__proto__":{"crm":"redtail"}}'), {}],
    ["nothing", undefined, {}],
    ["text", "redtail", {}],
    ["null", null, {}],
  ])("keeps only listed tools from untrusted input: %s", (_why, input, expected) => {
    expect(parseSetup(input)).toEqual(expected);
  });
});

// Fourth review item 4: the record gives the limit in general words, and it rules this pair out.
describe("connect: a limit that applies to the pair", () => {
  const INSIDE = "Wealthbox AI Notetaker ranks third because it is the strongest choice for Wealthbox firms but only works inside Wealthbox.";
  const CUSTODIANS = "FinTurk has no direct custodian integrations: portfolio and account data arrives through Orion, and it produces trade files formatted for your custodian.";

  it.each(["redtail", "salesforce-financial-services-cloud", "slant"])("quotes 'only works inside' one CRM when asked about %s", (crm) => {
    expect(talk(["wealthbox-ai-notetaker", crm]).proof[0]).toMatchObject({ quote: INSIDE, recordId: "roundup:meeting-notetakers" });
  });

  it.each(["wealthbox", "income-lab"])("does not quote it about %s", (slug) => {
    expect(talk(["wealthbox-ai-notetaker", slug]).text).not.toContain(INSIDE);
  });

  it("quotes 'no custodian integrations' about a custodian only", () => {
    expect(talk(["finturk", "altruist"]).proof[0]).toMatchObject({ quote: CUSTODIANS, recordId: "pricing:finturk" });
    expect(talk(["finturk", "koyfin"]).text).not.toContain(CUSTODIANS);
  });
});
