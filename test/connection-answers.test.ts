import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";

// Checklist piece 4, A2 through answer(): code answers connection questions, quoting the records.
const neverCalled: Generate = async () => {
  throw new Error("the model must not be called");
};
const SETUP = { crm: "redtail", planning: "income-lab" };

describe("answer: connection questions are answered by code (A2)", () => {
  it.each([
    "Does Income Lab work with Redtail?",
    "Does Income Lab integrate with Redtail?",
    "Does Income Lab sync with Redtail?",
    "Can I connect Income Lab to Redtail?",
    "Do Income Lab and Redtail talk to each other?",
    "Do Income Lab and Redtail work together?",
    "Does Income Lab talk to Redtail?",
  ])("quotes the record for '%s', with and without a model", async (question) => {
    for (const opts of [{}, { generate: neverCalled }, { aiOff: true }]) {
      const result = await answer(question, opts);

      expect(result).toMatchObject({ kind: "answer", path: "A", costUsd: 0 });
      expect(result.lead).toContain("Here's what BAFA's records say about Income Lab and Redtail CRM, quoted as written.");
      expect(result.proof[0]).toMatchObject({ recordId: "tool:income-lab", quote: expect.stringContaining("CRM sync with Redtail") });
      expect(result.recordIds).toEqual(["tool:income-lab", "tool:redtail"]);
    }
  });

  it("says so when the records mention no connection", async () => {
    const result = await answer("Does Holistiplan work with Wealthbox?");

    expect(result.kind).toBe("not found");
    expect(result.lead).toContain("I didn't find a sentence about a connection between Holistiplan and Wealthbox in BAFA's records. Ask both vendors.");
  });

  it("reads a longer name once", async () => {
    expect((await answer("Does Wealthbox AI Notetaker work with Redtail?")).lead).toContain("records say about Wealthbox AI Notetaker and Redtail CRM, quoted as written.");
  });

  it("answers a price in the same question too", async () => {
    const result = await answer("Does Income Lab work with Redtail, and what does it cost?", { generate: neverCalled });

    expect(result.proof.some((p) => p.recordId === "pricing:income-lab" && p.quote.includes("$"))).toBe(true);
    expect(result.lead).toContain("Here's what BAFA's records say about Income Lab and Redtail CRM");
  });

  it("answers a security question in the same question too", async () => {
    const result = await answer("Is Income Lab SOC 2 certified, and does it sync with Redtail?");

    expect(result.lead).toContain("about security certifications or data handling");
    expect(result.lead).toContain("Here's what BAFA's records say about Income Lab and Redtail CRM");
  });
});

