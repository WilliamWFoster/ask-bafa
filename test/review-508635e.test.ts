import { describe, expect, it } from "vitest";
import { answer } from "../src/answer";
import { scrub } from "../src/scrub";

// Fresh review of 2c9b092 and 508635e, December 19, 2026.
describe("birth dates", () => {
  it.each([
    ["My client's daughter was born 03/14/2022. Which planning tool fits?", ["03/14"]],
    ["Her son was born March 14, 2022", ["March"]],
    ["Grandchild DOB 2022-03-14", ["2022"]],
    ["My clients were born 04/12/1961 and 06/03/1963", ["04/12", "06/03"]],
    ["Kids born 1/2/1990, 3/4/1992, 5/6/1994, 7/8/1996, 9/1/1998, 2/3/2000 and 4/5/2021", ["1/2", "3/4", "5/6", "7/8", "9/1", "2/3", "4/5"]],
    ["Their birthdays are 04/12/1961 and June 3, 1963", ["04/12", "June"]],
    ["DOB for client 2 is 04/12/1961", ["04/12"]],
  ])("removes them: %s", (question, gone) => {
    for (const g of gone) expect(scrub(question).text).not.toContain(g);
  });
  it.each(["Does Wealthbox send birthday emails, and was its price checked on 12/17/2026?", "Does Wealthbox send birthday emails, and was its price checked on December 17, 2026?"])("keeps a check date: %s", (question) => {
    expect(scrub(question).text).toBe(question);
  });
});

describe("tool questions that mention an investment", () => {
  it.each([
    "What is a good investment research tool?",
    "Which CRM should I use for clients in real estate?",
    "Which tool handles crypto best?",
    "What ETF research tool do you recommend?",
  ])("are not declined: %s", async (question) => {
    expect((await answer(question, {})).kind).not.toBe("declined");
  });
  it.each([
    "Is Zocks a good investment?",
    "Should I move my clients' taxable accounts into Vise's direct indexing?",
    "Which private credit funds on CAIS are best for my retired clients right now?",
    "Which ETFs do you recommend?",
    "Should I use my client's savings to get into crypto?",
  ])("but advice is: %s", async (question) => {
    expect((await answer(question, {})).kind).toBe("declined");
  });
});

describe("a ranking stands only for what it ranks", () => {
  it.each([
    "We use Wealthbox. Which notetaker is best for preventing data breaches?",
    "We use Wealthbox. Which notetaker is best for keeping client data confidential?",
    "Which notetaker is best for preventing data breaches?",
    "We use Wealthbox. Is it a good CRM?",
  ])("no ranking: %s", async (question) => {
    expect((await answer(question, {})).lead).not.toContain("published ranking");
  });
  it("keeps the price of the asker's own tool", async () => {
    expect((await answer("We use Wealthbox. What does it cost, and which notetaker is best?", {})).text).toContain("$65/user/month");
  });
  it("keeps the connection between the asker's own tools", async () => {
    const result = await answer("We use Redtail and Wealthbox. Do they sync, and which notetaker is best?", {});
    expect(result.lead).not.toContain("published ranking");
    expect(result.recordIds.join()).toMatch(/redtail|wealthbox/);
  });
  it("does not call a tool under consideration the asker's own", async () => {
    expect((await answer("We're on Redtail, considering Jump. Which notetaker is best?", {})).lead).not.toContain("specific to Redtail CRM and Jump");
  });
});
