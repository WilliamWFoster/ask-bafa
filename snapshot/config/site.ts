// READ-ONLY SNAPSHOT of bestaiforadvisors src/config/site.ts at origin/main a6e1d1e, taken 2026-12-16.
// Do not edit. Re-run `npm run snapshot` to refresh.

/**
 * SINGLE SOURCE OF TRUTH for brand, domain, monetization and newsletter settings.
 * Rename the site, swap the domain, or plug in real affiliate/beehiiv URLs here.
 */
export const site = {
  // --- Brand (swap freely, e.g. "SmartWealthDaily" / "https://smartwealthdaily.com") ---
  name: "Best AI for Advisors",
  shortName: "Best AI for Advisors",
  domain: "bestaiforadvisors.com",
  // Canonical base URL: the custom domain (bestaiforadvisors.vercel.app 308-redirects here).
  // NEXT_PUBLIC_SITE_URL can override it for local/preview builds.
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://bestaiforadvisors.com",
  tagline: "AI tools for financial advisors, sorted by the job you need done",
  audience: "financial advisors and wealth managers",
  audienceShort: "advisors",
  contactEmail: "bestaiforadvisors@gmail.com",
  sponsorEmail: "bestaiforadvisors@gmail.com",
  // Byline used on blog posts and in Article structured data.
  author: { name: "William Foster", jobTitle: "Founder", path: "/about/" },
  // Founder's personal LinkedIn (verified in Wills Brain, Career OS). Used on /about/ and in Person sameAs.
  authorLinkedinUrl: "https://www.linkedin.com/in/williamwfoster/",
  authorImage: { src: "/about/william-foster-600.webp", width: 600, height: 800 },
  xHandle: "@BestAIAdvisors",
  xUrl: "https://x.com/BestAIAdvisors",
  // BAFA's own profiles, used in Organization sameAs. Add a profile here only once it is live.
  youtubeUrl: "https://www.youtube.com/@BestAIforAdvisors",
  tiktokUrl: "https://www.tiktok.com/@bestaiforadvisors",
  // Shared scheduling URL for /talk/ (via bookingFor()). A real https URL
  // ships; leave "" to fall back to mailto so no placeholder href ships.
  // Optional per-audience overrides can be filled later if you create two event types.
  bookingUrl: "https://calendly.com/bestaiforadvisors/intro",
  advisorBookingUrl: "",
  vendorBookingUrl: "",
  // Length of the shared intro-call event, used in /talk/ button labels.
  bookingDurationMinutes: 20,
  // Date tool information was last checked against vendor websites.
  lastVerified: "2026-10-21",
  lastVerifiedLabel: "October 21, 2026",

  // --- Legal pages (/privacy/, /terms/, /affiliate-disclosure/) ---
  // `updated` is the date each document last changed; it is shown on the page and used as the
  // sitemap lastmod. Bump it only when the text of that document changes.
  legal: {
    operator: "William Foster",
    entity: "a sole proprietorship based in Florida, United States",
    governingLaw: "Florida",
    venue: "Volusia County, Florida",
    privacyUpdated: { iso: "2026-12-13", label: "December 13, 2026" },
    termsUpdated: { iso: "2026-11-27", label: "November 27, 2026" },
    affiliateUpdated: { iso: "2026-11-18", label: "November 18, 2026" },
  },

  // --- Newsletter (beehiiv) ---
  newsletter: {
    name: "Best AI for Advisors Weekly",
    // beehiiv publication (pub_1ebb4a1c-1acc-464b-aed6-8b384ca6c10a).
    // On-site forms open this page in a new tab (beehiiv does not prefill ?email=, so the
    // form copies the address to the clipboard for a one-paste confirm).
    // To switch every form to beehiiv's official iframe embed, create a subscribe form in
    // beehiiv (Grow > Subscribe Forms) and paste its embed id (the UUID in
    // https://embeds.beehiiv.com/<id>) below. Leave "" to use the native form.
    beehiivEmbedId: "",
    beehiivPublicationUrl: "https://bestaiforadvisors.beehiiv.com/",
    beehiivSubscribeUrl: "https://bestaiforadvisors.beehiiv.com/subscribe",
    valueLine: "Every Friday, the newest AI tools for advisors, in 3 minutes.",
    blurb:
      "New AI tools for advisors, what changed, and practical ways to use them. One email every Friday. Unsubscribe anytime.",
  },

  // --- Sponsored placements (shown with a clear "Sponsored" label) ---
  // Set `active: true` and fill in details when a sponsor signs.
  sponsorSlots: {
    homeFeatured: [
      { id: "home-1", active: false, name: "", url: "", blurb: "" },
      { id: "home-2", active: false, name: "", url: "", blurb: "" },
      { id: "home-3", active: false, name: "", url: "", blurb: "" },
    ],
    // per-category sponsored card (below the picks), keyed by category slug
    category: {} as Record<string, { name: string; url: string; blurb: string }>,
    newsletter: { active: false, name: "", url: "" },
  },

  // Date the ad rate card on /advertise/ last changed (Nov 15, 2026 revenue-plan lineup, commit 7b08467;
  // the $49 newsletter rate itself dates from Oct 22, 2026). Bump only when a rate changes.
  adRatesUpdated: { iso: "2026-11-15", label: "November 15, 2026" },

  // Live ad products (Nov 15, 2026 revenue plan). Category Sponsor and newsletter only.
  // Retired offers (featured listing, category top slot, founding bundle, logo bar,
  // sponsored comparison) are listed in retiredStripeLinks below so William can turn
  // those Payment Links off in Stripe. Do not re-offer them here.
  sponsorPackages: [
    {
      name: "Category Sponsor",
      price: "$149/month",
      description:
        "A labeled Sponsored card below the independent picks on one category page, plus a one-line sponsor note at the top. Month to month. Sponsors can't change listings, order or copy.",
      includes: [
        "Labeled Sponsored card below the picks on one category page",
        "One-line sponsor note at the top of that page",
        "Exclusive: one sponsor per category",
        "Month to month, cancel anytime",
      ],
    },
    {
      name: "Newsletter sponsor",
      price: "$49/issue",
      description: "The single sponsor slot in one issue of the Friday newsletter, with a logo, 50-80 words and one link. Launch rate; it rises as the list grows.",
      includes: ["One sponsor per issue", "Copy written by you or with us", "Clearly labeled as sponsored"],
    },
  ],

  // --- Standalone ad products shown on /advertise (in addition to the tiers above) ---
  adProducts: {
    newsletterSponsorship: { name: "Newsletter sponsorship", price: "$49", unit: "per issue" },
  },

  // --- Stripe Payment Links for the live offer only ---
  // Paste a https://buy.stripe.com/... URL here and every matching "buy" button on
  // /advertise switches from a prefilled email to that payment link. No other code changes.
  stripeLinks: {
    newsletterIssue: "https://buy.stripe.com/cNi14o2jh4aDaXm7uFcAo05", // $49 one-time Newsletter Sponsorship (one issue)
    categorySponsorship: "https://buy.stripe.com/6oU4gAga736z8Pe7uFcAo04", // $149/mo Category Sponsor
  } as Record<string, string>,

  // --- Site-wide sponsor logo bar (OFF by default) ---
  // Set enabled: true and add up to 5 paying sponsors to show a labeled "Sponsored" logo row
  // above the footer on every page. `logo` is a path in /public (e.g. "/sponsors/acme.png")
  // or an https URL; leave it "" to show the name as text.
  logoBar: {
    enabled: false, // Logo-bar product is retired; keep the renderer inert.
    maxSponsors: 5,
    sponsors: [] as { name: string; url: string; logo: string }[],
  },

  // --- Demo-request leads ---
  // "Get a demo" and "Claim your listing" forms post to Web3Forms (free plan, 250 a month).
  // The access key is public by design and delivers to bestaiforadvisors@gmail.com.
  // Replaced FormSubmit in December 2026: its activation link and a test submission both timed out.
  // Requests are not shared automatically; we forward each one to the vendor by hand, free (no paid introductions).
  leads: {
    endpoint: "https://api.web3forms.com/submit",
    // Web3Forms form ID (same value as its public access key), sent as access_key in the JSON body. The /submit/<key> URL form returned 500 on Dec 13, 2026.
    formId: "6cbebae1-70c9-47c0-8efd-6071501db6d2",
    inbox: "bestaiforadvisors@gmail.com",
  },

  // --- Sponsorship products (all OFF by default; flip `active` when a sponsor pays) ---
  sponsorship: {
    // One-line "this page has a sponsor" note + labeled Sponsored card below the picks.
    categorySponsors: {
      "meeting-notes": { active: false, sponsor: "", url: "", tagline: "" },
    } as Record<string, { active: boolean; sponsor: string; url: string; tagline: string }>,
    // Retired product type kept so any leftover entry still gets an FTC label if present. Not sold.
    sponsoredPages: {} as Record<string, { active: boolean; sponsor: string }>,
    products: {
      categorySponsorship: { name: "Category Sponsor", price: "$149/month", term: "monthly" },
    },
  },

  // --- Affiliate links ---
  // Keyed by tool slug. Leave as "" to link directly to the vendor's website.
  // When you join a program, paste the tracking URL here; links get rel="sponsored nofollow".
  affiliateLinks: {
    chatgpt: "",
    claude: "",
    jump: "",
    zocks: "",
    zeplyn: "",
    finmate: "",
    wealthbox: "",
    rightcapital: "",
    holistiplan: "",
    "fp-alpha": "",
    canva: "",
    buffer: "",
    descript: "",
    "klap": "https://klap.app?via=william-foster",
    "opus-clip": "https://opus.pro/?via=williamr8",
    grammarly: "",
    fathom: "",
    otter: "",
  } as Record<string, string>,
} as const;

