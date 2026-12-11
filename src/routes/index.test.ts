import { describe, expect, it } from "vitest";
import { CONSULTATION_TIERS } from "@/lib/pricing";

describe("automation consultation options", () => {
  it("keeps the three fixed USD consultation prices", () => {
    expect(Object.values(CONSULTATION_TIERS).map((tier) => [tier.name, tier.duration, tier.price.usd])).toEqual([
      ["Quick Look", "1 Day", 149],
      ["Working Week", "1 Week", 390],
      ["Full Picture", "1 Month", 990],
    ]);
  });

  it("uses the approved fixed whole-pound UK prices", () => {
    expect(Object.values(CONSULTATION_TIERS).map((tier) => [tier.name, tier.price.gbp])).toEqual([
      ["Quick Look", 109],
      ["Working Week", 290],
      ["Full Picture", 750],
    ]);
  });

  it("only Quick Look and Working Week can be booked; Full Picture is beta on quotation", () => {
    expect(Object.values(CONSULTATION_TIERS).filter((tier) => tier.available).map((tier) => tier.name)).toEqual(["Quick Look", "Working Week"]);
    expect(CONSULTATION_TIERS.deep.available).toBe(false);
  });

  it("shows no most-popular badge until there is real usage data", () => {
    expect(Object.values(CONSULTATION_TIERS).filter((tier) => tier.popular)).toEqual([]);
  });

  it("keeps the identifiers the n8n intake workflow validates", () => {
    expect(Object.values(CONSULTATION_TIERS).map((tier) => tier.intakeName)).toEqual(["Snapshot", "Routine Map", "Deep Audit"]);
  });
});
