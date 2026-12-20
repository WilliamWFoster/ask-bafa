// READ-ONLY SNAPSHOT of bestaiforadvisors src/data/pricing.ts at origin/main 37799be, taken 2026-12-20.
// Do not edit. Re-run `npm run snapshot` to refresh.

// Pricing and review notes per tool, captured from each vendor's own pricing page (source URL)
// on PRICING_AS_OF. Prices are list prices in USD as the vendor displays them; we do not estimate
// or negotiate. "contact" means the vendor publishes no price, so pages say "Contact vendor".
// Review "highlights" restate what the vendor says; "considerations" are buyer checks we suggest,
// not test results. Hands-on testing is noted only on reviews that say so. Nothing here is a rating or a customer review.

export const PRICING_AS_OF = "2026-10-21";
export const PRICING_AS_OF_LABEL = "October 21, 2026";

export type Plan = { name: string; price: string; note?: string; source?: string; minPeople?: number; maxPeople?: number };
export type ToolExtra = {
  /** Date this entry was checked, when later than PRICING_AS_OF (ISO date + display label). */
  checked?: { iso: string; label: string };
  model: "published" | "contact";
  /** Short starting-price label for tables, e.g. "From $59/user/mo". "Contact vendor" when unpublished. */
  startingAt: string;
  /** Lowest published per-month figure in USD, for sorting only. */
  fromMonthly?: number;
  free?: string; // free plan or trial, only when stated on the vendor's pricing page
  plans: Plan[];
  notes?: string[];
  source: string; // vendor page the prices were read from
  /** Name of the source page when it isn't "<tool>'s pricing page" (e.g. a parent company's page). */
  sourceLabel?: string;
  highlights: string[]; // vendor-stated capabilities
  considerations: string[]; // what to check before buying
  skipIf: string;
};

const C = "Contact vendor";

