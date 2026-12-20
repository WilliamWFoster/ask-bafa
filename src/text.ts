// Fixed words and text helpers shared by the code path, rankings and connections.
import { SNAPSHOT } from "../snapshot/meta";

/**
 * Category words (seam 6, William, Dec 16, 2026): a fixed list per category slug in
 * snapshot/data/categories.ts. With no tool named, code replies "not found" and no model is called;
 * rankings (L7, piece 4) will answer these. A tool named with a category word reaches the model (L9).
 */
export const CATEGORY_WORDS: Record<string, string[]> = {
  "general-ai-assistants": ["ai assistant", "chatbot"],
  "meeting-notes": ["meeting notes", "meeting note", "notetaker", "note-taker", "note taker", "notetaking", "note-taking"],
  crm: ["crm"],
  "financial-planning": ["financial planning", "planning software"],
  "portfolio-analytics": ["portfolio analytics", "proposal", "portfolio software"],
  compliance: ["compliance review", "compliance software", "compliance tool", "marketing review"],
  "client-communication": ["client communication", "client email"],
  "content-marketing": ["social media", "content marketing"],
  prospecting: ["prospecting", "lead generation", "lead gen"],
  "document-analysis": ["tax return", "tax software", "document analysis", String.raw`summari[sz](?:e|es|ing) (?:[\w'’-]+ ){0,4}?documents?`],
  "advisor-websites": ["advisor website", "website builder"],
};

export const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Not after initials: "J.P. Morgan" is one name.
export const sentencesOf = (s: string | undefined): string[] => (s ?? "").split(/(?<=[.!?]"?)(?<!\b[A-Z]\.)\s+(?=[A-Z"])/).filter(Boolean);

/** Whether each part of a sentence that is on the topic matches `says`: "no sync with Redtail; works with Wealthbox" denies only Redtail. */
export function everyPart(sentence: string, onTopic: (part: string) => boolean, says: RegExp): boolean {
  const parts = sentence.split(/[;:]|, (?:and|but) /).filter(onTopic);
  return parts.length > 0 && parts.every((part) => says.test(part));
}

const DATE = String.raw`(?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}, \d{4}`;
/** Review 2 fix 5: the date a sentence says it was checked, or of the vendor email it rests on. Not launch or report dates. */
const OWN_DATE = new RegExp(String.raw`(?:\bchecked|\bemail\b[^.;()]*?|\bstill live on),? (${DATE})`, "i");
const ownDate = (sentence: string): string | undefined => OWN_DATE.exec(sentence)?.[1];
/** The sentence's own check date, else its record's. A sentence about a later event was checked on that day or after it. */
export function checkedLabel(sentence: string, recordLabel: string): string {
  const own = ownDate(sentence);
  if (own) return own;
  const later = (sentence.match(new RegExp(DATE, "g")) ?? [])
    .filter((d) => Date.parse(d) > Date.parse(recordLabel) && Date.parse(d) <= Date.parse(`${SNAPSHOT.date}T23:59:59`))
    .sort((x, y) => Date.parse(y) - Date.parse(x));
  return later.length > 0 ? `on or after ${later[0]}` : recordLabel;
}
