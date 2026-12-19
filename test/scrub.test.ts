import { describe, expect, it } from "vitest";
import { scrub } from "../src/scrub";

// Q4 and L5: emails, phone numbers, SSN-like and account-like numbers go before storage and before the model.
// Every detail below is made up.
describe("scrub: planted fake details are removed", () => {
  it.each([
    ["Can Zocks email jane.doe+ira@example.com for me?", "jane.doe"],
    ["Write to jane.doe at example dot com about Jump", "example"],
    ["Text her at (312) 555-0187 from Jump", "0187"],
    ["Text her at 312.555.0187", "0187"],
    ["Call +1 312 555 0187 ext. 44", "0187"],
    ["Call 3125550187", "0187"],
    ["Call +44 20 7946 0958", "0958"],
    ["Call 555-0187 today", "0187"],
    ["Her SSN is 123-45-6789", "6789"],
    ["Her SSN is 123 45 6789", "6789"],
    ["Her SSN is 123\u201345\u20136789", "6789"],
    ["Her SSN is 123456789", "6789"],
    ["last four of her SSN: 6789", "6789"],
    ["Move account 48213377 into Wealthbox", "48213377"],
    ["Move account number 4821 into Wealthbox", "4821"],
    ["Move account ending in 4821 into Wealthbox", "4821"],
    ["Schwab acct #1234-5678", "5678"],
    ["Fidelity Z12-345678 in Wealthbox", "345678"],
    ["Client AB12CD3456 in Wealthbox", "3456"],
    ["Card 4111 1111 1111 1111", "1111"],
    ["Card xxxx-4821", "4821"],
    ["Our EIN 12-3456789", "3456789"],
  ])("%s", (question, detail) => {
    const r = scrub(question);
    expect(r.text).not.toContain(detail);
    expect(r.text).toContain("[removed]");
  });
});

describe("scrub: normal questions come through unchanged", () => {
  it.each([
    "Which CRM fits a firm with $125,000 in revenue and $1,250,000,000 AUM?",
    "Is Zocks SOC 2 and ISO 27001 certified, or ISO27001:2022?",
    "Does Reg S-P or rule 206(4)-7 apply to Jump? What about 275.204-2?",
    "Can Holistiplan read Form 1099 and a 1040 from 2025?",
    "Does Advisor360 handle 401(k), 403(b) and 529 plans?",
    "What is best for a 3-advisor RIA with 500 households?",
    "We have 500-1000 households and 100-2000 clients, is Wealthbox ok?",
    "What changed in 2025-2026, or between 2024 2025 2026?",
    "Was the price checked 2026-12-17 or 12/17/2026 or 12-17-2026?",
    "We manage 250000 to 1500000 per client. Does Vise fit?",
    "Does Zocks cost $67/user/month or $1,499.00 a year, or $150000?",
    "Does a client account under 500 households need Wealthbox?",
    // Fresh review of piece 6, item 2.
    "What changed in the last four months of 2026?",
    "What has Jump added since 2026-12?",
    "Does Holistiplan cover the 2025-26 tax year?",
    // Ten more everyday ones.
    "Do you have a 30-60-90 day plan for rolling out Zocks?",
    "Which tools changed prices in the last 4 quarters of 2025?",
    "Is the price at zocks.io still $67?",
    "Can Jump look at Gmail threads from the last 12 months?",
    "We have 1,200 clients across 4 offices and 18 advisors. Is Redtail enough?",
    "Is Wealthbox worth $59 to $99 per user for 25 users?",
    "Which planning tool handles a 60/40 portfolio and a 4% withdrawal rate?",
    "Does FP Alpha read a 1095-A, a K-1 and a Schedule D?",
    "We are moving $250,000-$500,000 accounts in Q1-2027. Which CRM helps?",
    "Is a 14-day trial enough for a team of 5-10 people by 01/15/2027?",
    "Can a client 1099 or an account 529 form go into Holistiplan in 2026?",
    "What changed for client 2026 tax letters?",
    "Can Holistiplan read client 1099s and 1040s?",
    "Does Jump update client 401k notes, or account 403b ones?",
    "Can I open a client Advisor360 view, or a client Office365 calendar?",
    "Which tool compares loan 2026 rates?",
    "Does Wealthbox send birthday emails, and was its price checked on 12/17/2026?",
    "Which CRM stores date of birth fields for 500 households in 2026?",
    "Which CRM sends birthday emails to 10 marketing lists?",
    "Does Wealthbox send birthday emails, and was its price checked on December 17, 2026?",
    // Second review of piece 6, findings 3 and 5.
    "Does Wealthbox give me a client 360 view?",
    "Can Jump track client 401ks?",
    "Can Holistiplan read client 8606 forms?",
    "Can Holistiplan read 200 1040s at once, or 300 1099 forms?",
    "What did Jump add in the last four releases of 2026?",
    "Does SEC rule number 206(4)-7 cover the year ending 2026?",
    "Is Asset-Map 10x faster, 24/7, with 99.9% uptime?",
  ])("%s", (question) => {
    expect(scrub(question)).toEqual({ text: question, sure: true });
  });
});

