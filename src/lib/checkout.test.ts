import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CONSULTATION_TIERS } from "@/lib/pricing";

const dir = "public/email/pay/";
const files = readdirSync(dir).filter((name) => name.endsWith(".html"));

describe("PayPal price emails", () => {
  it("exist for both plans and currencies, as price list and reminder", () => {
    expect(files).toHaveLength(8);
  });

  it("never promise an invoice, show the right price and carry the currency to the pay page", () => {
    for (const name of files) {
      const html = readFileSync(dir + name, "utf8");
      const gbp = name.includes("GBP");
      expect(html.toLowerCase()).not.toContain("invoice");
      for (const tier of [CONSULTATION_TIERS.snapshot, CONSULTATION_TIERS.routine]) {
        expect(html).toMatch(new RegExp(gbp ? `(£|&pound;|&#163;)${tier.price.gbp}\\b` : `\\$${tier.price.usd}\\b`));
      }
      expect(html).toContain(`p=quick&c=${gbp ? "GBP" : "USD"}`);
      expect(html).toContain(`p=week&c=${gbp ? "GBP" : "USD"}`);
    }
  });
});
