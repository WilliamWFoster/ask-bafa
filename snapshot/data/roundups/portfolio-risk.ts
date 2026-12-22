// READ-ONLY SNAPSHOT of bestaiforadvisors src/data/roundups/portfolio-risk.ts at origin/main ade8cac, taken 2026-12-22.
// Do not edit. Re-run `npm run snapshot` to refresh.

import type { Roundup } from "./types";
import { METHOD_SOURCES, METHOD_LIMITS } from "./shared";

export const roundup: Roundup = {
  slug: "portfolio-risk",
  topic: "AI portfolio risk tools",
  host: { kind: "standalone", path: "/best/portfolio-risk-ai/" },
  title: "Best AI portfolio risk tools for financial advisors",
  description: "Portfolio risk AI for advisors: StratiFi, Nitrogen, Orion Risk Intelligence, OnPointe, Investipal and Kwanti compared on statement scanning, risk scores, stress tests and price.",
  updated: { iso: "2026-12-19", label: "December 19, 2026" },
  shortAnswer:
    "As of November 17, 2026, StratiFi is our top AI portfolio risk pick: statement scanning, a 1-10 risk score and compliance alerts from $5,995 a year. Nitrogen's Risk Center is $199 a month on an annual term. Orion Risk Intelligence is $275 per user per month (10% off annually). OnPointe starts at $50/user/month. Investipal publishes no price.",
  takeaways: [
    "Prices from vendor pricing pages, checked November 17, 2026: StratiFi $5,995, $16,995 or $39,995 a year; Nitrogen Centers $99 to $199 a month on an annual term, $495 a month bundle; Orion Risk Intelligence $275 per user per month, 10% off with annual billing; OnPointe from $50 per user per month. Kwanti from $195 per user per month for 5 or more users, billed annually, or $219 monthly (checked December 19, 2026). Investipal publishes no price.",
    "\"AI\" in risk software usually means three things: reading a prospect's statement into holdings, explaining or scoring risk, and drafting the proposal and IPS. Check which ones each tool does.",
    "Risk scores are models, not facts. Treat any score, stress test or optimizer output as an input to your advice, document your own rationale, and check it with compliance.",
  ],
  intro: [
    "Portfolio risk tools help advisors measure how much risk a portfolio carries, compare it with what the client says they can take, and turn that into a proposal. AI now shows up in three places: scanning prospect statements into holdings, explaining and scoring risk in plain language, and building proposals and investment policy statements.",
    "This page ranks the tools for that job using what each vendor publishes. Our [AI portfolio risk and proposal software guide](/blog/ai-portfolio-risk-proposal-software-for-advisors/) goes deeper on each one. Nothing here is investment advice, and no score on any of these platforms replaces an advisor's judgment.",
  ],
  methodology: [
    METHOD_SOURCES,
    METHOD_LIMITS,
    "How we ordered the picks: tools that cover statement scanning, risk scoring and proposals in one place with published pricing come first, then tools that lead on one part of the job (risk-tolerance conversations, stress testing, low per-user cost). Quote-only tools come after published ones at similar coverage. StratiFi, Nitrogen, Orion Risk Intelligence and OnPointe prices were rechecked on November 17, 2026; Kwanti's on December 19, 2026.",
  ],
  criteria: [
    { key: "ai", label: "AI features", question: "What does the vendor say its AI does?", why: "Statement scanning saves the most time; AI explanations help in client meetings." },
    { key: "risk", label: "Risk method", question: "How does it score or test risk?", why: "A single score, a multi-part profile and stress tests answer different questions." },
    { key: "proposals", label: "Proposals and IPS", question: "Does it produce proposals and investment policy statements?", why: "The proposal is what the prospect sees; the IPS is what you document." },
    { key: "compliance", label: "Compliance support", question: "What does it say about suitability or Reg BI monitoring?", why: "Broker-dealer and hybrid advisors need documented suitability; RIAs need documented rationale." },
    { key: "pricing", label: "Pricing model", question: "Is pricing published, and how is it structured?", why: "Firm licenses, per-user and per-module pricing scale very differently." },
  ],
  picks: [
    {
      tool: "stratifi", bestFor: "Statement-to-proposal with compliance monitoring",
      why: "StratiFi says its AI extracts positions from any custodian statement for instant analysis, then builds proposals and investment policy statements with e-signature. Its PRISM risk score rates portfolios on a 1-10 scale across volatility, correlation, tail risk, beta and concentration, and a compliance dashboard monitors accounts for Reg BI, share-class, concentration and suitability issues. Plans include unlimited licenses.",
      criteria: { ai: "AI scans any custodian statement", risk: "PRISM 1-10 score across five factors", proposals: "Proposals, RTQ and IPS with e-signature", compliance: "Reg BI, share-class, concentration and suitability alerts", pricing: "Published; $5,995 to $39,995 a year, unlimited licenses" },
      watchOut: "Plans are annual and sized by account count (500, 1,500 or 4,000 accounts), with extra account packs available. Price the plan for your book, not your headcount.",
      sourceFields: ["tools.stratifi.details", "pricing.stratifi.plans", "pricing.stratifi.notes[0]"],
    },
    {
      tool: "nitrogen", bestFor: "Risk-tolerance conversations with clients",
      why: "Nitrogen (formerly Riskalyze) sells its software as separate Centers. Risk Center covers the risk tolerance questionnaire, statement capture, proposals, portfolio risk, stress tests and IPS reports, and its Nucleus AI engine runs across the suite, for example extracting a PDF statement and comparing current and proposed portfolios. Nitrogen says it operates within an ISO 42001 certified AI management framework.",
      criteria: { ai: "Nucleus AI: statement extraction, portfolio comparison", risk: "Risk tolerance questionnaire and the Risk Number", proposals: "Proposals and IPS reports in Risk Center", compliance: "ISO 42001 AI management framework, per Nitrogen", pricing: "Published; Centers $99 to $199/month, annual term" },
      watchOut: "Each Center is priced separately on an annual term, so a full setup costs more than the Risk Center alone. Broker-dealer and enterprise pricing is on request.",
      sourceFields: ["tools.nitrogen.details", "pricing.nitrogen.plans", "pricing.nitrogen.notes[0]"],
    },
    {
      tool: "orion-risk-intelligence", bestFor: "Deep stress testing and multi-part risk profiles",
      why: "Orion Risk Intelligence is the former HiddenLevers. It includes the 3D Risk Profile, which scores risk required, risk capacity and risk preference rather than a single number, and a regularly updated library of 100+ macro and historical stress-test scenarios plus custom scenarios, with a proposal builder and IPS.",
      criteria: { ai: "Not the headline; analytics and scenario library", risk: "3D Risk Profile; 100+ stress-test scenarios", proposals: "Proposal builder and IPS", compliance: "Pending broker-dealer approval for BD-affiliated advisors, per Orion", pricing: "Published; $275/user/month standalone" },
      watchOut: "Orion says Risk Intelligence is pending broker-dealer approval for BD-affiliated advisors. The Advantage Stack bundle is quote-only.",
      sourceFields: ["tools.orion-risk-intelligence.details", "pricing.orion-risk-intelligence.plans", "pricing.orion-risk-intelligence.notes[1]"],
    },
    {
      tool: "onpointe", bestFor: "Lower-cost per-user risk analysis with an AI optimizer",
      why: "OnPointe Risk Analyzer covers risk questionnaires, model portfolios, portfolio comparison, client reports, Monte Carlo and stress testing. On October 28, 2026 it launched Otto, an AI assistant and multi-factor optimizer that explains on-screen figures such as risk score, drawdown, Sharpe and Calmar and builds allocations from the advisor's own models.",
      criteria: { ai: "Otto AI assistant and optimizer", risk: "Risk questionnaires, Monte Carlo, stress testing", proposals: "Client reports and portfolio comparison", compliance: "Not stated", pricing: "Published; from $50/user/month" },
      watchOut: "Company Plan pricing is custom; confirm your quote in writing. Otto tier pricing is not published.",
      sourceFields: ["tools.onpointe.details", "pricing.onpointe.notes[0]"],
    },
    {
      tool: "investipal", bestFor: "One flow from statement scan to onboarding",
      why: "Investipal reads brokerage statements and extracts holdings, transactions and embedded fees with per-cell source citations, scores clients across portfolio, behavior and risk capacity into a risk band the advisor can override with a documented rationale, and compares current and proposed portfolios with VaR, CVaR and 14 historical stress scenarios. Its Alpha AI agent builds proposals end to end.",
      criteria: { ai: "Statement scanning with source citations; Alpha AI agent", risk: "Composite risk band; VaR, CVaR, 14 stress scenarios, Monte Carlo", proposals: "Proposal studio, IPS, then onboarding and billing", compliance: "Advisor override with documented rationale", pricing: "Not published" },
      watchOut: "Investipal publishes no price list. Ask what's included and which custodians its portal reporting supports.",
      sourceFields: ["tools.investipal.details", "pricing.investipal.notes[0]", "pricing.investipal.highlights"],
    },
    {
      tool: "kwanti", bestFor: "Analytics-minded advisors who want to trial first",
      why: "Kwanti offers portfolio analysis, stress testing, model management, white-labeled proposals, risk profiling and PDF statement extraction for prospect portfolios, with a 14-day free trial and no credit card required.",
      criteria: { ai: "PDF statement extraction (add-on)", risk: "Stress testing and risk profiling", proposals: "White-labeled proposals", compliance: "Not stated", pricing: "Published; from $195/user/month billed annually (5-user minimum on Multi)" },
      watchOut: "Statement extraction and the SMA data feed are add-ons at $810 a year each, or $75 a month each, priced per account. Confirm prices on its pricing page.",
      sourceFields: ["tools.kwanti.details", "pricing.kwanti.plans", "pricing.kwanti.free"],
    },
  ],
  sections: [
    {
      id: "risk-ai-jobs", h2: "Where AI shows up in portfolio risk software",
      blocks: [
        { type: "table", caption: "Vendor-stated features; not tested by us", head: ["Job", "What the AI does", "Tools that say they do it", "Check in the demo"], rows: [
          ["Read the statement", "Turns a prospect's PDF or image statement into holdings", "StratiFi, Nitrogen, Investipal, Kwanti (add-on)", "Spot-check every extracted position and fee against the statement"],
          ["Score and explain risk", "Produces a score or profile and explains the figures", "StratiFi (PRISM), Nitrogen, Orion (3D Risk Profile), OnPointe (Otto)", "Can you see the inputs and override the result with a documented reason?"],
          ["Build the proposal", "Drafts a proposed portfolio, report and IPS", "StratiFi, Nitrogen, Orion, Investipal (Alpha)", "Does it build from your firm's models, and who approves it?"],
        ] },
        { type: "p", text: "Whatever the tool produces is an input to the advisor's recommendation, not the recommendation itself. Keep the analysis and your rationale with the client file, and have compliance confirm how proposals and IPS documents are reviewed and retained." },
      ],
    },
  ],
  pickByNeed: [
    { need: "Statement scan, risk score and compliance alerts in one tool", tool: "stratifi", note: "Unlimited licenses; priced by accounts." },
    { need: "Risk-tolerance questionnaires for client meetings", tool: "nitrogen", note: "Risk Center $199/month, annual term." },
    { need: "100+ stress-test scenarios", tool: "orion-risk-intelligence", note: "$275/user/month; 10% off annually." },
    { need: "A lower per-user price", tool: "onpointe", note: "From $50/user/month." },
    { need: "Statement to proposal to onboarding", tool: "investipal", note: "Quote on request." },
    { need: "A free trial before you buy", tool: "kwanti", note: "14-day trial, no card." },
  ],
  faq: [
    { q: "What is the best portfolio risk AI for financial advisors?", a: "For most firms we'd shortlist StratiFi (AI statement scanning, PRISM 1-10 risk score and Reg BI alerts, from $5,995 a year) and Nitrogen (risk-tolerance questionnaires and the Risk Number, Risk Center $199 a month on an annual term). Add Orion Risk Intelligence for deeper stress testing and OnPointe if per-user cost matters most." },
    { q: "Can AI read a prospect's brokerage statement?", a: "Several tools say they can: StratiFi extracts positions from custodian statements, Nitrogen's Nucleus engine extracts PDF statements, Investipal reads statements with per-cell source citations and Kwanti offers PDF extraction as an add-on. Always spot-check extracted positions before presenting an analysis." },
    { q: "Is a risk score enough to document suitability?", a: "No. A score is one model's output. Document the client's objectives, risk capacity and your rationale, and follow your firm's suitability or best-interest procedures. Ask compliance how proposals and IPS documents from these tools are reviewed and kept." },
    { q: "How much does portfolio risk software cost?", a: "From vendor pricing pages checked November 17, 2026: StratiFi is $5,995, $16,995 or $39,995 a year; Nitrogen Centers run $99 to $199 a month on an annual term; Orion Risk Intelligence is $275 per user per month, with 10% off for annual billing; OnPointe starts at $50 per user per month; Kwanti starts at $195 per user per month for 5 or more users, billed annually, or $219 monthly (checked December 19, 2026). Investipal quotes on request." },
    { q: "How much does Orion Risk Intelligence cost?", a: "Orion lists Risk Intelligence at $275 per user per month, with a 10% discount for annual billing, standalone or as part of the Orion Advantage Stack (checked November 17, 2026). Orion says that for broker-dealer-affiliated advisors it is pending broker-dealer approval." },
  ],
  related: [
    { label: "Guide: AI portfolio risk and proposal software compared", href: "/blog/ai-portfolio-risk-proposal-software-for-advisors/" },
    { label: "All portfolio analytics and proposal tools", href: "/best/portfolio-analytics/" },
    { label: "Orion Risk Intelligence vs Nitrogen", href: "/compare/orion-risk-intelligence-vs-nitrogen/" },
    { label: "Investipal vs StratiFi", href: "/compare/investipal-vs-stratifi/" },
    { label: "OnPointe vs Nitrogen", href: "/compare/onpointe-vs-nitrogen/" },
    { label: "Best AI tools for financial advisors (all jobs)", href: "/best/ai-tools-for-financial-advisors/" },
    { label: "Portfolio analytics pricing, plan by plan", href: "/pricing/category/portfolio-analytics/" },
  ],
  externalSources: [
    { label: "StratiFi pricing (checked November 17, 2026)", url: "https://www.stratifi.com/pricing" },
    { label: "Nitrogen pricing (checked November 17, 2026)", url: "https://nitrogenwealth.com/pricing/" },
    { label: "Orion Risk Intelligence pricing (checked November 17, 2026)", url: "https://orion.com/advisor-tech/risk-intelligence" },
    { label: "OnPointe Risk Analyzer pricing (checked November 17, 2026)", url: "https://onpointeriskanalyzer.com/pricing/" },
    { label: "Kwanti pricing (checked December 19, 2026)", url: "https://www.kwanti.com/pricing" },
  ],
};
