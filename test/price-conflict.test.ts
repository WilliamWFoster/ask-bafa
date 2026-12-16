import { describe, expect, it } from "vitest";
import { tools } from "../snapshot/data/tools";
import { extraFor } from "../snapshot/data/pricing";

// L14 (William, Dec 16, 2026): pricing.ts wins for every price. A price-shaped "$" figure in a
// tool's tools.ts record that the tool's own pricing record does not contain fails the refresh;
// William then asks the site thread to fix the site. Funding and assets figures ("$70 million",
// "$152B+") are not prices and are skipped. A price written without "$" is not seen.
const PRICE = /\$\d+(?:,\d{3})*(?:\.\d+)?(?!\d|,\d|\.\d|\s?(?:million|billion|trillion)|[MBT]\b|[MBT]\+)/g;

/** Prices in `text` that `record` does not contain as a whole price ("$49" is not backed by "$499"). */
function unbackedPrices(text: string, record: string): string[] {
  const backed = new Set(record.match(PRICE) ?? []);
  return (text.match(PRICE) ?? []).filter((p) => !backed.has(p));
}

describe("snapshot: tools.ts prices agree with pricing.ts", () => {
  it("backs every price in a tool's record with that tool's pricing record", () => {
    const unbacked = tools.flatMap((t) =>
      unbackedPrices(JSON.stringify(t), JSON.stringify(extraFor(t.slug) ?? {})).map((p) => `${t.slug}: ${p}`),
    );
    expect(unbacked).toEqual([]);
  });

  it("skips funding and assets figures but sees plan prices, K figures included", () => {
    const text = "raised a $70 million Series B, $152B+ in assets, $5B+ AUM; Solo $199/month, minimum $125,000, $10K/month";
    expect(text.match(PRICE)).toEqual(["$199", "$125,000", "$10"]);
  });

  it("does not count a price as backed by a longer price that starts the same way", () => {
    expect(unbackedPrices("Firm $49/month", "Firm: $499/month")).toEqual(["$49"]);
    expect(unbackedPrices("from $1,000", "from $1,000,000")).toEqual(["$1,000"]);
    expect(unbackedPrices("Firm $49/month", "Firm: $49")).toEqual([]);
  });
});
