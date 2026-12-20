// READ-ONLY SNAPSHOT of bestaiforadvisors src/data/roundups/crm-with-ai.ts at origin/main 37799be, taken 2026-12-20.
// Do not edit. Re-run `npm run snapshot` to refresh.

import type { Roundup } from "./types";
import { METHOD_SOURCES, METHOD_LIMITS } from "./shared";

// Rubric version for CRM pick order.
// v1 (live, published): Wealthbox, FinTurk, Slant, Practifi, then Redtail, Salesforce, Advyzon.
// v2 (approved follow-up only): Wealthbox, Slant, FinTurk, Practifi, then the same remaining three.
// Flip this constant to "v2" to swap FinTurk and Slant and use the v2 short answer / methodology line.
export const CRM_RUBRIC: "v1" | "v2" = "v2";

const CRM_AI_NATIVE_LINE = {
  v1: "AI-native CRMs follow, since they offer the most built-in AI but ask you to migrate: FinTurk, then Slant. They tie on fit, and FinTurk publishes clearer compliance details (SOC 2 Type II on its own site).",
  v2: "AI-native CRMs follow, since they offer the most built-in AI but ask you to migrate: Slant, then FinTurk. They tie on fit; Slant includes the notetaker in its one published price, and FinTurk publishes clearer compliance details (SOC 2 Type II on its own site).",
} as const;

const CRM_SHORT_ANSWER = {
  v1: "Wealthbox is our top pick for most independent RIAs: an advisor-built CRM from $65 per user per month, with AI Agents on every plan and a native AI Notetaker add-on ($49 per user per month). FinTurk is the pick if you want AI built into the CRM itself, with Finn drafting changes you approve (from $90 per user per month billed annually). Slant is next among AI-native CRMs, with the notetaker, AI chat and workflows in one published price ($150 per user per month billed annually). Practifi suits growing RIAs that want structured workflows, and its Sentir CRM is AI-native ($195 per user per month launch pricing through December 31, 2026). Redtail remains the most widely used advisor CRM (42.53% market share in the 2026 T3/Inside Information survey) and added built-in AI features on its Growth plan in September 2026.",
  v2: "Wealthbox is our top AI CRM pick for most independent RIAs: from $65 per user per month, with AI Agents built in and a $49 AI Notetaker add-on (prices checked November 25, 2026). Slant ($150, billed annually) and FinTurk (from $90, billed annually) build AI into the CRM itself. Practifi Sentir is $195 launch pricing through December 31, 2026.",
} as const;

function orderCrmPicks<T extends { tool: string }>(picks: T[]): T[] {
  if (CRM_RUBRIC !== "v2") return picks;
  const iFin = picks.findIndex((p) => p.tool === "finturk");
  const iSlant = picks.findIndex((p) => p.tool === "slant");
  if (iFin < 0 || iSlant < 0) return picks;
  const next = picks.slice();
  const tmp = next[iFin];
  next[iFin] = next[iSlant];
  next[iSlant] = tmp;
  return next;
}

