// "Can they talk to each other?" (A2): code quotes the records that mention both tools, and never answers yes or no itself.
import { tools, toolBySlug } from "../snapshot/data/tools";
import { asOfIso, asOfLabel, extraFor } from "../snapshot/data/pricing";
import { roundups, roundupHref, type Roundup } from "../snapshot/data/roundups";
import { site } from "../snapshot/config/site";
import { daysOld } from "./freshness";
import { ask, pageRecords, SITE, TALK, toolPage, type Citation, type Proof, type Reply, type Setup } from "./shape";
import { checkedLabel, escapeRe, everyPart, sentencesOf } from "./text";

type Tool = (typeof tools)[number];

const QUOTES_PER_PAIR = 3;
/** William, Dec 19, 2026. It claims only what the code checked: tables are not read. */
const noConnection = (a: Tool, b: Tool) => `I didn't find a sentence about a connection between ${a.name} and ${b.name} in BAFA's records. Ask both vendors.`;
/** Said when a question also names something BAFA has no record of. */
export const ONLY_LISTED = "I can only check tools in BAFA's directory.";

/** Other names the records use for a tool. Not "LinkedIn": records mean the network, not Sales Navigator. */
const ALIASES: Record<string, string[]> = {
  "salesforce-financial-services-cloud": ["Salesforce"],
  "microsoft-copilot": ["Microsoft Copilot", "Copilot"],
  "orion-risk-intelligence": ["Risk Intelligence", "HiddenLevers"],
};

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

/** Built once: a pair would otherwise compile both tools' patterns several times. */
const NAMES = new Map(tools.map((t) => [t, namesTool(t)]));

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

const COMPARES = /\bcompared?\b|\bversus\b|\bvs\b|\balternative to\b|\bunlike\b|\binstead of\b|\bfits? better\b|\bsimpler\b|\binvested in\b/i;
const CONNECTS = /integrat|connect|\bsync|\bimport|\bexport|\bfeeds?\b|\barchiv|\bplugin\b|\bMCP\b|\bworks? (?:with|in|inside|alongside|on)\b|\bon top of\b|\bbuilt (?:natively )?in(?:to|side)\b|\bpart of\b|\bflow in\b|\bthrough\b|\bwrit(?:es?|ing)\b[^.;]*\binto\b/i;
const LIMITS = /\bno\b[^.;]*\b(?:integration|connection|sync)|\bnot (?:sync|integrate|connect|live|synced)\b|\bcoming soon\b|\bclosed beta\b|\bonly works? (?:in|with|inside)\b/i;
/** The directory's one custodian. It has no custodian category, and other records mention custody without being one. */
const CUSTODIANS = ["altruist"];
/** "Does not integrate with CRMs", "no planning-software integration": a limit on every tool of that category. */
const CATEGORY_LIMITS: Record<string, RegExp> = Object.fromEntries(
  Object.entries({ crm: "CRMs?", "financial-planning": "planning[- ](?:software|systems?|tools?)", "portfolio-analytics": "portfolio[- ](?:software|systems?|tools?)", custodian: "custodians?" }).map(([category, noun]) => [
    category,
    new RegExp(String.raw`\bnot (?:yet )?(?:integrate|sync|connect)\b[^.;:]*\b${noun}\b|\bno\b[^.;:]*\b${noun}\b[^.;:]*\b(?:integration|connection|sync)`, "i"),
  ]),
);
/** Limits first, so the cap never hides one; then sentences about a connection; then bare mentions. */
const rank = (q: string) => (LIMITS.test(q) ? 0 : CONNECTS.test(q) ? 1 : 2);

/** The sentences in `owner`'s two records that mention `other` or rule out its whole category, the most telling first. `alternatives` and `skipIf` only compare tools. */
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
  const byName = NAMES.get(other)!;
  const named = (q: string) => byName(q) || CATEGORY_LIMITS[other.category]?.test(q) || (CUSTODIANS.includes(other.slug) && CATEGORY_LIMITS.custodian.test(q));
  const opening = (q: string) => q.slice(0, 30);
  return units
    .filter((u) => named(u.quote) && (!COMPARES.test(u.quote) || CONNECTS.test(u.quote)) && pricesBacked(owner.slug, u.quote))
    // The pricing record often repeats the tool record's sentence.
    .filter((u, i, all) => all.findIndex((v) => opening(v.quote) === opening(u.quote)) === i)
    .sort((a, b) => rank(a.quote) - rank(b.quote));
}

