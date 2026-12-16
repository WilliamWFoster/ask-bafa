// READ-ONLY SNAPSHOT of bestaiforadvisors src/data/roundups/index.ts at origin/main 865f703, taken 2026-12-16.
// Do not edit. Re-run `npm run snapshot` to refresh.

// In-depth "best AI for ..." roundups. Order = the order on the /best/ hub.
// Relative imports inside this folder; other site data is imported read-only from @/data.
import { toolBySlug } from "@/data/tools";
import { categoryBySlug } from "@/data/categories";
import { segmentBySlug } from "@/data/segments";
import type { Roundup } from "./types";
import { roundup as meetingNotetakers } from "./meeting-notetakers";
import { roundup as crmWithAi } from "./crm-with-ai";
import { roundup as financialPlanningSoftware } from "./financial-planning-software";
import { roundup as clientCommunication } from "./client-communication";
import { roundup as prospecting } from "./prospecting";
import { roundup as investmentResearch } from "./investment-research";
import { roundup as videoSocialContent } from "./video-social-content";
import { roundup as generalAiAssistants } from "./general-ai-assistants";
import { roundup as taxPlanning } from "./tax-planning";
import { roundup as smallRias } from "./small-rias";
import { roundup as freeAiTools } from "./free-ai-tools";
import { roundup as aiToolsForAdvisors } from "./ai-tools-for-financial-advisors";
import { roundup as clientOnboarding } from "./client-onboarding";
import { roundup as portfolioRisk } from "./portfolio-risk";
import { roundup as aiComplianceTools } from "./ai-compliance-tools";

export type { Roundup, RoundupPick, RoundupCriterion, RoundupHost } from "./types";

export const roundups: Roundup[] = [
  aiToolsForAdvisors,
  meetingNotetakers,
  crmWithAi,
  clientOnboarding,
  portfolioRisk,
  aiComplianceTools,
  financialPlanningSoftware,
  clientCommunication,
  prospecting,
  investmentResearch,
  videoSocialContent,
  generalAiAssistants,
  taxPlanning,
  smallRias,
  freeAiTools,
];

export const roundupBySlug: Record<string, Roundup> = Object.fromEntries(roundups.map((r) => [r.slug, r]));

/** The roundup hosted on /best/<category>/, if any. */
export function roundupForCategory(slug: string): Roundup | undefined {
  return roundups.find((r) => r.host.kind === "category" && r.host.slug === slug);
}

/** The roundup hosted on /best-ai-tools-for/<segment>/, if any. */
export function roundupForSegment(slug: string): Roundup | undefined {
  return roundups.find((r) => r.host.kind === "segment" && r.host.slug === slug);
}

/** Roundups with their own page under /best/<slug>/. */
export const standaloneRoundups: Roundup[] = roundups.filter((r) => r.host.kind === "standalone");

/** The [slug] segment of a standalone roundup's path, e.g. "/best/free-ai-tools/" -> "free-ai-tools". */
export function standaloneSlug(r: Roundup): string {
  return r.host.kind === "standalone" ? r.host.path.replace(/^\/best\//, "").replace(/\/$/, "") : "";
}

/** Standalone roundup for a /best/<slug>/ URL, if any. */
export function standaloneRoundupBySlug(slug: string): Roundup | undefined {
  return standaloneRoundups.find((r) => standaloneSlug(r) === slug);
}

/** The URL a roundup renders on. */
export function roundupHref(r: Roundup): string {
  if (r.host.kind === "category") return `/best/${r.host.slug}/`;
  if (r.host.kind === "segment") return `/best-ai-tools-for/${r.host.slug}/`;
  return r.host.path;
}

// Build-time checks: fail the build loudly rather than render a broken roundup.
for (const r of roundups) {
  if (r.host.kind === "category" && !categoryBySlug[r.host.slug]) throw new Error(`Roundup ${r.slug}: unknown category host ${r.host.slug}`);
  if (r.host.kind === "segment" && !segmentBySlug[r.host.slug]) throw new Error(`Roundup ${r.slug}: unknown segment host ${r.host.slug}`);
  if (r.host.kind === "standalone") {
    const s = standaloneSlug(r);
    if (!/^\/best\/[a-z0-9-]+\/$/.test(r.host.path)) throw new Error(`Roundup ${r.slug}: standalone path must look like /best/<slug>/`);
    if (categoryBySlug[s]) throw new Error(`Roundup ${r.slug}: /best/${s}/ collides with a category page`);
  }
  for (const p of r.picks) {
    if (!toolBySlug[p.tool]) throw new Error(`Roundup ${r.slug}: unknown tool ${p.tool}`);
    for (const c of r.criteria) if (!(c.key in p.criteria)) throw new Error(`Roundup ${r.slug}: pick ${p.tool} is missing criterion ${c.key}`);
  }
  for (const n of r.pickByNeed) if (!toolBySlug[n.tool]) throw new Error(`Roundup ${r.slug}: unknown pick-by-need tool ${n.tool}`);
  if (r.host.kind === "segment") {
    // The segment page's own "Our picks" list stays; the roundup must start with it, in order.
    const seg = segmentBySlug[r.host.slug].picks.map((p: { tool: string }) => p.tool);
    const head = r.picks.slice(0, seg.length).map((p) => p.tool);
    if (seg.some((t: string, i: number) => head[i] !== t) || r.picks.length > seg.length + 3) throw new Error(`Roundup ${r.slug}: picks must start with the segment's picks in order (plus up to 3 more)`);
  }
}
if (new Set(roundups.map((r) => r.slug)).size !== roundups.length) throw new Error("Duplicate roundup slug");
