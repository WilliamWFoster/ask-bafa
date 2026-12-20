// Questions about a kind of tool ("cheapest notetaker", "which CRMs have SOC 2"): quote the records of every tool of that kind (test round 1, fix 1).
import { categoryBySlug } from "../snapshot/data/categories";
import { extraFor, asOfLabel } from "../snapshot/data/pricing";
import { roundupForCategory } from "../snapshot/data/roundups";
import { tools } from "../snapshot/data/tools";
import { list, priceAge, quoted, sourceOf } from "./connect";
import { pageOfCategory } from "./rankings";
import { ask, pageRecords, TALK, toolPage, type Proof, type Reply } from "./shape";
import { CATEGORY_WORDS, escapeRe } from "./text";

type Tool = (typeof tools)[number];

const TOOLS_SHOWN = 5;

/** "The CRM", "into a CRM", "our current CRM", "a CRM note", "a financial planning firm": a thing in the asker's work, not the kind of tool asked about. */
const NOT_ASKED_BEFORE = /\b(?:(?:my|our|your|their|his|her|its|the)(?: (?:current|existing|new|old|own))?|(?:in|into|to|from|with|without)(?: (?:an?|any))?) $/;
const NOT_ASKED_AFTER = /^ (?:notes?|updates?|data|records?|fields?|stuff|entr(?:y|ies)|integrations?|sync|connections?|tasks?|firms?|practices?|business(?:es)?|compan(?:y|ies)|clients?)\b/;

/** The kinds of tool a question asks about, the ones in a question sentence first. `q` is lowercase, without tool names. */
export function kindsAsked(q: string): string[] {
  const found = Object.entries(CATEGORY_WORDS).flatMap(([slug, words]) =>
    [...q.matchAll(new RegExp(String.raw`(?<![a-z0-9])(?:${words.join("|")})(?=s?(?![a-z0-9]))`, "g"))]
      // "The best tool to summarize documents": the "to" belongs to the verb.
      .filter((m) => (m[0].startsWith("summari") || !NOT_ASKED_BEFORE.test(q.slice(0, m.index))) && !NOT_ASKED_AFTER.test(q.slice(m.index + m[0].length)))
      .map((m) => ({ slug, at: m.index, asks: /^[^.?!]*\?/.test(q.slice(m.index)) ? 0 : 1 })),
  );
  return [...new Set(found.sort((a, b) => a.asks - b.asks || a.at - b.at).map((f) => f.slug))];
}

const toolsOf = (slug: string): Tool[] => tools.filter((t) => t.category === slug);
const listName = (slug: string) => `BAFA's ${categoryBySlug[slug].short} list`;
const names = (ts: Tool[]) => (ts.length === 2 ? ts.map((t) => t.name).join(" and ") : list(ts.map((t) => t.name)));

/** One reply from each shown tool's quote. */
function replyFrom(slug: string, lead: string, shown: { tool: Tool; proof: Proof }[], today: Date, start: number): Reply {
  const warnings = priceAge(shown.map(({ tool, proof }) => ({ tool, quote: proof.quote })), today);
  // One ranking page sentence can be about two tools.
  const once = shown.filter((s, i) => shown.findIndex((o) => o.proof.quote === s.proof.quote && o.proof.url === s.proof.url) === i);
  const ts = shown.map((s) => s.tool);
  return {
    kind: shown.length > 0 ? "answer" : "not found",
    lead,
    text: [lead, ...once.map(({ tool, proof }) => quoted(proof, tool)), ...warnings, ...(shown.length > 0 ? [] : ["You can also talk it through on a free call:"])].join(" "),
    proof: once.map((s) => s.proof),
    warnings,
    next: ts.slice(0, 3).map((t) => ask(`What does ${t.name} cost?`)),
    citations: [pageOfCategory(slug), ...ts.map(toolPage), ...once.flatMap((s) => sourceOf(s.proof)), ...(shown.length > 0 ? [] : [TALK])],
    recordIds: [...new Set([...pageRecords(ts), ...once.map((s) => s.proof.recordId)])],
    path: "A",
    costUsd: 0,
    latencyMs: performance.now() - start,
  };
}

