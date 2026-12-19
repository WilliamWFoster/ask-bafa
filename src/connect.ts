// "Can they talk to each other?" (A2): code quotes the records that mention both tools, and never answers yes or no itself.
import { tools } from "../snapshot/data/tools";
import { asOfIso, asOfLabel, extraFor } from "../snapshot/data/pricing";
import { site } from "../snapshot/config/site";
import { SNAPSHOT } from "../snapshot/meta";
import { daysOld } from "./freshness";
import { ask, TALK, toolPage, type Answer, type Citation, type Proof, type Setup } from "./shape";

type Tool = (typeof tools)[number];
type Reply = Omit<Answer, "links" | "recordIds" | "disclosures">;

const QUOTES_PER_PAIR = 3;

/** Other names the records use for a tool. Not "LinkedIn": records mean the network, not Sales Navigator. */
const ALIASES: Record<string, string[]> = {
  "salesforce-financial-services-cloud": ["Salesforce"],
  "microsoft-copilot": ["Microsoft Copilot", "Copilot"],
  "orion-risk-intelligence": ["Risk Intelligence", "HiddenLevers"],
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const word = (term: string, flags = "") => new RegExp(`(?<![A-Za-z0-9])${escapeRe(term)}(?![A-Za-z0-9])`, flags);

/**
 * A test for whether a record's sentence names this tool. Names match in their own casing, so "a trust" or "buffer" in
 * lowercase is no mention; a one-word slug ("redtail", "greminders") counts only when it is capitalized.
 */
function namesTool(t: Tool) {
  const terms = [t.name, ...(ALIASES[t.slug] ?? [])].map((term) => word(term));
  // "Claude for Financial Advisors" is not a mention of Claude.
  const longer = tools.filter((o) => o !== t && word(t.name).test(o.name)).map((o) => word(o.name, "g"));
  const slug = t.slug.includes("-") || t.slug === t.name.toLowerCase() ? undefined : word(t.slug, "gi");
  return (sentence: string) => {
    const text = longer.reduce((s, name) => s.replace(name, " "), sentence);
    return terms.some((term) => term.test(text)) || (slug !== undefined && (text.match(slug) ?? []).some((m) => m !== m.toLowerCase()));
  };
}

// Not after initials: "J.P. Morgan" is one name.
export const sentencesOf = (s: string | undefined) => (s ?? "").split(/(?<=[.!?]"?)(?<!\b[A-Z]\.)\s+(?=[A-Z"])/).filter(Boolean);

const DATE = String.raw`(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}`;
const OWN_DATE = new RegExp(String.raw`(?:\bchecked|\bemail\b[^.;()]*?|\bstill live on),? (${DATE})`, "i");
/** The sentence's own check date, else its record's. A sentence about a later event was checked on that day or after it. */
function checkedLabel(sentence: string, recordLabel: string): string {
  const own = OWN_DATE.exec(sentence)?.[1];
  if (own) return own;
  const later = (sentence.match(new RegExp(DATE, "g")) ?? [])
    .filter((d) => Date.parse(d) > Date.parse(recordLabel) && Date.parse(d) <= Date.parse(`${SNAPSHOT.date}T23:59:59`))
    .sort((x, y) => Date.parse(y) - Date.parse(x));
  return later.length > 0 ? `on or after ${later[0]}` : recordLabel;
}

const PRICE = /\$\d+(?:,\d{3})*(?:\.\d+)?/g;
/** L14: every "$" figure in the sentence is in that tool's pricing record. */
export function pricesBacked(slug: string, sentence: string): boolean {
  const known = new Set(JSON.stringify(extraFor(slug) ?? "").match(PRICE) ?? []);
  return (sentence.match(PRICE) ?? []).every((p) => known.has(p));
}

/** L13: one line per tool whose quoted "$" price was checked more than 90 days ago. */
export function priceAge(quoted: { tool: Tool; quote: string }[], today: Date): string[] {
  const priced = [...new Set(quoted.filter((q) => /\$\d/.test(q.quote)).map((q) => q.tool))];
  return priced.filter((t) => daysOld(asOfIso(t.slug), today) > 90).map((t) => `${t.name} price checked ${asOfLabel(t.slug)}; it may have changed.`);
}

const COMPARES = /\bcompared?\b|\bversus\b|\bvs\b|\balternative to\b|\bunlike\b|\binstead of\b|\bfits? better\b|\bsimpler\b/i;
const CONNECTS = /integrat|connect|\bsync|\bimport|\bexport|\bfeeds?\b|\barchiv|\bplugin\b|\bMCP\b|\bworks? (?:with|in|inside|alongside|on)\b|\bon top of\b|\bbuilt (?:natively )?in(?:to|side)\b|\bpart of\b|\bflow in\b|\bthrough\b/i;
const LIMITS = /\bno\b[^.;]*\b(?:integration|connection|sync)|\bnot (?:sync|integrate|connect|live|synced)\b|\bcoming soon\b|\bclosed beta\b/i;
/** Limits first, so the cap never hides one; then sentences about a connection; then bare mentions. */
const rank = (q: string) => (LIMITS.test(q) ? 0 : CONNECTS.test(q) ? 1 : 2);

