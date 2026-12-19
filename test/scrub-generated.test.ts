import { expect, it } from "vitest";
import { scrub } from "../src/scrub";

// The promise (Q4, L5): an email, phone, SSN, card, birth date or labeled account number, written the way people write them in an
// ordinary question, is either gone from `text` or makes `sure` false. An ordinary question keeps its text and stays sure.
// The one exception: a bare "account 2026" or "client 1099" passes, because it can also be a year or a tax form.
// All data here is made up. The seed is fixed so the suite never fails at random; set SCRUB_SEED to try other questions.
const SEED = Number(process.env.SCRUB_SEED ?? 1);
const RUNS = 5_000;

/** mulberry32: small, seeded, good enough for picking examples. */
function random(seed: number) {
  let s = seed | 0;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  const pick = <T>(xs: readonly T[]): T => xs[int(0, xs.length - 1)];
  const digits = (n: number) => Array.from({ length: n }, () => int(0, 9)).join("");
  return { int, pick, digits };
}
type R = ReturnType<typeof random>;

const TOOLS = ["Zocks", "Jump", "Wealthbox", "Redtail", "Holistiplan", "Orion", "RightCapital"];
const FIRST = ["jane", "omar", "li", "priya", "tom"];
const LAST = ["doe", "smith", "garcia", "o'neil", "park-lee"];