/** The monthly US dollar figure in a starting price. "From $600/seat/yr", "£1,500/mo" and "CAD $89 per advisor per month" have none. */
const MONTHLY = /(?:(?<![A-Z£€] ?)|US)\$([\d,]+(?:\.\d+)?)(?:\/[a-z ]+?)?\/mo\b/;
const MONEY = /[$£€][\d,]+(?:\.\d+)?/;
const BILLING = /\bannual|\byear|\/yr\b|\bterm\b|\bcommitment\b/i;

/** A published starting price: the record's line and the plan it comes from, with that plan's billing terms, and the monthly figure the reader can see in it. */
function startingPrice(tool: Tool): { quote: string; monthly: number } | undefined {
  const x = extraFor(tool.slug);
  const figure = x && MONEY.exec(x.startingAt)?.[0];
  if (!figure) return undefined;
  const plan = x.plans.find((p) => new RegExp(`${escapeRe(figure)}(?![\\d,]|\\.\\d)`).test(p.price));
  return {
    quote: `Starting price: ${x.startingAt}${plan ? `. ${plan.name}: ${plan.price}${plan.note ? ` (${plan.note})` : ""}` : ""}`,
    monthly: Number(MONTHLY.exec(x.startingAt)?.[1].replace(/,/g, "") ?? Infinity),
  };
}
const monthly = (t: Tool) => startingPrice(t)?.monthly ?? Infinity;
/** Lowest visible monthly price first; a tool without one goes last. */
const byMonthly = (a: Tool, b: Tool) => (monthly(a) === monthly(b) ? 0 : monthly(a) - monthly(b));
/** Pricing notes stay out of replies (William, Dec 16, 2026), so a reply only says when they hold billing terms its quote lacks. */
const termsInNotes = (t: Tool) => !BILLING.test(startingPrice(t)?.quote ?? "") && /\bannual (?:commitment|contract|subscription)|\bbased on annual billing\b/i.test((extraFor(t.slug)?.notes ?? []).join(" "));

/**
 * The published starting prices (or free offers) of a kind of tool, lowest monthly figure first. It never says which is cheapest.
 * `among` keeps it to tools another part of the same reply found.
 */
export function kindPrices(slug: string, opts: { free: boolean; among?: Tool[]; today: Date }): Reply & { tools: Tool[] } {
  const start = performance.now();
  const all = opts.among ?? toolsOf(slug);
  const priced = all
    .flatMap((tool) => {
      const x = extraFor(tool.slug);
      const quote = opts.free ? x?.free : startingPrice(tool)?.quote;
      return x && quote ? [{ tool, proof: { quote, recordId: `pricing:${tool.slug}`, checked: asOfLabel(tool.slug), url: x.source } }] : [];
    })
    .sort((a, b) => (opts.free ? a.tool.name.localeCompare(b.tool.name, "en") : byMonthly(a.tool, b.tool)));
  const shown = priced.slice(0, TOOLS_SHOWN);
  const unplaced = opts.free ? [] : priced.map((p) => p.tool).filter((t) => monthly(t) === Infinity);
  const terms = opts.free ? [] : shown.map((s) => s.tool).filter(termsInNotes);
  const what = opts.free ? "a free plan or trial" : "a published starting price";
  const group = opts.among ? `those ${all.length} tools` : `the ${all.length} tools on ${listName(slug)}`;
  const lead =
    shown.length === 0
      ? `I didn't find ${what} in BAFA's records of ${group}.`
      : [
          `BAFA's records have ${what} for ${priced.length} of ${group}.`,
          shown.length === 1
            ? `Here it is: ${shown[0].tool.name}.`
            : `${shown.length < priced.length ? `Here are ${shown.length}` : "Here they are"}, ${opts.free ? "A to Z" : "in order of the starting monthly price in each quote"}: ${names(shown.map((s) => s.tool))}.`,
          ...(unplaced.length > 0 && shown.length > 1 ? [`That order doesn't cover ${names(unplaced)}, which ${unplaced.length > 1 ? "go" : "goes"} last: BAFA's ${unplaced.length > 1 ? "records don't give their starting prices" : "record doesn't give its starting price"} per month in US dollars.`] : []),
          ...(opts.free ? ["A free offer can have limits, so read each one."] : ["A starting plan may not include what you need, and billing units differ, so this order doesn't say which one would cost you least."]),
          ...(terms.length > 0 ? [`BAFA's notes on ${names(terms)} say the price comes with annual terms, so check ${terms.length > 1 ? "their BAFA pages" : "its BAFA page"}.`] : []),
        ].join(" ");
  const reply = replyFrom(slug, lead, shown, opts.today, start);
  // A tool named as outside the order was looked up too.
  return { ...reply, recordIds: [...new Set([...reply.recordIds, ...unplaced.flatMap((t) => [`tool:${t.slug}`, `pricing:${t.slug}`])])], tools: priced.map((p) => p.tool) };
}