export const roundup: Roundup = {
  slug: "crm-with-ai",
  topic: "CRMs with AI features",
  host: { kind: "category", slug: "crm" },
  title: "Best CRMs with AI for financial advisors",
  description: "Best AI CRMs for RIAs: Wealthbox, FinTurk, Slant, Practifi Sentir, Redtail, Salesforce and Advyzon compared on built-in AI, notetakers, approvals and Nov 2026 prices.",
  updated: { iso: "2026-12-17", label: "December 17, 2026" },
  shortAnswer: CRM_SHORT_ANSWER[CRM_RUBRIC],
  takeaways: [
    "Prices checked on vendor pricing pages on November 25, 2026: Wealthbox $65, $85 or $119 per user/mo (up from $59, $75 and $99 in October); FinTurk Pro $90 or Max $135 per user/mo billed annually ($99 or $149 quarterly); Slant $150 per user/mo billed annually (or $180 paid monthly on an annual agreement, as of November 15); Practifi Naya from $135 and Sentir $195 per user/mo; Redtail from $39 per user/mo billed yearly (AI features on the $59 Growth plan). Salesforce Financial Services Cloud from $325 per user/mo billed annually (checked November 25, 2026).",
    "Redtail remains the most widely used advisor CRM (42.53% market share in the 2026 T3/Inside Information survey). Redtail says its built-in AI features, added in September 2026, are on the Growth plan only: $59 per user per month billed yearly or $65 monthly (price checked November 25, 2026).",
    "An AI CRM does three different jobs: find information, draft something, and change a record. Test each separately, and watch the approval step before anything changes.",
    "You don't have to migrate to get AI. Many RIAs keep their CRM and add a notetaker that writes into it; migrate only when the CRM itself is the bottleneck.",
    "Run the AI demo from an assistant's login, not just the admin's, so you see what permissions the AI respects.",
  ],
  intro: [
    "The CRM is the system every other advisor tool writes into, so \"AI in the CRM\" means two different things. Some CRMs now build AI in directly: assistants that draft tasks and emails, native meeting notetakers and automations you approve. Others stay a clean system of record and let specialist AI tools, such as [[jump]], [[greminders]] or [[yourstake]], sync notes and tasks into them.",
    "Both approaches work. The right one depends on how much you want to change at once. Moving CRMs is a real project, so we weigh what the vendor says is built in against how easily a typical independent firm can get it running, and we say where our listing doesn't describe any AI at all.",
  ],
  methodology: [
    METHOD_SOURCES,
    METHOD_LIMITS,
    "How we ordered the picks: This page uses our published nine-criterion rubric (v2, November 15, 2026; see our [methodology](/methodology/)). CRMs built for advisors with AI features described on the vendor's own site still come first, now scored on the published weights (fit, integration depth, compliance, what the AI does, setup ease, total cost, independent evidence, switching, and durability). " + CRM_AI_NATIVE_LINE[CRM_RUBRIC] + " FinTurk's own integrations page says it has no direct custodian integrations and that portfolio and account data arrives through Orion, which is why it trails Slant on integration depth. Redtail ranked after them when its listing described no built-in AI. It added five AI features in September 2026, available on the Growth plan only and subject to broker-dealer approval at affiliated firms, and we're re-reviewing its position against these same criteria. Salesforce Financial Services Cloud and Advyzon come last for this topic: one usually needs implementation help, and the other now promotes AI built into its platform but publishes no pricing or plan details to compare.",
  ],
  criteria: [
    { key: "ai", label: "Built-in AI", question: "What AI does the vendor say is built into the CRM?", why: "Built-in AI saves switching between apps, but only if it does jobs you'd otherwise do by hand." },
    { key: "notes", label: "Meeting notes", question: "Is there a native or add-on AI notetaker, or do you bring your own?", why: "Meeting notes are the biggest source of CRM data entry for most advisors." },
    { key: "workflows", label: "Workflows", question: "Which advisor workflows and add-ons does it list?", why: "Account openings, reviews, texting and archiving are where a CRM saves or costs staff time." },
    { key: "fit", label: "Firm-size fit", question: "Who is it built for, and who should skip it?", why: "A CRM sized wrong costs more in setup and admin time than its license." },
    { key: "pricing", label: "Pricing model", question: "Is pricing published, and how is it structured?", why: "Per-user pricing, minimums and introductory rates change the real cost. Exact prices are in the snapshot below." },
  ],
  picks: orderCrmPicks([
    {
      tool: "wealthbox",
      bestFor: "Most independent advisors who want an easy CRM with AI",
      why: "Wealthbox is a CRM built for advisors with a single view of each client, task and workflow tracking, integrations with common advisor tools and built-in AI features; Wealthbox's pricing page lists AI Agents (ready-made, or describe your own) on every plan. It also sells a native [[wealthbox-ai-notetaker]] add-on, so meeting notes and tasks are captured in the same system. Plans are published per user, which makes it easy to price before a demo.",
      criteria: {
        ai: "Built-in AI features; AI Agents on every plan",
        notes: "Native AI Notetaker add-on, $49/user/month",
        workflows: "Task and workflow tracking; integrations with common advisor tools",
        fit: "Advisors who want a modern, easy CRM; not an enterprise platform",
        pricing: "Published; per user, three plans plus add-on",
      },
      watchOut: "Prices rose since October (Basic is now $65), the AI Notetaker and Vault add-ons cost extra, and opportunity pipelines and broadcast email vary by plan. Check integrations with your custodian and planning software, and skip it if you need a heavily customizable enterprise platform.",
      sourceFields: ["tools.wealthbox.details", "pricing.wealthbox.highlights[0]", "pricing.wealthbox.highlights[1]", "pricing.wealthbox.highlights[2]", "pricing.wealthbox.plans[3]", "pricing.wealthbox.considerations[0]", "pricing.wealthbox.considerations[1]", "pricing.wealthbox.considerations[2]", "pricing.wealthbox.skipIf"],
    },
    {
      tool: "finturk",
      bestFor: "AI built into the CRM rather than bolted on",
      why: "FinTurk is an AI-native CRM for advisors. Its assistant, Finn, can draft tasks, automations and changes that take effect only after you approve them, and it includes a native AI meeting notetaker, reports and dashboards, a visual automation builder, and model portfolios with drift monitoring and CashSweep. FinBox, announced October 21, 2026, brings a Microsoft 365 or Gmail inbox into the CRM and drafts replies from client account information; it's rolling out in early access.",
      criteria: {
        ai: "Finn drafts tasks, automations and changes for your approval; FinBox AI inbox (early access)",
        notes: "Native AI meeting notetaker",
        workflows: "Visual automation builder; model portfolios, drift monitoring and CashSweep",
        fit: "RIAs that want AI built in; migration done by FinTurk's team",
        pricing: "Published; per user, annual or quarterly; tiers differ by AI credits and service",
      },
      watchOut: "FinBox is in early access, so confirm it's available for your firm, and check how AI-drafted emails are archived for recordkeeping. On the Pro plan, estimate your AI credit use or compare with Max.",
      sourceFields: ["tools.finturk.details", "pricing.finturk.highlights[0]", "pricing.finturk.highlights[1]", "pricing.finturk.highlights[2]", "pricing.finturk.notes[0]", "pricing.finturk.notes[2]", "pricing.finturk.considerations[0]", "pricing.finturk.considerations[1]", "pricing.finturk.considerations[2]"],
    },
    {
      tool: "slant",
      bestFor: "An AI-native CRM with the notetaker, chat and workflows in one price",
      why: "Slant builds the AI into the CRM instead of selling it as an add-on. Every seat includes a meeting notetaker that writes summaries and tasks onto the household, Book Chat for questions across your whole book, workflows and intake forms. It lists direct feeds from 10 custodians, and it publishes one price: $150 per user per month billed annually, or $180 paid monthly on an annual agreement (checked November 15, 2026).",
      criteria: {
        ai: "Notetaker, Book/Client/Meeting chat, nudges, MCP",
        notes: "Native AI notetaker included, with consent, transcript-only and retention controls",
        workflows: "Workflows, email and SMS sequences, branded intake forms, PDF filler to DocuSign",
        fit: "Small and mid-size firms ready to migrate; launched August 2025",
        pricing: "Published; one plan, annual contract; $150 billed annually or $180 monthly",
      },
      watchOut: "Slant is newer than the incumbents (launched August 2025), and its own pages don't say whether its SOC 2 report is Type I or Type II. Ask how emails sent from Slant reach your archive. Its integrations page lists no Orion or planning software.",
      sourceFields: ["tools.slant.details", "pricing.slant.highlights[0]", "pricing.slant.highlights[1]", "pricing.slant.highlights[2]", "pricing.slant.plans[0]", "pricing.slant.notes[0]", "pricing.slant.considerations[0]", "pricing.slant.considerations[1]", "pricing.slant.considerations[2]", "pricing.slant.skipIf"],
    },
    {
      tool: "practifi",
      bestFor: "Growing RIAs that want structured workflows",
      why: "Practifi offers two CRMs for RIAs and wealth firms: Naya, which is configurable and comes with pre-built workflows for account openings and annual reviews, and Sentir, an AI-native CRM that includes a native AI notetaker and AI agents. It frames its products around where a firm is in its AI adoption, which helps if part of your team is ready for AI and part isn't.",
      criteria: {
        ai: "Sentir is AI-native, with AI agents included",
        notes: "Native AI notetaker included in Sentir",
        workflows: "Pre-built account-opening and annual-review workflows (Naya)",
        fit: "Growing RIAs; not the lowest-cost option for a solo advisor",
        pricing: "Published; per user; Naya tiered by firm size, Sentir at launch pricing",
      },
      watchOut: "Sentir's price is launch pricing through December 31, 2026, and Naya pricing is tiered, so get a quote for your size. Ask about data migration from your current CRM.",
      sourceFields: ["tools.practifi.details", "pricing.practifi.highlights[0]", "pricing.practifi.highlights[1]", "pricing.practifi.highlights[2]", "pricing.practifi.considerations[0]", "pricing.practifi.considerations[1]", "pricing.practifi.considerations[2]", "pricing.practifi.skipIf"],
    },
    {
      tool: "redtail",
      bestFor: "A widely used advisor CRM that AI tools plug into",
      why: "Redtail is a long-standing advisor CRM, part of Orion since 2022, with hundreds of integrations and add-ons for compliant texting (Speak), document imaging and email archiving. Since September 2026 its Growth plan includes five AI features powered by Orion's Denali (Review Prep, Workflow Builder, Smart Search, Redtail Assistant and Contact Import), which work only on data inside Redtail and are subject to broker-dealer approval. Several AI tools in our directory also sync to it, including the GRworks notetaker, YourStake's Meeting Assistant and Income Lab's planning software.",
      criteria: {
        ai: "Denali AI features on Growth (Review Prep, Workflow Builder, Smart Search, Assistant, Contact Import); BD approval required where affiliated",
        notes: "Through integrations such as GRworks and YourStake",
        workflows: "Compliant texting (Speak), imaging and email archiving on Growth",
        fit: "Advisor-specific CRM; Launch plan caps at 5 users",
        pricing: "Published; per user, billed yearly or monthly",
      },
      watchOut: "The Launch plan caps you at 5 users, and texting, imaging and the AI features require Growth; broker-dealer-affiliated advisors need home-office approval for the AI features and Speak. If you use Orion, ask about bundling; if you want portfolio reporting built in, an all-in-one platform fits better.",
      sourceFields: ["tools.redtail.details", "tools.redtail.oneLine", "pricing.redtail.highlights[0]", "pricing.redtail.highlights[1]", "pricing.redtail.considerations[0]", "pricing.redtail.considerations[1]", "pricing.redtail.considerations[2]", "pricing.redtail.skipIf", "tools.greminders.details", "tools.yourstake.details", "tools.income-lab.details"],
    },
    {
      tool: "salesforce-financial-services-cloud",
      bestFor: "Larger firms that want to customize everything",
      why: "Salesforce's financial services offering combines CRM, data and AI for banks, insurers and wealth firms, with Slack, financial goals and plans, segmentation and outreach tools; advanced editions add automation and security. It's the most customizable option here, and the most likely to need an implementation partner.",
      criteria: {
        ai: "CRM, data and AI platform for financial services",
        notes: "Not stated in our listing",
        workflows: "Financial goals and plans, segmentation and outreach; automation on advanced editions",
        fit: "Larger firms; typically needs implementation help",
        pricing: "Published; per user, billed annually; partner fees extra",
      },
      watchOut: "Implementation partners add cost beyond license fees, and you'll need admin time to maintain customizations. Pick Sales or Service editions based on how you'll use it; small teams that want a CRM working out of the box should look higher on this list.",
      sourceFields: ["tools.salesforce-financial-services-cloud.details", "pricing.salesforce-financial-services-cloud.highlights[0]", "pricing.salesforce-financial-services-cloud.highlights[1]", "pricing.salesforce-financial-services-cloud.highlights[2]", "pricing.salesforce-financial-services-cloud.considerations[0]", "pricing.salesforce-financial-services-cloud.considerations[1]", "pricing.salesforce-financial-services-cloud.considerations[2]", "pricing.salesforce-financial-services-cloud.skipIf"],
    },
    {
      tool: "advyzon",
      bestFor: "Replacing several tools with one system",
      why: "Advyzon promotes one platform, one code base and one data model for running an advisory firm, with CRM, reporting and more in a single system that aims to replace several separate tools. Advyzon now says advisor-trained AI (Advyzon AI) is built into that platform, but it publishes no pricing or feature-by-plan details, so it's here mainly for firms whose goal is consolidation.",
      criteria: {
        ai: "Advyzon AI built into the platform, per Advyzon; plan details not published",
        notes: "Not stated in our listing",
        workflows: "CRM, reporting and more on one code base and data model",
        fit: "Firms consolidating several tools into one",
        pricing: "Not published (contact vendor)",
      },
      watchOut: "Advyzon publishes no prices. Ask which modules are in a base quote, compare it against your current combined software spend, and ask about data conversion help.",
      sourceFields: ["tools.advyzon.details", "pricing.advyzon.notes[0]", "pricing.advyzon.highlights[0]", "pricing.advyzon.highlights[1]", "pricing.advyzon.highlights[2]", "pricing.advyzon.considerations[0]", "pricing.advyzon.considerations[1]", "pricing.advyzon.considerations[2]"],
    },
  ]),
  sections: [
    {
      id: "crm-pricing", h2: "AI CRM pricing compared",
      blocks: [
        { type: "table", caption: "Published CRM prices, read from each vendor's pricing page on the date shown. Not a quote.", head: ["CRM", "Published price", "AI included or extra", "Source"], rows: [
          ["Wealthbox", "Basic $65, Pro $85, Premier $119 per user/month; Enterprise custom", "AI Agents on every plan; AI Notetaker +$49 and Vault +$29 per user/month", "[wealthbox.com/pricing](https://www.wealthbox.com/pricing/) (Nov 25, 2026)"],
          ["FinTurk", "Pro $90, Max $135 per user/month billed annually ($99 or $149 quarterly); Enterprise custom", "Pro includes $10/user/month in AI credits; Max and Enterprise unlimited AI under fair use", "[finturk.com/pricing](https://www.finturk.com/pricing) (Nov 25, 2026)"],
          ["Slant", "$150 per user/month billed annually (or $180 paid monthly on an annual agreement, as of Nov 15)", "Notetaker, Book Chat, workflows and intake forms included in the one plan", "[slant.app/pricing](https://www.slant.app/pricing) (Nov 25, 2026; $180 monthly as of Nov 15)"],
          ["Practifi", "Naya from $135 per user/month; Sentir $195 per user/month", "Sentir is AI-native (notetaker included); launch pricing until December 31, 2026. Sentir and Naya share the same infrastructure and compliance controls, and data carries forward if you switch", "[practifi.com/pricing](https://www.practifi.com/pricing/) (Nov 25, 2026)"],
          ["Redtail", "Launch $39 per user/month billed yearly ($45 monthly, 5-user max); Growth $59 ($65 monthly)", "Five Denali AI features included on Growth only, subject to broker-dealer approval", "[redtailtechnology.com/pricing](https://redtailtechnology.com/pricing) (Nov 25, 2026)"],
          ["Salesforce Financial Services Cloud", "Sales Core $325, Sales Advanced $500, Sales Max $700 per user/month billed annually", "Core includes flex credits for AI and Agentforce; Sales Advanced ($500) adds Archive, Backup & Recovery and Security Center; implementation partners usually extra", "[salesforce.com pricing](https://www.salesforce.com/financial-services/pricing/) (Nov 25, 2026)"],
          ["Advyzon", "Not published", "Advyzon AI built into the platform; ask what's in a base quote", "[advyzon.com](https://www.advyzon.com/) (Nov 25, 2026)"],
        ] },
        { type: "table", caption: "Illustrative 5-user license cost (Year 1 vs 3-year total on published annual rates checked November 25, 2026). License math only; external notetakers, extra AI usage, archiving add-ons and partner implementation are separate.", head: ["CRM & plan (5 users)", "Year 1 license", "3-year license total", "Migration & extra costs to ask about"], rows: [
          ["Wealthbox Pro ($85/user/mo)", "$5,100", "$15,300", "CRM migration assistance included; AI Notetaker +$49/user/mo ($8,040/yr or $24,120 over 3 years combined); Vault +$29/user/mo"],
          ["Slant ($150/user/mo annual)", "$9,000", "$27,000", "Notetaker, Book Chat and workflows included; Redtail/Wealthbox migration workflows and CSV upload included"],
          ["FinTurk Pro ($90/user/mo annual)", "$5,400", "$16,200", "Notetaker and team-handled migration included; Pro caps AI credits at $10/user/mo (Max $135/user/mo = $8,100/yr or $24,300 over 3 years for unlimited fair-use AI)"],
          ["Practifi Sentir ($195/user/mo)", "$11,700", "$35,100 (at launch rate)", "Notetaker included; $195 is launch pricing until Dec 31, 2026 so ask for year-2/3 renewal rate; Naya starts at $135/user/mo ($8,100/yr floor, tiered by firm size)"],
          ["Redtail Growth ($59/user/mo annual)", "$3,540", "$10,620", "Complimentary database conversions included; standalone AI meeting notetaker extra"],
          ["Salesforce FSC Sales Core ($325/user/mo annual)", "$19,500", "$58,500", "Implementation partner, MuleSoft/external integrations and external notetaker extra; Sales Advanced ($500/user/mo = $30,000/yr or $90,000 over 3 years) adds Archive and Security Center"],
          ["Advyzon", "Not published", "Not published", "Quote-only all-in-one platform; ask what migration, reporting and AI modules are in the base quote"],
        ] },
      ],
    },
    {
      id: "find-draft-change", h2: "Find, draft, change: the three jobs an AI CRM does",
      blocks: [
        { type: "p", text: "Before you switch CRMs for AI, try three tasks on one sample client record. They carry very different risks." },
        { type: "table", caption: "Three AI CRM jobs and what to check in a demo", head: ["Job", "Example", "What to check"], rows: [
          ["Find", "\"What did the Lee household decide about the next review?\"", "Does the answer link to the note it came from, with a date? If two notes conflict, which did it use?"],
          ["Draft", "A follow-up email or a task from the last meeting", "Can you edit before saving or sending? Is a sent AI-drafted email captured by your archive?"],
          ["Change", "Create a task for an assistant, or update a field", "Is there an approval screen showing household, person, due date and the proposed change? Is the change logged and reversible?"],
        ] },
        { type: "p", text: "FinTurk says Finn asks for approval before it changes a client record, and Wealthbox describes an AI Assistant that can find and summarize workspace information and take certain actions with your approval. Ask any vendor to show the approval screen and the edit history in a sandbox, then try an ambiguous instruction, such as two contacts who share a last name, and see whether it asks which one you mean." },
      ],
    },
    {
      id: "permissions", h2: "Permissions, records and client data",
      blocks: [
        { type: "ul", items: [
          "**Run the demo from an assistant's login.** Ask the CRM search and the AI the same question from an advisor's and an assistant's login, and check that the AI respects the same permissions.",
          "**Recordkeeping.** AI-drafted client emails and meeting notes may be records under [SEC Rule 204-2](https://www.ecfr.gov/current/title-17/chapter-II/part-275/section-275.204-2) or FINRA rules. Ask how they reach your archive before you turn the feature on.",
          "**Vendor oversight.** Under amended [Regulation S-P (17 CFR 248.30)](https://www.ecfr.gov/current/title-17/chapter-II/part-248/subpart-A/section-248.30), smaller SEC-registered advisers had a June 3, 2026 compliance date for written service-provider oversight (including 72-hour breach notice); add your CRM's AI features and their model providers to that review.",
        ] },
        { type: "table", caption: "What each CRM's pricing page says about records, migration and security, checked November 25, 2026. \"Not on pricing page\" is a demo question, not a missing feature.", head: ["CRM", "Archiving", "Audit trail or change log", "Data import / migration", "Export or portability", "Security attestation"], rows: [
          ["Wealthbox", "Compliant Note Archiving", "Not on pricing page", "CRM Migration Assistance", "Data Portability; Admin Export Restrictions and SFTP account reports and backups on Enterprise", "SOC 2 Type II-certified"],
          ["Redtail", "Redtail Email auto-archives every client email; compliant note entry & archiving; Speak texting archived", "Audit Trails (Redtail Imaging)", "Complimentary Database Conversions", "Activity and custom export", "Not on pricing page"],
          ["Practifi", "Not on pricing page", "Compliance, security and governance controls built in (Sentir)", "Configuration, workflows and data carry forward between Naya and Sentir", "Not on pricing page", "Not on pricing page"],
          ["FinTurk", "Not on pricing page", "Complete audit trails, built for regulatory recordkeeping (per pricing page)", "Onboarding and migration included, handled by FinTurk's team", "Not on pricing page", "SOC 2 Type II compliant; individual database per firm"],
          ["Slant", "Not on pricing page", "Not on pricing page", "Direct migration workflows from Redtail and Wealthbox; CSV upload", "Not on pricing page", "Not on pricing page"],
          ["Salesforce Financial Services Cloud", "Archive, Backup & Recovery on Sales/Service Advanced ($500) and Max ($700)", "Not on pricing page", "Not on pricing page (implementation partners usually extra)", "Not on pricing page", "Security Center on Sales/Service Advanced ($500) and Max ($700)"],
          ["Advyzon", "No pricing page", "No pricing page", "No pricing page", "No pricing page", "No pricing page"],
        ] },
        { type: "p", text: "This is general information, not compliance or legal advice. See our [AI vendor due diligence questions](/guides/ai-vendor-due-diligence-for-advisors/) for a fuller list." },
      ],
    },
  ],
  pickByNeed: [
    { need: "An easy advisor CRM with AI features", tool: "wealthbox", note: "AI Agents on every plan plus a native AI Notetaker add-on." },
    { need: "An assistant that drafts tasks and automations for approval", tool: "finturk", note: "Finn; changes take effect only after you approve them." },
    { need: "The notetaker, AI chat and workflows in one published CRM price", tool: "slant", note: "$150 billed annually, or $180 monthly on an annual agreement." },
    { need: "Pre-built account-opening and review workflows", tool: "practifi", note: "Naya, or the AI-native Sentir." },
    { need: "Compliant texting inside the CRM", tool: "redtail", note: "Speak and the Denali AI features, on the Growth plan." },
    { need: "Heavy customization across a large firm", tool: "salesforce-financial-services-cloud", note: "Budget for an implementation partner." },
    { need: "CRM and reporting in one system", tool: "advyzon", note: "One code base and data model." },
    { need: "AI notes for the CRM you already have", tool: "greminders", note: "Syncs to Redtail, Wealthbox and Salesforce." },
  ],
  faq: [
    { q: "What is the best AI CRM for RIAs in 2026?", a: "For most independent RIAs we'd start with Wealthbox (from $65 per user per month, AI Agents on every plan, optional AI Notetaker). If you want the AI built into the CRM, compare Slant (notetaker, chat and workflows in one $150 billed-annually price) and FinTurk (approval step for every change, from $90 billed annually). Growing firms that want structured workflows should look at Practifi, whose Sentir CRM is AI-native. Larger firms that want to customize everything look at Salesforce Financial Services Cloud." },
    { q: "Should we switch CRMs to get AI, or add AI to our current CRM?", a: "Add AI first if the problem is meeting notes and follow-ups: a notetaker such as Jump, Zocks or GRworks can write notes and tasks into Redtail, Wealthbox or Salesforce. Switch when the problem is the CRM itself, for example staff can't see who owns the next step across the firm. Before a migration, move one fake household (two contacts, an old note, an attachment, an open task and a custom field) all the way through and check it." },
    { q: "Do I need a CRM with AI built in, or can I add AI later?", a: "You can do either. Many firms keep their CRM and add an AI notetaker that writes into it, such as GRworks, which syncs to Redtail, Wealthbox and Salesforce. Switching to an AI-native CRM such as FinTurk, Slant or Practifi Sentir makes sense when you're ready to migrate anyway." },
    { q: "What does an AI assistant inside a CRM actually do?", a: "It varies by vendor. FinTurk says its assistant, Finn, drafts tasks, automations and changes that only take effect after you approve them, and its FinBox inbox drafts replies from client account information. Slant includes Book Chat across your book plus a native meeting notetaker. Wealthbox describes built-in AI features plus an AI Notetaker add-on. Ask each vendor to show the AI working on your kind of data in the demo." },
    { q: "How hard is it to switch advisor CRMs?", a: "It's a project, so plan for it. FinTurk says migration is included and done by its team; with Practifi and Advyzon, ask about data migration or conversion help; Salesforce typically involves an implementation partner. Before you sign, confirm you can export your data if you ever leave." },
    { q: "Are AI-drafted emails sent from a CRM archived?", a: "Don't assume so. Client communications may be subject to recordkeeping and review rules, so ask how AI-drafted emails are captured by your archive. FinTurk lists this as a check for its FinBox inbox, and the same question applies to any CRM that drafts or sends email." },
    { q: "How long must an RIA keep CRM notes and emails?", a: "Under SEC Rule 204-2 (17 CFR 275.204-2), most required adviser records, including written communications covered by paragraph (a)(7), must be maintained for not less than five years from the end of the fiscal year of the last entry, the first two years in an appropriate office. Electronic records must be safeguarded from loss, alteration or destruction, with a separately stored duplicate copy." },
    { q: "Which CRM fits a solo advisor or a small team?", a: "Wealthbox and Redtail both publish per-user plans aimed at advisors, and Redtail's Launch plan is capped at 5 users. Practifi says its pricing is tiered by firm size and isn't the lowest-cost choice for a solo advisor, and Salesforce is built for larger firms that can support implementation." },
    { q: "Should I worry about launch pricing or price changes?", a: "Plan for prices to change. Between our October 26 and November 9, 2026 checks, Wealthbox raised its plans from $59, $75 and $99 to $65, $85 and $119 per user per month. Practifi's Sentir is on launch pricing through December 31, 2026. FinTurk now says its Max and Enterprise plans include unlimited AI usage under fair-use terms. Get the price for your seat count in writing and ask what happens at renewal." },
  ],
  related: [
    { label: "Wealthbox vs Redtail (2026): pricing, AI and which to pick", href: "/blog/wealthbox-vs-redtail/" },
    { label: "Best AI tools for financial advisors (all jobs)", href: "/best/ai-tools-for-financial-advisors/" },
    { label: "Best AI client onboarding tools", href: "/best/client-onboarding/" },
    { label: "How to get AI meeting notes into your CRM (checklist)", href: "/blog/ai-notetaker-crm-integration-checklist/" },
    { label: "Best AI client onboarding tools for advisors", href: "/blog/best-ai-client-onboarding-tools-financial-advisors/" },
    { label: "Nevis vs Jump", href: "/compare/nevis-vs-jump/" },
    { label: "Advisor360° vs Nevis", href: "/compare/advisor360-vs-nevis/" },
    { label: "Best CRM for financial advisors (guide)", href: "/guides/best-crm-for-financial-advisors/" },
    { label: "CRM pricing, plan by plan", href: "/pricing/category/crm/" },
    { label: "Best AI meeting notetakers", href: "/best/meeting-notes/" },
    { label: "AI vendor due diligence questions", href: "/guides/ai-vendor-due-diligence-for-advisors/" },
    { label: "Best AI tools for RIAs", href: "/best-ai-tools-for/rias/" },
    { label: "Running client review meetings with AI", href: "/guides/ai-client-review-meeting-workflow/" },
    { label: "Find the right tool for your practice", href: "/tool-finder/" },
    { label: "Estimate the ROI of an AI tool", href: "/ai-roi-calculator/" },
  ],  externalSources: [
    { label: "Wealthbox pricing (checked November 25, 2026)", url: "https://www.wealthbox.com/pricing/" },
    { label: "Wealthbox AI Notetaker", url: "https://www.wealthbox.com/products/ai-notetaker/" },
    { label: "FinTurk pricing (checked November 25, 2026)", url: "https://www.finturk.com/pricing" },
    { label: "Slant pricing (checked November 25, 2026)", url: "https://www.slant.app/pricing" },
    { label: "Practifi pricing (checked November 25, 2026)", url: "https://www.practifi.com/pricing/" },
    { label: "Redtail pricing (checked November 25, 2026)", url: "https://redtailtechnology.com/pricing" },
    { label: "Redtail's new AI features, powered by Denali (September 9, 2026)", url: "https://redtailtechnology.com/blog/redtails-new-ai-features" },
    { label: "T3/Inside Information Software Survey 2026 (PDF)", url: "https://t3technologyhub.com/wp-content/uploads/2026/03/2026-T3_Inside-Information-Software-Survey.pdf" },
    { label: "Salesforce Financial Services Cloud pricing (checked November 25, 2026)", url: "https://www.salesforce.com/financial-services/pricing/" },
    { label: "Advyzon (checked November 25, 2026)", url: "https://www.advyzon.com/" },
    { label: "SEC Rule 204-2, books and records (checked November 25, 2026)", url: "https://www.ecfr.gov/current/title-17/chapter-II/part-275/section-275.204-2" },
    { label: "SEC Regulation S-P (17 CFR 248.30, checked November 25, 2026)", url: "https://www.ecfr.gov/current/title-17/chapter-II/part-248/subpart-A/section-248.30" },
    { label: "SEC Compliance Outreach on Regulation S-P for Small Firms (June 3, 2026 date)", url: "https://www.sec.gov/newsroom/meetings-events/compliance-outreach-regulation-s-p-small-firms" },
  ],
};