export const extras: Record<string, ToolExtra> = {
  chatgpt: {
    checked: { iso: "2026-12-15", label: "December 15, 2026" },
    model: "published", startingAt: "Free; paid from $8/mo", fromMonthly: 8, free: "Free plan available to everyone.",
    plans: [{ name: "Free", price: "$0/month" }, { name: "Go", price: "$8/month", note: "OpenAI notes this plan may include ads" }, { name: "Plus", price: "$20/month" }, { name: "Pro", price: "From $100/month", note: "three usage tiers" }, { name: "Business, Standard seat", price: "$20/user/month billed annually, or $25 monthly", note: "from 1 seat; workspaces of 1–200 seats" }, { name: "Business, Premium seat", price: "$100/user/month billed annually, or $125 monthly" }, { name: "Enterprise", price: C }],
    notes: ["OpenAI says a Business workspace can start with 1 paid seat (1 to 200 seats), with monthly or annual billing; Standard and Premium seats can be mixed. Enterprise is custom and annual.", "Business Standard and Premium seat prices checked December 15, 2026 on OpenAI's ChatGPT Business overview (help.openai.com/en/articles/8792828-chatgpt-business-overview)."],
    source: "https://chatgpt.com/pricing/",
    highlights: ["Drafting, summarizing and research in one chat interface", "Deep research, projects, scheduled tasks and custom GPTs on paid plans", "Business and Enterprise plans for team administration"],
    considerations: ["Free, Go, Plus and Pro are individual plans; firms usually need Business or Enterprise for admin controls", "Confirm with compliance which plan, if any, is approved for client information", "Decide how AI-drafted client communications are reviewed and archived"],
    skipIf: "Your firm prohibits general AI assistants, or you need a tool built specifically around advisor recordkeeping.",
  },
  claude: {
    checked: { iso: "2026-12-15", label: "December 15, 2026" }, model: "published", startingAt: "Free; Pro from $17/mo", fromMonthly: 17, free: "Free plan available.",
    plans: [{ name: "Free", price: "$0" }, { name: "Pro", price: "$17/month billed annually ($200 up front) or $20 billed monthly" }, { name: "Max", price: "$100/month" }, { name: "Ultra", price: "$200/month", note: "10x Pro weekly usage; no 5-hour limit for verified accounts" }, { name: "Team (standard seat)", price: "$20/seat/month billed annually or $25 monthly", note: "teams of 2 to 150" }, { name: "Team (premium seat)", price: "$100/seat/month billed annually or $125 monthly" }, { name: "Enterprise", price: "$20/seat/month billed annually + usage at API rates", note: "annual; 20 seat minimum" }],
    source: "https://claude.com/pricing",
    highlights: ["Strong at long documents and careful writing", "Team plan for 2 to 150 people with standard and premium seats", "Works in Chrome and Microsoft 365 on paid plans, per Anthropic"],
    considerations: ["Use Team or Enterprise if several people at the firm will use it", "Check firm policy before uploading client documents", "Usage limits differ by plan; heavy users may need Max or premium seats"],
    skipIf: "You only need meeting notes or CRM updates; an advisor-specific notetaker will fit better.",
  },
  "claude-for-financial-advisors": {
    checked: { iso: "2026-12-16", label: "December 16, 2026" }, model: "published", startingAt: "Paid Claude plan; Enterprise $20/seat/mo + usage", fromMonthly: 20,
    plans: [{ name: "Enterprise (Anthropic's recommendation for RIAs)", price: "$20/seat/month billed annually + usage at API rates", note: "20 seat minimum; includes audit logs" }, { name: "Team (standard seat)", price: "$20/seat/month billed annually or $25 monthly", note: "teams of 2 to 150" }, { name: "Team (premium seat)", price: "$100/seat/month billed annually or $125 monthly" }, { name: "Pro, Max or Ultra (individual)", price: "$17/month billed annually ($20 monthly), $100/month or $200/month" }],
    notes: ["Anthropic lists no separate price for the Claude for Financial Advisors plugin; it works on paid Claude plans (claude.com/solutions/financial-advisors, checked December 16, 2026). Plan prices are from claude.com/pricing, checked December 16, 2026.", "Anthropic recommends Enterprise for RIAs because it is the only plan with audit logs and compliance controls. Enterprise usage is billed on top of the seat price at API rates and scales with model and task."],
    source: "https://claude.com/pricing",
    highlights: ["Connectors to Addepar, BlackRock, Charles Schwab, Envestnet, iCapital, Orion, SS&C Black Diamond, Vanguard, Wealthbox, Wealth.com and Zocks, per Anthropic", "Skills for meeting prep, post-meeting notes and follow-up, portfolio rebalance review, estate and tax briefs, prospect intake and compliance pre-checks", "Schwab connector is read-only: no trades, no money movement, account numbers masked and SSNs and dates of birth never retrieved, per Schwab"],
    considerations: ["Budget for Enterprise usage at API rates on top of seat prices, and the 20 seat minimum", "Confirm with your CCO how plugin activity and AI-drafted client communications are reviewed and archived", "Check which of your custodian, CRM and planning systems have a connector, and that each firm-level authorization is in place before use"],
    skipIf: "Your firm hasn't approved Claude, or your custodian, CRM and planning systems aren't on the connector list.",
  },
  gemini: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "Free; paid from $4.99/mo", fromMonthly: 4.99, free: "Free with a Google Account.",
    plans: [{ name: "Free", price: "$0/month" }, { name: "Google AI Plus", price: "$4.99/month" }, { name: "Google AI Pro", price: "$19.99/month" }, { name: "Google AI Ultra", price: "From $99.99/month" }, { name: "Team, Standard seat", price: "$20/seat/month billed annually or $25 monthly" }, { name: "Team, Premium seat", price: "$100/seat/month billed annually or $125 monthly", note: "5x more usage than Standard" }, { name: "Enterprise", price: "From $30/seat/month billed annually or $35 monthly", note: "unlimited seats; contact sales" }],
    notes: ["Google's Team & organization tab, checked December 17, 2026, shows Team (Standard and Premium seats, up to 200 seats) and Enterprise plans; the FAQ on the same page still describes Gemini Enterprise Business, Standard and Plus editions. Google says Workspace customers get the Gemini agent in their Workspace plan."],
    source: "https://gemini.google/subscriptions/",
    highlights: ["Google's assistant across Gmail, Docs and Sheets", "Consumer plans bundle extra Google storage", "Team and Enterprise plans for businesses"],
    considerations: ["Firms on Google Workspace should compare the business plans, not consumer plans", "Confirm data-handling terms for the plan you buy", "Check whether your archiving vendor captures Workspace content"],
    skipIf: "Your firm runs on Microsoft 365; Copilot will fit your apps better.",
  },
  "microsoft-copilot": {
    checked: { iso: "2026-12-15", label: "December 15, 2026" }, model: "published", startingAt: "From $18/user/mo (annual, promo)", fromMonthly: 18,
    plans: [{ name: "Microsoft 365 Copilot Business (add-on)", price: "$18/user/month paid yearly (promotional; normally $21); monthly price not found", note: "for existing eligible Microsoft 365 Business customers" }, { name: "Microsoft 365 Business Standard with Copilot", price: "$23.50/user/month paid yearly; monthly price not found" }, { name: "Microsoft 365 Business Premium with Copilot", price: "$32.00/user/month paid yearly; monthly price not found" }],
    notes: ["Microsoft shows the add-on as originally $21, now $18 per user per month paid yearly. On December 15, 2026 its page no longer showed monthly prices or an end date for the discount (not found). It also lists $10 in free Copilot Credit usage per license for new US and UK customers, December 1, 2026 to March 31, 2027.", "Some advanced AI features are billed by usage on top of the license."],
    source: "https://www.microsoft.com/en-us/copilot/solutions/business",
    highlights: ["Copilot inside Word, Excel, PowerPoint, Outlook and Teams", "Grounded in your Microsoft 365 work data", "Enterprise data protection and admin controls, per Microsoft"],
    considerations: ["Budget for usage-based billing on advanced features like Cowork and Autopilot", "The $18 add-on price is a discount from $21; ask Microsoft when it ends", "Check that your archiving covers Teams and Copilot content"],
    skipIf: "Your firm doesn't use Microsoft 365.",
  },
  jump: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $100/advisor/mo (annual; $120 monthly)", fromMonthly: 100, free: "Free trial offered on the Meet plan.",
    plans: [{ name: "Meet (core plan)", price: "$100/advisor/month billed annually, or $120 billed monthly", note: "AI notetaker, prep, follow-ups, CRM sync" }, { name: "Onboard (add-on)", price: "$50/advisor/month billed annually, or $60 billed monthly", note: "AI-assisted account opening, document intake, form completion" }, { name: "Grow (add-on)", price: "$50/advisor/month billed annually, or $60 billed monthly" }],
    notes: ["Jump says annual payments save up to 20%. Enterprise plans (SSO, SCIM/SAML, compliance dashboard, custom disclosures) are listed without a price."],
    source: "https://jump.ai/pricing",
    highlights: ["AI notetaker with unlimited meetings, prep and follow-up emails", "Onboard add-on for AI-assisted account opening and document intake", "40+ integrations; MCP listed on all plans", "Says it does not use customer data to train, fine-tune or improve any AI model (jump.ai/security, checked December 19, 2026)", "Says it maintains SOC 2 Type II compliance (jump.ai/security, checked December 19, 2026)"],
    considerations: ["Add-ons are priced separately from the core Meet plan", "Confirm your CRM is on Jump's integration list", "Confirm how recordings or transcripts are retained under your policy"],
    skipIf: "You only want basic transcription of internal calls; a general notetaker costs less.",
  },
  zocks: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $67/user/mo (annual; $80 monthly)", fromMonthly: 67, free: "14-day free trial (credit card required).",
    plans: [{ name: "Essentials", price: "$67/user/month billed annually or $80 monthly", note: "notes without recordings" }, { name: "Professional", price: "$117/user/month billed annually or $140 monthly" }, { name: "Ultimate", price: "$184/user/month billed annually or $220 monthly" }, { name: "Admin assistant seat", price: "$25/month" }],
    source: "https://www.zocks.io/pricing",
    highlights: ["Meeting notes without recording, on every plan", "Automates meeting prep, onboarding and planning data entry", "50+ two-way integrations", "In-person meetings through the desktop platform or mobile app; phone calls through mobile, landline, shared landline, Zoom Phone, Teams Phone, RingCentral, GoTo Connect, Dialpad or other VoIP/UCaaS (zocks.io/pricing, checked December 17, 2026)", "Zocks MCP for Claude, ChatGPT and Microsoft Copilot on Professional and Ultimate", "Says the data it captures is never used for training or improving large language models (zocks.io/platform/privacy-security, checked December 19, 2026)", "Says it is SOC 2 Type 2 certified (zocks.io/platform/privacy-security, checked December 19, 2026)"],
    considerations: ["Workflow automation sits in Professional and Ultimate", "Account opening with Schwab Advisor Services is on the Ultimate plan ($184/user/month billed annually)", "Admin assistants need their own seats", "Map which CRM fields Zocks will write to before rollout"],
    skipIf: "You need a full CRM rather than a notes and workflow layer.",
  },
  hazel: {
    checked: { iso: "2026-12-18", label: "December 18, 2026" }, model: "published", startingAt: "From $60/seat/mo", fromMonthly: 60, free: "14-day free trial on the Platform and each agent plan.",
    plans: [{ name: "Hazel Platform", price: "$60/seat/month", note: "meeting prep, notes, follow-ups, client profiles, Hazel chat" }, { name: "Tax Planning Agent", price: "$160/seat/month", note: "everything in the Platform, plus tax planning reports and multi-year modeling" }, { name: "Financial Planning Agent", price: "$300/seat/month", note: "everything in the Tax Planning Agent, plus financial plan generation" }, { name: "Enterprise", price: C, note: "for larger firms; Hazel says discounted pricing is available" }],
    notes: ["Hazel's pricing page lists each plan per seat per month and does not say whether it is billed monthly or annually. Hazel is offered through Altruist Corp."],
    source: "https://www.hazel.ai/pricing",
    highlights: ["AI meeting prep, transcription, summaries, follow-up emails and tasks", "Intelligent Client Profiles built from meetings, emails, documents and custodial records, with the source of each data point", "Tax Planning Agent and Financial Planning Agent draft client-ready reports and plans for advisor review"],
    considerations: ["Each agent plan includes the one below it, so price the seat you need, not only the $60 platform", "Hazel is offered through Altruist; if you custody elsewhere, ask how it connects to your custodian and CRM", "Choose what Hazel records and how long audio, video and transcripts are kept, to match your recordkeeping policy", "Review every AI-drafted tax or financial plan before it reaches a client"],
    skipIf: "You only need meeting notes and already have planning and tax software you like.",
  },
  fireflies: {
    checked: { iso: "2026-12-18", label: "December 18, 2026" }, model: "published", startingAt: "Free; Pro from $10/seat/mo (annual)", fromMonthly: 10, free: "Free forever plan, advertised as unlimited transcription, though the plan table lists transcripts as limited. Includes limited AI summaries and 400 minutes of storage per team.",
    plans: [{ name: "Free", price: "$0" }, { name: "Pro", price: "$10/seat/month billed annually, or $18 monthly", note: "8,000 minutes of storage per seat" }, { name: "Business", price: "$19/seat/month billed annually, or $29 monthly", note: "unlimited storage, conversation intelligence, team analytics" }, { name: "Enterprise", price: "$39/seat/month, annual only", note: "SSO, SCIM, custom data retention; HIPAA-ready with a BAA" }],
    source: "https://fireflies.ai/pricing",
    highlights: ["Transcription in 100+ languages (most in beta, per its FAQ), AI summaries and meeting search across Zoom, Google Meet and Teams", "Syncs to HubSpot, Salesforce and 25+ CRMs on paid plans, with Redtail and Wealthbox integrations listed, per Fireflies", "SOC 2 Type II; Fireflies says it does not train AI models on meeting data"],
    considerations: ["General business tool, not built for advisory firms; test the sync with your own CRM before you buy", "Custom data retention and the transcript and summary only mode are Enterprise features", "Check whether recording client meetings fits your policy and state consent laws"],
    skipIf: "You want advisor workflows such as onboarding paperwork, account forms or planning-tool updates.",
  },
  zeplyn: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "contact", startingAt: C, plans: [], source: "https://www.zeplyn.ai/",
    notes: ["Zeplyn doesn't publish pricing; zeplyn.ai/pricing returned not found on December 17, 2026. Pricing comes through a demo."],
    highlights: ["Recording-free notes: audio is processed in real time and discarded, with an off-the-record mode", "Agentic workflows for intake forms, account opening drafts, document extraction and opportunity mining", "SOC 2 Type II, zero data retention with AI providers, SSN redaction and deployment in a firm's own VPC"],
    considerations: ["Ask for pricing by seat and by firm size", "Ask which CRMs and custodians are among its 30+ integrations", "Ask what compliance reporting is included"],
    skipIf: "You're a solo advisor who wants a self-serve tool with published pricing.",
  },
  finmate: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $39/mo (annual)", fromMonthly: 39, free: "Free trial offered.",
    plans: [{ name: "Standard", price: "$39/month billed annually, or $50/month billed monthly", note: "unlimited hours; Finmate says annual saves 22%" }, { name: "Enterprise", price: "Custom" }],
    source: "https://finmate.ai/pricing",
    highlights: ["AI meeting summaries and tasks with unlimited hours on Standard", "CRM integrations and iOS/Android apps", "Dedicated success manager listed on Standard"],
    considerations: ["Monthly billing costs more than the annual rate shown", "Confirm form pre-fill support for your custodian", "Check integration depth for your CRM"],
    skipIf: "You need enterprise SLAs out of the box; ask whether Finmate's custom Enterprise plan includes them.",
  },
  fathom: {
    checked: { iso: "2026-12-15", label: "December 15, 2026" }, model: "published", startingAt: "Free; paid from $15/user/mo", fromMonthly: 15, free: "Free forever plan for individuals.",
    plans: [{ name: "Free", price: "$0" }, { name: "Premium (individuals)", price: "$16/user/month billed annually or $20 monthly" }, { name: "Team", price: "$15/user/month billed annually or $19 monthly", note: "2-user minimum" }, { name: "Business", price: "$25/user/month billed annually or $34 monthly", note: "2-user minimum" }, { name: "Enterprise", price: "$35/user/month, annual only" }],
    source: "https://www.fathom.ai/pricing",
    highlights: ["Records, transcribes and summarizes Zoom, Meet and Teams calls", "AI action items and a conversational meeting assistant", "CRM field mapping on business tiers"],
    considerations: ["General business tool, not built around advisor recordkeeping", "Check whether recording client meetings fits your policy and state consent laws", "Team plans need at least 2 users"],
    skipIf: "You want advisor-specific workflows like onboarding paperwork or planning-software sync.",
  },
  otter: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "Free; Pro from $8.33/user/mo", fromMonthly: 8.33, free: "Basic plan is free forever (300 monthly transcription minutes).",
    plans: [{ name: "Basic", price: "$0" }, { name: "Pro", price: "$8.33/user/month billed annually; $16.99 monthly" }, { name: "Business", price: "$19.99/user/month billed annually; $30 monthly" }, { name: "Enterprise", price: "Schedule a demo" }],
    notes: ["Otter's page also showed temporary discounts at the time we checked; list prices are shown here."],
    source: "https://otter.ai/pricing",
    highlights: ["Real-time transcription with speaker identification", "Automated summaries, action items and AI chat across meetings", "Works with Zoom, Microsoft Teams and Google Meet"],
    considerations: ["General meeting tool; check it against your recordkeeping requirements", "HIPAA compliance is an add-on, per Otter", "Salesforce and HubSpot integrations have user limits"],
    skipIf: "You need notes written straight into an advisor CRM like Redtail or Wealthbox.",
  },
  wealthbox: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $65/user/mo", fromMonthly: 65, free: "Free trial offered.",
    plans: [{ name: "Basic", price: "$65/user/month", note: "contacts and households, tasks, 1 opportunity pipeline, calendar and meetings, 2 GB storage" }, { name: "Pro", price: "$85/user/month", note: "adds workflows and automations, two-way email sync, broadcast email, 3 pipelines" }, { name: "Premier", price: "$119/user/month", note: "adds customizable dashboards, workflow template sharing, 5 workspaces" }, { name: "AI Notetaker add-on", price: "$49/user/month" }, { name: "Vault add-on (documents)", price: "$29/user/month" }, { name: "Enterprise", price: "Custom" }],
    notes: ["Prices raised since our October 26, 2026 check (Basic was $59, Pro $75, Premier $99). Wealthbox's pricing page lists the AI Assistant and AI Agents on every plan, Basic included, and its AI Agents page offers ready-made agents or ones you describe yourself (checked December 17, 2026)."],
    source: "https://www.wealthbox.com/pricing/",
    highlights: ["CRM built for advisors with a single view of each client", "Task and workflow tracking", "Built-in AI features, AI Agents on every plan and an AI Notetaker add-on"],
    considerations: ["Opportunity pipelines and broadcast email vary by plan", "The AI Notetaker ($49/user/month) and Vault ($29/user/month) are priced on top of the CRM plan", "Check integrations with your custodian and planning software"],
    skipIf: "You need a heavily customizable enterprise platform with dedicated implementation.",
  },
  redtail: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $39/user/mo (annual)", fromMonthly: 39, free: "Free trial of the full Growth plan for new users.",
    plans: [{ name: "Launch", price: "$39/user/month billed yearly or $45 monthly", note: "maximum 5 users" }, { name: "Growth", price: "$59/user/month billed yearly or $65 monthly", note: "unlimited users; adds Imaging and Speak" }, { name: "Enterprise", price: "Let's talk" }],
    source: "https://redtailtechnology.com/pricing",
    notes: ["Redtail announced five AI features powered by Orion's Denali on September 9, 2026 (Review Prep, Workflow Builder, Smart Search, Redtail Assistant, Contact Import). They are included on Growth only, not Launch, are subject to broker-dealer approval, and work only on data inside Redtail CRM (checked December 17, 2026)."],
    highlights: ["Advisor CRM with hundreds of integrations", "Compliant texting (Speak), document imaging and Denali AI features on Growth", "Part of Orion"],
    considerations: ["Launch caps you at 5 users", "Texting, imaging and the AI features require Growth", "Broker-dealer-affiliated advisors need home-office approval for the AI features and Speak"],
    skipIf: "You want an all-in-one platform with portfolio reporting built in.",
  },
  "salesforce-financial-services-cloud": {
    checked: { iso: "2026-12-15", label: "December 15, 2026" }, model: "published", startingAt: "From $325/user/mo (annual)", fromMonthly: 325,
    plans: [{ name: "Sales Core", price: "$325/user/month billed annually" }, { name: "Sales Advanced", price: "$500/user/month billed annually" }, { name: "Sales Max", price: "$700/user/month billed annually" }, { name: "Service Core", price: "$325/user/month billed annually" }],
    source: "https://www.salesforce.com/financial-services/pricing/",
    highlights: ["Financial services CRM with AI and Slack", "Financial goals and plans, segmentation and outreach tools", "Advanced editions add automation and security"],
    considerations: ["Implementation partners add cost beyond license fees", "Pick Sales vs Service editions based on your use", "Plan for admin time to maintain customizations"],
    skipIf: "You're a small team that wants a CRM working out of the box.",
  },
  "wealthbox-ai-notetaker": {
    checked: { iso: "2026-12-14", label: "December 14, 2026" }, model: "published", startingAt: "$49/user/mo add-on", fromMonthly: 49,
    plans: [{ name: "AI Notetaker add-on", price: "$49/user/month", note: "listed as an add-on on Wealthbox's pricing page; Wealthbox CRM plans start at $65/user/month" }],
    notes: ["The total cost per user is a Wealthbox CRM plan plus the add-on, for example $65 + $49 = $114/user/month on Basic (Wealthbox pricing page, December 14, 2026)."],
    source: "https://www.wealthbox.com/pricing/",
    highlights: ["Built inside Wealthbox CRM: transcripts, summaries, tasks and notes stay in the client record", "Joins Zoom, Teams, Webex or Google Meet; also records in person, phone calls and uploaded audio", "Prep briefs from 12 months of CRM activity; AI Ideas convert to tasks with owners and dates"],
    considerations: ["Only makes sense if your firm runs on Wealthbox CRM", "Confirm recording, retention and archiving settings against your books-and-records policy", "Check that the right people (and only they) can see meeting records under your Wealthbox permissions"],
    skipIf: "You don't use Wealthbox as your CRM.",
  },
  takenote: {
    checked: { iso: "2026-12-14", label: "December 14, 2026" }, model: "published", startingAt: "£1,500/mo + VAT (up to 10 users)", free: "First 10 meetings free, no card required; 30-day money-back guarantee.",
    plans: [{ name: "Firm licence", price: "£1,500/month + VAT", note: "up to 10 users, unlimited meetings; annual billing saves two months" }, { name: "Enterprise", price: "Custom", note: "more than 10 users; SSO (Microsoft Entra ID), custom integrations, SLAs" }],
    notes: ["Prices are in pounds sterling plus UK VAT; TakeNote is built for UK, FCA-regulated advice firms. Monthly billing by default with no lock-in."],
    source: "https://www.takenote.ai/pricing",
    highlights: ["AI meeting notes and transcripts structured for UK suitability evidence", "Document generation from your own templates, PDF form-filling and DocuSign e-signature", "Configurable retention with a five-year default; adviser approves every AI note"],
    considerations: ["Built for UK advice firms: US firms should confirm CRM integrations and how records fit SEC or FINRA rules", "Pricing is a firm licence, so it compares best for teams near 10 users", "Ask which CRM integrations are available outside Enterprise"],
    skipIf: "You are a US firm that needs a native connector to a US advisor CRM today.",
  },
  sofi: {
    checked: { iso: "2026-12-14", label: "December 14, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["SOFI publishes no price. Not found on December 14, 2026: sofiai.com/pricing returned not found, and sofiai.com lists no product price. Request a demo for a quote."],
    source: "https://www.sofiai.com/",
    highlights: ["Meeting transcription with speaker identification and structured summaries for UK financial advisers", "Suitability reports from FCA-aligned templates, with compliance flags and custom checklists", "Works on Teams, Zoom, Google Meet and in person; outputs can be pushed to your CRM"],
    considerations: ["Built for UK advisers with UK data centres: US firms should confirm US CRM support and US recordkeeping fit", "Ask which CRMs it pushes outputs to and what fields it writes", "Get pricing in writing; none is published"],
    skipIf: "You are a US firm that needs US CRM integrations and SEC or FINRA-oriented workflows.",
  },
  verlo: {
    checked: { iso: "2026-12-15", label: "December 15, 2026" }, model: "contact", startingAt: C, plans: [],
    source: "https://verlo.finance/book-a-demo",
    notes: ["Verlo doesn't publish pricing; https://verlo.finance/pricing returned not found on December 15, 2026. Pricing is shared in a demo at https://verlo.finance/book-a-demo."],
    highlights: [
      "AI assistant connected to CRM, custodian, documents, calendar and email",
      "Meeting prep and follow-up, onboarding document chase, branded portfolio reviews, and client emails drafted in the advisor's voice for review before sending",
      "Vendor says it can be your CRM or run on top of Wealthbox, Salesforce or HubSpot, and that Redtail data is imported, not synced; it lists 13 custodian data sources including Schwab, Fidelity and Pershing",
      "Vendor announced Automations (recurring and event-triggered tasks, November 12, 2026) and App Builder (custom calculators and dashboards built from chat, December 1, 2026)",
      "Vendor states it is SOC 2 Type II certified, uses zero data retention and U.S. data storage, and does not use client data to train AI models; Trust Center at https://trust.verlo.finance (homepage and data page, checked November 20, 2026; report not opened)",
    ],
    considerations: [
      "Ask for pricing by firm size; none is published",
      "Confirm which CRM and custodian connections are two-way versus import-only, including Pershing",
      "Ask to see the SOC 2 Type II report in the Trust Center and how U.S. versus Canada data residency is configured for your firm",
      "We have not tested Verlo hands-on; see our methodology",
    ],
    skipIf: "You're a solo advisor who wants a self-serve tool with published pricing.",
  },

  greminders: {
    checked: { iso: "2026-12-16", label: "December 16, 2026" }, model: "published", startingAt: "From $69/mo", fromMonthly: 69, free: "Free trial offered.",
    plans: [{ name: "Essentials", price: "Starts at $69/month", note: "individual advisors and small teams" }, { name: "Business", price: "Starts at $132/month", note: "customized plans for larger teams" }, { name: "Enterprise", price: C }],
    notes: ["GRworks lists Essentials and Business as starting prices; plans are customized, so confirm the per-user cost for your team."],
    source: "https://www.grworks.com/pricing/business",
    highlights: ["Scheduling, SMS/email/voice reminders and an AI notetaker in one platform", "AI pre-meeting briefs, summaries, task sync and follow-up emails synced to Redtail, Wealthbox or Salesforce", "Compliance archiving through Smarsh, Veritas and Global Relay"],
    considerations: ["Salesforce, Microsoft Dynamics and Advyzon integrations are on the Business plan", "Essentials includes 160 SMS/voice credits a month and Business 320", "Check recording, retention and consent settings against your firm's policy"],
    skipIf: "You already have a scheduler you like and only want the deepest advisor-specific notetaker.",
  },
  "income-lab": {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $199/mo ($1,990/yr annual)", fromMonthly: 165.83, free: "14-day free trial of Pro (credit card required).",
    plans: [{ name: "Core", price: "$1,990/year billed annually or $199/month billed monthly" }, { name: "Pro", price: "$2,990/year billed annually or $299/month billed monthly", note: "adds Penny AI paraplanner and AI productivity tools" }, { name: "Support staff seat", price: "$80/month per seat or $800/year" }, { name: "Enterprise", price: C, note: "SSO, volume licensing, custom integrations" }],
    notes: ["Income Lab says the trial converts to a paid Pro subscription after 14 days unless you cancel or switch to Core."],
    source: "https://incomelaboratory.com/pricing/",
    highlights: ["Guardrails-based retirement income planning with stress tests", "Roth conversion, withdrawal sequencing and Social Security tools", "Penny AI paraplanner on Pro: plans from meeting notes, 1040 analysis and book-wide opportunity search"],
    considerations: ["Penny and the AI tools require Pro", "The trial needs a credit card and auto-converts to Pro", "Decide whether it replaces or sits alongside your current planning software"],
    skipIf: "You need full cash-flow planning for complex businesses and estates in one enterprise platform.",
  },
  practifi: {
    checked: { iso: "2026-12-15", label: "December 15, 2026" }, model: "published", startingAt: "From $135/user/mo", fromMonthly: 135,
    plans: [{ name: "Practifi Naya", price: "From $135/user/month", note: "tiered by firm size and configuration" }, { name: "Practifi Sentir (AI-native CRM)", price: "$195/user/month", note: "launch pricing until December 31, 2026" }],
    source: "https://www.practifi.com/pricing/",
    highlights: ["Two CRMs: configurable Naya and AI-native Sentir", "Pre-built workflows for account openings and annual reviews (Naya)", "Native AI notetaker and AI agents included in Sentir"],
    considerations: ["Sentir's price is launch pricing through Dec 31, 2026", "Naya pricing is tiered, so get a quote for your size", "Ask about data migration from your current CRM"],
    skipIf: "You're a solo advisor who wants the lowest-cost CRM.",
  },
  advyzon: {
    checked: { iso: "2026-12-16", label: "December 16, 2026" }, model: "contact", startingAt: C, plans: [], source: "https://www.advyzon.com/",
    notes: ["Advyzon doesn't publish a pricing page; its /pricing URL returned not found when we checked (December 16, 2026)."],
    highlights: ["One platform, one code base and one data model", "CRM, reporting and more in a single system, with Advyzon AI built in", "Aims to replace several separate tools"],
    considerations: ["Ask which modules are included in a base quote", "Compare against your current combined software spend", "Ask about data conversion help"],
    skipIf: "You're happy with your current CRM and only want to add one feature.",
  },
  emoney: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "contact", startingAt: C, plans: [], source: "https://emoneyadvisor.com/products/",
    notes: ["eMoney's pricing URL redirects to its products page, which lists no prices."],
    highlights: ["Financial planning across every stage of advice", "Client-facing tools that show the impact of decisions", "Cash-flow-based planning"],
    considerations: ["Ask about pricing by advisor and by module", "Check whether your broker-dealer has a firm-level agreement", "Trial a real client scenario before committing"],
    skipIf: "You want transparent self-serve pricing.",
  },
  moneyguide: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "From $175/advisor/mo", fromMonthly: 175,
    plans: [{ name: "MoneyGuide", price: "$2,000/advisor/year, or $175/month on an annual subscription" }, { name: "Wealth Studios", price: "$2,500/advisor/year, or $216.67/month on an annual subscription" }, { name: "Platform (all-in-one)", price: "$3,000/advisor/year, or $258.33/month on an annual subscription" }, { name: "Add-ons", price: "e.g. Dash $500/user/year, MyBlocks $600/user/year" }],
    notes: ["List prices exclude applicable state or local taxes, per MoneyGuide."],
    source: "https://www.moneyguidepro.com/ifa/home/products",
    highlights: ["Goals-based financial planning from Envestnet", "Wealth Studios adds detailed cash flow and advanced estate planning", "Add-ons for prospect engagement and interactive planning"],
    considerations: ["All plans are annual subscriptions", "Add-ons are priced per user per year", "Check for broker-dealer or enterprise pricing"],
    skipIf: "You want month-to-month planning software.",
  },
  rightcapital: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "From $149.95/advisor/mo", fromMonthly: 149.95, free: "14-day trial offered.",
    plans: [{ name: "Basic", price: "$149.95/advisor/month" }, { name: "Premium", price: "$209.95/advisor/month" }, { name: "Platinum", price: "$254.95/advisor/month" }, { name: "Assistant access", price: "$40/assistant/month" }],
    notes: ["RightCapital says all plans require an annual commitment for the first year; consolidated billing for 10+ advisor licenses."],
    source: "https://www.rightcapital.com/pricing/",
    highlights: ["Retirement planning with Smart Import and OCR", "RightExpress prospecting on Premium and up", "Live phone, email and chat support"],
    considerations: ["First year requires an annual commitment", "Assistants cost extra", "Compare Premium vs Platinum features you'll actually use"],
    skipIf: "You need month-to-month software for a short project.",
  },
  "asset-map": {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "From $149/mo", fromMonthly: 141.58,
    plans: [{ name: "Professional", price: "$149/month, or $1,699/year" }, { name: "Elite", price: "$199/month, or $2,269/year" }, { name: "Firm (3+ advisors)", price: "Custom pricing" }],
    source: "https://www.asset-map.com/pricing",
    highlights: ["Visual map of a client's financial life on one page", "Elite adds a white-labeled platform and customized data gathering", "Firm plans add practice insights and data migration"],
    considerations: ["Annual billing is cheaper than monthly", "Decide whether white-labeling (Elite) matters to you", "Check integrations with your CRM"],
    skipIf: "You need deep cash-flow or estate modeling; pair it with full planning software.",
  },
  nitrogen: {
    checked: { iso: "2026-12-14", label: "December 14, 2026" }, model: "published", startingAt: "From $99/mo per Center (annual)", fromMonthly: 99,
    plans: [{ name: "Risk Center", price: "$199/month, annual term" }, { name: "Research Center", price: "$149/month, annual term" }, { name: "Income Center", price: "$99/month, annual term" }, { name: "Tax Center", price: "$99/month, annual term" }, { name: "Legacy Center", price: "$99/month, annual term" }, { name: "Insurance Center", price: "$99/month, annual term" }, { name: "Bundle", price: "$495/month, annual term" }],
    notes: ["Nitrogen says broker-dealer and enterprise pricing is available on request."],
    source: "https://nitrogenwealth.com/pricing/",
    highlights: ["Risk tolerance questionnaire, statement capture and proposals", "Separate Centers for research, income, tax, legacy and insurance", "Nucleus AI engine across the suite"],
    considerations: ["All prices are on annual terms", "Buy only the Centers you'll use, or compare the bundle", "Ask about broker-dealer pricing"],
    skipIf: "You only need portfolio reporting, not proposals or risk scoring.",
  },
  ycharts: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "contact", startingAt: C, plans: [], source: "https://get.ycharts.com/plans/",
    notes: ["YCharts lists plan features but asks you to call (866) 965-7552 for pricing."],
    highlights: ["Research, charts and data for advisors and asset managers", "Model portfolios and proposals", "Client communications from research"],
    considerations: ["Data add-ons (bonds, SMAs, alternatives) are extra", "Ask about per-user pricing", "Check the Excel add-in if you live in spreadsheets"],
    skipIf: "You need risk-tolerance scoring more than research data.",
  },
  koyfin: {
    checked: { iso: "2026-12-16", label: "December 16, 2026" }, model: "published", startingAt: "From $209/user/mo (annual)", fromMonthly: 209,
    free: "Free plan; 30-day money-back guarantee.",
    plans: [
      { name: "Advisor Core", price: "$209/user/month billed annually, or $239 monthly", note: "10 client reports a month, 1 custodian integration, mutual fund data" },
      { name: "Advisor Pro", price: "$299/user/month billed annually, or $349 monthly", note: "200 reports a month, unlimited integrations, PDF statement upload (20 a month), attribution, SMAs, custom report pages, priority support" },
    ],
    notes: [
      "Investor plans (Plus $39, Premium $79 billed annually) lack client portfolios and reports. Koyfin's pricing page offers 50% off Advisor Pro for the first year to firms managing under $100M in AUM (checked December 16, 2026).",
      "Koyfin has offered an affiliate program, which we have not joined. See the disclosure above.",
      "Prices checked on Koyfin's pricing page on December 16, 2026. That page no longer showed the 7-day Advisor Pro trial or the Teams plan by quote from our November 15, 2026 check (not found). Features checked on Koyfin's site on November 15, 2026. We haven't tested Koyfin hands-on; see our methodology.",
    ],
    source: "https://www.koyfin.com/pricing/",
    highlights: [
      "Research, model portfolios, household-level client portfolios and branded proposals",
      "PDF statement upload on Advisor Pro (20 a month); syncs with Schwab, Fidelity, Altruist, TradePMR, Interactive Brokers, Orion, Black Diamond and Addepar",
      "AI Summary of model-portfolio attribution on Advisor Pro; earnings-call transcript summaries; SOC 2 Type 2 (vendor-stated)",
    ],
    considerations: [
      "Most RIAs will need Advisor Pro: Core caps reports at 10 a month and allows one custodian, and statement upload is Pro-only",
      "Spot-check extracted positions before you present them",
      "Koyfin's AI is limited to a written attribution summary and transcript summaries; it has no assistant and no compliance monitoring",
    ],
    skipIf: "You want AI to run the statement-to-proposal workflow or monitor Reg BI and suitability; StratiFi fits better.",
  },
  kwanti: {
    model: "published", startingAt: "From $195/user/mo (5+ users, annual; $219 monthly)", fromMonthly: 195, free: "14-day free trial; no credit card required.",
    checked: { iso: "2026-12-19", label: "December 19, 2026" }, plans: [{ name: "Single", price: "$224/user/month billed annually or $249 monthly", note: "one user", maxPeople: 1 }, { name: "Multi", price: "$195/user/month billed annually or $219 monthly", note: "5–20 users", minPeople: 5, maxPeople: 20 }, { name: "Firm-Wide", price: "Volume pricing", note: "20+ users, one contract" }, { name: "Distributor", price: "Get a quote", note: "for a home office or central team; priced per advisor served" }, { name: "Add-ons", price: "SMA data feed and PDF statement extraction, $810/year each, or $75/month each", note: "available on all plans, priced per account" }],
    notes: ["Kwanti says annual billing saves 10% or more. That includes the add-ons: $810 a year for each add-on, against $900 for 12 monthly payments of $75."],
    source: "https://www.kwanti.com/pricing",
    highlights: ["Portfolio analysis, stress testing and model management", "White-labeled proposals and risk profiling", "PDF statement extraction for prospect portfolios (add-on)"],
    considerations: ["Statement extraction is an $810/year add-on, or $75 a month, priced per account", "Multi plan is for 5–20 users", "Spot-check extracted positions before presenting"],
    skipIf: "You want a full wealth platform with custody and billing.",
  },
  orion: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "contact", startingAt: C, plans: [], source: "https://orion.com/",
    notes: ["Orion doesn't publish pricing: its homepage (https://orion.com/) lists no prices and https://orion.com/pricing returned not found (checked December 17, 2026)."],
    highlights: ["Portfolio accounting, Redtail CRM, planning, trading and compliance", "Client portal and Denali AI layer", "TAMP and OCIO investment services"],
    considerations: ["Ask how pricing works (often tied to assets or accounts)", "Clarify which modules are in the quote", "Plan for a migration project"],
    skipIf: "You only need one point solution.",
  },
  addepar: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "contact", startingAt: C, plans: [], source: "https://addepar.com/connect-with-us",
    notes: ["Addepar's pricing URL redirects to a contact form."],
    highlights: ["Data and AI platform for wealth reporting", "Consolidated reporting across complex portfolios", "Serves high-net-worth and family-office segments", "Portfolio intelligence available in Claude through the Addepar MCP connector (closed beta)"],
    considerations: ["Typically suits complex, larger books", "Ask about implementation time and data feeds", "Ask about minimums"],
    skipIf: "You serve mass-affluent clients with simple portfolios.",
  },
  altruist: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "contact", startingAt: "See vendor", plans: [], source: "https://altruist.com/",
    notes: ["Altruist has no /pricing page; its site says trades in brokerage accounts are commission-free and other fees may apply (see its fee schedule)."],
    highlights: ["Custody, onboarding, trading, fee billing and reporting", "Model marketplace for independent advisors", "AI assistant it describes as knowing your book"],
    considerations: ["Read the Altruist Financial fee schedule", "Moving custody is a big project; plan the transition", "Check integrations with your CRM and planning tools"],
    skipIf: "You're at a broker-dealer that requires its own custodian.",
  },
  smarsh: {
    checked: { iso: "2026-12-14", label: "December 14, 2026" }, model: "contact", startingAt: C, plans: [], source: "https://www.smarsh.com/",
    notes: ["Smarsh publishes no product price. Not found on December 14, 2026: smarsh.com lists no product price, and https://www.smarsh.com/pricing returned an image rather than a price list. Quotes come from sales."],
    highlights: ["Capture, archiving, supervision and discovery across 100+ channels, including AI, voice, video and chat", "AI agents for surveillance of risks such as insider trading and conflicts of interest", "Leader in the 2026 Gartner Magic Quadrant for DCGA, per Smarsh"],
    considerations: ["Price usually depends on channels and users; get an itemized quote", "Confirm the channels your advisors actually use are covered", "Check your broker-dealer's approved vendor list"],
    skipIf: "Your broker-dealer already archives everything for you.",
  },
  "global-relay": {
    checked: { iso: "2026-12-14", label: "December 14, 2026" }, model: "contact", startingAt: C, plans: [], source: "https://www.globalrelay.com/",
    notes: ["Global Relay publishes no product price. Not found on December 14, 2026: globalrelay.com lists no product price, and https://www.globalrelay.com/pricing returned not found. Quotes come from sales."],
    highlights: ["Compliant communications archiving, messaging, supervision and eDiscovery; more than 70 dedicated connectors (74 listed on the vendor's connectors page); captures WhatsApp, SMS, iMessage, Signal and 100+ other channels", "Global Relay AI: transcription, translation, sentiment analysis and risk classification across 50+ languages", "Leader in the 2026 Gartner Magic Quadrant for DCGA, per Global Relay; SOC 2 Type II and ISO 27001"],
    considerations: ["Get pricing per user and per channel", "Ask about eDiscovery exports", "Check retention settings against your requirements"],
    skipIf: "You only need marketing-review software, not archiving.",
  },
  "red-oak": {
    checked: { iso: "2026-12-14", label: "December 14, 2026" }, model: "contact", startingAt: C, plans: [], source: "https://www.redoak.com/",
    notes: ["Red Oak publishes no product price. Not found on December 14, 2026: redoak.com lists no product price, and https://www.redoak.com/pricing returned not found. The site routes buyers to a demo."],
    highlights: ["AI Review for advertising and Mira, an AI supervision agent for messages, with a person making each review decision", "Review, distribution, supervision and WORM archiving in one platform", "Named a Visionary in the 2026 Gartner Magic Quadrant for DCGA, per Red Oak"],
    considerations: ["Ask how pricing scales with reviewers and submissions", "Confirm FINRA filing support if you're a broker-dealer", "Check integrations with your marketing tools"],
    skipIf: "You're a solo RIA whose compliance consultant already reviews your marketing.",
  },
  greenboard: {
    checked: { iso: "2026-12-19", label: "December 19, 2026" }, model: "contact", startingAt: C, plans: [], source: "https://www.greenboard.com/pricing",
    notes: ["Greenboard does not publish prices. Not found on December 19, 2026: https://www.greenboard.com/pricing redirected to the book-a-demo page, and no product price was on it. The Schwab Advisor Services listing describes headcount-based pricing with no storage or integration fees (advisorservices.schwab.com/node/112856, checked December 19, 2026)."],
    highlights: ["Communications archiving and supervision, marketing review, employee compliance and the firm program on one WORM record", "GreenboardGo 2.0 (October 26, 2026) works in Slack, Teams, Claude and ChatGPT; Greenboard says a person signs off before anything is final", "Vendor-reported: 850+ financial institutions (greenboard.com/about, checked December 19, 2026); SOC 2 Type II; listed on Schwab Advisor Services"],
    considerations: ["Get pricing in writing, including what counts toward headcount; no public price was found", "No public Orion, Wealthbox or Smarsh integration was found (checked November 11, 2026); ask how it connects to your CRM and portfolio system", "It does not file Form ADV itself; Greenboard says the registration filing is done with partner service providers"],
    skipIf: "You're already on Orion and compliance is included in your bundle, and you mainly need trade-compliance tied to Orion's portfolio data.",
  },
  saifr: {
    checked: { iso: "2026-12-14", label: "December 14, 2026" }, model: "contact", startingAt: C, plans: [], source: "https://saifr.ai/",
    notes: ["Saifr publishes no product price. Not found on December 14, 2026: saifr.ai lists no product price, and https://saifr.ai/pricing returned not found. The site routes buyers to sales."],
    highlights: ["AI marketing compliance review, adverse media screening and communications surveillance", "Says it detects up to 90% of what a human reviewer would in marketing content", "Available within partner ecosystems"],
    considerations: ["Check whether it's already available inside a tool you use", "Ask how flagged items are documented", "A person still approves content"],
    skipIf: "You need communications archiving rather than content review.",
  },
  warrant: {
    checked: { iso: "2026-12-16", label: "December 16, 2026" }, model: "contact", startingAt: C, plans: [], source: "https://www.hellowarrant.com/",
    notes: [
      "Warrant does not publish list prices, plan limits or contract terms; pricing depends on the modules and seats a firm needs (vendor email, November 20, 2026).",
      "https://www.hellowarrant.com/pricing and https://www.hellowarrant.com/plans returned not found on December 16, 2026. No dollar figures are published here.",
    ],
    highlights: [
      "Pre-publication AI checks (Studio and Scan), file-level approvals and an approval audit trail (https://www.hellowarrant.com/platform/check/ and https://www.hellowarrant.com/platform/approval-workflows/, checked November 21, 2026)",
      "Reach / Warrant Social for drafting, reviewing and publishing employee and company social posts (https://www.hellowarrant.com/platform/reach/, checked November 21, 2026)",
      "SOC 2 Type II complete; report dated September 5, 2026, per vendor email dated November 20, 2026. We have not independently read the report.",
      "Live monitoring of websites, social profiles and ad libraries, including content published outside Warrant, compared with the approved version so drift and missing approvals stand out (https://www.hellowarrant.com/monitoring, checked November 21, 2026)",
      "Managed Reviews: Warrant's AI scans each piece, then a compliance professional recommends fixes within one business day, often within 2 hours; the customer's team keeps final approval (https://www.hellowarrant.com/blog/managed-reviews-on-demand, checked November 21, 2026)",
    ],
    considerations: [
      "Built mainly for banks, credit unions and insurers; there is no dedicated RIA or wealth-advisor industry page (https://www.hellowarrant.com/industries/, checked November 21, 2026)",
      "No Wealthbox, Redtail or Orion integration is stated; HubSpot and Salesforce are listed as coming soon (https://www.hellowarrant.com/platform/integrations/, checked November 21, 2026)",
      "No self-serve trial was found; the site path is a demo or strategy call (https://www.hellowarrant.com/demo/, checked December 16, 2026)",
      "Pricing is not published; ask for a quote by modules and seats (vendor email, November 20, 2026)",
    ],
    skipIf: "You need communications archiving and supervision of advisor email, text or chat, or an RIA-native stack with Wealthbox, Redtail or Orion integrations.",
  },
  advisorstream: {
    checked: { iso: "2026-12-14", label: "December 14, 2026" }, model: "published", startingAt: "From $158/mo (billed annually)", fromMonthly: 158,
    plans: [{ name: "Essentials (marketing only)", price: "$175/month, or $158/month billed annually", note: "AdvisorStream says yearly plans are 10% off" }, { name: "Growth (marketing only)", price: "$235/month, or $212/month billed annually", note: "adds licensed publisher content, done-for-you weekly newsletters, AI newsletter and social tools, nurturing campaigns and Video Studio" }, { name: "Essentials + website (bundled)", price: "$225/month, or $214/month billed annually" }, { name: "Growth + website (bundled)", price: "$400/month, or $380/month billed annually" }, { name: "Enterprise", price: C, note: "flexible compliance workflows, APIs, dashboards, named account manager" }],
    notes: ["AdvisorStream's pricing page has monthly and yearly toggles and a Bundled (marketing plus website) toggle marked 15% off; the figures above are the ones it displayed on December 14, 2026. Standalone website plans start at $75/month on the same page.", "The pricing page says CE courses and credits, weekly market videos and educational content are available in the US only."],
    source: "https://www.advisorstream.com/pricing/",
    highlights: ["Compliance approval system, archiving by email and CRM integrations on every plan", "Growth adds AI-powered newsletter builder, AI social posts and AI content recommendations", "Licensed publisher content and done-for-you weekly newsletters on Growth"],
    considerations: ["Confirm how your compliance team (or broker-dealer) approves AI-generated newsletters and posts before they send", "Check whether bundled website pricing beats your current site cost", "Ask what archiving by email captures and how long it is retained"],
    skipIf: "You want a pure writing assistant or a one-off social scheduler rather than a managed marketing system.",
  },
  grammarly: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "Free; Pro $12/mo", fromMonthly: 12, free: "Free plan available.",
    plans: [{ name: "Free", price: "$0/month" }, { name: "Pro", price: "$12/month" }, { name: "Enterprise", price: "Contact sales" }],
    notes: ["Grammarly offers invoicing for 10+ members on annual plans."],
    source: "https://www.grammarly.com/plans",
    highlights: ["AI writing help inside the apps and websites you use", "Full-sentence rewrites on Pro", "Team administration on Enterprise"],
    considerations: ["Check where text is processed if you paste client details", "Pro AI prompts have monthly limits", "Use your firm's approved tone and disclosures"],
    skipIf: "You need first drafts from scratch more than editing.",
  },
  levitate: {
    checked: { iso: "2026-12-14", label: "December 14, 2026" }, model: "contact", startingAt: C, plans: [{ name: "Relationship Intelligence Platform", price: "Contact sales", note: "one plan with every feature and a dedicated Success Specialist" }, { name: "Levitate Website", price: "Included free with any plan", note: "up to 25 pages" }, { name: "Website Prestige", price: "Add-on; contact sales", note: "up to 100 pages, designer-led, SEO and GEO tune-ups" }], source: "https://www.levitate.ai/plans",
    notes: ["As of December 14, 2026 Levitate's plans page describes one Relationship Intelligence Platform with every feature rather than separate Essential and Preferred tiers, and lists no platform price (it says to contact sales). Not found: no public platform price on https://www.levitate.ai/plans. The included website is shown at $0 with any plan. Handwritten cards are priced per card."],
    highlights: ["Email, social, texting and handwritten cards with a dedicated Success Specialist", "Lev AI assistant with AI email campaigns, meeting prep and an MCP server", "Review generation, custom surveys and a free website of up to 25 pages"],
    considerations: ["Ask for the full price including cards, ads and Website Prestige", "Ask about compliance review of AI-written emails and blog posts", "Ask about contract length"],
    skipIf: "You want a do-it-yourself email tool with published pricing.",
  },
  "snappy-kraken": {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    // Starting price = the marketing-automation (Campaigns) plan, which is what this directory lists Snappy Kraken for.
    // The $99/mo Websites: Foundations plan is a separate website product (plans below). Page title on 2026-12-17: "Plans from $199/Month".
    model: "published", startingAt: "From $199/mo (annual term)", fromMonthly: 199,
    plans: [{ name: "Campaigns: Foundations", price: "$199/month (annual term) + $199 setup" }, { name: "Campaigns: Grow", price: "$299/month (annual term) + $499 setup" }, { name: "Freedom360 (done for you)", price: "$899/month (annual term) + $499 setup" }, { name: "Websites: Foundations", price: "$99/month (annual term) + $499 setup" }, { name: "Websites: Grow", price: "$199/month (annual term) + $2,499 setup" }, { name: "Compliant texting (Convos)", price: "$99/month" }],
    source: "https://snappykraken.com/pricing",
    highlights: ["Marketing automation with original content for advisors", "Advisor websites and compliant texting", "Done-for-you Freedom360 option"],
    considerations: ["Setup fees apply to most plans", "Prices are on annual terms", "Check your broker-dealer's approval list"],
    skipIf: "You only need occasional social posts.",
  },
  canva: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "Free; Pro $144/yr", fromMonthly: 12, free: "Free plan available.",
    plans: [{ name: "Free", price: "$0" }, { name: "Pro", price: "$144/year for one person" }, { name: "Business", price: "$250/year per person" }, { name: "Enterprise", price: "Contact sales" }],
    notes: ["Canva says yearly billing saves from 16% versus monthly."],
    source: "https://www.canva.com/pricing/",
    highlights: ["Social posts, presentations, videos and logos", "Templates and a large stock library", "AI design features with a monthly AI allowance"],
    considerations: ["Brand kits are limited on Free", "Route public posts through marketing review", "Check AI allowance limits per plan"],
    skipIf: "You need advisor-specific pre-approved content; look at Snappy Kraken or FMG.",
  },
  buffer: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "Free; from $5/channel/mo", fromMonthly: 5, free: "Free forever plan for up to 3 channels.",
    plans: [{ name: "Free", price: "$0", note: "up to 3 channels, 10 scheduled posts per channel" }, { name: "Essentials", price: "$5/channel/month billed yearly ($60/year)" }, { name: "Team", price: "$10/channel/month billed yearly ($120/year)" }],
    source: "https://buffer.com/pricing",
    highlights: ["Schedule posts across social channels", "Simple per-channel pricing", "14-day free trial on paid plans"],
    considerations: ["Pricing is per channel, so count your accounts", "Buffer doesn't archive for compliance; check your archiving"],
    skipIf: "Your firm requires an archiving-integrated social tool.",
  },
  hootsuite: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "From $69/mo", fromMonthly: 69, free: "14-day free trial on each paid plan.",
    plans: [{ name: "Essentials", price: "$69/month", note: "1 user seat; up to 5 social accounts" }, { name: "Standard", price: "$99/user/month", note: "up to 10 social accounts" }, { name: "Professional", price: "$199/user/month" }, { name: "Advanced", price: "$399/user/month" }, { name: "Enterprise", price: "Custom" }],
    notes: ["Hootsuite says its listed prices are based on annual billing and exclude taxes; monthly billing is also offered at a higher per-user rate. Standard, Professional and Advanced are sold per user (seat); Essentials includes one seat."],
    source: "https://www.hootsuite.com/plans",
    highlights: ["Scheduling, content creation, analytics and listening", "Per-seat plans with approval workflows on higher tiers", "Enterprise governance controls"],
    considerations: ["Standard and higher plans are per seat; Essentials is one user", "Check archiving integration for compliance", "Compare against Buffer if you only need scheduling"],
    skipIf: "You only post to one or two accounts.",
  },
  descript: {
    checked: { iso: "2026-12-18", label: "December 18, 2026" }, model: "published", startingAt: "Free; from $16/person/mo", fromMonthly: 16, free: "Free plan available.",
    plans: [{ name: "Free", price: "$0", note: "60 media minutes/month" }, { name: "Hobbyist", price: "$16/person/month billed annually (or $24 monthly)", note: "one person only; 10 media hours; 400 AI credits", maxPeople: 1 }, { name: "Creator", price: "$24/person/month billed annually", note: "30 media hours; 800 AI credits; scale to 3", maxPeople: 3 }, { name: "Business", price: "$50/person/month billed annually", note: "40 media hours; 1,500 AI credits; scale to 5", maxPeople: 5 }, { name: "Enterprise", price: C }],
    notes: ["Descript says annual billing saves up to 35% over monthly. Hobbyist/Creator/Business prices above are the annual rates shown on descript.com/pricing December 18, 2026."],
    source: "https://www.descript.com/pricing",
    highlights: ["Edit video and audio by editing the transcript", "Underlord AI co-editor, Studio Sound, filler-word removal and Create Clips", "SOC 2 Type II; Enterprise adds SSO/SCIM and AI training opt-out"],
    considerations: ["Annual billing saves up to 35%, per Descript", "Review AI voice and avatar features against your marketing policy", "Keep compliance-approved versions of published videos"],
    skipIf: "You just need short clips from existing webinars; Klap or OpusClip is simpler.",
  },
  klap: {
    checked: { iso: "2026-12-07", label: "December 7, 2026" },
    model: "published", startingAt: "From $14.50/mo (annual)", fromMonthly: 14.5, free: "Free trial on 1 video, no credit card (downloads need a paid plan).",
    plans: [{ name: "Basic", price: "$14.50/month billed yearly ($174/year) or $29 monthly", note: "100 clips a month" }, { name: "Pro", price: "$29.50/month billed yearly ($354/year) or $59 monthly", note: "300 clips a month" }, { name: "Pro+", price: "$94.50/month billed yearly ($1,134/year) or $189 monthly", note: "1,000 clips a month" }],
    notes: ["Each generated short counts as one clip; source length doesn't use up the plan.", "Paid exports carry no watermark."],
    source: "https://klap.app/pricing",
    highlights: ["Clips videos up to 3 hours into shorts with a virality score", "Active-speaker reframing and animated captions in 99+ languages", "Schedules and publishes to TikTok, YouTube, Instagram, LinkedIn and Facebook"],
    considerations: ["Clip limits are per billing period", "Review every clip for context before posting", "Archive posted clips per your social media policy"],
    skipIf: "You don't record webinars, podcasts or long videos.",
  },
  "opus-clip": {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "Free; from $14.50/mo (annual)", fromMonthly: 14.5, free: "Free forever plan.",
    plans: [{ name: "Free", price: "$0/month" }, { name: "Starter", price: "$15/month", note: "monthly only, 150 credits" }, { name: "Pro", price: "$14.50/month billed annually ($174/year) or $29 monthly" }],
    source: "https://www.opus.pro/pricing",
    highlights: ["Turns long videos into short clips", "Animated captions and AI reframing", "Watermark removal and filler removal on paid plans"],
    considerations: ["Credits limit how much video you can process", "Review every clip for context before posting", "Archive posted clips per your social media policy"],
    skipIf: "You don't record webinars or long videos.",
  },
  jasper: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "From $59/mo (annual)", fromMonthly: 59, free: "Free trial offered.",
    plans: [{ name: "Pro", price: "$59/month billed yearly or $69 monthly" }, { name: "Business", price: "Custom pricing" }],
    source: "https://www.jasper.ai/pricing",
    highlights: ["AI agents for marketing teams", "Brand voice across content", "Business plan adds governance and account management"],
    considerations: ["Best value with a marketing team producing lots of content", "Compliance review still applies to every piece", "Compare against general assistants you already pay for"],
    skipIf: "You write one newsletter a month; a general assistant is enough.",
  },
  catchlight: {
    checked: { iso: "2026-12-07", label: "December 7, 2026" }, model: "published", startingAt: "From $2,500/yr", fromMonthly: 208,
    plans: [{ name: "Catchlight for Small Firms", price: "$2,500/year", note: "500 enriched profiles; AI lead scoring and AI-generated prospecting emails" }, { name: "Lead Portfolio Analysis", price: "$10,000 one-time", note: "up to 2,000 prospects and clients; for firms with $5B+ AUM" }, { name: "Enterprise", price: C }],
    source: "https://catchlight.ai/pricing",
    highlights: ["AI-powered lead scoring and enrichment of up to 500 profiles on the small-firm plan", "AI-generated prospecting emails, content recommendations and engagement suggestions", "Integrations with Snappy Kraken, Salesforce, Wealthbox and Redtail"],
    considerations: ["The small-firm plan is annual", "Ask how data is sourced and refreshed", "Have compliance review AI-drafted outreach before it sends"],
    skipIf: "You don't have a list of leads or referrals to prioritize yet.",
  },
  "linkedin-sales-navigator": {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "From $119.99/mo", fromMonthly: 89.99,
    plans: [{ name: "Core", price: "$119.99/month, or $1,079.88/year per license" }, { name: "Advanced", price: "$159.99/month, or $1,799.88/year per license" }, { name: "Advanced Plus", price: "Request a demo" }],
    source: "https://business.linkedin.com/sell/sales-navigator/compare-plans",
    highlights: ["Find and research prospects on LinkedIn", "Lead lists and pipeline tracking", "15+ sales integrations"],
    considerations: ["LinkedIn activity may be subject to supervision", "Annual billing on Core saves 25%, per LinkedIn", "Archive LinkedIn messages if your policy requires it"],
    skipIf: "Your clients don't use LinkedIn.",
  },
  fintrx: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "contact", startingAt: C, plans: [], source: "https://www.fintrx.com/",
    notes: ["FINTRX doesn't publish pricing; its /pricing URL returned not found."],
    highlights: ["Datasets on RIAs, broker-dealers and family offices", "Useful for recruiting, wholesaling and research", "Contact and firm data"],
    considerations: ["Aimed more at asset managers and recruiters than at individual advisors", "Ask about seat and data export limits", "Check how often data updates"],
    skipIf: "You're looking for individual retail clients.",
  },
  indyfin: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "From $99/user/mo", fromMonthly: 99,
    plans: [{ name: "Basic", price: "$99/user/month", note: "verified advisor profile, AI review summaries" }, { name: "Pro", price: "$129/user/month" }, { name: "Enterprise", price: "Contact us" }],
    source: "https://indyfin.com/pricing/",
    highlights: ["Verified advisor profiles and reviews", "Matching investors with independent advisors", "AI review summaries"],
    considerations: ["Review the SEC Marketing Rule requirements for testimonials", "Ask how matches are generated", "Billed monthly per user"],
    skipIf: "You get enough referrals and don't want to manage reviews.",
  },
  holistiplan: {
    checked: { iso: "2026-12-16", label: "December 16, 2026" }, model: "published", startingAt: "From $749/yr", fromMonthly: 62.42, free: "7-day free trial on every subscription plan.",
    plans: [{ name: "Basic Tax (federal only)", price: "$749/year (30 households), $1,599 (75), $1,949 (100), $2,649 (150), up to $11,049/year (750 households)" }, { name: "Premium Tax (federal + state)", price: "$1,499/year (30 households), $1,999 (75), $2,499 (100), $3,499 (150), up to $15,499/year (750 households)", note: "adds state tax scenarios and multi-year Roth conversion projections" }],
    notes: ["Holistiplan lists unlimited users and says insurance is included for 150 households and above (checked December 16, 2026)."],
    source: "https://www.holistiplan.com/pricing/",
    highlights: ["Scans federal tax returns and transcripts automatically", "Summary reports for client meetings", "Estate and insurance tools"],
    considerations: ["Price is set by household count", "Premium adds state scenarios; decide if you need them", "Tax advice still belongs with a qualified professional"],
    skipIf: "You rarely review client tax returns.",
  },
  "fp-alpha": {
    checked: { iso: "2026-12-16", label: "December 16, 2026" }, model: "published", startingAt: "From $870/yr", fromMonthly: 72.5,
    plans: [{ name: "All-in-one planning", price: "$1,995/year", note: "includes 55 Snapshots, 35 of them tax" }, { name: "Tax planning", price: "$1,125 for 75 credits, up to $9,750 for 750 credits" }, { name: "Estate planning", price: "From $1,790 for 10 credits" }, { name: "Insurance planning", price: "From $870 for 30 credits" }],
    notes: ["FP Alpha lists prices annually and offers volume and enterprise pricing through sales."],
    source: "https://fpalpha.com/pricing/",
    highlights: ["AI reads tax, estate and insurance documents", "Roth conversion modeling and missed-opportunity scans", "Visual reports and estate flowcharts"],
    considerations: ["Modules are priced by credits; estimate your volume", "Compare the all-in-one price with buying one module", "Have legal documents reviewed by professionals"],
    skipIf: "You only need tax-return scanning; compare Holistiplan.",
  },
  "wealth-com": {
    checked: { iso: "2026-12-07", label: "December 7, 2026" }, model: "contact", startingAt: C, plans: [], source: "https://www.wealth.com/pricing/",
    notes: ["Wealth.com says it sells annual contracts, paid in full or quarterly, priced by advisor seat with volume discounts. It lists Estate Planning, Tax Planning and combined estate-and-tax plans but publishes no prices.", "The vendor says licenses carry no per-client or per-document fees and include onboarding, implementation and standard integrations."],
    highlights: ["Estate document creation and execution, from simple to ultra-high-net-worth estates", "Ester AI extracts and summarizes estate plans and tax documents", "Multi-year, multi-state tax modeling integrated with estate planning"],
    considerations: ["Annual contract; ask about seat minimums and volume pricing", "Confirm how the attorney-review workflow fits your firm's unauthorized-practice-of-law policy", "Check integrations with your CRM and planning software"],
    skipIf: "You only need to summarize the occasional estate document; a lighter or free tool may be enough.",
  },
  vanilla: {
    checked: { iso: "2026-12-07", label: "December 7, 2026" }, model: "contact", startingAt: C, plans: [{ name: "Advanced", price: C, note: "visuals, reports, document creation, scenarios, V/AI summaries and copilot" }, { name: "Expert", price: C, note: "adds Estate Builder and AI-assisted abstractions" }, { name: "Enterprise", price: C, note: "roles, permissions and planner workflows" }],
    notes: ["Vanilla says pricing is per user by license type, with unlimited estate plans and no per-plan fee. Quotes come from its sales team.", "Vanilla says most firms are up and running within 3 to 6 weeks, and that the subscription includes onboarding, training (10+ hours of CE-eligible content) and access to its in-house specialists."],
    source: "https://www.justvanilla.com/pricing",
    highlights: ["V/AI plan summaries, document data extraction and an AI copilot", "Estate diagrams, gap analysis, tax projections and strategy scenarios", "In-house former attorneys for document abstraction (optional service)"],
    considerations: ["Ask which features are in Advanced vs. Expert before you buy", "Abstraction Services may cost extra; get it in the quote", "Plan for a multi-week implementation"],
    skipIf: "Your clients rarely have complex estates and you just need basic wills and trusts.",
  },
  luminary: {
    checked: { iso: "2026-12-07", label: "December 7, 2026" }, model: "contact", startingAt: C, plans: [{ name: "Luminary Go", price: C, note: "AI document summaries with citations, balance sheets, diagrams, strategy comparisons" }, { name: "Luminary Pro", price: C, note: "adds hypothetical scenario modeling, tax simulations and custom growth rates" }, { name: "Luminary Enterprise", price: C, note: "custom integrations, enhanced permissions, white-glove onboarding" }],
    notes: ["Luminary says pricing depends on factors specific to your team and quotes through a custom proposal; no prices are published.", "Luminary says its customers typically serve HNW and UHNW clients with net worth from $5 million to over $1 billion."],
    source: "https://www.withluminary.com/pricing",
    highlights: ["AI extracts and summarizes trust and estate documents with citations to the source page", "Entity and distribution diagrams, balance sheets and SLAT, GRAT, CRT and CLT modeling with a deterministic tax engine", "Integrations with eMoney, Orion, Addepar, Black Diamond, Salesforce and Snowflake; MCP access from ChatGPT and Claude"],
    considerations: ["Ask which features are in Go vs. Pro before you buy", "Confirm how attorneys, CPAs and trustees are invited and what each can see", "Luminary doesn't draft documents; pair it with your estate attorney or a document-creation tool"],
    skipIf: "Most of your clients have simple wills and basic trusts.",
  },
  "trust-and-will": {
    checked: { iso: "2026-12-15", label: "December 15, 2026" }, model: "published", startingAt: "Free; paid from $208/mo billed annually", fromMonthly: 208, free: "Free advisor plan; clients pay for their own estate plan at a 10% discount.",
    plans: [{ name: "Basic", price: "Free", note: "clients pay for their own plan; AI Estate Assistant and AI document summaries" }, { name: "Growth", price: "$208/mo billed annually", note: "up to 25 estate plans and a dedicated advisor solutions team" }, { name: "Premium", price: "$404/mo billed annually", note: "per-seat annual pricing with complimentary client estate plans" }],
    notes: ["Trust & Will lists optional attorney support for clients in certain states at $300 for 12 months."],
    source: "https://trustandwill.com/advisors",
    highlights: ["Guided will and trust creation for clients in all 50 states", "AI summaries of uploaded trusts, wills and powers of attorney", "Dashboard tracking notarization, trust funding and deed transfers"],
    considerations: ["Best suited to simpler estates; check complex-estate needs with an attorney", "Confirm compliance is comfortable with client referral links", "Compare the Growth plan's 25-plan cap with your expected volume"],
    skipIf: "Most of your clients are ultra-high-net-worth families with advanced trust structures.",
  },
  deepvest: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "contact", startingAt: C, plans: [{ name: "MCP Server (developers)", price: "$0.025/credit", note: "1,000 free credits/month; pay-as-you-go $1 = 40 credits; top-up packs from $5" }, { name: "Advisor Premium", price: C, note: "adds AdvisorLab, PlanLab, MonitorLab, tax optimization engine and Wealthbox CRM integration" }, { name: "Enterprise", price: C, note: "adds custom integrations, multi-user and team collaboration" }, { name: "Day One (new RIAs)", price: "$100/month per advisor for 12 months", note: "standard price $500/month; firms in their first two years with 3 or fewer advisors" }],
    notes: ["DeepVest's pricing page lists PlanLab as included in both Advisor Premium and Enterprise.", "Advisor features are on the quote-based Advisor Premium and Enterprise plans; DeepVest Day One publishes $100/month per advisor for 12 months ($500/month standard) for new RIAs in their first two years with 3 or fewer advisors."],
    source: "https://www.deepvest.ai/pricing",
    highlights: ["PlanLab: 11 planning domains with deterministic Social Security, Roth conversion, RMD and estate-tax calculators", "AdvisorLab turns prospect statements into proposals", "Complete audit trail; SOC 2 Type II; no training on client data"],
    considerations: ["Confirm which modules are in Advisor Premium vs. Enterprise", "Check whether your CRM and custodians connect (Wealthbox is listed on the pricing page)", "Ask whether you can import plans from your current planning software"],
    skipIf: "You only need a standalone planning tool and already have proposal and research software you like.",
  },
  conquest: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["Conquest says enterprise plans are scoped to the firm, not per seat, and include customization, guided implementation, dedicated support and unlimited plans, seats and advisors.", "A self-serve offering with a free trial is coming for US-based independent advisors and small firms (typically 10 or fewer); there is a free waitlist."],
    source: "https://conquestplanning.com/pricing",
    highlights: ["Strategic Advice Manager (SAM) ranks strategies and traces each one to its inputs", "Plans in about 15 minutes, per the vendor, versus a 10-hour industry average", "Headless engine for self-directed, hybrid and advisor-led models"],
    considerations: ["Independent advisors may need to wait for the self-serve launch", "Ask how SAM's recommendations are documented for compliance", "Confirm integrations with your CRM and custodian"],
    skipIf: "You want published per-seat pricing today.",
  },
  finturk: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $90/user/mo (annual)", fromMonthly: 90,
    plans: [{ name: "Pro", price: "$90/user/month billed annually, or $99 quarterly", note: "$10 AI credits per user per month" }, { name: "Max", price: "$135/user/month billed annually, or $149 quarterly", note: "unlimited AI usage (fair-use terms)" }, { name: "Enterprise", price: "Custom" }],
    notes: ["FinTurk says every feature is on every plan; tiers change AI credits and service level.", "On October 21, 2026 FinTurk announced unlimited AI usage for Max plan users, replacing the monthly AI credit; its pricing page says Max and Enterprise include unlimited AI usage under fair-use terms (checked December 17, 2026).", "FinTurk offers no free trial; it starts with a demo tailored to your firm, and every plan includes onboarding and migration by its team (checked December 17, 2026).", "FinTurk has no direct custodian integrations: portfolio and account data arrives through Orion, and it produces trade files formatted for your custodian."],
    source: "https://www.finturk.com/pricing",
    highlights: ["Finn, a native AI assistant that drafts tasks and automations for your approval", "FinBox AI inbox for Microsoft 365 or Gmail (early access)", "Model portfolios, drift monitoring and CashSweep inside the CRM"],
    considerations: ["FinBox is in early access; confirm availability for your firm", "Check how AI-drafted emails are archived for recordkeeping", "Estimate AI credit use on Pro, or compare with Max"],
    skipIf: "You're happy with your current CRM and don't want to migrate.",
  },
  slant: {
    checked: { iso: "2026-12-15", label: "December 15, 2026" }, model: "published", startingAt: "From $150/user/mo (annual)", fromMonthly: 150,
    plans: [
      { name: "Slant", price: "$150/user/month billed annually, or $180/user/month paid monthly on an annual agreement", note: "Notetaker, AI chat, agents, workflows and intake forms included; no add-ons" },
    ],
    notes: [
      "Annual contract either way. Direct imports from Redtail and Wealthbox, plus CSV.",
      "Slant contacted us in November 2026 asking to be included. We have no paid or affiliate relationship with Slant.",
      "Prices checked on Slant's pricing page on December 15, 2026; features checked on its site and docs on November 15, 2026. We haven't tested Slant hands-on; see our methodology.",
    ],
    source: "https://www.slant.app/pricing",
    highlights: [
      "Built-in AI notetaker for Zoom, Teams, Google Meet, Webex, Slack, phone and in-person meetings, writing notes and tasks onto the household",
      "Book Chat across the book, workflows, email and SMS sequences, branded intake forms and a PDF filler to DocuSign",
      "Direct feeds from 10 custodians including Schwab, Fidelity, BNY Pershing, Altruist and Raymond James, plus Black Diamond and Addepar; Redtail and Wealthbox import",
    ],
    considerations: [
      "Confirm how sent email and AI notes are archived",
      "Ask for the SOC 2 report type; the site says SOC 2 compliance but not Type I or Type II",
      "No Orion or planning-software integration is listed",
    ],
    skipIf: "Your firm runs on Orion or depends on planning-software sync, or you only want AI meeting notes for the CRM you already have.",
  },
  jiffyai: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "contact", startingAt: C, plans: [], free: "Free trial offered (per the vendor's site).",
    notes: ["JIFFYAI publishes no pricing (jiffy.ai/pricing returned not found on December 17, 2026); its site offers a free trial and demos."],
    source: "https://jiffy.ai/",
    highlights: ["Data warehouse and aggregation across custodians, CRMs, statements and email", "Unified Onboarding, Account Servicing and an Advisor Desktop workspace", "AI Advisor Companion for meeting prep, notes, follow-ups and daily guidance, plus an AI Notetaker that syncs to your CRM"],
    considerations: ["Ask which custodians and CRMs are pre-integrated for your firm", "Clarify which modules the trial and the quote include", "JIFFYAI says most firms go live in under 8 weeks; confirm who does the configuration"],
    skipIf: "You only need a CRM or a notetaker, not an onboarding and servicing platform.",
  },
  nevis: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["Nevis publishes no pricing: https://www.neviswealth.com/pricing returned not found on December 17, 2026, and neviswealth.com lists no product price; its site routes buyers to a demo request.", "As of the November 11, 2026 check, Schwab says the Nevis onboarding service for Schwab RIAs (Q1 2027) carries a separate fee through Schwab Advisor Center."],
    source: "https://www.neviswealth.com/",
    highlights: ["Agents for meeting prep, data collection and repeat work, with tasks created from meetings and emails", "Workflows that open Schwab and Fidelity accounts and run money movement without manual rekeying", "Native connections to Salesforce, Outlook, Teams, Zoom, Docusign, SharePoint and Box, plus an MCP connector for Claude"],
    considerations: ["Nevis replaces several point tools, so map which of your CRM, notetaker and onboarding contracts it would retire", "Ask which custodians beyond Schwab and Fidelity its account-opening workflows support", "Its named customers are large firms; ask for a reference your size", "If you custody at Schwab, ask what the Schwab onboarding integration (due in Q1 2027, sold separately through Schwab Advisor Center) costs on top of the Nevis license"],
    skipIf: "You're a solo advisor who wants a notetaker with published pricing and a self-serve trial.",
  },
  advisor360: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["Advisor360° publishes no prices (advisor360.com/pricing redirected to its home page when checked on December 17, 2026). Its home page describes one connected subscription; pricing comes through its sales team."],
    source: "https://www.advisor360.com/",
    highlights: ["Meeting Prep agent builds a personalized agenda from CRM, portfolio, plan and household data and flags missing beneficiaries or outside assets", "VIDA AI agents answer plain-language questions about a household or the whole book and act with advisor confirmation", "CRM, planning, trading, reporting, billing and compliance on one Unified Data Fabric"],
    considerations: ["It is a full platform; plan for a migration, not a plug-in", "Ask which modules and AI features are included in your quote", "Confirm custodian support for your book (Schwab account opening was a pilot in August 2026)"],
    skipIf: "You're happy with your CRM and only want an AI notetaker on top of it.",
  },
  knudge: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $79/mo (annual)", fromMonthly: 79, free: "Baker's Dozen plan: free indefinitely for up to 13 contacts, no credit card.",
    plans: [{ name: "Baker's Dozen", price: "$0", note: "up to 13 contacts, unlimited team members" }, { name: "Professional", price: "$79/month billed annually (includes one seat) + $39/month per additional user", note: "$99 and $49 when billed monthly; unlimited contacts and dedicated support" }, { name: "BD or Enterprise", price: C, note: "broker-dealers and organizations with 50+ users" }],
    notes: ["Every plan includes the free iOS, Android and web app for end clients. Knudge says yearly billing is about 20% cheaper than monthly."],
    source: "https://knudge.com/pricing/",
    highlights: ["Shared client to-do list with automated reminders by email, text or push notification", "Clients don't need to register; in-app messaging stays attached to each action item", "Quin integration turns meeting action items into dated client nudges and syncs completion back"],
    considerations: ["It tracks client tasks, not your CRM; check how completed items get back into your CRM", "Have compliance review texting and app messages against your recordkeeping policy", "The Quin integration needs a Quin account; ask about other notetaker connections"],
    skipIf: "Your clients rarely have action items, or your CRM's client portal already handles reminders.",
  },
  stratifi: {
    checked: { iso: "2026-12-14", label: "December 14, 2026" }, model: "published", startingAt: "From $5,995/yr", fromMonthly: 499.58,
    plans: [{ name: "Essential", price: "$5,995/year", note: "unlimited licenses; includes 500 accounts" }, { name: "Premium", price: "$16,995/year", note: "custom RTQ and fact finder, firmwide analytics, team branding; 1,500 accounts" }, { name: "Platinum", price: "$39,995/year", note: "enterprise customizations, dedicated relationship manager; 4,000 accounts" }],
    notes: ["All plans are annual subscriptions paid once a year. Additional account packs can be added to any plan."],
    source: "https://www.stratifi.com/pricing",
    highlights: ["AI document scanning extracts positions from any custodian statement", "PRISM risk score on a 1-10 scale across several risk factors", "Compliance alerts for Reg BI, share class, concentration and suitability"],
    considerations: ["Pricing is by account count; estimate how many accounts you'll analyze", "Ask about the API if you want to connect other tools", "Check the IPS and e-signature workflow against your compliance process"],
    skipIf: "You run fewer than a handful of proposals a year; an annual contract may not pay off.",
  },
  mili: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $60/seat/mo (annual; $80 monthly)", fromMonthly: 60, free: "30-day free trial, no credit card required.",
    plans: [{ name: "Starter Seat", price: "$60/month billed annually, or $80 monthly", note: "up to 30 meetings a month; assistant seat $10" }, { name: "Meeting Seat", price: "$100/month billed annually, or $120 monthly", note: "unlimited meetings, advanced meeting prep, Client Insights Engine; complimentary assistant seats" }, { name: "Agents Seat", price: "$70/month billed annually, or $80 monthly", note: "Onboarding, Planning, Prospect Research, Email Triage, Data Management and Scheduling agents; 100 credits a month; works alongside a Meeting Seat or Full Seat" }, { name: "Full Seat", price: "$170/month billed annually, or $200 monthly", note: "everything in Meeting Seat plus every Mili agent; 100 credits a month" }],
    notes: ["Mili prices per seat, per person, per month, and annual billing costs less. Its agents, including the Onboarding Agent, come with the Agents Seat or the Full Seat; the Starter Seat covers meeting notes for up to 30 meetings a month (checked December 17, 2026)."],
    source: "https://getmili.ai/pricing",
    highlights: ["Meeting notes without audio or video recordings and without a bot joining the call", "Agents for scheduling, onboarding forms, prospect research, marketing, documents and planning reports", "44 integrations listed, including Redtail, Wealthbox, Salesforce, Advyzon, eMoney and Global Relay (getmili.ai/integrations, checked December 19, 2026)"],
    considerations: ["The $60 Starter Seat is for notes only and caps meetings at 30 a month; agents need an Agents Seat or Full Seat", "Confirm your CRM fields map correctly before rollout", "Set transcript retention and consent rules with compliance first"],
    skipIf: "Your firm wants full audio recordings kept as the meeting record.",
  },
  vise: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["Vise publishes no fee schedule: https://vise.com/pricing returned not found on December 17, 2026, and vise.com lists no fee schedule. Its home-page FAQ lists account minimums: none for direct indexing, $125,000 for fixed income, and $250,000 in taxable assets for long-short."],
    source: "https://vise.com/",
    highlights: ["Personalized portfolios across equities, fixed income, alternatives and third-party models", "Household rebalancing with daily tax-loss harvesting and asset location", "Accounts stay at Schwab, Fidelity, Pershing, BNY, Goldman Sachs, Raymond James, Altruist or Interactive Brokers"],
    considerations: ["Ask for the full fee schedule, including any third-party model fees", "Vise acts as a money manager or sub-advisor on your accounts, so review the platform agreement with compliance", "Long-short is available at Schwab and Interactive Brokers; custodians set their own minimums"],
    skipIf: "You only need portfolio analytics or risk scoring, not a platform that trades your accounts.",
  },
  borderfolio: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $99/mo (founding offer)", fromMonthly: 99, free: "30-day trial without a card on the Founding Adviser plan.",
    plans: [{ name: "Founding Adviser", price: "$99/month or $999/year", note: "first 25 firms; held for the first 12 monthly payments or first year, then the Advisor rate; 1 adviser, 50 active clients, 30 statement imports a month" }, { name: "Advisor", price: "$149/month or $1,490/year", note: "1 adviser, 50 active clients, 30 imports a month; annual billing costs ten monthly payments" }, { name: "Practice", price: "$299/month or $2,990/year", note: "up to 3 advisers, 150 active clients, 100 imports a month; firm name, logo and contact block on reports; annual billing costs ten monthly payments" }, { name: "White Label", price: "$499/month or $4,999/year", note: "up to 25 advisers, 500 active clients, 1,000 imports a month; your brand only, on your own domain; extra clients on request" }],
    notes: ["Extra active clients on the Founding Adviser, Advisor and Practice plans are +25 for $29/month or $290/year. Borderfolio says firms beyond the plan limits can ask for a quote. Prices are in US dollars and exclude VAT where it applies.", "Only the Founding Adviser plan has a trial; Advisor, Practice and White Label start with the first payment."],
    source: "https://b2b.borderfolio.app/us-abroad/#pricing",
    highlights: ["Reads exports from brokers such as Interactive Brokers, Schwab, DEGIRO and Saxo directly; other statements go through AI extraction and adviser review before anything is confirmed", "Allocation, performance, currency and fund-domicile exposure, plus US-situs, dividend-withholding and relocation screens with sources and assumptions stated", "Firm-branded PDF portfolio reviews from frozen snapshots, with adviser commentary kept separate from the engine's analysis"],
    considerations: ["Built for clients outside the US: US-person taxation is reported as not modelled, so check fit if most of your clients are US residents", "Confirm your clients' brokers are on the direct-import list or test the extraction review on a real statement", "It sits beside your CRM, custodian and planning software rather than replacing them"],
    skipIf: "Your clients are US residents holding accounts at one or two US custodians that your portfolio reporting tool already aggregates.",
  },
  onpointe: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $50/user/mo", fromMonthly: 50, free: "Free 7-day trial on per-user plans; 10-day free trial of the AI optimizer.",
    plans: [{ name: "OnPointe \"Light\"", price: "$50/user/month", note: "risk questionnaires, lead generation, Investment Quick Score, compare FIAs to AGG" }, { name: "Recommended", price: "$100/user/month", note: "adds model portfolios, portfolio comparison, client reports, custom assets, Proxy Finder, Monte Carlo and stress testing, FIAs in portfolios" }, { name: "Company Plan", price: C, note: "custom pricing for multiple users: group admin, audit logging, external integrations, SSO/SAML add-on" }],
    notes: ["OnPointe's pricing page lists Light $50/user/month, Recommended $100/user/month, and a custom Company Plan (checked December 17, 2026). The earlier Minimalist $99 and Recommended (with Retirement Planner) $129 rows were gone from the page by November 15, 2026.", "Otto tier pricing is not published.", "OnPointe's Portfolio Optimizer page (onpointesoftware.com) offers a 10-day free trial of the AI optimizer (checked December 17, 2026)."],
    source: "https://onpointeriskanalyzer.com/pricing/",
    highlights: ["Otto AI assistant explains on-screen risk, growth, drawdown, Sharpe and Calmar figures and runs side-by-side what-if changes", "Multi-factor optimizer builds from the advisor's own models and TAMP or third-party strategies within plain-language rules", "Retirement Planner that illustrates FIAs, income riders and IUL borrowing alongside the risk score"],
    considerations: ["Confirm which pricing grid and which Otto capability tier your quote includes", "Ask how Otto conversation records are stored and exported for your books-and-records policy", "Ask for risk-score methodology documentation for your due-diligence file"],
    skipIf: "You need full cash-flow, tax and estate planning, or you're a fee-only RIA that never uses annuity or insurance products.",
  },
  pave: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["Pave Finance publishes no prices (pavefinance.com/pricing returned not found on December 17, 2026). Its capabilities page says direct indexing uses a flat-fee model with stable pricing across accounts, and its October 28, 2026 BetaNXT release says the software is licensed as SaaS with a monthly license fee."],
    source: "https://www.pavefinance.com/capabilities",
    highlights: ["One optimization engine for direct indexing, tax management, rebalancing and transitions", "Personalized, tax-aware portfolios for every account on any custodian (170+ integrated, per Pave)", "CIO controls to apply firm models and risk parameters across every account, plus an API backend"],
    considerations: ["Ask how Pave's affiliated broker-dealer and SEC-registered adviser are involved in your setup, and read its ADV Part 2A and Form CRS", "Confirm your custodians and how tax-lot data is imported", "Get the flat-fee schedule in writing, including any per-account or asset-based charges"],
    skipIf: "You're a solo advisor who mainly needs reporting or planning, or you're happy with model portfolios at a TAMP.",
  },
  investipal: {
    checked: { iso: "2026-12-07", label: "December 7, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["Investipal says pricing is available on request and there is no public price list (investipal.co/ai/ re-checked and investipal.co/pricing returned not found on December 7, 2026)."],
    source: "https://www.investipal.co/ai/",
    highlights: ["Statement scanning with per-cell source citations, then risk profiling, proposals and IPS in one flow", "Onboarding with e-signature and billing (AUM, flat, tiered or subscription) after the proposal is signed", "Alpha AI agent builds proposals end to end and prepares portfolio-review decks before meetings"],
    considerations: ["Client-portal performance reporting connects to Schwab today; confirm your custodians", "Ask which modules (proposals, IPS, onboarding, billing, Alpha) your quote includes", "Review every AI-built proposal and IPS before it reaches a client; Investipal says outputs are drafts"],
    skipIf: "You only need a meeting notetaker, or your all-in-one platform already handles proposals, billing and reporting.",
  },
  cais: {
    checked: { iso: "2026-12-07", label: "December 7, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["CAIS says financial advisors get free, turnkey access to products through CAIS Marketplace (checked December 7, 2026). It publishes no fees for CAIS Solutions (SaaS), Capital Markets or Custom Funds, and each fund or note carries its own product-level fees set out in its offering documents.", "CAIS doesn't state whether its Claude connector needs a particular Claude plan; see Claude pricing and ask both vendors."],
    source: "https://www.caisgroup.com/financial-advisor",
    highlights: ["Marketplace menus of private markets, hedge funds and structured notes, with Mercer due diligence reports and CAIS IQ learning", "CAISey AI agent answers questions such as fund liquidity terms from the platform's fund documents", "Claude for Financial Advisors connector (Oct 27, 2026) for eligibility, capital calls, unfunded commitments and repurchase windows"],
    considerations: ["Confirm each client meets the fund's eligibility standard (accredited investor, qualified purchaser or other) before you discuss a product", "Verify any AI answer about fund terms against the offering documents, and keep the record", "Ask what CAIS Solutions costs for your firm and which custodians and reporting tools it connects to"],
    skipIf: "Your clients don't use alternatives or structured notes, or you want a general AI assistant rather than a product platform.",
  },
  icapital: {
    checked: { iso: "2026-12-07", label: "December 7, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["iCapital publishes no platform pricing on its site (checked December 7, 2026); firms are asked to contact iCapital. Each fund, note or annuity carries its own product-level fees and terms."],
    source: "https://icapital.com/wealth-managers/",
    highlights: ["Marketplace for private equity, private credit, real assets and hedge funds, plus a structured investments and annuities platform", "Architect portfolio construction tool shows the impact of alternatives and structured investments with historical simulations", "Claude for Financial Advisors connector (Sep 15, 2026) for private fund holdings, valuations, transactions and performance"],
    considerations: ["Ask which modules (Marketplace, Architect, lifecycle, reporting) your firm or broker-dealer already licenses", "Check client eligibility for each product and read the offering documents before relying on an AI summary", "Confirm how Claude access is permissioned and logged before advisors query client holdings"],
    skipIf: "Alternatives, structured notes and annuities aren't part of how you build portfolios.",
  },
  performativ: {
    checked: { iso: "2026-12-16", label: "December 16, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["Performativ publishes no pricing; performativ.com/pricing did not return a pricing page on December 16, 2026. Its demo scheduler (performativ.com/demo, checked December 16, 2026) books a 1-hour meeting.", "Performativ MCP is available to existing Performativ clients and needs an AI assistant plan that supports connectors (performativ.com/mcp, checked December 16, 2026)."],
    source: "https://www.performativ.com/demo",
    highlights: ["Performativ MCP (launched November 19, 2026, in Beta) connects ChatGPT, Claude, Gemini, Microsoft Copilot, Grok and Perplexity to client and portfolio data", "Read-only; off by default, switched on per user by an administrator; every request runs with the user's own permissions and is logged", "Hosted in the EU on AWS Stockholm; no client data or answers stored by the connector, per Performativ"],
    considerations: ["Confirm US custodian coverage and SEC or FINRA recordkeeping fit; Performativ's materials center on European regulation", "Use an AI assistant plan whose data terms your firm has approved, since answers are handled under that agreement", "Decide who gets the audit-log permission, since record-history answers follow it"],
    skipIf: "You're a US RIA that doesn't run on Performativ, or you want a self-serve tool with published pricing.",
  },
  milemarker: {
    checked: { iso: "2026-12-16", label: "December 16, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["Milemarker publishes no pricing; milemarker.co/pricing redirected to its contact page on December 16, 2026. Its Data Engine page (milemarker.co/data-engine, checked December 16, 2026) says pricing is custom, based on data needs and scale, and that pricing scales with usage. Its contact page offers a 30-minute strategy call.", "Milemarker Firm MCP runs on top of a Milemarker tenant (milemarker.co/data-engine/mcp, checked December 16, 2026), so it is for firms that already run on Milemarker or are buying the platform."],
    source: "https://www.milemarker.co/contact",
    highlights: ["Milemarker Firm MCP (launched September 22, 2026) connects Claude, ChatGPT, Codex and Gemini to reconciled firm data; Milemarker's home page also names Grok and Microsoft Copilot", "Signed in as the user, with entitlements, row-level security and PII masking applied beneath the MCP; reads are immediate, and builds or changes wait for approval", "Runs inside Milemarker's SOC 2 Type II environment; Milemarker is the data processor and the firm is the data controller, per Milemarker"],
    considerations: ["Confirm with Milemarker that Firm MCP is turned on for your firm; its MCP page still says it is rolling out across partner firms", "Agree with your CCO which roles may approve builds and admin actions, since the MCP can change the platform after approval", "Use an AI assistant plan whose data terms your firm has approved", "Budget for the Milemarker platform itself; Firm MCP is not a standalone product with a published price"],
    skipIf: "You don't run on Milemarker and don't want to buy a data platform, or you want a self-serve tool with published pricing.",
  },
  "orion-risk-intelligence": {
    checked: { iso: "2026-12-16", label: "December 16, 2026" }, model: "published", startingAt: "$275/user/mo", fromMonthly: 275, free: "Free trial offered.",
    plans: [{ name: "Orion Risk Intelligence (standalone)", price: "$275/user/month", note: "Orion says annual billing gets a 10% discount" }, { name: "Orion Advantage Stack", price: C, note: "adds Orion Compare Tool, pre-trade compliance and integrated proposal workflow" }],
    notes: ["The standalone price includes 100+ stress tests, regression modeling, portfolio construction, the 3D Risk Profile, asset drift monitor, custom asset builder, personalized proposal builder, Morningstar data and the proposal and IPS solution (checked December 16, 2026).", "Orion says Risk Intelligence is pending broker-dealer approval for broker-dealer-affiliated advisors."],
    source: "https://orion.com/advisor-tech/risk-intelligence",
    highlights: ["3D Risk Profile scores risk required, risk capacity and risk preference", "100+ regularly updated macro and historical stress-test scenarios, plus custom scenarios", "Proposal builder and IPS; holdings flow in from Orion Portfolio Accounting"],
    considerations: ["Per-user pricing adds up for teams; compare against per-Center or per-account pricing elsewhere", "If you're at a broker-dealer, confirm it has approved Risk Intelligence", "Check how scenario assumptions and results are documented for client files"],
    skipIf: "You only need a simple risk questionnaire, or you won't run stress tests in client meetings.",
  },
  bquest: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["bQuest says it tailors pricing to each firm's size, structure and how it serves clients, and asks firms to contact it for a quote (checked December 17, 2026)."],
    source: "https://www.thebquest.com/",
    highlights: ["Vetted aging-care and end-of-life specialists in 20+ categories, each through a 4-step vetting process, per the vendor", "Client-directed access, advisor-guided support or a white-glove Care Concierge service", "Advisor training modules plus a pre-built marketing kit to introduce the service to clients"],
    considerations: ["Ask how referrals are documented and whether any provider pays to be in the network", "Have compliance review the client-facing marketing kit before you use it", "Confirm which regions have local providers in each care category your clients need"],
    skipIf: "Your clients rarely face aging-care or caregiving decisions and you already have a trusted local referral list.",
  },
  "healthspan-wealth": {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["Healthspan Wealth publishes no pricing; firms are asked to request a demo through its site (checked December 17, 2026)."],
    source: "https://healthspanwealth.com/",
    highlights: ["Connects advisors and families with vetted healthcare, caregiving, estate planning and lifestyle professionals", "Evergreen discovery: next best actions, family trees of choice and meeting prep from systems of record", "AI-assisted, event-based journeys and compliance-friendly pathways for sensitive family conversations"],
    considerations: ["Ask which systems of record it connects to for meeting prep", "Request the security documentation it offers before sharing any health information", "The platform is new; ask for a reference firm already using it"],
    skipIf: "You want a self-serve tool with published pricing today.",
  },
  ontrade: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["OnTrade publishes no pricing (ontrade.ai/pricing returned not found on December 17, 2026). Demos are requested through its site or demo@ontrade.ai."],
    source: "https://ontrade.ai/",
    highlights: ["One household-centered view across CRM, planning, portfolio, custody and reporting systems", "AI agents draft proposals, portfolio reviews, rebalances and meeting briefs within firm policy for team approval", "Deterministic calculations with figures traced to source data; read-only by default and every agent action logged"],
    considerations: ["Confirm your CRM, portfolio and custodian systems are on its integration list (it names Salesforce, Microsoft 365, Orion, Tamarac, FactSet and Red Black)", "Ask for the SOC 2 report and the model providers used for each workflow", "Scope which workflows go first and who approves agent write-backs"],
    skipIf: "You're a solo advisor who only needs a notetaker or a single planning tool.",
  },
  "luna-compliance": {
    checked: { iso: "2026-12-11", label: "December 11, 2026" }, model: "published", startingAt: "Free; paid from $199/mo", fromMonthly: 199,
    free: "Free Calendar plan (1 user, no card); 30-day money-back guarantee on paid plans.",
    plans: [
      { name: "Calendar", price: "$0", note: "1 user; compliance calendar and reminders" },
      { name: "Solo", price: "$199/month or $1,990/year", note: "up to 2 users; 10 Marketing Rule reviews a month" },
      { name: "Firm", price: "$999/month or $9,990/year", note: "up to 10 users; 250 reviews a month; personal trading; email archiving" },
      { name: "Firm Plus", price: "$2,499/month or $24,990/year", note: "up to 25 users; unlimited reviews; annual review testing; SSO" },
      { name: "Enterprise", price: "From $3,500/month", note: "more than 25 users; everything in Firm Plus; several entities; custom retention" },
    ],
    notes: ["Luna says there is no setup fee, no per-account or per-channel fee, and extra seats above a tier are $50/user/month. Annual plans cost 10 months' price.", "Luna says it has no SOC 2 report yet (work toward SOC 2 Type 2 began October 6, 2026) and no CRM or portfolio-system integrations today."],
    source: "https://lunacompliance.io/pricing",
    highlights: ["Marketing review against the SEC Marketing Rule, each finding citing its rule with a recommended action", "Personal trading and preclearance, calendar, policies, attestations and email archiving on one record", "Every price published; free Calendar plan"],
    considerations: ["Ask for its security documentation: Luna says it has no SOC 2 report yet", "Check monthly marketing-review limits against how much you publish", "Email archiving is email only and starts on Firm; list your other channels"],
    skipIf: "You need archiving of text, chat, video or AI tools, or a SOC 2 report from day one.",
  },
  hadrius: {
    checked: { iso: "2026-12-14", label: "December 14, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["Hadrius publishes no price. Not found on December 14, 2026: https://www.hadrius.com/pricing returned not found, and hadrius.com lists no product price. Fees are quoted after a demo."],
    source: "https://www.hadrius.com/",
    highlights: ["AI marketing review, communications supervision and archiving, trade surveillance and testing in one platform", "Zero-data-retention AI, per Hadrius", "RIA workflows for Rule 206(4)-7 annual reviews and Marketing Rule; broker-dealer 17a-4/WORM retention"],
    considerations: ["List the modules you need and get each priced in writing", "Confirm which communication channels are included and which are add-ons", "Ask about data export terms if you ever leave"],
    skipIf: "You're a solo RIA that only needs a compliance calendar and occasional marketing review.",
  },
  luthor: {
    checked: { iso: "2026-12-14", label: "December 14, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["Luthor publishes no price. Not found on December 14, 2026: https://www.luthor.ai/pricing returned not found, and luthor.ai lists no product price. It routes buyers to a demo."],
    source: "https://www.luthor.ai/",
    highlights: ["Pre-publication review of text, images, video, audio, SMS, social and URLs against regulations and internal policies", "Checks claims against your approved knowledge base and detects PII", "SOC 2 Type II and zero data retention, per Luthor"],
    considerations: ["Ask how findings and approvals are stored for your books and records", "Confirm SEC Marketing Rule coverage specifically, not only FINRA and FTC rule sets", "A named person still approves every advertisement"],
    skipIf: "You publish a few pieces a month and a compliance consultant already reviews them.",
  },
  "theta-lake": {
    checked: { iso: "2026-12-14", label: "December 14, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["Theta Lake publishes no product price. Not found on December 14, 2026: thetalake.com lists no product price, and https://thetalake.com/pricing returned not found. Quotes come from its sales team."],
    source: "https://thetalake.com/",
    highlights: ["Capture, archiving and supervision across email, chat, voice, video and AI communications", "Captures AI prompts and responses and detects risky AI use", "Leader and Furthest in Vision, 2026 Gartner Magic Quadrant for DCGA, per Theta Lake"],
    considerations: ["List the collaboration and AI tools your advisors use and confirm each is covered", "Ask how it works alongside your existing archive", "Get pricing per user and per channel"],
    skipIf: "Your advisors only use email and your broker-dealer already archives it.",
  },
  "bento-engine": {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $149/lead advisor/mo", fromMonthly: 124.92,
    plans: [{ name: "Starter (1 program)", price: "$149/month or $1,499/year per lead advisor", note: "choose Life in Numbers, Life Events or Children & Wealth" }, { name: "Plus (2 programs)", price: "$199/month or $1,999/year per lead advisor" }, { name: "Premium (3 programs)", price: "$249/month or $2,499/year per lead advisor", note: "Life in Numbers, Life Events and Children & Wealth" }],
    notes: ["Bento Engine publishes prices per lead advisor on its Packages and Pricing page (checked December 17, 2026); yearly billing works out to $125, $167 or $208 a month, and Bento says paying yearly gets 3 months free, though its listed prices work out to about 2 months free. Its /pricing URL still returns not found. Demos are available."],
    source: "https://www.bentoengine.com/packages-and-pricing/",
    highlights: ["Alerts for life events and age-based milestones across your book", "Client-ready visuals, talking points and email templates", "MCP layer gives AI agents access to Bento content (October 2026)"],
    considerations: ["Confirm it integrates with your CRM (its tours cover Salesforce and Wealthbox)", "Ask how content is approved by your compliance team", "The MCP layer is aimed at enterprises and large RIAs"],
    skipIf: "Your CRM data on clients' ages and life events is thin; alerts depend on it.",
  },
  finny: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "$50/advisor/mo + 20 bps on sourced assets", fromMonthly: 50,
    plans: [{ name: "Pay As You Grow", price: "$50/advisor seat/month", note: "plus 20 bps a year on new assets from FINNY-sourced clients, billed quarterly while they stay" }, { name: "Enterprise", price: C }],
    notes: ["FINNY says the 20 bps fee applies only to new clients it sourced through outreach, never to your existing book, and stops when the client leaves.", "Optional add-ons such as dedicated Growth Strategist support are available."],
    source: "https://www.finny.com/pricing",
    highlights: ["AI scans households for money-in-motion signals", "F-Score ranks prospects by likelihood to convert", "AI-drafted outreach and content in your voice, with optional approval"],
    considerations: ["Model the 20 bps trail against your fee on a typical new client", "Have compliance review automated outreach and content", "Ask how sourcing is attributed (FINNY uses custodial data)"],
    skipIf: "You grow mainly by referral and don't want an ongoing revenue share.",
  },
  wealthfeed: {
    checked: { iso: "2026-12-07", label: "December 7, 2026" }, model: "published", startingAt: "$2,399/yr", fromMonthly: 200,
    plans: [{ name: "Annual Plan", price: "$2,399/year", note: "1,200 credits upfront (1 credit per lead), 1,000 monitored contacts, Marketing Hub (email, LinkedIn, direct mail), export anytime" }, { name: "Additional credits", price: "$1 per credit" }, { name: "WebLeads Website Concierge", price: "From $365/year plus $1 per chat", source: "https://www.wealthfeed.com/webleads/" }],
    notes: ["Credits: 1 unlocks a Discover profile, 1 enriches an existing prospect, 3 send a handwritten note, and 8 unlock a lead and take it exclusive. Unused credits roll over to the next year.", "WealthFeed's FAQ says you can cancel at any time and there are no limits on data export.", "WebLeads pricing was read on wealthfeed.com/webleads/ on December 7, 2026."],
    source: "https://www.wealthfeed.com/pricing",
    highlights: ["Money-in-motion prospect database (10mm+, per WealthFeed) with contact and net-worth enrichment", "Marketing Hub sequences across email, LinkedIn and handwritten direct mail from a separate sending domain, with Proofpoint review", "Enterprise supervision: role-based access, audit trails, content approval workflows, SOC 2 Type II and SSO/SAML"],
    considerations: ["Leads aren't exclusive unless you spend 8 credits; budget credits for exclusives and handwritten notes", "Have compliance approve every campaign and AI-drafted reply under the Marketing Rule or FINRA Rule 2210", "Ask which CRMs it integrates with; the site shows logos but we couldn't confirm named integrations"],
    skipIf: "You grow by referral only, or your firm won't approve automated outreach to purchased data.",
  },

  fynancial: {
    checked: { iso: "2026-12-07", label: "December 7, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["Fynancial says pricing is by households served, not advisor seats, and asks firms to request a demo. fynancial.com/pricing returned 404 on December 7, 2026."],
    source: "https://fynancial.com/",
    highlights: ["White-labeled iOS/Android client app under the firm's brand", "Intelligence AI: held-away assets, portfolio drift, life events and prioritized action list with human approval", "SOC 2 Type II and ISO 27001:2022; archives to Global Relay, Smarsh and Theta Lake"],
    considerations: ["Ask for household pricing bands and implementation timeline (vendor cites 60–90 days for many firms)", "Confirm your CRM, planning and archival vendors are on the integration list", "Map which AI signals compliance will allow to reach clients after advisor approval"],
    skipIf: "You only need a meeting notetaker or a simple portal, not a branded mobile app.",
  },
  precisefp: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $89/mo", fromMonthly: 89, free: "14-day free trial.",
    plans: [{ name: "Standard", price: "$89/month", note: "one user, one team, 100 account profiles" }, { name: "Additional user", price: "+$49/month" }, { name: "Additional team", price: "+$25/month" }, { name: "100 more account profiles", price: "+$15/month" }, { name: "Enterprise", price: "Custom", note: "for businesses with 10+ employees" }],
    notes: ["PreciseFP's pricing page was last checked on December 17, 2026. The monthly price updates automatically as users, teams or account profiles are added."],
    source: "https://precisefp.com/pricing/",
    highlights: ["AI builds client-ready intake forms from a plain-language prompt", "Prefills known client data and sends by link or email with firm branding", "KYC-oriented authentication; part of the Docupace family"],
    considerations: ["Ask which CRMs, custodians and planning tools receive completed form data", "Confirm whether AI assistants and OCR document extraction are in your quote", "Have compliance review every template before clients see it"],
    skipIf: "You only need meeting notes, not client-facing intake forms.",
  },
  yourstake: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $600/seat/yr", fromMonthly: 50,
    plans: [{ name: "AdvisorCore Starter", price: "$600/seat/year", note: "200 usage credits per seat per year" }, { name: "AdvisorCore Core", price: "$1,000/seat/year", note: "500 credits" }, { name: "AdvisorCore Pro", price: "$3,000/seat/year", note: "2,000 credits" }, { name: "ValuesCore Explainer", price: "From $999/seat/year or $99/seat/month" }, { name: "ValuesCore Professional", price: "From $2,999/seat/year or $299/seat/month" }, { name: "ValuesCore Champion", price: "From $4,999/seat/year or $499/seat/month" }, { name: "ValuesCore Analyst Terminal", price: "From $9,999/seat/year or $999/seat/month" }],
    notes: ["All AdvisorCore plans include the Portfolio, Document and Meeting Assistants; tiers differ by usage credits."],
    source: "https://www.yourstake.org/product-features/pricing",
    highlights: ["Document Assistant autofills Altruist, Schwab and Apex account-opening forms", "Meeting Assistant syncs notes and tasks to Wealthbox and Redtail", "ValuesCore values-alignment reporting and fund screening"],
    considerations: ["Estimate credit use; heavy users may need Core or Pro", "Check form templates for your custodian", "Confirm how meeting recordings are retained"],
    skipIf: "You don't open many new accounts and don't need values-based reporting.",
  },
  fmg: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "From $79/mo + setup", fromMonthly: 79,
    plans: [{ name: "Website: Essential", price: "From $79/month + $795 setup" }, { name: "Website: Premium", price: "From $149/month + $2,995 setup" }, { name: "Marketing: Essential", price: "From $99/month + $199 setup" }, { name: "Marketing: Premium", price: "From $269/month + $199 setup" }, { name: "Marketing: Do It For Me", price: "From $895/month + $499 setup" }, { name: "Website + marketing bundles", price: "From $178/month + $994 setup" }],
    source: "https://fmgsuite.com/pricing/",
    highlights: ["Websites, digital marketing and compliant texting", "Content library for financial professionals", "Done-for-you marketing service"],
    considerations: ["Setup fees vary a lot by plan", "Add-ons like tailored copywriting cost extra", "Ask about broker-dealer approval"],
    skipIf: "You want to build your own site with a general website builder.",
  },
  "twenty-over-ten": {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "contact", startingAt: C, plans: [], source: "https://www.twentyoverten.com/",
    notes: ["Twenty Over Ten's pricing URL redirects to its home page; no prices were shown when we checked."],
    highlights: ["Websites for financial advisors", "Marketing suite built around the site", "Design-forward templates"],
    considerations: ["Ask about setup fees and contract length", "Check compliance review integrations", "Ask what content is included"],
    skipIf: "You want a done-for-you marketing service.",
  },
  "advisor-websites": {
    checked: { iso: "2026-12-17", label: "December 17, 2026" },
    model: "published", startingAt: "Websites from $99/mo + setup", fromMonthly: 99,
    plans: [{ name: "Websites: Foundations", price: "$99/month (annual term) + $499 setup" }, { name: "Websites: Grow", price: "$199/month (annual term) + $2,499 setup" }],
    notes: ["Advisor Websites is a Snappy Kraken company (acquired May 2022); its Plans link points to Snappy Kraken's pricing page, which is where these prices come from."],
    source: "https://snappykraken.com/pricing",
    highlights: ["Personalized website design for advisors", "Digital marketing and scheduling tools", "Compliance workflows"],
    considerations: ["Pricing is now on Snappy Kraken's page", "Setup fees apply", "Existing customers may be on older contracts"],
    skipIf: "You already use Snappy Kraken; it's the same company.",
  },
  marloo: {
    checked: { iso: "2026-12-08", label: "December 8, 2026" }, model: "published", startingAt: "From $149/advisor/mo", fromMonthly: 149, free: "14-day trial of Firm and 10 free meeting summaries, per the vendor.",
    plans: [
      { name: "Starter", price: "Free for two weeks", note: "Full Firm access, meeting capture and follow-up tasks, workflows" },
      { name: "Firm", price: "$149/advisor/month", note: "Rolling monthly plans; admin and support seats are free" },
      { name: "Enterprise", price: "Custom", note: "For firms with 10+ advisors; adds SSO and access controls, retention and privacy controls, custom storage and integrations" },
    ],
    notes: ["Only advisors need a paid seat; Marloo says admin and support seats are free on every plan. Annual billing is available by contacting Marloo.", "Prices and features checked on marloo.com/us/pricing and marloo.com/us/crm-for-financial-advisors on December 8, 2026. We have no paid or affiliate relationship with Marloo, and we have not tested it hands-on; see our methodology."],
    source: "https://www.marloo.com/us/pricing",
    highlights: ["Client record filled from meetings, email, files and custodian data, with notes, review prep and follow-ups drafted for advisor approval", "Holdings synced daily from 120+ custodians through Morningstar ByAllAccounts, per Marloo", "Account forms filled from the client file and sent for signature through your own DocuSign account"],
    considerations: ["Confirm which custodians and CRM imports apply to your firm before you migrate", "Marloo says it is SOC 2 Type 2; ask to see the report", "Ask what annual billing costs; the pricing page does not say"],
    skipIf: "You want to keep your current CRM and only need an AI note-taker.",
  },
  kerdora: {
    checked: { iso: "2026-12-08", label: "December 8, 2026" }, model: "published", startingAt: "$299/mo", fromMonthly: 299, free: "14-day free trial, no credit card required.",
    plans: [
      { name: "Kerdora", price: "$299/month billed monthly", note: "One plan with all 8 planning modules, Dora AI, spending tracker, client portal and Guides, and every integration; a yearly option saves $589 per the page" },
    ],
    notes: ["Kerdora has no separate pricing page; the price is in the pricing section of kerdora.com, checked December 8, 2026. We have no paid or affiliate relationship with Kerdora, and we have not tested it hands-on; see our methodology."],
    source: "https://www.kerdora.com/",
    highlights: ["Plan building with 8 planning modules, custom deliverables and a client portal with Guides", "Dora, an AI planning agent that updates plans and drafts Guide sections and tasks, with advisor approval before changes are applied, per Kerdora", "Integrations with Slant, CurrentClient, Google Drive and Plaid, plus CSV holdings imports from Altruist and Schwab"],
    considerations: ["Kerdora's launch post described a SOC 2 audit as underway and its homepage now lists SOC 2 Type II; ask to see the report", "The integrations page lists Altruist and Schwab as CSV imports, not live feeds", "Check the yearly price before you commit; the page shows only the savings amount"],
    skipIf: "You need a live custodian feed or a CRM sync beyond the short integration list.",
  },
  bloks: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From CAD $89 per advisor per month (annual)", free: "Every plan starts with an onboarding session with a Bloks team member, then 14 days free.",
    plans: [
      { name: "Bloks Companion", price: "CAD $89/advisor/month billed annually, or CAD $119 month to month", note: "meeting notes, follow-up drafts, coaching, client profiles, commitment tracking, PDF forms and compliance letters" },
      { name: "Bloks Un-CRM", price: "CAD $149/advisor/month billed annually, or CAD $199 month to month", note: "limited access; everything in Companion plus asset, liability and insurance tracking per household, unlimited document storage and client segmentation" },
      { name: "Assistant seat", price: "CAD $69/month billed annually, or CAD $99 month to month", note: "added to either plan" },
      { name: "Teams of 20 or more", price: "Contact vendor", note: "central billing and admin, retention controls and a named success manager" },
    ],
    notes: ["All prices are in Canadian dollars (CAD), as stated on Bloks's pricing page. We do not convert them to US dollars.", "Bloks is focused on Canadian advisors, and Bloks Un-CRM is in limited access: Bloks says it opens the Un-CRM to a few practices at a time. No contract on monthly plans.", "Prices and features checked on bloks.ai/pricing and bloks.ai on December 17, 2026. Bloks asked to be listed in December 2026. We have no paid or affiliate relationship with Bloks, and we have not tested it hands-on; see our methodology."],
    source: "https://www.bloks.ai/pricing",
    highlights: ["Meeting notes and summaries without a bot on the call, on Teams, Zoom, Meet, Webex or in person", "Follow-up emails drafted, with client profiles and commitment tracking", "PDF forms and compliance letters, including KYP letters, prepared for review", "Works on its own or alongside Salesforce, Wealthbox, Equisoft, Pipedrive, Laylah, Maximizer, Cloven and Zoho CRM"],
    considerations: ["Prices are in Canadian dollars, and Bloks describes its compliance around Canada: SOC 2 Type II, PIPEDA, Quebec's Law 25 and Canadian data residency", "Bloks Un-CRM is in limited access, so ask whether your practice can get it", "The trial starts after an onboarding session with a Bloks team member"],
    skipIf: "You want a CRM priced and supported around US rules and US custodians.",
  },
  "vision-prism": {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From US$59.99/mo", free: "14-day free trial, no credit card required.",
    plans: [
      { name: "Monthly", price: "US$59.99/month", note: "complete Prism workflow, unlimited clients, one licensed device" },
      { name: "Annual", price: "US$599/year", note: "complete Prism workflow, unlimited clients, one licensed device" },
    ],
    notes: ["Prices are shown in US dollars; the store displays the price available in your region. The trial runs on an iPad or Android tablet and ends without an automatic charge.", "Prices and features checked on vision.money/prism and vision.money/prism/pricing.html on December 17, 2026. Vision Prism was submitted through our claim form in December 2026. We have no paid or affiliate relationship with Vision Prism, and we have not tested it hands-on; see our methodology."],
    source: "https://www.vision.money/prism/pricing.html",
    highlights: ["Imports PDF statements, screenshots, photos, Excel and CSV files into one client view, with no bank or broker connection", "Consolidates holdings across institutions, accounts and base currencies", "Allocation, returns, historical market-event backtests and model portfolio comparison", "Goal funding review, daily value updates, alerts and portfolio history across review dates"],
    considerations: ["Runs on iPad and Android tablets only", "Daily price updates do not sync transactions; confirm trades, deposits and withdrawals from the client's latest records", "Check extracted holdings before relying on the analysis"],
    skipIf: "You need desktop access or a direct custodian data feed.",
  },
  feathery: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "contact", startingAt: C, plans: [],
    notes: ["Feathery publishes no prices. Its pricing page says every quote is personalized based on workflows and volume, starting with a time-boxed pilot and then an annual plan (checked December 17, 2026).", "Feathery submitted its tool in December 2026. We have no paid or affiliate relationship with Feathery, and we have not tested it hands-on; see our methodology."],
    source: "https://www.feathery.io/pricing",
    highlights: ["Client onboarding and KYC, and custodial account opening, for RIAs, broker-dealers and banks", "Advisor transitions and repapering, and branded proposal generation", "Document intelligence with human review on low-confidence values, plus NIGO checks", "Branded client portal for sharing information, uploading documents and signing"],
    considerations: ["Pricing is quote-only, so ask for a quote scoped to your workflows and volume", "Feathery also serves insurance carriers, brokers and wholesalers", "Confirm which custodians and CRMs your onboarding workflows would use"],
    skipIf: "You want a self-serve onboarding tool with a published price.",
  },
  aptacall: {
    checked: { iso: "2026-12-17", label: "December 17, 2026" }, model: "published", startingAt: "From $49/mo", free: "Free 15-day trial, no credit card required.",
    plans: [
      { name: "Solo", price: "$49/month", note: "50 conversations a month; overage $0.75 per conversation" },
      { name: "Starter", price: "$99/month", note: "400 conversations a month; overage $0.75 per conversation" },
      { name: "Professional", price: "$149/month", note: "1,500 conversations a month; overage $0.75 per conversation" },
      { name: "Enterprise", price: "Custom", note: "custom conversations per month" },
    ],
    notes: ["Yearly billing saves 15%. Each extra conversation is billed at $0.75 on Solo, Starter and Professional. A conversation counts the same on any channel the plan includes.", "Prices and features checked on aptacall.ai/pricing and aptacall.ai/for/financial-advisors on December 17, 2026. AptaBook submitted the tool in December 2026; aptabook.com now redirects to aptacall.ai. We have no paid or affiliate relationship with AptaCall, and we have not tested it hands-on; see our methodology."],
    source: "https://aptacall.ai/pricing",
    highlights: ["Answers after-hours and overflow calls and website chats for advisory practices, 24/7", "Screens prospects against the firm's criteria, such as assets, goals, timeline and minimums", "Books discovery meetings into Google or Microsoft 365 calendars", "Passes advice questions to advisors and can be set up to decline advice questions"],
    considerations: ["HubSpot and Zoho CRM integrations are one-way from AptaCall on supported plans; no Wealthbox, Redtail or Schwab connection is stated", "AptaCall also sells to other business types, such as clinics and law firms", "Have compliance review how the agent handles advice questions"],
    skipIf: "Your prospects rarely call or chat, or your staff already answer every inquiry quickly.",
  },
};

