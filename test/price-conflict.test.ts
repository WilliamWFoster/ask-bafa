import { describe, expect, it } from "vitest";
import { tools } from "../snapshot/data/tools";
import { extraFor } from "../snapshot/data/pricing";

// L14 (William, Dec 16, 2026): pricing.ts wins for every price. A price-shaped "$" figure in a
// tool's tools.ts record that the tool's own pricing record does not contain fails the refresh;
// William then asks the site thread to fix the site. Funding and assets figures ("$70 million",
// "$152B+") are not prices and are skipped. A price written without "$" is not seen.
const PRICE = /\$\d+(?:,\d{3})*(?:\.\d+)?(?!\d|,\d|\.\d|\s?(?:million|billion|trillion)|[MBTK]\b|[MBTK]\+)/g;

describe("snapshot: tools.ts prices agree with pricing.ts", () => {
  it("backs every price in a tool's record with that tool's pricing record", () => {
    const unbacked = tools.flatMap((t) => {
      const own = JSON.stringify(t).match(PRICE) ?? [];
      const record = JSON.stringify(extraFor(t.slug) ?? {});
      return own.filter((p) => !record.includes(p)).map((p) => `${t.slug}: ${p}`);
    });
    expect(unbacked).toEqual([]);
  });

  it("skips funding and assets figures but sees plan prices", () => {
    const text = "raised a $70 million Series B, $152B+ in assets, $5B+ AUM; Solo $199/month, minimum $125,000";
    expect(text.match(PRICE)).toEqual(["$199", "$125,000"]);
  });
});