/** The sentences in `owner`'s two records that mention `other`, the most telling first. `alternatives` and `skipIf` only compare tools. */
export function mentions(owner: Tool, other: Tool): Proof[] {
  const x = extraFor(owner.slug);
  const page = toolPage(owner).url;
  const fromTool = (quote: string, label: string = site.lastVerifiedLabel): Proof => ({ quote, recordId: `tool:${owner.slug}`, checked: checkedLabel(quote, label), url: page });
  const fromPricing = (quote: string, url = x!.source): Proof => ({ quote, recordId: `pricing:${owner.slug}`, checked: checkedLabel(quote, asOfLabel(owner.slug)), url });
  const units = [
    ...[owner.oneLine, owner.details, owner.bestFor].flatMap(sentencesOf).map((q) => fromTool(q)),
    ...(owner.workflow?.stages ?? []).flatMap((s) => s.items.map((i) => fromTool(i.text, owner.workflow!.checked))),
    ...(x?.highlights ?? []).map((q) => fromPricing(q)),
    ...[...(x?.considerations ?? []), ...(x?.notes ?? [])].flatMap(sentencesOf).map((q) => fromPricing(q)),
    ...(x?.plans ?? []).map((p) => fromPricing(`${p.name}: ${p.price}${p.note ? ` (${p.note})` : ""}`, p.source)),
  ];
  const named = namesTool(other);
  const opening = (q: string) => q.slice(0, 30);
  return units
    .filter((u) => named(u.quote) && (!COMPARES.test(u.quote) || CONNECTS.test(u.quote)) && pricesBacked(owner.slug, u.quote))
    // The pricing record often repeats the tool record's sentence.
    .filter((u, i, all) => all.findIndex((v) => opening(v.quote) === opening(u.quote)) === i)
    .sort((a, b) => rank(a.quote) - rank(b.quote));
}

/** One pair's quotes: limits, then the best from each tool's record, then the rest. */
function pairQuotes(a: Tool, b: Tool): Proof[] {
  const [fromA, fromB] = [mentions(a, b), mentions(b, a)];
  const all = [...fromA, ...fromB].sort((x, y) => rank(x.quote) - rank(y.quote));
  return [...new Set([...all.filter((p) => rank(p.quote) === 0), ...fromA.slice(0, 1), ...fromB.slice(0, 1), ...all])].slice(0, QUOTES_PER_PAIR);
}

/** The pricing page behind a quote, or nothing for a tool record (its BAFA page is cited anyway). */
export function sourceOf(p: Proof): Citation[] {
  const [kind, slug] = p.recordId.split(":");
  const x = kind === "pricing" ? extraFor(slug) : undefined;
  return x ? [{ label: x.sourceLabel ?? `${tools.find((t) => t.slug === slug)!.name}'s website`, url: p.url }] : [];
}

export const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")}, and ${xs.at(-1)}`);

/** A2's answer for two or three tools. Undefined with fewer than two different tools: there is no pair to look up. */
export function connect(asked: Tool[], opts: { today?: Date } = {}): Reply | undefined {
  const start = performance.now();
  const distinct = [...new Set(asked)];
  if (distinct.length < 2) return undefined;
  const ts = distinct.slice(0, 3);
  const pairs = ts.flatMap((a, i) => ts.slice(i + 1).map((b) => ({ a, b, quotes: pairQuotes(a, b) })));
  const found = pairs.filter((p) => p.quotes.length > 0);
  const missing = pairs.filter((p) => p.quotes.length === 0);
  // One sentence can answer two pairs.
  const proof = pairs.flatMap((p) => p.quotes).filter((p, i, all) => all.findIndex((o) => o.recordId === p.recordId && o.quote === p.quote) === i);
  const owner = (p: Proof) => ts.find((t) => t.slug === p.recordId.split(":")[1])!;
  const warnings = priceAge(proof.map((p) => ({ tool: owner(p), quote: p.quote })), opts.today ?? new Date());
  const lead = [
    ...(distinct.length > 3 ? ["I checked the first three tools you named."] : []),
    ...(found.length > 0 ? [`Here's what BAFA's records say about ${list(found.map((p) => `${p.a.name} and ${p.b.name}`))}, quoted as written. Check with both vendors before you rely on it.`] : []),
    ...missing.map((p) => `BAFA's records don't mention a connection between ${p.a.name} and ${p.b.name}. Ask both vendors.`),
  ].join(" ");
  const citations = [...ts.map(toolPage), ...proof.flatMap(sourceOf), ...(missing.length > 0 ? [TALK] : [])];
  return {
    kind: found.length > 0 ? "answer" : "not found",
    lead,
    text: [
      lead,
      ...proof.map((p) => `From BAFA's record of ${owner(p).name}: "${p.quote}" (checked ${p.checked})`),
      ...warnings,
      ...(missing.length > 0 ? ["You can also talk it through on a free call:"] : []),
    ].join(" "),
    proof,
    warnings,
    next: ts.map((t) => ask(`What does ${t.name} cost?`)),
    citations: citations.filter((c, i) => citations.findIndex((o) => o.url === c.url) === i),
    path: "A",
    costUsd: 0,
    latencyMs: performance.now() - start,
  };
}

const optionsFor = (category: string) =>
  tools
    .filter((t) => t.category === category)
    .map(({ slug, name }) => ({ slug, name }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));

/** The three dropdown lists for the page, A to Z so the order favors no tool. */
export const SETUP_OPTIONS: Record<keyof Setup, { slug: string; name: string }[]> = {
  crm: optionsFor("crm"),
  planning: optionsFor("financial-planning"),
  portfolio: optionsFor("portfolio-analytics"),
};

/** Untrusted input to a Setup: anything that is not a listed slug in its own dropdown is dropped. */
export function parseSetup(input: unknown): Setup {
  const setup: Setup = {};
  if (typeof input !== "object" || input === null) return setup;
  for (const key of ["crm", "planning", "portfolio"] as const) {
    const slug = Object.hasOwn(input, key) ? (input as Record<string, unknown>)[key] : undefined;
    if (SETUP_OPTIONS[key].some((o) => o.slug === slug)) setup[key] = slug as string;
  }
  return setup;
}
