// READ-ONLY SNAPSHOT of bestaiforadvisors src/data/consolidation.ts at origin/main 9d3b557, taken 2026-12-19.
// Do not edit. Re-run `npm run snapshot` to refresh.

/**
 * Core-update response, item 1 (approved by William, Dec 15, 2026): a 10-tool consolidation pilot.
 *
 * Each tool had three near-duplicate pages (/tools/, /reviews/, /pricing/; they shared 25 to 60% of
 * their text). For these 10 tools we keep the one page Google already prefers (most Search Console
 * impressions, web, all countries, Oct 1 to Dec 13, 2026) and 301 the other two to it. The survivor
 * page also shows the sections only the merged pages had (see extraSections).
 *
 * Every internal link, the sitemap, the static params and vercel.json's redirects read this map
 * (tests/consolidation.test.ts keeps them in step). Keep this file free of data imports.
 */
export type ToolPageKind = "tools" | "reviews" | "pricing";

export const consolidated: Record<string, ToolPageKind> = {
  vise: "reviews", // impressions tools 19 / reviews 695 / pricing 18
  "salesforce-financial-services-cloud": "tools", // 164 / 73 / 72
  emoney: "tools", // 69 / 49 / 45
  conquest: "tools", // 62 / 52 / 31
  "advisor-websites": "reviews", // 59 / 78 / 1
  addepar: "reviews", // 59 / 73 / 5
  fmg: "reviews", // 0 / 128 / 8
  zocks: "pricing", // 19 / 46 / 66
  "wealth-com": "tools", // 57 / 21 / 39
  rightcapital: "tools", // 68 / 40 / 0
};

const KINDS: ToolPageKind[] = ["tools", "reviews", "pricing"];

/** Where the merged page's content sits on the survivor (see ConsolidatedSections). */
const ANCHOR: Record<ToolPageKind, string> = { pricing: "#plans", reviews: "#review", tools: "" };

/**
 * The path to link to for a tool's tools, reviews or pricing page. For a consolidated tool that is
 * the survivor, with an anchor to the section that holds the merged page's content.
 */
export function toolHref(kind: ToolPageKind, slug: string): string {
  const keep = consolidated[slug];
  if (!keep || keep === kind) return `/${kind}/${slug}/`;
  return `/${keep}/${slug}/${ANCHOR[kind]}`;
}

/** Whether /<kind>/<slug>/ is still built as its own page. */
export function isBuilt(kind: ToolPageKind, slug: string): boolean {
  const keep = consolidated[slug];
  return !keep || keep === kind;
}

/** 301s for every merged URL, with and without the trailing slash, straight to the survivor. */
export function consolidationRedirects(): { source: string; destination: string; statusCode: 301 }[] {
  return Object.entries(consolidated).flatMap(([slug, keep]) =>
    KINDS.filter((k) => k !== keep).flatMap((k) => [
      { source: `/${k}/${slug}/`, destination: `/${keep}/${slug}/`, statusCode: 301 as const },
      { source: `/${k}/${slug}`, destination: `/${keep}/${slug}/`, statusCode: 301 as const },
    ]),
  );
}

/**
 * Sections a survivor adds so nothing useful from the merged pages is lost:
 * "plans" (plan table, pricing notes, what drives the bill) from /pricing/;
 * "review" (key capabilities, good fit / skip it, what to check) from /reviews/;
 * "details" (what it does) from /tools/ when the survivor doesn't already show it.
 */
export type ExtraSection = "plans" | "review" | "details";
export function extraSections(kind: ToolPageKind, slug: string): ExtraSection[] {
  if (consolidated[slug] !== kind) return [];
  if (kind === "tools") return ["plans", "review"];
  if (kind === "reviews") return ["plans"];
  return ["details", "review"];
}