export const extraFor = (slug: string): ToolExtra | undefined => extras[slug];
/** "As of" date for one tool's pricing and listing details. */
export const asOfLabel = (slug: string) => extras[slug]?.checked?.label ?? PRICING_AS_OF_LABEL;
export const asOfIso = (slug: string) => extras[slug]?.checked?.iso ?? PRICING_AS_OF;

/** Label for the vendor URL we checked: a pricing page, a demo page, or a generic source. */
export function vendorSourceNoun(slug: string): "demo page" | "source" | "pricing page" {
  const x = extras[slug];
  if (x?.model === "contact" && x.plans.length === 0) {
    return /demo/i.test(x.source || "") ? "demo page" : "source";
  }
  return "pricing page";
}

/** Link text for the vendor URL we checked: the entry's sourceLabel when set (e.g. "Snappy Kraken's pricing page"), else "Verlo's demo page" or "the source". */
export function vendorSourceLinkText(name: string, slug: string): string {
  const label = extras[slug]?.sourceLabel;
  if (label) return label;
  const noun = vendorSourceNoun(slug);
  return noun === "source" ? "the source" : `${name}'s ${noun}`;
}

/** Sentence-start name for the page we checked, as in "<X> doesn't list a free plan": vendorSourceLinkText, except that
 *  tools whose link text would be the generic "the source" keep "<tool>'s pricing page" (unchanged wording). */
