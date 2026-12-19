import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

// Piece 3 item 10 (William, Dec 17, 2026: "Yes, all 12"): `npm run ask "question"` prints the four
// parts (A1) on the code path only: no API key, no cost.
describe("npm run ask", () => {
  it("prints the four parts for a price question", () => {
    const out = execFileSync(process.execPath, ["--import", "tsx", "scripts/ask.ts", "What does Zocks cost?"], {
      encoding: "utf8",
      env: { ...process.env, ANTHROPIC_API_KEY: "" },
    });

    expect(out).toContain("Zocks publishes its prices.");
    expect(out).toContain("Essentials: $67/user/month billed annually or $80 monthly");
    expect(out).toContain("https://bestaiforadvisors.com/pricing/zocks/");
    expect(out).toContain("What is Zocks best for?");
    expect(out).toContain("path A, $0");
  });

  it("prints the site's disclosures (L6)", () => {
    const out = execFileSync(process.execPath, ["--import", "tsx", "scripts/ask.ts", "What does Koyfin cost?"], { encoding: "utf8" });

    expect(out).toContain("Disclosure: Koyfin gave our founder");
  });
});
