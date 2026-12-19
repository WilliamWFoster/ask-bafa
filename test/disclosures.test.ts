import { describe, expect, it } from "vitest";
import { answer, type Generate } from "../src/answer";
import { site } from "../snapshot/config/site";
import { KOYFIN_SHORT_DISCLOSURE } from "../snapshot/data/relationships";
import { tools } from "../snapshot/data/tools";

// L6 (William, Dec 16, 2026): the site's disclosure goes under any answer citing that tool, and
// Ask BAFA never uses an affiliate URL.
const citing = (slug: string, text = "It is in the directory."): Generate => async () => ({
  text: JSON.stringify({ answer: text, recordIds: [`tool:${slug}`], notFound: false }),
  inputTokens: 1,
  outputTokens: 1,
});
const commission = (name: string) =>
  `Disclosure: Best AI for Advisors may earn a commission if you sign up for ${name} through a link on our site. Links in Ask BAFA answers are not affiliate links.`;

describe("answer: disclosures (L6)", () => {
  it.each(["What does Koyfin cost?", "Is Koyfin SOC 2 certified?", "Is Koyfin compliant?"])("shows Koyfin's short disclosure, word for word, under '%s'", async (question) => {
    expect((await answer(question)).disclosures).toEqual([KOYFIN_SHORT_DISCLOSURE]);
  });

  // The live affiliate links in the 2026-12-19 snapshot are Klap and OpusClip.
  it("shows one commission line per affiliate tool cited", async () => {
    expect((await answer("What does Klap cost?")).disclosures).toEqual([commission("Klap")]);
    expect((await answer("What do Klap and OpusClip cost?")).disclosures.sort()).toEqual([commission("Klap"), commission("OpusClip")]);
  });

  it("shows only the cited tools' disclosures on the AI path", async () => {
    const result = await answer("Do Klap and Koyfin both have a mobile app?", { generate: citing("koyfin") });

    expect(result.path).toBe("C");
    expect(result.disclosures).toEqual([KOYFIN_SHORT_DISCLOSURE]);
  });

  it("shows a disclosure once when the ranking already quotes it", async () => {
    const result = await answer("Best tool for investment research?");

    expect(JSON.stringify([result.proof, result.disclosures]).split("Koyfin gave our founder").length - 1).toBe(1);
  });

  it("shows a disclosure for a ranked pick that the ranking does not quote", async () => {
    expect((await answer("Top social media tools for advisors")).disclosures).toEqual([commission("OpusClip")]);
  });

  it("shows none for a tool without one, or when no tool is cited", async () => {
    expect((await answer("What does Zocks cost?")).disclosures).toEqual([]);
    expect((await answer("What should I focus on this year?")).disclosures).toEqual([]);
  });
});

describe("answer: never an affiliate URL (L6)", () => {
  const affiliateUrls = Object.values(site.affiliateLinks).filter(Boolean);

  it("outputs none for any tool, on price, security, AI and unavailable replies", async () => {
    expect(affiliateUrls.length).toBeGreaterThan(0);
    const replies = await Promise.all(
      tools.flatMap((t) => [
        answer(`What does ${t.name} cost?`),
        answer(`Is ${t.name} SOC 2 certified?`),
        answer(`Who uses ${t.name}?`, { generate: citing(t.slug) }),
        answer(`Who uses ${t.name}?`, { aiOff: true }),
      ]),
    );
    const out = JSON.stringify(replies);
    for (const url of affiliateUrls) expect(out).not.toContain(url);
  });

  // Fresh review of piece 5, fix F: each of these still carries the referral.
  it.each([
    ["no scheme", (u: string) => u.replace("https://", "")],
    ["http", (u: string) => u.replace("https://", "http://")],
    ["www", (u: string) => u.replace("https://", "www.")],
    ["upper case", (u: string) => u.toUpperCase()],
    ["a slash before the query", (u: string) => u.replace(/\/?\?/, "/?")],
    ["no slash before the query", (u: string) => u.replace(/\/?\?/, "?")],
    ["another page", (u: string) => u.replace(/\/?\?/, "/pricing?")],
    ["another query value first", (u: string) => u.replace("?", "?x=1&")],
  ])("blocks one written with %s", async (_name, change) => {
    for (const url of affiliateUrls) expect((await answer("Who uses Klap?", { generate: citing("klap", `Sign up at ${change(url)}`) })).blocked, change(url)).toBe(true);
  });

  it("lets the vendor's plain address through", async () => {
    expect((await answer("Who uses Klap?", { generate: citing("klap", "Klap is at https://klap.app.") })).blocked).toBeUndefined();
  });

  it("blocks a model answer that contains one", async () => {
    const result = await answer("Who uses Klap?", { generate: citing("klap", `Sign up at ${site.affiliateLinks.klap}`) });

    expect(result.blocked).toBe(true);
    expect(JSON.stringify(result)).not.toContain(site.affiliateLinks.klap);
  });
});