export function vendorSourceSubject(name: string, slug: string): string {
  return extras[slug]?.sourceLabel || vendorSourceNoun(slug) !== "source" ? vendorSourceLinkText(name, slug) : `${name}'s pricing page`;
}

/** Hands-on testing disclaimer lines belong next to a methodology link, not in "look beyond" lists. */
export function isHandsOffDisclaimer(text: string): boolean {
  return /we have(?: n['’]t| not) tested /i.test(text);
}

/** Strip the trailing "see our methodology" clause so a template can link that word. */
export function handsOffCore(text: string): string {
  return text.replace(/[;.]?\s*see our methodology\.?$/i, "").trim();
}

/** Latest real check date across a set of tools (defaults to every entry). */
export const latestAsOfIso = (slugs: string[] = Object.keys(extras)) => slugs.map(asOfIso).reduce((a, b) => (b > a ? b : a), PRICING_AS_OF);
/** "on November 9, 2026" or "between October 21 and November 9, 2026", from each tool's real check date. */
export function checkedRangeLabel(slugs: string[]): string {
  const known = slugs.filter((s) => extras[s]);
  if (!known.length) return `on ${PRICING_AS_OF_LABEL}`;
  const lo = known.reduce((a, b) => (asOfIso(b) < asOfIso(a) ? b : a));
  const hi = known.reduce((a, b) => (asOfIso(b) > asOfIso(a) ? b : a));
  if (asOfIso(lo) === asOfIso(hi)) return `on ${asOfLabel(hi)}`;
  const [loL, hiL] = [asOfLabel(lo), asOfLabel(hi)];
  const sameYear = asOfIso(lo).slice(0, 4) === asOfIso(hi).slice(0, 4);
  return `between ${sameYear ? loL.replace(/, \d{4}$/, "") : loL} and ${hiL}`;
}
/** Earliest real check date across a set of tools. */
export const earliestAsOfIso = (slugs: string[] = Object.keys(extras)) => slugs.map(asOfIso).reduce((a, b) => (b < a ? b : a));

/** Parse the visible list price and billing period from a startingAt string.
 *  Returns undefined for ranges, contact/quote text, bare free-tier text, or a price with no period. */
export function visibleListPrice(startingAt: string): { price: string; unitText: "MONTH" | "YEAR"; priceCurrency: string } | undefined {
  const text = startingAt.trim();
  if (!text) return undefined;
  if (/\$[\d,.]+(?:\s*\/\s*[\w.]+)*\s*(?:to|–|—|-)\s*[$£€]/i.test(text)) return undefined;
  if (/^(see vendor|contact|custom|quote)\b/i.test(text) && !/[$£€]\s*[\d]/.test(text)) return undefined;
  if (/^free\b/i.test(text) && !/[$£€]\s*[\d]/.test(text)) return undefined;

  const re = /([$£€])\s*([\d,]+(?:\.\d+)?)(?:\s*\/\s*(?:[a-z]+\/)*(mo|month|yr|year|annual))?/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    const unitRaw = match[3]?.toLowerCase();
    if (!unitRaw) continue;
    const unitText: "MONTH" | "YEAR" = unitRaw === "mo" || unitRaw === "month" ? "MONTH" : "YEAR";
    const price = match[2].replace(/,/g, "");
    const priceCurrency = match[1] === "£" ? "GBP" : match[1] === "€" ? "EUR" : "USD";
    return { price, unitText, priceCurrency };
  }
  return undefined;
}

/** schema.org Offer for a tool's SoftwareApplication JSON-LD.
 *  Uses the page's visible list price and billing period, not a computed monthly equivalent.
 *  Drops the Offer when the visible price is a range, free-tier-only, or has no billing unit. */
export function offerLd(slug: string, pricingUrl: string): Record<string, unknown> | undefined {
  const x = extras[slug];
  if (!x || x.model !== "published") return undefined;
  const parsed = visibleListPrice(x.startingAt);
  if (!parsed) return undefined;
  const { price, unitText, priceCurrency } = parsed;
  const billingDuration = {
    "@type": "QuantitativeValue",
    value: 1,
    unitCode: unitText === "YEAR" ? "ANN" : "MON",
  };
  return {
    "@type": "Offer", url: pricingUrl, price, priceCurrency, description: x.startingAt,
    priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency, unitText, billingDuration },
  };
}
