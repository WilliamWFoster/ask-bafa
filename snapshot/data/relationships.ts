// READ-ONLY SNAPSHOT of bestaiforadvisors src/data/relationships.ts at origin/main 9d3b557, taken 2026-12-19.
// Do not edit. Re-run `npm run snapshot` to refresh.

import { site } from "@/config/site";
import { toolBySlug } from "@/data/tools";

/** Date the Relationships and disclosures section on /methodology/ last changed. */
export const RELATIONSHIPS_UPDATED = { iso: "2026-12-13", label: "December 13, 2026" };

export const RELATIONSHIPS_PATH = "/methodology/#relationships";

/** The ranking in which Koyfin is #2, used in the short disclosure. */
export const KOYFIN_RANKING_PATH = "/best/portfolio-analytics/";
export const KOYFIN_RANKING_NAME = "#2 in our portfolio analytics and proposals ranking";

/**
 * Full Koyfin disclosure for the tool and review pages. Plain FTC-style wording.
 * Do not call the outbound link an affiliate link; we have not joined the program.
 */
export const KOYFIN_DISCLOSURE =
  "Disclosure: Koyfin gave our founder free Advisor Pro access from November 16 to November 30, 2026. That access has ended. We ranked Koyfin #2 on November 15, 2026, before the access began, and it did not affect that ranking. Koyfin has offered an affiliate program, which we have not joined.";

/** Short note for Visit-button placement and for comparison or best-of pages. */
export const KOYFIN_SHORT_DISCLOSURE =
  "Disclosure: Koyfin gave our founder free Advisor Pro access from November 16 to November 30, 2026 (now ended). We ranked Koyfin #2 in our portfolio analytics and proposals ranking before that access began, and it did not affect the ranking.";

/** Tool slugs with a live affiliate URL in site.affiliateLinks. */
export function liveAffiliateSlugs(): string[] {
  return Object.entries(site.affiliateLinks)
    .filter(([, url]) => typeof url === "string" && url.length > 0)
    .map(([slug]) => slug);
}

/** Display name for a tool slug, falling back to the slug if it is not in the directory. */
export function affiliateDisplayName(slug: string): string {
  return toolBySlug[slug]?.name ?? slug;
}