// Third review item 9: the quotes are about the tool asked to connect to, or there are none.
describe("answer: what the question asks to connect to", () => {
  it.each([
    "We use Redtail. Does Zocks sync with Outlook?",
    "We use Redtail. Can I connect Zocks to my calendar?",
    "Do Zocks and Jump integrate with Outlook?",
    "Does Zocks connect to Outlook, and does Jump?",
  ])("says '%s' is not found instead of connecting two other tools", async (question) => {
    const result = await answer(question);

    expect(result.kind).toBe("not found");
    expect(result.lead).toContain("Not found: Ask BAFA can't answer this from BAFA's records yet.");
    expect(result.proof).toEqual([]);
  });

  it.each([
    "We use Redtail. Does Income Lab sync with it?",
    "Our CRM is Redtail. Does Income Lab work with our CRM?",
    "We use Redtail. Does Income Lab integrate?",
    "Does Income Lab sync with Redtail, and what does it cost?",
    "We use Redtail and Income Lab. Do they talk to each other?",
    "We use Orion. Does Income Lab sync with Redtail?",
    "My CRM is Redtail. Does Income Lab connect to it or to Outlook?",
    "Our CRM is Redtail and our custodian is Schwab. Does Income Lab connect to either?",
  ])("still connects the two tools in '%s'", async (question) => {
    const { lead } = await answer(question);

    expect(lead).toMatch(/what BAFA's records say about (?:Income Lab and Redtail CRM|Redtail CRM and Income Lab)/);
    expect(lead).not.toContain("Orion");
  });

  it.each(["Does Income Lab sync with Outlook and Redtail?", "Does Income Lab connect to either Outlook or Redtail?"])("says it only checked the directory's tools when '%s' also names something else", async (question) => {
    const { lead } = await answer(question);

    expect(lead).toContain("Income Lab and Redtail CRM");
    expect(lead).toContain("I can only check tools in BAFA's directory.");
  });
});

// Fourth review item 2: the tools named are only what it should connect to, so a quote about the two of them answers nothing.
describe("answer: a connection question whose subject is not a listed tool", () => {
  it.each([
    "Does Calendly work with Redtail and Income Lab?",
    "We use Redtail and Income Lab, does Calendly connect to them?",
    "What does Calendly cost, and does it work with Redtail and Income Lab?",
  ])("does not connect the two named tools for '%s'", async (question) => {
    const result = await answer(question);

    expect(result.kind).toBe("not found");
    expect(result.lead).not.toContain("Income Lab and Redtail");
    expect(result.lead).not.toContain("a connection between");
    expect(result.proof).toEqual([]);
  });

  // Test round 1, fix 1 (William, Dec 19, 2026): these were "not found". Each named tool is looked up in the records of the kind asked about.
  it.each([
    ["Which notetaker works with Redtail and Income Lab?", ["Redtail CRM", "Income Lab"]],
    ["Which planning software works with Redtail and Orion?", ["Redtail CRM", "Orion"]],
    ["Is there a CRM that syncs with Income Lab and Redtail?", ["Income Lab", "Redtail CRM"]],
  ])("looks up each tool, and does not connect the two, for '%s'", async (question, targets) => {
    const { lead } = await answer(question);

    expect(lead).not.toContain("a connection between");
    expect(lead).not.toMatch(/(?:Income Lab and Redtail|Redtail CRM and Income Lab|Redtail CRM and Orion)/);
    for (const t of targets) expect(lead).toContain(`a sentence about ${t} `);
  });

  it.each([
    "We use Redtail. Does it work with Income Lab?",
    "Can I connect Redtail with Income Lab?",
    "Do both Redtail and Income Lab work together?",
    "Is Income Lab any good, and does it sync with Redtail?",
  ])("still connects them for '%s'", async (question) => {
    expect((await answer(question)).proof[0].recordId).toBe("tool:income-lab");
  });
});

describe("answer: connection questions with the advisor's setup (A2)", () => {
  it("connects one named tool to the setup's tools", async () => {
    const result = await answer("Does Wealthbox AI Notetaker work with my tools?", { setup: SETUP, generate: neverCalled });

    expect(result.lead).toContain("Wealthbox AI Notetaker and Redtail CRM");
    expect(result.lead).toContain("Wealthbox AI Notetaker and Income Lab");
  });

  it("uses only the dropdown the question names", async () => {
    const result = await answer("Does Zocks sync with my CRM?", { setup: SETUP });

    expect(result.lead).toContain("Zocks and Redtail CRM");
    expect(result.lead).not.toContain("Income Lab");
  });

  it("checks the setup's own tools when no tool is named", async () => {
    const result = await answer("Can my tools talk to each other?", { setup: SETUP, generate: neverCalled });

    expect(result.lead).toContain("Redtail CRM and Income Lab");
    expect(result.proof[0].recordId).toBe("tool:income-lab");
  });

  it("still asks for context without a setup, or with only values outside the dropdowns", async () => {
    expect((await answer("Can my tools talk to each other?")).kind).toBe("needs context");
    expect((await answer("Can my tools talk to each other?", { setup: { crm: "zocks", planning: "nope" } })).kind).toBe("needs context");
  });

  // "Work with" a kind of firm, or a product outside the directory, is not about the setup.
  it.each(["Does Zocks work with small firms?", "Does Zocks integrate with Google Calendar?"])("does not answer '%s' from the setup", async (question) => {
    expect((await answer(question, { setup: SETUP })).lead).not.toContain("Redtail");
  });
});

describe("answer: a filled setup passes the model gate (L9)", () => {
  it("sends the setup's records when the question names no tool", async () => {
    let user = "";
    const generate: Generate = async (prompt) => {
      user = prompt.user;
      return { text: JSON.stringify({ answer: "Income Lab is planning software.", recordIds: ["tool:income-lab"], notFound: false }), inputTokens: 1, outputTokens: 1 };
    };

    const result = await answer("What am I missing?", { setup: SETUP, generate });

    expect(result.path).toBe("C");
    expect(user).toContain('"id":"tool:redtail"');
    expect(user).toContain('"id":"tool:income-lab"');
    expect(user).not.toContain('"id":"tool:zocks"');
  });

  it("without a model, says not found and links the setup's pages", async () => {
    const result = await answer("What am I missing?", { setup: SETUP });

    expect(result.kind).toBe("not found");
    expect(result.text).not.toContain("the tools you named");
    expect(result.citations.map((c) => c.label)).toContain("Redtail CRM on Best AI for Advisors");
  });

  it("never guesses a price for 'it'", async () => {
    expect((await answer("What does it cost?", { setup: SETUP })).text).not.toContain("$");
  });
});