/** The site's markdown as a reader sees it: "[text](url)" is its text, "[[slug]]" the tool's name. */
export const plain = (s: string): string => s.replace(/\[\[([^\]]+)\]\]/g, (_, slug) => toolBySlug[slug]?.name ?? slug).replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
export const pageOf = (r: Roundup): Citation => ({ label: r.title, url: `${SITE}${roundupHref(r)}` });

/** A connection verb and its preposition: not "custodian sync" or "its integrations page". */
const LINKS = /\b(?:integrates?|connects?|syncs?|writes?)\b(?: [\w,]+){0,5}? (?:with|to|into)\b|\bworks? (?:with|inside|alongside|on top of)\b/gi;
/** Every connection sentence on BAFA's ranking pages (prose and FAQ, not tables). A "$" figure there can be any tool's, so those stay out (L14). */
const PAGE_SENTENCES: Proof[] = roundups.flatMap((r) =>
  [
    r.shortAnswer,
    ...(r.takeaways ?? []),
    ...r.intro,
    ...r.methodology,
    ...r.picks.flatMap((p) => [p.why, p.watchOut]),
    ...(r.sections ?? []).flatMap((s) => s.blocks.flatMap((b) => ("items" in b ? b.items : "text" in b ? (b.text ?? []) : []))),
    ...r.pickByNeed.flatMap((n) => n.note ?? []),
    ...r.faq.map((f) => f.a),
  ]
    .flatMap((text) => sentencesOf(plain(text)))
    .filter((s) => !s.includes("$") && s.search(LINKS) >= 0)
    .map((quote) => ({ quote, recordId: `roundup:${r.slug}`, checked: r.updated.label, url: pageOf(r).url })),
);
/** "X only works inside Wealthbox" is a limit on X and every other CRM. */
function onlyInside(quote: string, x: Tool, other: Tool): boolean {
  const [before, after] = quote.split(/\bonly works? (?:in|with|inside)\b/i);
  const home = after === undefined || !NAMES.get(x)!(before) ? undefined : tools.find((t) => NAMES.get(t)!(after));
  return home !== undefined && home !== x && home !== other && home.category === other.category;
}
/** Ranking page sentences with one tool before a connection verb and the other after it, so "Jump and Zocks connect to Wealthbox" is never about Jump and Zocks. */
function pageQuotes(a: Tool, b: Tool): Proof[] {
  const [isA, isB] = [NAMES.get(a)!, NAMES.get(b)!];
  return PAGE_SENTENCES.filter(({ quote }) =>
    onlyInside(quote, a, b) || onlyInside(quote, b, a) || quote.split(/[;:]/).some((part) =>
      [...part.matchAll(LINKS)].some((m) => {
        const [before, after] = [part.slice(0, m.index), part.slice(m.index + m[0].length)];
        return isA(before) !== isB(before) && isA(after) !== isB(after) && isA(before) === isB(after);
      }),
    ),
  );
}

/** The most telling sentence on a ranked pick and the asker's own tool: a limit, then the pick's record, then a ranking page. */
export function bestLine(pick: Tool, own: Tool): Proof[] {
  const pages = pageQuotes(pick, own);
  return [...pages.filter((p) => onlyInside(p.quote, pick, own)), ...mentions(pick, own), ...pages].slice(0, 1);
}

const NO_LINK = /\bno\b[^.;:]*\b(?:integration|connection|sync)|\bnot (?:yet )?(?:sync|integrate|connect)\b|\bcoming soon\b/i;
/** The quote says `t` has no connection to `target`, or not yet, in every part of it that names `target` or its category. */
export function rulesOut(quote: string, t: Tool, target: Tool): boolean {
  if (onlyInside(quote, t, target) || CATEGORY_LIMITS[target.category]?.test(quote) || (CUSTODIANS.includes(target.slug) && CATEGORY_LIMITS.custodian.test(quote))) return true;
  return everyPart(quote, (part) => NAMES.get(target)!(part), NO_LINK);
}

