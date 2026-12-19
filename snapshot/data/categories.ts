// READ-ONLY SNAPSHOT of bestaiforadvisors src/data/categories.ts at origin/main 9d3b557, taken 2026-12-19.
// Do not edit. Re-run `npm run snapshot` to refresh.

export type Category = {
  slug: string;
  name: string;
  short: string; // short label used in titles
  seoTitle: string; // <title> for /best/<slug>/ before " (year) | brand"; human phrasing, keeps total near 60 chars (Site Audit P0, Oct 28 2026)
  intro: string;
  faq: { q: string; a: string }[];
};

export const categories: Category[] = [
  {
    slug: "general-ai-assistants",
    name: "General AI assistants",
    short: "general AI assistants",
    seoTitle: "Best AI Assistants for Financial Advisors",
    intro:
      "General-purpose assistants handle drafting, summarizing and research across every part of a practice. They are not built for financial services, so check your firm's policy before entering client data.",
    faq: [
      { q: "Can advisors put client data into a general AI assistant?", a: "Only if your firm's compliance policy allows it and the plan you use offers the data protections your firm requires. Many firms restrict these tools to non-client work or approved business/enterprise plans." },
      { q: "What are general AI assistants good for in a practice?", a: "First drafts of emails and articles, summarizing long documents, brainstorming meeting agendas, and explaining concepts in plain language for clients." },
    ],
  },
  {
    slug: "meeting-notes",
    name: "Meeting notes & CRM notes",
    short: "meeting notes",
    seoTitle: "Best AI Meeting Notes Tools for Advisors",
    intro:
      "AI note-takers record or listen to client meetings, then produce summaries, action items and CRM-ready notes. Advisor-specific tools add things like compliance-friendly records and CRM integrations.",
    faq: [
      { q: "Do I need client consent to record a meeting?", a: "Recording-consent laws vary by state, and your firm may have its own policy. Many advisors ask for and document consent at the start of every recorded meeting." },
      { q: "What's the difference between a general note-taker and an advisor-specific one?", a: "Advisor-specific tools (such as Jump, Zocks, Zeplyn and Finmate) are built around wealth-management workflows and CRMs. General tools like Fathom and Otter work anywhere but are not designed around advisor recordkeeping." },
    ],
  },
  {
    slug: "crm",
    name: "CRM & client follow-up",
    short: "CRM",
    seoTitle: "Best AI CRM for RIAs and Financial Advisors",
    intro:
      "Advisor CRMs track households, relationships, tasks and workflows. Many now include AI features for summarizing activity and automating follow-up.",
    faq: [
      { q: "What CRM do most financial advisors use?", a: "Popular options built for advisors include Redtail, Wealthbox, Salesforce Financial Services Cloud, Practifi, Advyzon, FinTurk and Slant. The right one depends on firm size and the rest of your tech stack." },
      { q: "Does my note-taker need to integrate with my CRM?", a: "It saves the most time when it does. Check each note-taker's integrations page for your specific CRM before you buy." },
    ],
  },
  {
    slug: "financial-planning",
    name: "Financial planning software",
    short: "financial planning software",
    seoTitle: "Best AI Financial Planning Software",
    intro:
      "Planning software builds client financial plans, retirement projections and scenarios. Vendors are adding AI for data entry, insights and client-facing explanations.",
    faq: [
      { q: "Which financial planning software is easiest to learn?", a: "Ease of use is subjective. Most vendors offer demos or trials, so test a real client scenario in two or three before committing." },
    ],
  },
  {
    slug: "portfolio-analytics",
    name: "Portfolio analytics & proposals",
    short: "portfolio analytics and proposals",
    seoTitle: "Best AI Portfolio & Proposal Tools",
    intro:
      "These tools analyze portfolios, measure risk, compare models and generate proposals for prospects. Some are full wealth platforms; others focus on research and proposals.",
    faq: [
      { q: "Can AI read a prospect's brokerage statement?", a: "Some tools advertise statement extraction, for example Kwanti's PDF statement extraction and Koyfin's PDF statement upload on Advisor Pro. Always spot-check extracted positions before presenting an analysis." },
    ],
  },
  {
    slug: "compliance",
    name: "Compliance & marketing review",
    short: "compliance and marketing review",
    seoTitle: "Best AI for Compliance & Marketing Review",
    intro:
      "Compliance tools archive and supervise communications and help review marketing before it goes out. Several now use AI to flag risky language.",
    faq: [
      { q: "Does AI replace my compliance review?", a: "No. AI review tools can flag issues faster, but your firm's compliance team remains responsible for approving communications and marketing." },
    ],
  },
  {
    slug: "client-communication",
    name: "Client communication & email",
    short: "client communication",
    seoTitle: "Best AI Client Email Tools for Advisors",
    intro:
      "Tools that help you stay in touch with clients through better emails, personal notes and automated, relationship-focused campaigns.",
    faq: [
      { q: "Is it okay to send AI-written emails to clients?", a: "Client communications may be subject to recordkeeping and review rules. Review every AI draft, keep it accurate, and follow your firm's supervision process." },
    ],
  },
  {
    slug: "content-marketing",
    name: "Social media & content marketing",
    short: "social media and content",
    seoTitle: "Best AI Social Media Tools for Advisors",
    intro:
      "Design, video and scheduling tools that help advisors produce consistent content. Route anything public through your firm's marketing review.",
    faq: [
      { q: "Do social posts need compliance approval?", a: "Many firms require approval or archiving for business social media. Check your firm's policy before posting." },
    ],
  },
  {
    slug: "prospecting",
    name: "Prospecting & lead gen",
    short: "prospecting and lead generation",
    seoTitle: "Best AI Prospecting Tools for Advisors",
    intro:
      "Tools for finding and prioritizing prospects, researching firms and getting discovered by people looking for an advisor.",
    faq: [
      { q: "Are paid lead services worth it for advisors?", a: "It depends on your niche and close rate. Ask any vendor how leads are sourced and whether they are exclusive before you sign up." },
    ],
  },
  {
    slug: "document-analysis",
    name: "Tax return & document analysis",
    short: "tax return and document analysis",
    seoTitle: "Best AI Tax & Document Tools for Advisors",
    intro:
      "Upload a client's tax return, estate documents or insurance policies and these tools extract key data and surface planning opportunities.",
    faq: [
      { q: "Can these tools replace a CPA or attorney?", a: "No. They help advisors spot planning opportunities and start better conversations. Tax and legal advice still belongs with qualified professionals." },
    ],
  },
  {
    slug: "advisor-websites",
    name: "Advisor websites",
    short: "advisor websites",
    seoTitle: "Best AI Website Builders for Advisors",
    intro:
      "Website platforms and marketing suites built for financial advisors, often with compliance-friendly content libraries.",
    faq: [
      { q: "Why use an advisor-specific website platform?", a: "They are built around industry needs like disclosures and compliance review workflows, and many include ready-made content." },
    ],
  },
];

export const categoryBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));
