// READ-ONLY SNAPSHOT of bestaiforadvisors src/data/segments.ts at origin/main 9d3b557, taken 2026-12-19.
// Do not edit. Re-run `npm run snapshot` to refresh.

// "Best AI tools for [segment]" pages (/best-ai-tools-for/<slug>/).
// Each "why" restates vendor-published facts from tools.ts and pricing.ts. No invented stats.
export type Segment = {
  slug: string;
  name: string; // plural noun used in titles, e.g. "RIAs"
  title: string;
  description: string;
  shortAnswer: string;
  intro: string;
  picks: { tool: string; why: string }[];
  checks: string[];
  faq: { q: string; a: string }[];
  /** External pages the copy relies on, listed at the end of the page. */
  sources?: { label: string; url: string }[];
};

export const segments: Segment[] = [
  {
    slug: "rias",
    name: "RIAs",
    title: "Best AI Tools for RIAs",
    description: "AI tools for RIAs, including small firms with no IT staff: 30/60/90-day rollout, first-year budget, Reg S-P date and vendor-checked pricing.",
    shortAnswer: "Small RIAs with no IT staff should deploy in 30/60/90 days: days 1–30, AI policy, notetaker (Jump $100/advisor or Zocks $67/user/mo) and CRM (Wealthbox Pro $85/user); days 31–60, ChatGPT Business ($20/user/mo annual); days 61–90, marketing review and archiving. Budget ~$720/mo ($8,640/yr) for four users. Smaller RIAs' SEC Regulation S-P compliance date was June 3, 2026, per sec.gov.",
    intro: "An RIA's stack usually covers four jobs: capturing client meetings, tracking households in a CRM, keeping marketing and communications compliant, and running portfolios. Because RIAs pick their own vendors (no broker-dealer approval list), they can mix tools freely, so integrations matter more than any single feature.",
    picks: [
      { tool: "jump", why: "Built for financial services: meeting notes, follow-ups and CRM sync, from $100 per advisor/month on annual billing." },
      { tool: "zocks", why: "Notes without recording on every plan, plus meeting prep and planning data entry; from $67/user/month billed annually." },
      { tool: "wealthbox", why: "Advisor CRM with published plans from $65/user/month and an AI Notetaker add-on." },
      { tool: "practifi", why: "CRMs for RIAs: configurable Naya from $135/user/month, or AI-native Sentir." },
      { tool: "red-oak", why: "Advertising review and communications surveillance for RIAs and broker-dealers." },
      { tool: "smarsh", why: "Capture, archiving and supervision of email, text and social communications." },
      { tool: "altruist", why: "Custody, trading, fee billing and reporting for independent RIAs, plus an AI assistant." },
      { tool: "kwanti", why: "Portfolio analytics and white-labeled proposals; a Single plan for independent advisors." },
    ],
    checks: [
      "Does the notetaker write to the CRM you already use?",
      "How will AI-generated notes and emails be retained under your books-and-records process?",
      "Who reviews AI-assisted marketing before it's published under the SEC Marketing Rule?",
      "Can you export your data if you switch vendors?",
    ],
    faq: [
      { q: "What AI tools do RIAs use most?", a: "Meeting notetakers, CRMs with AI features, compliance review tools and portfolio analytics are the common categories. Which specific tools fit depends on your size and the integrations you need." },
      { q: "Do RIAs need compliance approval for AI tools?", a: "Your chief compliance officer should review any tool that touches client data or communications. Document the review and how outputs are retained." },
      { q: "What's the cheapest way for a small RIA to start with AI?", a: "Free plans exist for general assistants (ChatGPT, Claude, Gemini) and some notetakers (Fathom's free plan, Otter Basic). Check firm policy before using them with client information." },
    ],
  },
  {
    slug: "solo-advisors",
    name: "solo advisors",
    title: "Best AI Tools for Solo Financial Advisors",
    description: "Affordable AI tools for solo financial advisors, with plans built for a single user and free options where vendors offer them.",
    shortAnswer: "Solo advisors get the most from tools with single-user plans: Finmate AI ($39/month billed annually) or Fathom (free for individuals) for notes, Redtail's Launch plan or Wealthbox for CRM, Asset-Map or Kwanti's Single plan for client visuals and proposals, and Canva or Buffer's free plans for marketing.",
    intro: "When you're the advisor, the operations team and the marketing department, the best AI tools are the ones that remove admin without needing setup help. Look for published pricing, single-user plans and free trials, so you can test on real client work before you commit.",
    picks: [
      { tool: "finmate", why: "Advisor notetaker with unlimited hours on its Standard plan at $39/month billed annually, plus a free trial." },
      { tool: "fathom", why: "Free forever plan for individuals that records, transcribes and summarizes calls." },
      { tool: "redtail", why: "Launch plan at $39/user/month billed yearly, for up to 5 users." },
      { tool: "wealthbox", why: "Advisor CRM with a Basic plan at $59/user/month and a free trial." },
      { tool: "asset-map", why: "Visual one-page client map; Professional plan $149/month or $1,699/year." },
      { tool: "kwanti", why: "Single plan for the independent advisor, with a 14-day free trial and no credit card required." },
      { tool: "canva", why: "Free plan for social graphics and presentations; Pro is $144/year for one person." },
      { tool: "buffer", why: "Free plan for up to 3 social channels; paid plans from $5/channel/month billed yearly." },
    ],
    checks: [
      "Is there a single-user plan, or a minimum seat count (some plans start at 2 or 5 users)?",
      "Is the price monthly, or an annual commitment?",
      "Does it integrate with the CRM and custodian you already use?",
      "Can you cancel without losing your data?",
    ],
    faq: [
      { q: "What's the best free AI tool for a solo advisor?", a: "General assistants (ChatGPT, Claude, Gemini) all have free plans, and Fathom offers a free notetaker for individuals. Check your compliance obligations before using any of them with client data." },
      { q: "Which advisor notetaker is cheapest?", a: "Among advisor-specific notetakers we list, Finmate AI's Standard plan shows the lowest published price at $39/month billed annually. Prices change, so confirm on the vendor's site." },
      { q: "Do solo advisors need an advisor-specific CRM?", a: "Not always, but advisor CRMs like Redtail and Wealthbox are built around households and integrate with common advisor tools, which saves setup time." },
    ],
  },
  {
    slug: "wealth-managers",
    name: "wealth managers",
    title: "Best AI Tools for Wealth Managers",
    description: "AI tools for wealth management firms: reporting, firm-wide notetakers, CRM platforms and research, from Addepar and Orion to Zeplyn and Salesforce.",
    shortAnswer: "Larger wealth managers tend to look at platforms: Addepar or Orion for reporting, Salesforce Financial Services Cloud or Practifi for CRM, and enterprise-first AI like Zeplyn or Jump to capture client intelligence across the firm. YCharts covers research and proposals.",
    intro: "Wealth management firms with many advisors care about consistency: the same data model, the same workflows and firm-wide reporting. AI tools at this level are often sold by quote rather than by published price, and implementation matters as much as features.",
    picks: [
      { tool: "addepar", why: "Data and AI platform known for consolidated reporting across complex, high-net-worth portfolios." },
      { tool: "orion", why: "Portfolio accounting, Redtail CRM, planning, trading, compliance and the Denali AI layer in one platform." },
      { tool: "zeplyn", why: "Agentic AI operating system for wealth management, built enterprise-first." },
      { tool: "salesforce-financial-services-cloud", why: "Financial services CRM with AI; editions from $325/user/month billed annually." },
      { tool: "practifi", why: "CRMs for RIAs and wealth firms, with Naya tiered by firm size and configuration." },
      { tool: "jump", why: "Notes, workflows and audit-ready records that Jump says can be configured to a firm's compliance policy." },
      { tool: "ycharts", why: "Research, model portfolios and proposals for advisors and asset managers." },
    ],
    checks: [
      "How long is implementation, and who does it?",
      "Will the tool use your firm's single source of client data, or create another one?",
      "What audit trail does it keep for AI outputs?",
      "How is pricing structured (seats, assets, accounts)?",
    ],
    faq: [
      { q: "Do wealth management platforms publish pricing?", a: "Several don't. Addepar, Orion and Zeplyn ask you to contact sales. Salesforce Financial Services Cloud and Practifi publish starting prices." },
      { q: "What's the difference between Addepar and Orion?", a: "Addepar focuses on data and reporting for complex portfolios. Orion combines portfolio accounting with CRM, planning, trading and compliance. See our Orion vs Addepar comparison." },
    ],
  },
  {
    slug: "broker-dealers",
    name: "broker-dealers",
    title: "Best AI Tools for Broker-Dealers and Their Advisors",
    description: "AI compliance, archiving, marketing and data tools used by broker-dealers and their registered reps, including Red Oak, Smarsh, Global Relay and Snappy Kraken.",
    shortAnswer: "For broker-dealers, compliance comes first: Red Oak for advertising review, Smarsh or Global Relay for communications archiving and supervision, and Saifr to flag risky language. On the growth side, Snappy Kraken markets to broker-dealers, and Nitrogen offers broker-dealer pricing on request.",
    intro: "Advisors affiliated with a broker-dealer usually need tools on the firm's approved list, and anything that creates communications has to be captured and supervised. That shifts the question from \"which tool is best\" to \"which approved tool fits\", so start by checking your broker-dealer's vendor list.",
    picks: [
      { tool: "red-oak", why: "Compliance software for RIAs and broker-dealers, including advertising review and communications surveillance." },
      { tool: "smarsh", why: "Capture, archiving and supervision of electronic communications across many channels." },
      { tool: "global-relay", why: "Compliant archiving, messaging, supervision and eDiscovery." },
      { tool: "saifr", why: "AI agents that flag compliance risks, available within partner ecosystems." },
      { tool: "snappy-kraken", why: "Marketing system that says it serves advisors, RIAs, broker-dealers and IMOs." },
      { tool: "nitrogen", why: "Risk tolerance and proposals; Nitrogen says it offers exclusive pricing for broker-dealers on request." },
      { tool: "fintrx", why: "Data on RIAs, broker-dealers and family offices for recruiting and research." },
    ],
    checks: [
      "Is the tool on your broker-dealer's approved vendor list?",
      "Are its outputs (emails, texts, posts, notes) captured by your archive?",
      "Does it support FINRA communications rules for the content you create?",
      "Who at the broker-dealer signs off on a new tool?",
    ],
    faq: [
      { q: "Can a registered rep use ChatGPT?", a: "Only within your broker-dealer's policy. Many restrict general AI tools for client communications or require approved enterprise plans." },
      { q: "What's the difference between archiving and advertising review?", a: "Archiving (Smarsh, Global Relay) captures and supervises communications after they're sent. Advertising review (Red Oak, Saifr) checks content before it goes out." },
    ],
  },
  {
    slug: "cfps",
    name: "CFPs",
    title: "Best AI Tools for CFP Professionals",
    description: "AI tools for CFP professionals doing comprehensive planning: tax return analysis, estate and insurance document review, and planning software with published prices.",
    shortAnswer: "For comprehensive planning work, CFP professionals often combine planning software (RightCapital, eMoney or MoneyGuide) with document analysis: Holistiplan for tax returns and FP Alpha for tax, estate and insurance documents. Nitrogen's Tax and Insurance Centers and Asset-Map's visual map help explain the plan.",
    intro: "Comprehensive planning touches tax, estate, insurance and retirement. AI helps most with the data-heavy parts: reading a 1040, summarizing a trust document, and turning a plan into visuals a client understands. CFP Board's Code of Ethics and Standards of Conduct still applies, so the professional judgment stays with you.",
    picks: [
      { tool: "holistiplan", why: "Scans federal tax returns and produces summary reports; Basic Tax from $749/year for 30 households." },
      { tool: "fp-alpha", why: "AI that reads tax, estate and insurance documents; all-in-one planning at $1,995/year." },
      { tool: "rightcapital", why: "Planning software from $149.95/advisor/month with Smart Import and OCR." },
      { tool: "moneyguide", why: "Goals-based planning; MoneyGuide from $2,000/advisor/year." },
      { tool: "emoney", why: "Cash-flow-based planning with client-facing tools." },
      { tool: "nitrogen", why: "Tax Center turns a 1040 into visuals; Insurance Center scores life and LTC coverage ($99/month each, annual term)." },
      { tool: "asset-map", why: "Visual one-page map of a client's financial life for discovery meetings." },
    ],
    checks: [
      "Does the tool show its source for every extracted number?",
      "Can you export reports with your own branding and disclosures?",
      "How are uploaded documents stored and deleted?",
      "Does it integrate with your planning software?",
    ],
    faq: [
      { q: "Can AI tools give tax or legal advice?", a: "No. Tools like Holistiplan and FP Alpha help you spot opportunities and start conversations. Tax and legal advice belongs with qualified professionals." },
      { q: "Which is cheaper, Holistiplan or FP Alpha?", a: "It depends on volume. Holistiplan prices by household count (Basic Tax from $749/year for 30 households). FP Alpha sells modules by credits or an all-in-one plan at $1,995/year." },
    ],
  },
  {
    slug: "insurance-agents",
    name: "insurance agents",
    title: "Best AI Tools for Insurance Agents and Financial Professionals",
    description: "AI tools insurance agents and insurance-focused advisors use for prospecting, coverage analysis, CRM and marketing, from Catchlight and Salesforce to FP Alpha.",
    shortAnswer: "Insurance-focused professionals can use Catchlight to prioritize prospects (it serves insurance and banking as well as wealth), Salesforce Financial Services Cloud for CRM (its Advanced edition includes insurance brokerages), FP Alpha or Nitrogen's Insurance Center for coverage analysis, and Snappy Kraken or Levitate for marketing.",
    intro: "Insurance work is relationship- and referral-driven, with a lot of policy paperwork. AI helps by prioritizing who to call, reading policies for coverage gaps, and keeping in touch with clients. Your carrier, IMO or agency may also have approved tool lists.",
    picks: [
      { tool: "catchlight", why: "Organic growth platform for wealth management, insurance and banking that prioritizes prospects." },
      { tool: "salesforce-financial-services-cloud", why: "Financial services CRM; Salesforce lists insurance brokerages as included in its Sales Advanced edition." },
      { tool: "fp-alpha", why: "Insurance planning module that evaluates P&C coverage and liability gaps; from $870 for 30 credits." },
      { tool: "nitrogen", why: "Insurance Center scores life insurance and long-term care coverage against need; $99/month, annual term." },
      { tool: "snappy-kraken", why: "Marketing automation, websites and texting; it says it serves IMOs among others." },
      { tool: "levitate", why: "Relationship marketing platform that lists insurance among the industries it serves." },
      { tool: "canva", why: "Free plan for social posts and client handouts." },
    ],
    checks: [
      "Does your carrier, IMO or state require approval of marketing content?",
      "Does the CRM support policies and households, not just contacts?",
      "Where are uploaded policy documents stored?",
      "Are texts and emails archived if your licenses require it?",
    ],
    faq: [
      { q: "Are there AI tools that read insurance policies?", a: "FP Alpha says its insurance module uses AI to evaluate P&C coverage and liability gaps from policy documents. Always confirm results against the policy itself." },
      { q: "What CRM works for insurance agents?", a: "Salesforce Financial Services Cloud covers insurance use cases. Advisor CRMs like Redtail and Wealthbox also work if your practice mixes insurance and investments." },
    ],
  },
  {
    slug: "tax-planners",
    name: "tax planners",
    title: "Best AI Tools for Tax Planning for Advisors",
    description: "AI tax planning tools for advisors: Holistiplan, FP Alpha and Nitrogen Tax Center compared on what they read, what they produce and published pricing.",
    shortAnswer: "Holistiplan is the dedicated tax return scanner (from $749/year for 30 households). FP Alpha adds Roth conversion modeling and estate and insurance modules. Nitrogen's Tax Center ($99/month, annual term) turns a 1040 into client-ready visuals inside its proposal suite.",
    intro: "Tax-focused planning starts with reading the return. These tools extract the numbers, flag opportunities like Roth conversions or charitable giving, and produce reports for client meetings. They support your analysis; they don't file returns or replace a CPA.",
    picks: [
      { tool: "holistiplan", why: "Automated federal tax return and transcript scanning; Premium adds state tax scenarios and projections." },
      { tool: "fp-alpha", why: "Scans returns, identifies missed opportunities and models Roth conversions; tax module from $1,125 for 75 credits." },
      { tool: "nitrogen", why: "Tax Center: client tax snapshot, bracket analysis, capital gains and deduction breakdowns." },
      { tool: "rightcapital", why: "Planning software with Smart Import and OCR to bring client data in faster." },
      { tool: "chatgpt", why: "Useful for explaining tax concepts in plain language for client emails, within your firm's policy." },
    ],
    checks: [
      "Does it handle state returns, or federal only?",
      "Can you edit extracted figures before generating a report?",
      "How long are uploaded returns kept?",
      "Is pricing by household, by credit or flat?",
    ],
    faq: [
      { q: "What's the best AI tool for reading tax returns?", a: "Holistiplan and FP Alpha are the two dedicated options in our directory. Nitrogen's Tax Center is an option if you already use Nitrogen. Compare on your own sample returns." },
      { q: "Is it safe to upload client tax returns?", a: "Review each vendor's security documentation and your firm's data policy first, and get client consent where required." },
    ],
  },
  {
    slug: "financial-planners",
    name: "financial planners",
    title: "Best AI Tools for Financial Planners",
    description: "AI tools for financial planners at each step of a planning meeting: discovery, notes, plan data entry, client visuals and follow-up, with dated prices.",
    // Refresh, December 14, 2026. Vendor claims not already in tools.ts or pricing.ts were read on these pages that day:
    //   Jump: https://jump.ai/ ("Auto-generated meeting brief", "Automate CRM & planning updates", "Follow-up emails and action items generated automatically")
    //   Zocks: https://www.zocks.io/ ("Zocks updates hundreds of fields in your planning tool", "writes a follow up email")
    //   RightCapital: https://www.rightcapital.com/ ("Communicate plans clearly to clients")
    //   Rule 204-2(a)(7) and (e)(1): https://www.law.cornell.edu/cfr/text/17/275.204-2
    //   FINRA Regulatory Notice 24-09 (June 27, 2024): https://www.finra.org/rules-guidance/notices/24-09
    //   SEC proposal S7-2026-42 (December 10, 2026), as cited in the recordkeeping guide; page read December 18, 2026: https://www.sec.gov/rules-regulations/2026/12/s7-2026-42
    //   Finmate, read December 18, 2026: https://finmate.ai/llms.txt (planning tools "connect through PreciseFP")
    // Prices and free-trial claims come from pricing.ts and carry that entry's check date. Feature claims keep the date they were read.
    shortAnswer: "For most financial planners, the useful AI setup is an advisor notetaker for discovery and review meetings, planning software (RightCapital, eMoney or MoneyGuide) for the plan, and Asset-Map to show it visually. Jump and Zocks say they move meeting data into your CRM and planning software, Finmate lists CRM integrations and says planning tools connect through PreciseFP, and a general assistant such as Claude can draft the client summary. AI does the data entry and first drafts; you check every number and own every recommendation.",
    intro: "A planning engagement runs on four jobs, and AI helps with the paperwork around each one, not the advice. Discovery: you gather goals, accounts and documents. Jump says it produces an auto-generated meeting brief (checked December 14, 2026), Zocks says it automates meeting prep (checked November 26, 2026), and Asset-Map says it maps a client's financial life on one page (checked November 25, 2026). Plan build: you enter the data and test scenarios. Zocks says it \"updates hundreds of fields in your planning tool\" after a meeting or a new document, Jump says it automates CRM and planning updates (both checked December 14, 2026), and RightCapital lists Smart Import and OCR (checked November 25, 2026). Presentation: you walk the client through the plan. RightCapital says it helps you \"communicate plans clearly to clients\" (checked December 14, 2026), and eMoney says its client-facing tools show the impact of decisions (checked November 25, 2026). Follow-up: you send the recap and assign tasks. Jump and Zocks say they draft the follow-up email (checked December 14, 2026), Finmate lists AI meeting summaries and tasks (checked November 26, 2026), and a general assistant such as Claude can help you turn approved notes into a plain-English letter. You review each draft before it goes out.",
    picks: [
      { tool: "jump", why: "Meeting prep, notes, follow-up emails and sync to CRM or financial planning tools." },
      { tool: "zocks", why: "Automates meeting prep, notes and financial-plan data entry." },
      { tool: "finmate", why: "Advisor notetaker at $39/month billed annually, with CRM integrations." },
      { tool: "rightcapital", why: "Planning focused on communicating plans clearly; from $149.95/advisor/month." },
      { tool: "emoney", why: "Cash-flow-based planning with client-facing tools." },
      { tool: "moneyguide", why: "Goals-based planning conversations; from $175/month on an annual subscription." },
      { tool: "asset-map", why: "A visual one-page map of the client's financial life for discovery and reviews." },
      { tool: "claude", why: "Turns meeting notes into a clear written summary for the client, within your firm's policy." },
    ],
    checks: [
      "Can the notetaker push data into your planning software, not just your CRM?",
      "How much plan data still needs manual entry?",
      "Does the client see a portal, a PDF or both?",
      "Who reviews AI-drafted follow-ups before they go out?",
      "Which AI outputs (recording, transcript, summary, sent email) does your firm keep as records, and where?",
    ],
    faq: [
      { q: "What is the best AI for financial planning?", a: "For a planning practice, there isn't one tool that does the whole job. A common setup combines an advisor notetaker (Jump, Zocks or Finmate) for meetings, planning software (RightCapital, eMoney or MoneyGuide) for the plan, Asset-Map for a one-page visual, and a general assistant such as Claude for written summaries. Start with the step that takes you the most time each week." },
      { q: "What does AI financial planning software do for advisors?", a: "It takes on data gathering and entry, not the plan. Jump and Zocks say they move meeting data into planning software (checked December 14, 2026), and RightCapital lists Smart Import and OCR for bringing client data in (checked November 25, 2026). The assumptions, the plan and the recommendations remain your professional responsibility, so check every figure an AI tool enters against the source document." },
      { q: "Which AI meeting notes software for financial advisors sends data into planning software?", a: "Zocks says it \"updates hundreds of fields in your planning tool\" after a client meeting or a new document, and Jump says it automates CRM and planning updates (both checked December 14, 2026 on each vendor's home page). Finmate lists CRM integrations (checked November 26, 2026) and says planning tools such as eMoney, MoneyGuidePro and RightCapital connect through PreciseFP (checked December 18, 2026). Ask each vendor which planning software it writes to, and which fields, before you buy." },
      { q: "Is an AI meeting note taker SEC regulated?", a: "Your firm's existing recordkeeping rules apply to what a notetaker produces. For SEC-registered advisers, Rule 204-2(a)(7) requires keeping written communications sent that relate to advice given or proposed, generally for five years, so a sent AI-drafted recap of your recommendations is a record (checked December 14, 2026). For FINRA member firms (broker-dealers), Regulatory Notice 24-09 (June 27, 2024) says FINRA's rules are intended to be technology neutral and apply to generative AI as to any other tool. On December 10, 2026 the SEC proposed an off-channel communications safe harbor with IA recordkeeping changes (File No. S7-2026-42); it is a proposal, not a final rule, so current Rule 204-2 still applies. Decide with your CCO whether internal summaries and transcripts are kept too." },
      { q: "How much do AI meeting notes tools cost?", a: "Published list prices checked December 17, 2026: Finmate Standard is $39/month billed annually, Zocks Essentials is $67/user/month billed annually, and Jump Meet is $100/advisor/month billed annually ($120 billed monthly). Higher Zocks plans cost more, and Jump add-ons are priced on top of Meet." },
      { q: "How do I get a financial planning software quote?", a: "Three of the four planning tools on this page publish list prices, checked December 17, 2026: RightCapital starts at $149.95/advisor/month with an annual commitment for the first year, MoneyGuide is $2,000/advisor/year (or $175/month on an annual subscription), and Asset-Map Professional is $149/month or $1,699/year. eMoney lists no prices on its site, so ask its sales team for a quote." },
      { q: "What are good financial planning and visualization tools?", a: "Asset-Map says it maps a client's financial life on one page (checked November 25, 2026), and we list it for discovery and review meetings. RightCapital says it helps you \"communicate plans clearly to clients\" (checked December 14, 2026), and eMoney says its client-facing tools show the impact of decisions (checked November 25, 2026). If you need deep cash-flow or estate modeling, pair Asset-Map with full planning software." },
      { q: "What is the best free AI for financial planning?", a: "No free tool does planning work end to end. Claude has a free plan (checked December 15, 2026), useful for drafting letters and explaining concepts without client data. Jump, Zocks, Finmate and RightCapital offer free trials (checked December 17, 2026). Check your firm's policy before putting any client information into a free or consumer plan." },
    ],
    sources: [
      { label: "Jump (checked December 14, 2026)", url: "https://jump.ai/" },
      { label: "Zocks (checked November 26 and December 14, 2026)", url: "https://www.zocks.io/" },
      { label: "Finmate on integrations (checked December 18, 2026)", url: "https://finmate.ai/llms.txt" },
      { label: "RightCapital (checked November 25 and December 14, 2026)", url: "https://www.rightcapital.com/" },
      { label: "Asset-Map (checked November 25, 2026)", url: "https://www.asset-map.com/" },
      { label: "eMoney Advisor (checked November 25, 2026)", url: "https://emoneyadvisor.com/" },
      { label: "17 CFR 275.204-2, SEC books and records rule (LII copy, checked December 14, 2026)", url: "https://www.law.cornell.edu/cfr/text/17/275.204-2" },
      { label: "FINRA Regulatory Notice 24-09 (checked December 14, 2026)", url: "https://www.finra.org/rules-guidance/notices/24-09" },
      { label: "SEC proposal, File No. S7-2026-42, proposed December 10, 2026 (checked December 18, 2026)", url: "https://www.sec.gov/rules-regulations/2026/12/s7-2026-42" },
    ],
  },
];

export const segmentBySlug = Object.fromEntries(segments.map((s) => [s.slug, s]));