export type Site = typeof site;

/** Public alias for the shared scheduling URL placeholder in `site.bookingUrl`. */
export const BOOKING_URL = site.bookingUrl;

function isHttpsBookingUrl(url: string): boolean {
  return url.startsWith("https://");
}

/** Booking href for /talk/. Uses a real https scheduling URL when set, otherwise mailto. */
export function bookingFor(kind: "advisor" | "vendor"): { href: string; scheduled: boolean } {
  const raw = (kind === "advisor" ? site.advisorBookingUrl : site.vendorBookingUrl) || site.bookingUrl;
  if (isHttpsBookingUrl(raw)) return { href: raw, scheduled: true };
  const subject = kind === "advisor" ? "Talk with me (advisor)" : "Talk with me (vendor)";
  return { href: `mailto:${site.contactEmail}?subject=${encodeURIComponent(subject)}`, scheduled: false };
}


/**
 * Stripe Payment Links for products we no longer sell. Listed so William can deactivate
 * them in the Stripe Dashboard. Do not wire these back into stripeLinks or buyHref.
 * We do not change Stripe from this repo.
 */
export const retiredStripeLinks = {
  founding: "https://buy.stripe.com/28EfZi3nl7mP6H6dT3cAo00", // $99/mo Founding Sponsor
  featured: "https://buy.stripe.com/bJe00k9LJaz14yYeX7cAo01", // $39/mo Featured Listing
  categoryTop: "https://buy.stripe.com/7sYeVee1ZePhd5ug1bcAo02", // $59/mo Category Top Slot
  logoBar: "https://buy.stripe.com/dRmeVe2jhfTl5D22alcAo03", // $99/mo Site-wide Logo Bar
  sponsoredComparison: "https://buy.stripe.com/00weVe2jh8qT4yYdT3cAo06", // $199 one-time Sponsored Comparison
} as const;


/**
 * "Buy" link for an ad product: the Stripe Payment Link from site.stripeLinks when set,
 * otherwise a mailto to the sponsor inbox with a prefilled subject and body.
 */
export function buyHref(key: string, subject: string, body = "Tool or company name:\nWebsite:\nPreferred start date:\n"): { href: string; stripe: boolean } {
  const link = site.stripeLinks[key];
  if (link) return { href: link, stripe: true };
  return { href: `mailto:${site.sponsorEmail}?subject=${encodeURIComponent(`${subject}: ${site.name}`)}&body=${encodeURIComponent(body)}`, stripe: false };
}

/** rel attribute for outbound links: affiliate and sponsored links are never followed. */
export const relFor = (paid: boolean) => (paid ? "sponsored nofollow noopener" : "noopener");

/** Outbound link for a tool: affiliate URL if configured, otherwise the vendor site. */
export function outboundUrl(slug: string, website: string): { href: string; affiliate: boolean } {
  const aff = site.affiliateLinks[slug];
  return aff ? { href: aff, affiliate: true } : { href: website, affiliate: false };
}
