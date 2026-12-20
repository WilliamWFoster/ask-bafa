// Questions about a kind of tool ("cheapest notetaker", "which CRMs have SOC 2"): quote the records of every tool of that kind (test round 1, fix 1).
import { categoryBySlug } from "../snapshot/data/categories";
import { extraFor, asOfLabel } from "../snapshot/data/pricing";
import { roundupForCategory } from "../snapshot/data/roundups";
import { tools } from "../snapshot/data/tools";
import { list, priceAge, quoted, sourceOf } from "./connect";
import { pageOfCategory } from "./rankings";
import { ask, pageRecords, TALK, toolPage, type Proof, type Reply } from "./shape";
import { CATEGORY_WORDS } from "./text";

type Tool = (typeof tools)[number];

const TOOLS_SHOWN = 5;

/** "The CRM", "into a CRM", "our current CRM", "a CRM note", "a financial planning firm": a thing in the asker's work, not the kind of tool asked about. */
const NOT_ASKED_BEFORE = /\b(?:(?:my|our|your|their|his|her|its|the)(?: (?:current|existing|new|old|own))?|(?:in|into|to|from|with|without)(?: (?:an?|any))?) $/;
const NOT_ASKED_AFTER = /^ (?:notes?|updates?|data|records?|fields?|stuff|entr(?:y|ies)|integrations?|sync|connections?|tasks?|firms?|practices?|business(?:es)?|compan(?:y|ies)|clients?)\b/;

/** The kinds of tool a question asks about, the ones in a question sentence first. `q` is lowercase, without tool names. */
export function kindsAsked(q: string): string[] {
  const found = Object.entries(CATEGORY_WORDS).flatMap(([slug, words]) =>
    [...q.matchAll(new RegExp(String.raw`(?<![a-z0-9])(?:${words.join("|")})(?=s?(?![a-z0-9]))`, "g"))]
      .filter((m) => !NOT_ASKED_BEFORE.test(q.slice(0, m.index)) && !NOT_ASKED_AFTER.test(q.slice(m.index + m[0].length)))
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

/**
 * The published starting prices (or free offers) of a kind of tool, lowest monthly figure first. It never says which is cheapest.
 * `among` keeps it to tools another part of the same reply quotes.
 */
export function kindPrices(slug: string, opts: { free: boolean; among?: Tool[]; today: Date }): Reply {
  const start = performance.now();
  const all = opts.among ?? toolsOf(slug);
  const priced = all
    .flatMap((tool) => {
      const x = extraFor(tool.slug);
      const quote = opts.free ? x?.free : x && /\d/.test(x.startingAt) ? `Starting price: ${x.startingAt}` : undefined;
      return x && quote ? [{ tool, from: x.fromMonthly ?? Infinity, proof: { quote, recordId: `pricing:${tool.slug}`, checked: asOfLabel(tool.slug), url: x.source } }] : [];
    })
    .sort((a, b) => (a.from === b.from ? 0 : a.from - b.from));
  const shown = priced.slice(0, TOOLS_SHOWN);
  const what = opts.free ? "a free plan or trial" : "a published starting price";
  const group = opts.among ? "these tools" : `the ${all.length} tools on ${listName(slug)}`;
  const lead =
    shown.length === 0
      ? `I didn't find ${what} in BAFA's records of ${group}.`
      : [
          `BAFA's records have ${what} for ${priced.length} of ${group}.`,
          `${shown.length < priced.length ? `Here are ${shown.length}` : "Here they are"}, in order of lowest ${opts.free ? "paid " : ""}monthly price where the record has one: ${names(shown.map((s) => s.tool))}.`,
          "Plans and billing units differ, so this order doesn't say which one would cost you least.",
        ].join(" ");
  return replyFrom(slug, lead, shown, opts.today, start);
}

/**
 * The most telling sentence about one topic from each tool of a kind. `find` picks it; `check` is what the reader should do with the quotes.
 * `ranked` puts BAFA's published picks first; otherwise A to Z, so the order says nothing about the tools.
 */
export function kindSentences(slug: string, opts: { about: string; find: (t: Tool) => Proof | undefined; check: string; ranked: boolean; except?: Tool; today: Date }): Reply & { tools: Tool[] } {
  const start = performance.now();
  const picks = opts.ranked ? (roundupForCategory(slug)?.picks ?? []).map((p) => p.tool) : [];
  const place = (t: Tool) => (picks.includes(t.slug) ? picks.indexOf(t.slug) : picks.length);
  const all = toolsOf(slug).filter((t) => t !== opts.except).sort((a, b) => place(a) - place(b) || a.name.localeCompare(b.name, "en"));
  const found = all.flatMap((tool) => {
    const proof = opts.find(tool);
    return proof ? [{ tool, proof }] : [];
  });
  const missing = all.filter((t) => !found.some((f) => f.tool === t));
  const shown = found.slice(0, TOOLS_SHOWN);
  const group = `the ${all.length} ${opts.except?.category === slug ? "other " : ""}tools on ${listName(slug)}`;
  const lead =
    shown.length === 0
      ? `I didn't find a sentence about ${opts.about} in BAFA's records of ${group}. Ask the vendors.`
      : [
          `I found a sentence about ${opts.about} for ${found.length} of ${group}.`,
          `${shown.length < found.length ? `Here are ${shown.length}, quoted` : "Quoted"} as written${shown.length > 1 ? (picks.length > 0 ? ", BAFA's published picks first" : ", A to Z") : ""}: ${names(shown.map((s) => s.tool))}. ${opts.check}`,
          ...(missing.length > 0 ? [`I didn't find a sentence about ${opts.about} in BAFA's records of ${missing.length > 3 ? `the other ${missing.length}` : names(missing)}.`] : []),
        ].join(" ");
  const reply = replyFrom(slug, lead, shown, opts.today, start);
  // A tool named as having no sentence was looked up too.
  return { ...reply, recordIds: [...reply.recordIds, ...(shown.length > 0 && missing.length <= 3 ? pageRecords(missing) : [])], tools: shown.map((s) => s.tool) };
}
