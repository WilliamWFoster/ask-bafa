// The shape of an answer, shared by every module that builds one (code path, rankings, connections, the server wrapper).
import { toolHref } from "../snapshot/data/consolidation";

export type Citation = { label: string; url: string };
export type Proof = {
  quote: string;
  recordId: string;
  checked: string;
  url: string;
  /** Whose record this is, set when the reply covers more than one tool. Show it beside the quote, never inside it. */
  tool?: string;
};
/** A follow-up button: its label, and the complete question it asks (single-turn, A2/L15). */
export type FollowUp = { label: string; question: string };

export type Answer = {
  /** Counted apart in evals and logs (A3): "needs context" is not "not found". */
  kind:
    | "answer"
    | "not found"
    | "needs context"
    | "declined"
    /** L10: only the model could answer, and it is off, over the cap or down. */
    | "unavailable"
    /** L10: this visitor is asking too fast. */
    | "rate limited"
    /** L11: the all-off switch. */
    | "paused";
  text: string;
  /** A1 part 1: the straight answer in one friendly sentence. On path C the model writes it. */
  lead: string;
  /** A1 part 2: a record's words quoted (prices: the vendor's plan lines; Tier 1: BAFA's record sentences), each with its record ID and its own check date (L13). */
  proof: Proof[];
  /** A1 part 3: one or two BAFA pages that cover it; /talk/ stays when the reply offers it (A3). */
  links: Citation[];
  /** A1 part 4: two or three follow-up questions. Any tool named comes from a cited record. */
  next: FollowUp[];
  /** L13 age lines, also kept in `text`: shown with the four parts so a parts-only page keeps them. */
  warnings: string[];
  citations: Citation[];
  /** Every record the reply used ("tool:zocks"), for the log (Q4). Internal and stable (L1). */
  recordIds: string[];
  /** L6: the site's own disclosure sentences for the tools cited, shown under the answer. */
  disclosures: string[];
  /** Set when the verifier (G3) blocked the model's answer: the reply covers no tool (L8). */
  blocked?: true;
  /** A = code only, B = hybrid, C = model for every question. */
  path: "A" | "B" | "C";
  costUsd: number;
  latencyMs: number;
};

/** What each reply builder returns; answer() adds the rest. */
export type Reply = Omit<Answer, "links" | "disclosures">;

/** A2: the "Your setup" panel, one tool slug per dropdown. A missing key is "Not listed / none". */
export type Setup = { crm?: string; planning?: string; portfolio?: string };

/** A link to a tool's page is written from its tool record, so that record was used. */
export const pageRecords = (ts: { slug: string }[]): string[] => ts.map((t) => `tool:${t.slug}`);
export const SITE = "https://bestaiforadvisors.com";
export const TALK: Citation = { label: "Talk with Best AI for Advisors (free call)", url: `${SITE}/talk/` };
export const ask = (question: string): FollowUp => ({ label: question, question });
export const toolPage = (t: { name: string; slug: string }): Citation => ({ label: `${t.name} on Best AI for Advisors`, url: `${SITE}${toolHref("tools", t.slug)}` });
/** A3: buttons that ask for context use category words only, never a tool name. */
export const CONTEXT_NEXT: FollowUp[] = [ask("Which meeting notetaker works with my CRM?"), ask("Which CRM is best for a small firm?")];