describe("scrub: not sure", () => {
  it.each([
    "Her number is five five five zero one eight seven",
    "Look up 12 34 56 78 9 in Wealthbox",
    "Is @janedoe in Redtail?",
    "Call 555 0187",
  ])("%s", (question) => {
    expect(scrub(question).sure).toBe(false);
  });
});

describe("scrub: a hostile question cannot stall it", () => {
  it.each(["x", "1-", "one ", "account number: ", "a.", "1 ", "at ", "last 4 "])("%j repeated", (unit) => {
    const start = performance.now();
    scrub(unit.repeat(Math.floor(250 / unit.length))); // the first version's masked-card pattern doubled its time with every two x's
    scrub(`${unit.repeat(Math.floor(250 / unit.length))}@${unit.repeat(Math.floor(250 / unit.length))}`);
    expect(performance.now() - start).toBeLessThan(50);
  });
});

// Fresh review of piece 6, item 1. Either answer is safe: the detail is gone, or the question is not sure.
describe("scrub: details the first version let through", () => {
  it.each([
    ["Email jane.doe at gmail.com from Jump", "jane.doe"],
    ["jane\uff20example.com", "jane"],
    ["Call 555 2019", "2019"],
    ["Call 555 4000", "4000"],
    ["Call 720-3400", "3400"],
    ["Move account 48213370-1200", "1200"],
    // Other digit scripts and dash types.
    ["Call \uff13\uff11\uff12-\uff15\uff15\uff15-\uff10\uff11\uff18\uff17", "0187"],
    ["Her SSN is \u0661\u0662\u0663-\u0664\u0665-\u0666\u0667\u0668\u0669", "\u0666"],
    ["Her SSN is \uff11\uff12\uff13\uff14", "1234"],
    ["Her SSN is 123\u201145\u20116789", "6789"],
    ["Her SSN is 123\u221245\u22126789", "6789"],
    ["Her SSN is 123\ufe6345\uff0d6789", "6789"],
    ["Her SSN is 123\u200b45\u200b6789", "6789"],
    ["Email jane at smithwealth.com", "smithwealth"],
    ["Write to jane at gmail", "gmail"],
    ["Call 312,555,0187", "0187"],
    // Found by trying to break the second version.
    ["Her SSN ends 6789", "6789"],
    ["My client 4821 wants Wealthbox", "4821"],
    ["Account 2019 2020 in Orion", "2020"],
    ["Loan 88213 at Wealthbox", "88213"],
    ["Her loan number is 88213", "88213"],
    ["Account ABCDE123 wants Wealthbox", "ABCDE123"],
    ["Is policy TX4821 in Redtail?", "4821"],
    // Second review of piece 6, findings 1 and 2.
    ["Move her account at Schwab ending in 4821 into Wealthbox", "4821"],
    ["Jane's IRA ending in 4821", "4821"],
    ["Her IRA 4821 is at Schwab", "4821"],
    ["Move acct. 4821", "4821"],
    ["Move account (4821) to Orion", "4821"],
    ["Customer ID 48213", "48213"],
    ["Invoice #48213 for her", "48213"],
    ["The last four digits are 6789", "6789"],
    ["Email jane.doe(at)example.com", "jane.doe"],
    // Birth dates: William, December 19, 2026.
    ["My client was born 04/12/1961. Is RightCapital ok?", "04/12"],
    ["DOB: 4-12-61, does Orion store it?", "4-12"],
    ["Her date of birth is April 12, 1961", "April"],
    ["Her birthday is 12 Apr", "Apr"],
    ["Client born in Ohio on 1961-04-12", "1961"],
    ["04/12/1961 is her birth date", "04/12"],
    ["She was born on the 12th of April 1961", "April"],
    ["DOB 04 12 1961", "04 12"],
    ["DOB 2-Apr-1961", "Apr"],
    ["Client born in Dallas, Texas on 04/12/1961. Is RightCapital ok?", "04/12"],
    ["04/12/1961 is my client's birthday", "04/12"],
    // Found by test/scrub-generated.test.ts.
    ["Can Orion look up 3774 963264 88010?", "88010"],
    ["Email tom.garcia at mail dot example dot org", "tom.garcia"],
    ["Her SSN 1973, does Jump store it?", "1973"],
    ["Her card ...2095 was charged", "2095"],
    ["Customer number TX29246 in Orion", "TX29246"],
    ["IRA number is 7987", "7987"],
    ["IRA num AB45488", "AB45488"],
    ["Client ID (ACT49247)", "ACT49247"],
    ["Email jane [at] example.com", "example"],
  ])("%s", (question, detail) => {
    const r = scrub(question);
    expect(r.sure && r.text.includes(detail)).toBe(false);
  });
});

it("a trademark sign does not change a tool's name (second review of piece 6, finding 4)", () => {
  expect(scrub("What does Zocks\u2122 cost?")).toEqual({ text: "What does Zocks cost?", sure: true });
});
