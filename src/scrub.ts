// The scrubber (Q4, L5). It runs before a question is stored and before the model sees it.
// Names can't be removed automatically (L5); the page's warning line covers them.

const REMOVED = "[removed]";
/** What people type between the groups of a phone, SSN or account number. */
const SEP = String.raw`[-./_\s]`;

/** Numbers with a recognizable shape. Each is bounded, so a long question cannot make them slow. */
const DETAILS = [
  // Emails, also written "jane at example dot com".
  /[^\s@<>(),;:"]{1,64}@[^\s@<>(),;:"]{1,100}\.[a-z]{2,}/gi,
  /\b(?:e-?mail|contact|write(?: to)?|reach)\s+[\w.+-]{1,64}\s+at\s+[\w-]{1,64}(?:\.[\w-]{1,20}){0,2}\.[a-z]{2,}\b/gi,
  /\b[\w.+-]{1,64}\s*(?:\(at\)|\[at\]|\bat\b)\s*[\w-]{1,64}(?:\s*(?:\(dot\)|\[dot\]|\bdot\b)\s*[\w-]{1,64}){0,2}\s*(?:\(dot\)|\[dot\]|\bdot\b)\s*(?:com|net|org|edu|gov|io|co|us)\b/gi,
  // International, then US phones with an optional extension.
  /\+\d(?:[-. ()]{0,3}\d){6,14}/g,
  new RegExp(String.raw`(?<![\d$,.])(?:1${SEP}?)?\(?\d{3}\)?${SEP}{0,3}\d{3}${SEP}{0,3}\d{4}(?!\d)(?:\s*(?:x|ext\.?)\s*\d{1,6})?`, "gi"),
  // SSN-like.
  new RegExp(String.raw`(?<![\d$,.])\d{3}${SEP}\d{2}${SEP}\d{4}(?!\d)`, "g"),
  // Card-like: four groups of four, or 4-6-5.
  new RegExp(String.raw`(?<![\d$,.])\d{4}${SEP}\d{4}${SEP}\d{4}${SEP}\d{1,4}(?!\d)`, "g"),
  new RegExp(String.raw`(?<![\d$,.])\d{4}${SEP}\d{6}${SEP}\d{5}(?!\d)`, "g"),
  // Masked: "xxxx-4821", "***4821".
  /[x*•]{2}[x*• -]{0,30}\d{3,}/gi,
];
const MONTH = String.raw`(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?![a-z])\.?`;
const GAP = String.raw`[-./,\s]{1,3}`;
const DAY = String.raw`\d{1,2}(?:st|nd|rd|th)?\b`;
const DATE = String.raw`(?:\d{1,4}${GAP}\d{1,2}${GAP}\d{1,4}|\b${MONTH}${GAP}(?:the )?${DAY}(?:${GAP}\d{4})?|\b${DAY}(?:${GAP}| of )${MONTH}(?:${GAP}\d{4})?)`;
const BIRTH = String.raw`(?<![a-z])(?:born|(?:dob|d[./ ]o[./ ]b)(?:\.?['’]?s)?|birth[- ]?(?:dates?|days?)|dates?[- ]of[- ]births?|b-?days?)(?![a-z])`;
/** "its price checked on 12/17/2026" is not a birth, unless a birth word comes after "price". "Checked" alone is not enough: "her DOB, updated 04/12/2022". */
const CHECK_DATE = String.raw`(?!(?<=\bpric(?:e|es|ing)\b(?:(?!${BIRTH})[^\d?!]){0,30})(?:\S*202\d\b|[a-z]+\.? \d{1,2},? 202\d\b))`;
/** Up to 60 characters between the word and the date. Dates already removed and "client 2" may stand there. */
const TO_DATE = String.raw`(?:\[removed\]|\d{1,2}(?= [a-z])|(?!\[removed\])[^\d?!]){0,60}?`;
/** "4/12", "4-12" or "4/12 1961", but not "24/7" or "10-15 users". */
const SHORT_DATE = String.raw`(?!24/7)\d{1,2}[-/]\d{1,2}(?:,? (?:19|20)\d\d\b)?(?![\d/-])(?! (?:users|seats|clients|households|advis[eo]rs|people|reps|staff|employees|contacts|days|weeks|minutes|hours|months|years)\b)`;
const AFTER_BIRTH = String.raw`${BIRTH}(?:['’]s)?(?: (?:is|was|are|were))?(?: on)?[\s:(?,-]{1,4}`;
/** A date counts only beside a word about birth, so "checked 12/17/2026" stays. Right after the word, "?" may stand between and the year may be missing. */
const BIRTH_DATES = [new RegExp(String.raw`(${AFTER_BIRTH}(?:\[removed\](?:,? (?:and|or|&)|,) )*)(?:${SHORT_DATE}|${DATE})`, "gi"), new RegExp(String.raw`(${BIRTH}${TO_DATE})${CHECK_DATE}${DATE}`, "gi"), new RegExp(String.raw`()${DATE}(?=(?:,? (?:and|or|&) \[removed\]|, \[removed\])*[\s(,-]{1,3}(?:(?:is|was|are|were) )?(?:(?:her|his|their|the|my|our|an?) )?(?:(?:[\w-]+['’]s?|updated|new|correct|last updated) )?${BIRTH})`, "gi")];
/** A short number counts only right after words that say what it is ("account number 4821", "last four: 6789"). */
const NAMED_NUMBER =
  /\b((?:accounts?|acct|loan|ira|routing|policy|member|client|customer|ssn|social security|card)\b\.?(?:\s*(?:numbers?|num|no\.?|id|#|ending(?: in)?|ends(?: in)?|is|:))+\s*\(?|(?:ssn|social security)\b[\s.:#-]*|card\s*\.{2,}\s*|last (?:four|4)\b(?! (?!digits|numbers|was|ends|reads|shows)[a-z]{2,}s\b)[^\d?]{0,30})#?(?!\$)[a-z]{0,4}\d[\d-]{2,}(?![\d,]*\s*(?:households|clients|advisors|users|seats))/gi;
/** Any other token with six or more digits, letters allowed ("Z12-345678", "48213377"). */
const LONG_TOKEN = /(?<![\w$])\$?[a-z0-9]+(?:[-._][a-z0-9]+)*/gi;

const YEAR = String.raw`(?:19|20)\d\d`;
/** Long tokens an advisor types that are not details: dollars, dates, year ranges, SEC rule numbers, round amounts. */
const ORDINARY = new RegExp(
  String.raw`^(?:\$.*|${YEAR}-\d\d(?:-\d\d)?|30-60-90|\d\d?[-.]\d\d?[-.]${YEAR}|${YEAR}-${YEAR}|2\d\d\.\d{1,4}-\d{1,2}|[1-9]\d{0,2}0{3,}|[1-9]\d{0,2}0{3,}-[1-9]\d{0,2}0{3,})$`,
  "i",
);

/** A round range counts as ordinary only next to what it counts: "720-3400" alone is a phone number. */
const ROUND_RANGE = /\b[1-9]\d{0,3}0-[1-9]\d{0,3}00(?=\s+(?:households|families|clients|contacts|accounts|advisors|people|employees|users|seats|meetings|(?:per|a) (?:month|year))\b)/g;

/** Number runs that never make a question doubtful, taken out before the doubt check. */
const PLAIN_NUMBERS = new RegExp(
  String.raw`\$\s?\d[\d,]*(?:\.\d+)?|(?<![\d,])\d{1,3}(?:,\d{3})+(?!,?\d)|\b\d\d?[-./]\d\d?[-./]${YEAR}\b|\b${YEAR}(?:-\d\d){0,2}\b|\b2\d\d\.\d{1,4}-\d|\b10(?:99|40)s?\b|\b[1-9]\d{0,2}0{3,}\b`,
  "g",
);
/** Details the shapes above may have missed. */
const DOUBTS = [
  // An "@", digits in another script, seven digits with only punctuation between them, spelled-out digits.
  /@|(?![0-9])\p{Nd}/u,
  /[([]\s*at\s*[)\]]/i,
  /(?:\d[^\da-z]{0,3}){7}/i,
  /(?:\b(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)\b[\s,-]{0,3}){5}/i,
  // "jane at smithwealth.com", but not "the price at zocks.io".
  /(?<!\b(?:look(?:ing|ed)?|prices?|pricing|plans?|page|listed|available|shown|it|them))\s+at\s+(?:[\w-]{1,64}\.[a-z]{2,}|(?:gmail|yahoo|outlook|hotmail|icloud|aol)\b)/i,
];
/** "my client 4821" or "account ABCDE123", but not "client 1099s", "client 360 view", "client 2026 letters" or "client 500 households". */
const COUNTED = String.raw`(?!\d|,\d|\(|\s+(?:households|families|clients|advisors|users|seats))`;
/** After "account" or "client", only a recent year reads as a year. "Account 2026" itself is let through: it can be either. */
const RECENT_YEAR = String.raw`20[12]\d`;
const NAMED_DOUBT = new RegExp(
  String.raw`\b(?:accounts?|acct|loan|ira|routing|policy|member|client|customer|ssn|card)[\s.(#:-]{1,4}(?!(?:(?:360|365|401|403|457|529|706|709|990|1040|1041|1065|1099|1120|5498|5500|8606)[a-z]{0,2}|${RECENT_YEAR})\b(?!\s*\d))[a-z]{0,5}\d{3,}${COUNTED}`,
  "i",
);
/** "ending in 4821", "ID 48213", "#48213", whatever they belong to, but not "year ending 2026". */
const LABELED_DOUBT = new RegExp(String.raw`(?:\b(?:ending|ends?)(?: in| with)?|\b(?:number|id)|#)[\s.(#:-]{0,4}(?<![a-z])(?!${RECENT_YEAR}\b)\d{3,}${COUNTED}`, "i");
/** "555 2019": three digits then four is a local phone number, even when the four read as a year; "200 1040s" is not. */
const LOCAL_PHONE = new RegExp(String.raw`(?<![\d$,.])\d{3}${SEP}{1,3}(?!10(?:40|99)(?:s\b|\s+(?:forms?|returns?)\b))\d{4}(?!\d)`);

/**
 * The question with each detail replaced. `sure` is false when something left over still looks
 * like one: then the log keeps no question text, and the model is not asked.
 */
export function scrub(question: string): { text: string; sure: boolean } {
  // Full-width characters, invisible characters and every dash become the plain ones, so the shapes need one spelling.
  // The trademark signs go first: NFKC would turn them into letters and "Zocks" into "ZocksTM".
  let text = question.replace(/[\u2122\u2120]/g, "").normalize("NFKC").replace(/\p{Cf}/gu, "").replace(/[\p{Pd}\u2212]/gu, "-");
  for (const detail of DETAILS) text = text.replace(detail, REMOVED);
  // Each pass takes one date per birth word, so "born 04/12/1961 and 06/03/1963" needs two.
  for (const date of BIRTH_DATES) for (let before = ""; before !== text; ) text = (before = text).replace(date, `$1${REMOVED}`);
  text = text
    .replace(NAMED_NUMBER, `$1${REMOVED}`)
    .replace(LONG_TOKEN, (token, at: number, all: string) =>
      (token.match(/\d/g) ?? []).length < 6 || ORDINARY.test(token) || all.slice(at).search(ROUND_RANGE) === 0 ? token : REMOVED,
    );
  const rest = text.replace(ROUND_RANGE, " x ");
  // The first three read years as digits too, so they run before the plain numbers come out.
  return { text, sure: !LOCAL_PHONE.test(rest) && !NAMED_DOUBT.test(rest) && !LABELED_DOUBT.test(rest) && !DOUBTS.some((d) => d.test(rest.replace(PLAIN_NUMBERS, " x "))) };
}
