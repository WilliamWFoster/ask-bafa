// READ-ONLY SNAPSHOT of bestaiforadvisors src/data/roundups/general-ai-assistants.ts at origin/main a6e1d1e, taken 2026-12-16.
// Do not edit. Re-run `npm run snapshot` to refresh.

import type { Roundup } from "./types";
import { METHOD_SOURCES, METHOD_LIMITS } from "./shared";

export const roundup: Roundup = {
  slug: "general-ai-assistants",
  topic: "General AI assistants (ChatGPT, Claude, Gemini, Copilot) for advisors",
  host: { kind: "category", slug: "general-ai-assistants" },
  title: "ChatGPT vs Claude vs Gemini vs Copilot for financial advisors",
  description: "The four general AI assistants compared on strengths, the apps they work inside, team plans, free options and what to check before using client data.",
  updated: { iso: "2026-12-15", label: "December 15, 2026" },
  shortAnswer:
    "ChatGPT is our top pick for most advisors starting out: broad drafting and research, a free plan, and a Business plan for teams. Claude is the pick for long documents and careful writing. If your firm already runs on Microsoft 365, Microsoft 365 Copilot is usually the simplest to approve; on Google Workspace, Gemini is the natural fit.",
  intro: [
    "General AI assistants are where most advisors start with AI: drafting emails, summarizing articles, outlining a client letter, explaining a concept in plain language. All four of the big assistants can do that well. The differences that matter for an advisory firm are less about writing quality and more about plans, data terms and the software you already use.",
    "Two rules hold whichever you pick. Individual plans are built for individuals; firms usually need a business or enterprise plan for admin controls. And client information goes only into a plan your compliance team has approved. Our guide [How ChatGPT, Claude, Gemini and Copilot fit into a financial advisor's tech stack](/guides/chatgpt-claude-gemini-copilot-advisor-tech-stack/) compares the business plans, default training terms, retention and archiving, and where a specialist tool still wins. [Can financial advisors use ChatGPT?](/guides/can-financial-advisors-use-chatgpt/) walks through the compliance basics, which apply to all four. ChatGPT Business Standard seats are $20 per user per month billed annually, or $25 billed monthly, from 1 paid seat, checked December 15, 2026.",
  ],
  methodology: [
    METHOD_SOURCES,
    METHOD_LIMITS,
    "How we ordered the picks: by how well each assistant fits a typical independent advisory firm with no particular software commitment. ChatGPT leads on breadth of features and its team plans. Claude follows for long documents and careful writing. Microsoft 365 Copilot and Gemini come next because their biggest advantage depends on your firm's existing suite; if you're on Microsoft 365 or Google Workspace, move that assistant to the top of your own list.",
  ],
  criteria: [
    { key: "strengths", label: "Strengths", question: "What is it best at, according to the vendor and our listing?", why: "All four write well; their extra features differ." },
    { key: "suite", label: "Works inside", question: "Which apps does it work inside?", why: "An assistant inside the apps you already use is used more and is often easier to approve." },
    { key: "team", label: "Team plans", question: "What business or team plans does it offer?", why: "Admin controls and business data terms usually come with team plans, not individual ones." },
    { key: "free", label: "Free option", question: "Is there a free plan, and what's the catch?", why: "Free plans are a good way to learn, but they're individual plans with their own data terms." },
    { key: "check", label: "Check before client use", question: "What should your firm confirm before using it with client information?", why: "Your compliance team decides which plan, if any, is approved for client data." },
  ],
  picks: [
    {
      tool: "chatgpt",
      bestFor: "Most advisors starting out with AI",
      why: "ChatGPT can draft client emails, summarize articles, explain financial concepts in plain language and help outline content. Paid plans add deep research, projects, scheduled tasks and custom GPTs, and the Business and Enterprise plans add team administration. OpenAI says a Business workspace can start with 1 paid seat, with monthly or annual billing, so a small firm can move off individual accounts without an enterprise contract.",
      criteria: {
        strengths: "Drafting, summarizing and research; deep research, projects, scheduled tasks and custom GPTs on paid plans",
        suite: "Its own apps; not tied to an office suite",
        team: "Business from 1 paid seat: Standard $20/user/mo billed annually, or $25 monthly; Enterprise on annual terms (checked December 15, 2026)",
        free: "Free plan available to everyone; the Go plan may include ads",
        check: "Individual plans lack admin controls; confirm which plan is approved for client information",
      },
      watchOut: "Free, Go, Plus and Pro are individual plans; firms usually need Business or Enterprise for admin controls. Confirm with compliance which plan, if any, is approved for client information, and decide how AI-drafted client communications are reviewed and archived.",
      sourceFields: ["tools.chatgpt.details", "pricing.chatgpt.free", "pricing.chatgpt.plans[1].note", "pricing.chatgpt.notes[0]", "pricing.chatgpt.highlights[0]", "pricing.chatgpt.highlights[1]", "pricing.chatgpt.highlights[2]", "pricing.chatgpt.considerations[0]", "pricing.chatgpt.considerations[1]", "pricing.chatgpt.considerations[2]"],
    },
    {
      tool: "claude",
      bestFor: "Long documents and careful writing",
      why: "Claude is useful for summarizing long reports, drafting careful written communications and turning notes into structured documents. Anthropic says paid plans work in Chrome and Microsoft 365, and its Team plan covers 2 to 150 people with standard and premium seats. It's also where Addepar's MCP connector runs, as part of Claude for Financial Advisors, letting eligible Addepar clients ask portfolio questions in plain language (closed beta).",
      criteria: {
        strengths: "Long documents, careful writing, notes into structured documents",
        suite: "Works in Chrome and Microsoft 365 on paid plans, per Anthropic; Addepar connector (closed beta)",
        team: "Team plan for 2 to 150 people; Enterprise",
        free: "Free plan available",
        check: "Check firm policy before uploading client documents; usage limits differ by plan",
      },
      watchOut: "Use Team or Enterprise if several people at the firm will use it, and check firm policy before uploading client documents. Usage limits differ by plan, so heavy users may need Max or premium seats.",
      sourceFields: ["tools.claude.details", "pricing.claude.free", "pricing.claude.highlights[0]", "pricing.claude.highlights[1]", "pricing.claude.highlights[2]", "pricing.claude.considerations[0]", "pricing.claude.considerations[1]", "pricing.claude.considerations[2]", "tools.addepar.details"],
    },
    {
      tool: "microsoft-copilot",
      bestFor: "Firms that run on Microsoft 365",
      why: "Microsoft says Copilot is integrated into Word, Excel, PowerPoint, Outlook and Teams and grounded in your work content, with enterprise data protection and admin controls. Many advisory firms already run on Microsoft 365, which can simplify approval, and the Business add-on is sold to existing eligible Microsoft 365 Business customers.",
      criteria: {
        strengths: "Drafting and analysis grounded in your Microsoft 365 work content",
        suite: "Word, Excel, PowerPoint, Outlook and Teams",
        team: "Business add-on or bundles; enterprise data protection and admin controls, per Microsoft",
        free: "None listed in our pricing data",
        check: "Usage-based billing on advanced features; archiving of Teams and Copilot content",
      },
      watchOut: "The $18 add-on price is a discount from $21 on an annual subscription, and Microsoft's page showed no end date for it when we checked on December 15, 2026. Some advanced AI features are billed by usage on top of the license. Check that your archiving covers Teams and Copilot content. If your firm doesn't use Microsoft 365, skip it.",
      sourceFields: ["tools.microsoft-copilot.details", "pricing.microsoft-copilot.plans[0].note", "pricing.microsoft-copilot.notes[0]", "pricing.microsoft-copilot.notes[1]", "pricing.microsoft-copilot.highlights[0]", "pricing.microsoft-copilot.highlights[1]", "pricing.microsoft-copilot.highlights[2]", "pricing.microsoft-copilot.considerations[0]", "pricing.microsoft-copilot.considerations[1]", "pricing.microsoft-copilot.considerations[2]", "pricing.microsoft-copilot.skipIf"],
    },
    {
      tool: "gemini",
      bestFor: "Firms that run on Google Workspace",
      why: "Gemini helps with writing, planning and brainstorming and is Google's assistant across its products, including Gmail, Docs and Sheets. It's free with a Google Account, consumer plans bundle extra Google storage, and Gemini Enterprise business editions cover teams, which is where a firm on Google Workspace should look.",
      criteria: {
        strengths: "Writing, planning and brainstorming across Google products",
        suite: "Gmail, Docs and Sheets",
        team: "Gemini Enterprise business editions",
        free: "Free with a Google Account",
        check: "Compare business editions, not consumer plans; confirm data terms; check archiving",
      },
      watchOut: "Firms on Google Workspace should compare the business editions, not consumer plans, and confirm the data-handling terms for the edition they buy. Check whether your archiving vendor captures Workspace content. If your firm runs on Microsoft 365, Copilot will fit your apps better.",
      sourceFields: ["tools.gemini.details", "pricing.gemini.free", "pricing.gemini.highlights[0]", "pricing.gemini.highlights[1]", "pricing.gemini.highlights[2]", "pricing.gemini.considerations[0]", "pricing.gemini.considerations[1]", "pricing.gemini.considerations[2]", "pricing.gemini.skipIf"],
    },
  ],
  pickByNeed: [
    { need: "One assistant for drafting, research and outlines", tool: "chatgpt", note: "Business plan from 1 paid seat." },
    { need: "Summaries of long reports and careful letters", tool: "claude", note: "Team plan for 2 to 150 people." },
    { need: "AI inside Outlook, Word, Excel and Teams", tool: "microsoft-copilot", note: "For firms on Microsoft 365." },
    { need: "AI inside Gmail, Docs and Sheets", tool: "gemini", note: "Compare the business editions." },
    { need: "Polishing emails you've already written", tool: "grammarly", note: "Works inside the apps you use." },
    { need: "Notes from client meetings", tool: "jump", note: "An advisor-built notetaker fits better than a general assistant." },
  ],
  faq: [
    { q: "Which AI assistant is best for a financial advisor?", a: "Start with the software your firm already uses. On Microsoft 365, Copilot is usually the simplest to approve; on Google Workspace, Gemini. With no suite to match, ChatGPT is the broadest all-rounder and Claude is strongest for long documents and careful writing. Whichever you choose, use a plan your compliance team has approved." },
    { q: "Is an individual plan enough, or do we need a business plan?", a: "For a firm, usually a business plan. ChatGPT's Free, Go, Plus and Pro plans are for individuals, and firms usually need Business or Enterprise for admin controls. Claude's Team plan covers 2 to 150 people, and Gemini has Gemini Enterprise business editions. Microsoft sells Copilot as an add-on or bundle for Microsoft 365 business customers." },
    { q: "Do we need to keep records of AI chats?", a: "It depends on what the chats are used for and on your firm's books-and-records policy, so ask your compliance team. At a minimum, decide how AI-drafted client communications are reviewed and archived, and check whether your archive captures content in Teams, Copilot or Google Workspace if you use them." },
    { q: "ChatGPT or Claude for client letters?", a: "Both can draft and polish client letters. Claude is particularly strong at long documents and careful writing, while ChatGPT offers a broader set of features such as deep research and custom GPTs on paid plans. Our ChatGPT vs Claude comparison sets their plans side by side." },
    { q: "Is Copilot worth it if we already pay for Microsoft 365?", a: "It can be the easiest assistant to approve because it works inside apps your firm already uses. Note that the $18 Business add-on price is a discount from $21 on an annual subscription, with no end date shown on Microsoft's page when we checked on December 15, 2026, and that some advanced features are billed by usage on top of the license." },
    { q: "Can an AI assistant connect to our advisor software?", a: "Increasingly, yes. Addepar says its MCP connector lets eligible clients ask portfolio questions in Claude, grounded in their own Addepar data (closed beta). Bento Engine has launched an MCP layer that gives AI agents access to its client content. Copilot is grounded in your Microsoft 365 work data. Ask each vendor what data the connection can read and change." },
    { q: "What should our firm's AI policy say about assistants?", a: "At a minimum: which assistants and plans are approved, what information may and may not be entered, who reviews AI-drafted client communications, how those communications are archived, and who to ask when something isn't covered. Our guide to writing an AI acceptable use policy walks through each section, and your compliance team should sign off on the final version." },
  ],
  related: [
    { label: "How ChatGPT, Claude, Gemini and Copilot fit an advisor's stack", href: "/guides/chatgpt-claude-gemini-copilot-advisor-tech-stack/" },
    { label: "Can financial advisors use ChatGPT?", href: "/guides/can-financial-advisors-use-chatgpt/" },
    { label: "How to write an AI acceptable use policy", href: "/guides/ai-policy-for-advisory-firms/" },
    { label: "Claude for financial advisors: connectors", href: "/blog/claude-for-financial-advisors-connectors/" },
    { label: "General AI assistant pricing, plan by plan", href: "/pricing/category/general-ai-assistants/" },
    { label: "Best AI for writing client emails", href: "/best-for/client-emails/" },
    { label: "Copy-and-paste AI prompts for advisors", href: "/prompts/" },
    { label: "10 practical ways advisors use AI", href: "/guides/ways-financial-advisors-use-ai/" },
    { label: "Record-keeping for AI chats and notetakers", href: "/guides/ai-chat-notetaker-recordkeeping-finra-sec/" },
  ],
};