/** Each returns the detail as typed, and the piece that must not survive. */
const DETAILS: Record<string, (r: R) => [typed: string, secret: string]> = {
  email: (r) => {
    const user = r.pick([`${r.pick(FIRST)}.${r.pick(LAST)}`, `${r.pick(FIRST)}${r.int(1, 99)}`, `${r.pick(FIRST)}_${r.pick(LAST)}`, `${r.pick(FIRST)}+news`]);
    const host = `${r.pick(["gmail", "example", "smithwealth", "mail.example"])}.${r.pick(["com", "net", "org", "co", "io"])}`;
    return r.pick<[string, string]>([
      [`${user}@${host}`, user],
      [`${user} @ ${host}`, user],
      [`${user}(at)${host}`, user],
      [`${user} [at] ${host}`, user],
      [`${user} at ${host.split(".").join(" dot ")}`, user],
      [`${user}@${host}`.toUpperCase(), user.toUpperCase()],
      [`<${user}@${host}>`, user],
    ]);
  },
  phone: (r) => {
    const [a, b, c] = [`${r.int(2, 9)}${r.digits(2)}`, `${r.int(2, 9)}${r.digits(2)}`, r.digits(4)];
    const typed = r.pick([
      `(${a}) ${b}-${c}`, `(${a})${b}-${c}`, `${a}-${b}-${c}`, `${a}.${b}.${c}`, `${a} ${b} ${c}`, `${a}${b}${c}`, `1-${a}-${b}-${c}`, `+1 ${a} ${b} ${c}`,
      `+1 (${a}) ${b}-${c}`, `${a}/${b}-${c}`, `${a} - ${b} - ${c}`, `${a}-${b}-${c} x${r.int(10, 999)}`, `${b}-${c}`, `+44 20 ${r.digits(4)} ${c}`,
    ]);
    return [typed, c];
  },
  ssn: (r) => {
    const [a, b, c] = [r.digits(3), r.digits(2), r.digits(4)];
    const typed = r.pick([
      `${a}-${b}-${c}`, `${a} ${b} ${c}`, `${a}.${b}.${c}`, `${a}${b}${c}`, `XXX-XX-${c}`, `***-**-${c}`, `SSN ${c}`, `SSN: ${c}`,
      `last four of her social, ${c}`, `SSN ending in ${c}`, `social security number ${a}-${b}-${c}`,
    ]);
    return [typed, c];
  },
  card: (r) => {
    const [a, b, c, d] = [`4${r.digits(3)}`, r.digits(4), r.digits(4), r.digits(4)];
    const typed = r.pick([
      `${a} ${b} ${c} ${d}`, `${a}-${b}-${c}-${d}`, `${a}${b}${c}${d}`, `37${r.digits(2)} ${r.digits(6)} ${r.digits(1)}${d}`, `37${r.digits(2)}-${r.digits(6)}-${r.digits(1)}${d}`,
      `card ending in ${d}`, `card ending ${d}`, `card xxxx${d}`, `card ...${d}`,
    ]);
    return [typed, d];
  },
  "birth date": (r) => {
    const [m, d, y] = [r.int(1, 12), r.int(1, 28), r.int(1930, 2009)];
    const month = ["January", "Feb", "March", "Apr.", "May", "June", "Jul", "August", "Sept", "October", "Nov.", "December"][m - 1];
    const date = r.pick([`${m}/${d}/${y}`, `${m}/${d}/${String(y).slice(2)}`, `${m}-${d}-${y}`, `${m}.${d}.${y}`, `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, `${month} ${d}, ${y}`, `${month} ${d}`, `${d} ${month} ${y}`, `${month} ${d}th, ${y}`, `the ${d}th of ${month} ${y}`, `${m} ${d} ${y}`, `${d}-${month.slice(0, 3)}-${y}`]);
    return [r.pick([`born ${date}`, `born on ${date}`, `DOB ${date}`, `DOB: ${date}`, `D.O.B. ${date}`, `date of birth ${date}`, `birthdate is ${date}`, `birthday ${date}`, `${date} (DOB)`, `born in Dallas, Texas on ${date}`, `${date} is my client's birthday`, `born to two teachers in a small town outside Tulsa; ${date}`]), date];
  },
  account: (r) => {
    const noun = r.pick(["account", "Account", "acct", "acct.", "policy", "loan", "IRA", "client ID", "customer", "member", "routing"]);
    const label = r.pick([" number ", " no. ", " # ", " #", " ", ": ", " number: ", " number is ", " ending in ", " (", " num "]);
    const bare = [" ", " (", ": "].includes(label);
    const four = r.digits(4);
    const ambiguous = /^(?:20[12]\d|1040|1041|1065|1099|1120|5498|5500|8606)$/.test(four);
    const number = r.pick([
      bare && ambiguous ? "4821" : four, r.digits(5), r.digits(8), r.digits(10), `${r.pick(["Z", "AB", "TX", "ACT"])}${r.digits(5)}`, `${r.digits(4)}-${r.digits(4)}`, `${r.pick(["U", "X"])}${r.digits(2)}-${r.digits(6)}`,
    ]);
    return [`${noun}${label}${number}${label === " (" ? ")" : ""}`, number];
  },
};

const CARRIERS: ((detail: string, r: R) => string)[] = [
  (d, r) => `Can ${r.pick(TOOLS)} look up ${d}?`,
  (d, r) => `Her details are ${d}. What does ${r.pick(TOOLS)} cost?`,
  (d, r) => `${d} wants to know if ${r.pick(TOOLS)} syncs with ${r.pick(TOOLS)}`,
  (d, r) => `We have ${r.int(2, 900)} clients, one is ${d}, does ${r.pick(TOOLS)} fit?`,
  (d, r) => `Is ${r.pick(TOOLS)} SOC 2 certified\n${d}\nthanks`,
];

const ORDINARY: ((r: R) => string)[] = [
  (r) => `Does ${r.pick(TOOLS)} cost $${r.int(5, 999)}${r.pick(["", "/user/month", " a month", ".50 per user"])} or $${r.int(1, 99)},${r.digits(3)} a year?`,
  (r) => `We have ${r.pick([`${r.int(2, 999)}`, `${r.int(1, 9)},${r.digits(3)}`, `${r.int(1, 99) * 100}`])} ${r.pick(["households", "clients", "families", "accounts", "employees"])} and ${r.int(1, 60)} advisors. Is ${r.pick(TOOLS)} enough?`,
  (r) => `What changed at ${r.pick(TOOLS)} ${r.pick(["in", "since", "before"])} ${r.int(2015, 2027)}?`,
  (r) => `Was the ${r.pick(TOOLS)} price checked on ${r.int(1, 12)}/${r.int(1, 28)}/${r.int(2024, 2027)}?`,
  (r) => `Was the ${r.pick(TOOLS)} price checked on ${r.pick(["March", "Oct."])} ${r.int(1, 28)}, ${r.int(2024, 2027)}?`,
  (r) => `Can ${r.pick(TOOLS)} read ${r.pick(["a", "my", "client"])} ${r.pick(["1040", "1099", "1065", "5498", "706", "709", "8606"])}${r.pick(["", "s", " form", " forms"])} from ${r.int(2019, 2026)}?`,
  (r) => `Does ${r.pick(TOOLS)} handle ${r.pick(["401(k)", "401k", "403(b)", "529", "457(b)"])} ${r.pick(["plans", "accounts", "rollovers"])} for ${r.int(2, 400)} people?`,
  (r) => `We manage $${r.int(20, 900)}${r.pick(["M", "m", " million", "MM"])} with ${r.int(1, 40)} staff. ${r.pick(TOOLS)} or ${r.pick(TOOLS)}?`,
  (r) => `Is a ${r.int(7, 90)}-day trial of ${r.pick(TOOLS)} enough for ${r.int(2, 9)}-${r.int(10, 40)} people, ${r.int(2, 24)} months in?`,
  (r) => `Which is better under Rule ${r.pick(["206(4)-7", "204-2", "17a-4"])}, ${r.pick(TOOLS)} or ${r.pick(TOOLS)}?`,
];

const report = (bad: string[]) => `seed ${SEED}: ${bad.length} of ${RUNS} failed, for example\n${bad.slice(0, 15).join("\n")}`;

it.each(Object.keys(DETAILS))("%s: gone, or the question is not sure", (kind) => {
  const r = random(SEED);
  const bad: string[] = [];
  for (let i = 0; i < RUNS; i++) {
    const [typed, secret] = DETAILS[kind](r);
    const question = r.pick(CARRIERS)(typed, r);
    const { text, sure } = scrub(question);
    if (sure && text.includes(secret)) bad.push(`${JSON.stringify(question)} -> ${JSON.stringify(text)}`);
  }
  expect(bad.length, report(bad)).toBe(0);
});

it("ordinary questions keep their text and stay sure", () => {
  const r = random(SEED);
  const bad: string[] = [];
  for (let i = 0; i < RUNS; i++) {
    const question = r.pick(ORDINARY)(r);
    const { text, sure } = scrub(question);
    if (!sure || text !== question) bad.push(`${JSON.stringify(question)} -> sure ${sure}, ${JSON.stringify(text)}`);
  }
  expect(bad.length, report(bad)).toBe(0);
});