/** How a quote is introduced in the one-block text. */
export const quoted = (p: Proof, owner?: Tool) =>
  p.recordId.startsWith("roundup:") || !owner ? `From BAFA's page "${sourceOf(p)[0].label}": "${p.quote}" (updated ${p.checked})` : `From BAFA's record of ${owner.name}: "${p.quote}" (checked ${p.checked})`;

/** One pair's quotes: limits, then the best from each tool's record, then the rest, then BAFA's ranking pages. */
function pairQuotes(a: Tool, b: Tool): Proof[] {
  const [fromA, fromB, pages] = [mentions(a, b), mentions(b, a), pageQuotes(a, b)];
  const all = [...[...fromA, ...fromB].sort((x, y) => rank(x.quote) - rank(y.quote)), ...pages];
  return [...new Set([...all.filter((p) => rank(p.quote) === 0), ...fromA.slice(0, 1), ...fromB.slice(0, 1), ...all])].slice(0, QUOTES_PER_PAIR);
}

/** The pricing or ranking page behind a quote, or nothing for a tool record (its BAFA page is cited anyway). */
export function sourceOf(p: Proof): Citation[] {
  const [kind, slug] = p.recordId.split(":");
  if (kind === "roundup") return roundups.filter((r) => r.slug === slug).map(pageOf);
  const x = kind === "pricing" ? extraFor(slug) : undefined;
  return x ? [{ label: x.sourceLabel ?? `${tools.find((t) => t.slug === slug)!.name}'s website`, url: p.url }] : [];
}

export const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")}, and ${xs.at(-1)}`);

/** A2's answer for two or three tools. Undefined with fewer than two different tools: there is no pair to look up. */
export function connect(asked: Tool[], opts: { today?: Date; unknownToo?: boolean } = {}): Reply | undefined {
  const start = performance.now();
  const distinct = [...new Set(asked)];
  if (distinct.length < 2) return undefined;
  const ts = distinct.slice(0, 3);
  const pairs = ts.flatMap((a, i) => ts.slice(i + 1).map((b) => ({ a, b, quotes: pairQuotes(a, b) })));
  const found = pairs.filter((p) => p.quotes.length > 0);
  const missing = pairs.filter((p) => p.quotes.length === 0);
  // One sentence can answer two pairs.
  const proof = pairs.flatMap((p) => p.quotes).filter((p, i, all) => all.findIndex((o) => o.recordId === p.recordId && o.quote === p.quote) === i);
  const owner = (p: Proof) => ts.find((t) => p.recordId.endsWith(`:${t.slug}`));
  const warnings = priceAge(proof.flatMap((p) => { const tool = owner(p); return tool ? [{ tool, quote: p.quote }] : []; }), opts.today ?? new Date());
  const lead = [
    ...(distinct.length > 3 ? ["I checked the first three tools you named."] : []),
    ...(opts.unknownToo ? [ONLY_LISTED] : []),
    ...(found.length > 0 ? [`Here's what BAFA's records say about ${list(found.map((p) => `${p.a.name} and ${p.b.name}`))}, quoted as written. Check with both vendors before you rely on it.`] : []),
    ...missing.map((p) => noConnection(p.a, p.b)),
  ].join(" ");
  const citations = [...ts.map(toolPage), ...proof.flatMap(sourceOf), ...(missing.length > 0 ? [TALK] : [])];
  return {
    kind: found.length > 0 ? "answer" : "not found",
    lead,
    text: [
      lead,
      ...proof.map((p) => quoted(p, owner(p))),
      ...warnings,
      ...(missing.length > 0 ? ["You can also talk it through on a free call:"] : []),
    ].join(" "),
    proof,
    warnings,
    next: ts.map((t) => ask(`What does ${t.name} cost?`)),
    citations: citations.filter((c, i) => citations.findIndex((o) => o.url === c.url) === i),
    recordIds: [...new Set([...pageRecords(ts), ...proof.map((p) => p.recordId)])],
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
