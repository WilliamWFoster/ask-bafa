// The scrubber (Q4, L5). It runs before a question is stored and before the model sees it.
// Names can't be removed automatically (L5); the page's warning line covers them.

const REMOVED = "[removed]";
/** What people type between the groups of a phone, SSN or account number, long dashes included. */
const SEP = String.raw`[-./_ \u00a0\u2010-\u2015\u2212]`;

/** Numbers with a recognizable shape. Each is bounded, so a long question cannot make them slow. */
const DETAILS = [
  // Emails, also written "jane at example dot com".
  /[^\s@<>(),;:"]{1,64}@[^\s@<>(),;:"]{1,100}\.[a-z]{2,}/gi,
  /\b[\w.+-]{1,64}\s*(?:\(at\)|\[at\]|\bat\b)\s*[\w-]{1,64}\s*(?:\(dot\)|\[dot\]|\bdot\b)\s*(?:com|net|org|edu|gov|io|co|us)\b/gi,
  // International, then US phones with an optional extension.
  /\+\d(?:[-. ()]{0,3}\d){6,14}/g,
  new RegExp(String.raw`(?<![\d$,.])(?:1${SEP}?)?\(?\d{3}\)?${SEP}{0,3}\d{3}${SEP}{0,3}\d{4}(?!\d)(?:\s*(?:x|ext\.?)\s*\d{1,6})?`, "gi"),
  // SSN-like.
  new RegExp(String.raw`(?<![\d$,.])\d{3}${SEP}\d{2}${SEP}\d{4}(?!\d)`, "g"),
  // Card-like: four groups of four.
  new RegExp(String.raw`(?<![\d$,.])\d{4}${SEP}\d{4}${SEP}\d{4}${SEP}\d{1,4}(?!\d)`, "g"),
  // Masked: "xxxx-4821", "***4821".
  /[x*•]{2}[x*• -]{0,30}\d{3,}/gi,
];
/** A short number counts only right after words that say what it is ("account number 4821", "last four: 6789"). */
const NAMED_NUMBER =
  /\b((?:accounts?|acct|routing|policy|member|client|ssn|social security|card)\b\.?(?:\s*(?:numbers?|num|no\.?|id|#|ending(?: in)?|ends in|is|:))+\s*|last (?:four|4)\b[^\d?]{0,30})#?(?!\$)[a-z]{0,4}\d[\d-]{2,}(?![\d,]*\s*(?:households|clients|advisors|users|seats))/gi;
/** Any other token with six or more digits, letters allowed ("Z12-345678", "48213377"). */
const LONG_TOKEN = /(?<![\w$,.-])\$?[a-z0-9]+(?:[-._\u2010-\u2015][a-z0-9]+)*/gi;

const YEAR = String.raw`(?:19|20)\d\d`;
/** Long tokens an advisor types that are not details: dollars, dates, year ranges, SEC rule numbers, round amounts, round ranges. */
const ORDINARY = new RegExp(
  String.raw`^(?:\$.*|${YEAR}-\d\d-\d\d|\d\d?[-.]\d\d?[-.]${YEAR}|${YEAR}[-\u2013]${YEAR}|2\d\d\.\d{1,4}-\d{1,2}|[1-9]\d{0,2}0{3,}|[1-9]\d*0[-\u2013][1-9]\d*00)$`,
  "i",
);

/** Number runs that never make a question doubtful, taken out before the doubt check. */
const PLAIN_NUMBERS = new RegExp(
  String.raw`\$\s?\d[\d,]*(?:\.\d+)?|\b\d{1,3}(?:,\d{3})+\b|\b\d\d?[-./]\d\d?[-./]${YEAR}\b|\b${YEAR}(?:-\d\d-\d\d)?\b|\b2\d\d\.\d{1,4}-\d|\b10(?:99|40)\b|\b[1-9]\d*0[-\u2013][1-9]\d*00\b|\b[1-9]\d{0,2}0{3,}\b`,
  "g",
);
/** A detail the shapes above may have missed: an "@", seven digits with only punctuation between them, digits in another script, or spelled-out digits. */
const DOUBT = /@|(?:\d[^\da-z]{0,3}){7}|(?![0-9])\p{Nd}|(?:\b(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)\b[\s,-]{0,3}){5}/iu;

/**
 * The question with each detail replaced. `sure` is false when something left over still looks
 * like one: then the log keeps no question text, and the model is not asked.
 */
export function scrub(question: string): { text: string; sure: boolean } {
  let text = question;
  for (const detail of DETAILS) text = text.replace(detail, REMOVED);
  text = text
    .replace(NAMED_NUMBER, `$1${REMOVED}`)
    .replace(LONG_TOKEN, (token) => ((token.match(/\d/g) ?? []).length < 6 || ORDINARY.test(token) ? token : REMOVED));
  return { text, sure: !DOUBT.test(text.replace(PLAIN_NUMBERS, " x ")) };
}