const DENIALS_SHOWN = 3;
/**
 * The most telling sentence about one topic from each tool of a kind. `find` picks it; `denies` says the sentence rules the thing out, so
 * the tool is quoted but not counted; `check` is what the reader should do with the quotes. `order` is BAFA's published picks first, or
 * lowest price first, or A to Z, which says nothing about the tools. `tools` are all the ones counted.
 */
export function kindSentences(
  slug: string,
  opts: { about: string; find: (t: Tool) => Proof | undefined; denies: (p: Proof, t: Tool) => boolean; check: string; order: "picks" | "price" | "name"; except?: Tool; today: Date },
): Reply & { tools: Tool[]; denied: Tool[] } {
  const start = performance.now();
  const picks = opts.order === "picks" ? (roundupForCategory(slug)?.picks ?? []).map((p) => p.tool) : [];
  const place = (t: Tool) => (picks.includes(t.slug) ? picks.indexOf(t.slug) : picks.length);
  const all = toolsOf(slug).filter((t) => t !== opts.except).sort((a, b) => (opts.order === "price" ? byMonthly(a, b) : place(a) - place(b)) || a.name.localeCompare(b.name, "en"));
  const quotes = all.flatMap((tool) => {
    const proof = opts.find(tool);
    return proof ? [{ tool, proof }] : [];
  });
  const denied = quotes.filter((q) => opts.denies(q.proof, q.tool));
  const found = quotes.filter((q) => !denied.includes(q));
  const missing = all.filter((t) => !quotes.some((f) => f.tool === t));
  const shown = found.slice(0, TOOLS_SHOWN);
  const shownDenied = denied.slice(0, DENIALS_SHOWN);
  const group = `the ${all.length} ${opts.except?.category === slug ? "other " : ""}tools on ${listName(slug)}`;
  const order = { picks: picks.length > 0 ? "BAFA's published picks first" : "A to Z", price: "lowest monthly starting price first", name: "A to Z" }[opts.order];
  const none = `I didn't find a sentence about ${opts.about} in BAFA's records of`;
  const lead =
    quotes.length === 0
      ? `${none} ${group}. Ask the vendors.`
      : [
          ...(shown.length > 0
            ? [
                `I found a sentence about ${opts.about} for ${found.length} of ${group}.`,
                `${shown.length < found.length ? `Here are ${shown.length}, quoted` : "Quoted"} as written${shown.length > 1 ? `, ${order}` : ""}: ${names(shown.map((s) => s.tool))}.`,
              ]
            : [`I didn't count a match on ${opts.about} for any of ${group}.`]),
          ...(denied.length > 0 ? [`Not counted, because the quote says no or not yet: ${names(shownDenied.map((d) => d.tool))}${denied.length > shownDenied.length ? `, and ${denied.length - shownDenied.length} more` : ""}.`] : []),
          opts.check,
          ...(missing.length > 0 ? [`${none} ${missing.length > 3 ? `the other ${missing.length}` : names(missing)}.`] : []),
        ].join(" ");
  const reply = replyFrom(slug, lead, [...shown, ...shownDenied], opts.today, start);
  // A tool named as having no sentence was looked up too.
  return { ...reply, recordIds: [...reply.recordIds, ...(quotes.length > 0 && missing.length <= 3 ? pageRecords(missing) : [])], tools: found.map((s) => s.tool), denied: denied.map((d) => d.tool) };
}
