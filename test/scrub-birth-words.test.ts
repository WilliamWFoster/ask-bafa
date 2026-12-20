import { describe, expect, it } from "vitest";
import { scrub } from "../src/scrub";

// Review of ba09ba5, finding 1 (December 19, 2026): plural and respelled birth words, and a birth word always beats a check date.
it.each([
  "The couple's DOBs are 04/12/1961 and 06/03/1963. Does RightCapital store them?",
  "Where do I enter the updated date of birth 04/12/2022 in Wealthbox?",
  "Their dobs: 04/12/1961, 06/03/1963",
  "The D.O.B.s are 04/12/1961 and 06/03/1963",
  "D.O.B.'s 04/12/1961 and 06/03/1963",
  "D/O/B 04/12/1961",
  "DOB04/12/1961",
  "Their birthdates are 04/12/1961 and 06/03/1963",
  "Their birth-dates are 04/12/1961",
  "Their birthdays are April 12, 1961 and June 3, 1963",
  "The kids' dates of birth are 04/12/2021 and 06/03/2023",
  "date-of-birth 04/12/1961",
  "Her bday is 04/12/1961",
  "Last updated DOB 04/12/2022, where does it go?",
  "I checked her birthday 04/12/2022 in Redtail",
  "Her birthday was updated to 04/12/2022",
  "Her DOB was checked on April 12, 2022",
  "What is the price to store a DOB of 04/12/2022?",
  "04/12/1961 and 06/03/1963 are the couple's DOBs",
  "04/12/2022 is the updated DOB",
])("removes every date from '%s'", (question) => {
  expect(scrub(question).text).not.toMatch(/04\/12|06\/03|April|June/);
});

it.each([
  "Does Wealthbox send birthday emails, and was its price checked on 12/17/2026?",
  "Was Zocks's price updated on 12/17/2026?",
  "Was the Jump record checked on December 17, 2026?",
])("keeps '%s'", (question) => {
  expect(scrub(question)).toEqual({ text: question, sure: true });
});

describe("a birth date right after the word, with a question mark or without a year", () => {
  it.each([
    ["DOB? 04/12/1961", "DOB? [removed]"],
    ["DOB? April 12, 1961. Does Redtail store it?", "DOB? [removed]. Does Redtail store it?"],
    ["DOB 04/12", "DOB [removed]"],
    ["his birthday's 3/14", "his birthday's [removed]"],
    ["Her birthday is 3-14, can Wealthbox remind me?", "Her birthday is [removed], can Wealthbox remind me?"],
  ])("%s", (question, text) => expect(scrub(question).text).toBe(text));

  it.each(["Does Redtail store birthdays? Is support open 24/7?", "Which CRM sends birthday emails 2 days early?", "Can Wealthbox track birthdays for 1-2 staff?"])(
    "keeps %s",
    (question) => expect(scrub(question).text).toBe(question),
  );
});
