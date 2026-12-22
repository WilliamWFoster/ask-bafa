// READ-ONLY SNAPSHOT of bestaiforadvisors src/data/roundups/prospecting.ts at origin/main ade8cac, taken 2026-12-22.
// Do not edit. Re-run `npm run snapshot` to refresh.

import type { Roundup } from "./types";
import { UPDATED, METHOD_SOURCES, METHOD_LIMITS } from "./shared";

export const roundup: Roundup = {
  slug: "prospecting",
  topic: "AI prospecting and lead generation",
  host: { kind: "category", slug: "prospecting" },
  title: "Best AI prospecting and lead generation tools for advisors",
  description: "Five prospecting tools compared on where prospects come from, AI features, outreach, best fit and pricing model, including revenue-share pricing.",
  updated: { iso: "2026-11-30", label: "November 30, 2026" },
  takeaways: [
    "FINNY: $50 per advisor seat per month plus 20 bps a year on new assets from clients it sources, checked November 30, 2026 on finny.com/pricing.",
    "Catchlight: $2,500 a year for its small-firm plan (500 enriched profiles); Lead Portfolio Analysis $10,000 one-time, checked November 30, 2026 on catchlight.ai/pricing.",
    "LinkedIn Sales Navigator: Core $119.99/mo or $1,079.88/yr; Advanced $159.99/mo, checked November 30, 2026 on business.linkedin.com/sell/sales-navigator/compare-plans.",
    "Indyfin: Basic $99 and Pro $129 per user per month, checked November 30, 2026 on indyfin.com/pricing.",
    "FINTRX publishes no price, so ask for a quote.",
  ],
  shortAnswer:
    "FINNY is our top pick if you want AI to find new prospects and run personalized outreach for you, priced partly as a share of the assets it brings in. Catchlight fits firms that already have leads and referrals to prioritize, LinkedIn Sales Navigator is for researching prospects on LinkedIn, and Indyfin helps investors find you through reviews and matching. FINTRX is better for researching firms than finding individual clients.",
  intro: [
    "Prospecting tools split into three groups. Some find people for you, using data signals such as a job change or a retirement. Some help you work the leads and referrals you already have, by enriching and ranking them. And some put your profile where investors are looking. AI shows up in all three: ranking prospects, summarizing reviews and drafting outreach.",
    "Outreach is also where the rules bite. Messages to prospects are marketing communications, testimonials and reviews have their own requirements under the SEC Marketing Rule, and business social media may be supervised by your firm. Our [AI prospecting guide](/guides/ai-prospecting-for-financial-advisors/) covers the workflow and the rules in more depth; this page compares the tools.",
  ],
  methodology: [
    METHOD_SOURCES,
    METHOD_LIMITS,
    "How we ordered the picks: by how directly the tool helps an individual advisor find and reach new clients, with AI doing part of the work. FINNY comes first because it sources prospects, ranks them and drafts outreach. Catchlight follows for ranking leads you already have, then LinkedIn Sales Navigator for research on LinkedIn, then Indyfin for being found through reviews. FINTRX is last because the vendor's data suits asset managers, recruiters and firm research more than advisors looking for individual clients.",
  ],
  criteria: [
    { key: "source", label: "Where prospects come from", question: "Does it find new people, enrich your own list, or bring investors to you?", why: "The right tool depends on whether your bottleneck is finding names, choosing who to call or being found." },
    { key: "ai", label: "AI features", question: "What does the vendor say its AI does?", why: "Ranking and drafting save the most time, but drafted outreach still needs review." },
    { key: "outreach", label: "Outreach", question: "How does contact with the prospect happen?", why: "Automated outreach is marketing; your compliance team needs to see how it's reviewed and archived." },
    { key: "fit", label: "Best fit", question: "Who does the vendor build it for, and who should skip it?", why: "Several tools here serve recruiters or enterprises as much as individual advisors." },
    { key: "pricing", label: "Pricing model", question: "Is pricing published, and how is it structured?", why: "Flat fees, per-license pricing and revenue shares behave very differently as you grow. Exact prices are in the snapshot below." },
  ],
  picks: [
    {
      tool: "finny",
      bestFor: "AI-sourced prospects with automated, personalized outreach",
      why: "FINNY says its AI scans millions of households for money-in-motion signals such as a new home, a job change, an inheritance or a retirement, and ranks each match with an F-Score for likelihood to convert. Its agent drafts personalized messages, market updates and articles in your voice and runs multi-channel campaigns and follow-ups, which you can approve before they go out. It says it maintains an ongoing SOC 2 Type 2 examination program.",
      criteria: {
        source: "AI scans households for money-in-motion signals",
        ai: "F-Score ranks prospects; drafts messages and content in your voice",
        outreach: "Multi-channel campaigns and follow-ups, with optional approval",
        fit: "Advisors who want sourced prospects and automated outreach",
        pricing: "Published; per advisor seat plus a share of sourced assets",
      },
      watchOut: "Model the asset-based fee on a typical new client against your own fee, and have compliance review automated outreach and content. Ask how sourcing is attributed; FINNY uses custodial data. If you grow mainly by referral, an ongoing revenue share may not suit you.",
      sourceFields: ["tools.finny.details", "pricing.finny.highlights[0]", "pricing.finny.highlights[1]", "pricing.finny.highlights[2]", "pricing.finny.plans[0].note", "pricing.finny.notes[0]", "pricing.finny.considerations[0]", "pricing.finny.considerations[1]", "pricing.finny.considerations[2]", "pricing.finny.skipIf"],
    },
    {
      tool: "catchlight",
      bestFor: "Ranking the leads and referrals you already have",
      why: "Catchlight markets an organic growth platform for wealth management, insurance and banking that uses data on investable assets to help firms decide which prospects to prioritize. It enriches lead and client profiles and integrates with Salesforce. Its small-firm plan is sold annually, and a one-time lead portfolio analysis is aimed at much larger firms.",
      criteria: {
        source: "Your existing leads and referrals, enriched",
        ai: "Uses data on investable assets to prioritize prospects",
        outreach: "Not stated in our listing; Salesforce integration",
        fit: "Firms with a lead or referral list to prioritize",
        pricing: "Published; annual small-firm plan; one-time analysis for large firms",
      },
      watchOut: "If you don't have a list of leads or referrals yet, there's nothing for it to prioritize. Ask how data is sourced and refreshed, and check fit with your CRM.",
      sourceFields: ["tools.catchlight.details", "pricing.catchlight.highlights[0]", "pricing.catchlight.highlights[1]", "pricing.catchlight.highlights[2]", "pricing.catchlight.plans[1].note", "pricing.catchlight.considerations[0]", "pricing.catchlight.considerations[1]", "pricing.catchlight.considerations[2]", "pricing.catchlight.skipIf"],
    },
    {
      tool: "linkedin-sales-navigator",
      bestFor: "Researching prospects on LinkedIn",
      why: "LinkedIn describes Sales Navigator as its AI-powered prospecting tool: it helps you find the right people, build lead lists, track a pipeline and research prospects on LinkedIn, with 15+ sales integrations. For advisors whose clients are professionals, executives or business owners, it's the most direct way to research them where they already are.",
      criteria: {
        source: "LinkedIn members",
        ai: "Described by LinkedIn as AI-powered prospecting",
        outreach: "Lead lists and pipeline tracking on LinkedIn; 15+ sales integrations",
        fit: "Advisors whose prospects are active on LinkedIn",
        pricing: "Published; per license, monthly or annual",
      },
      watchOut: "Business social media activity may be subject to your firm's supervision policy, so archive LinkedIn messages if your policy requires it. If your clients don't use LinkedIn, skip it.",
      sourceFields: ["tools.linkedin-sales-navigator.details", "tools.linkedin-sales-navigator.oneLine", "pricing.linkedin-sales-navigator.highlights[0]", "pricing.linkedin-sales-navigator.highlights[1]", "pricing.linkedin-sales-navigator.highlights[2]", "pricing.linkedin-sales-navigator.considerations[0]", "pricing.linkedin-sales-navigator.considerations[2]", "pricing.linkedin-sales-navigator.skipIf"],
    },
    {
      tool: "indyfin",
      bestFor: "Being found through reviews and matching",
      why: "Indyfin helps people search for, review and connect with independent financial advisors through verified advisor profiles and matching, and it adds AI review summaries. It works the other way round from the tools above: instead of you finding prospects, investors looking for an advisor find you.",
      criteria: {
        source: "Investors searching for an advisor; matching",
        ai: "AI review summaries",
        outreach: "Inbound: verified profiles, reviews and matches",
        fit: "Independent advisors who want to be discovered",
        pricing: "Published; per user, billed monthly",
      },
      watchOut: "Client reviews can count as testimonials under the SEC Marketing Rule, so check its requirements with your compliance team before you start. Ask how matches are generated; if you already get enough referrals and don't want to manage reviews, skip it.",
      sourceFields: ["tools.indyfin.details", "pricing.indyfin.highlights[0]", "pricing.indyfin.highlights[1]", "pricing.indyfin.highlights[2]", "pricing.indyfin.considerations[0]", "pricing.indyfin.considerations[1]", "pricing.indyfin.considerations[2]", "pricing.indyfin.skipIf"],
    },
    {
      tool: "fintrx",
      bestFor: "Researching firms, recruiting and wholesaling",
      why: "FINTRX provides datasets on RIAs, broker-dealers and family offices, with contact and firm data. The vendor's data suits asset managers, recruiters and firms researching the advisor landscape more than advisors looking for individual clients, so it's here for completeness and for firms that recruit advisors or sell to other firms.",
      criteria: {
        source: "Datasets on RIAs, broker-dealers and family offices",
        ai: "Not described in our listing",
        outreach: "Contact and firm data for your own outreach",
        fit: "Asset managers, recruiters and wholesalers",
        pricing: "Not published (contact vendor)",
      },
      watchOut: "If you're looking for individual retail clients, this isn't the tool. Ask about seat and data export limits and how often the data updates.",
      sourceFields: ["tools.fintrx.details", "pricing.fintrx.notes[0]", "pricing.fintrx.highlights[0]", "pricing.fintrx.highlights[1]", "pricing.fintrx.highlights[2]", "pricing.fintrx.considerations[0]", "pricing.fintrx.considerations[1]", "pricing.fintrx.considerations[2]", "pricing.fintrx.skipIf"],
    },
  ],
  pickByNeed: [
    { need: "New prospects found for you, with outreach handled", tool: "finny", note: "Approve messages before they go out." },
    { need: "A ranked list from leads and referrals you have", tool: "catchlight", note: "Enriches profiles; Salesforce integration." },
    { need: "Research on business owners and executives", tool: "linkedin-sales-navigator", note: "Archive messages if your policy requires it." },
    { need: "Investors finding you through reviews", tool: "indyfin", note: "Check Marketing Rule testimonial requirements first." },
    { need: "Data on other advisory firms", tool: "fintrx", note: "For recruiting and wholesaling." },
    { need: "Prospect proposals from uploaded statements", tool: "kwanti", note: "Turns a prospect's statement into an analysis." },
    { need: "Visual discovery meetings with new prospects", tool: "asset-map", note: "One-page map of a prospect's finances." },
  ],
  faq: [
    { q: "How does FINNY's asset-based fee work?", a: "FINNY lists a per-advisor seat fee plus 20 bps a year on new assets from FINNY-sourced clients, billed quarterly while they stay. It says the fee applies only to new clients it sourced through outreach, never to your existing book, and stops when the client leaves. Model it against your own fee on a typical new client before signing." },
    { q: "Can AI write my prospecting messages?", a: "Several tools draft them, and FINNY says its agent writes messages and content in your voice that you can approve before they go out. Treat those drafts as marketing: have compliance review the templates and the process, keep a person in the approval loop, and make sure sent messages are archived." },
    { q: "Do online reviews of advisors raise compliance issues?", a: "They can. The SEC Marketing Rule defines a testimonial as a statement by a current client (or private fund investor) about their experience with the adviser or its supervised people, and it sets conditions for using testimonials in advertising. If you join a review platform such as Indyfin, check the requirements with your compliance team before you invite clients to leave reviews." },
    { q: "Does my LinkedIn activity need to be supervised?", a: "Business social media activity may be subject to your firm's supervision policy, and some firms require LinkedIn messages to be archived. Check your firm's policy before connecting Sales Navigator, and confirm how messages will be captured." },
    { q: "Where do prospecting tools get their data?", a: "Ask every vendor. Catchlight uses data on investable assets, and it's worth asking how that data is sourced and refreshed. FINNY says it scans households for money-in-motion signals and uses custodial data to attribute sourced assets. FINTRX's data covers firms rather than individuals; ask how often it updates." },
    { q: "Which tool helps if I already have referrals?", a: "Catchlight is built for firms that want to prioritize the leads and referrals they already have, and it enriches those profiles. If you don't have a list yet, a sourcing tool or a discovery platform will do more for you first." },
    { q: "What should I ask a prospecting vendor before signing?", a: "Ask how prospects or data are sourced and how often they're refreshed, whether leads are exclusive to you, how outreach is reviewed and archived, which CRM it connects to, and exactly what you pay as you grow, including any share of assets. Get the answers in writing and run them past your compliance team." },
  ],
  related: [
    { label: "AI prospecting for financial advisors (guide)", href: "/guides/ai-prospecting-for-financial-advisors/" },
    { label: "Prospecting tool pricing, plan by plan", href: "/pricing/category/prospecting/" },
    { label: "WealthFeed vs FINNY: flat annual plan vs revenue share", href: "/compare/wealthfeed-vs-finny/" },
    { label: "The SEC Marketing Rule and AI-written content", href: "/guides/sec-marketing-rule-ai-content/" },
    { label: "AI marketing tools for financial advisors", href: "/guides/ai-marketing-tools-for-financial-advisors/" },
    { label: "Best AI for social media", href: "/best-for/social-media/" },
    { label: "Best CRMs with AI", href: "/best/crm/" },
    { label: "Best AI for investment proposals", href: "/best-for/investment-proposals/" },
    { label: "Estimate the ROI of an AI tool", href: "/ai-roi-calculator/" },
  ],
  externalSources: [
    { label: "SEC: Investment Adviser Marketing, final rule (Release IA-5653)", url: "https://www.sec.gov/files/rules/final/2020/ia-5653.pdf" },
  ],
};
