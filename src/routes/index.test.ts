import { describe, expect, it } from "vitest";
import { CONSULTATION_TIERS } from "@/lib/pricing";

describe("automation consultation tiers", () => {
  it("keeps the three fixed USD consultation prices", () => {
    expect(Object.values(CONSULTATION_TIERS).map((tier) => [tier.name, tier.duration, tier.price.usd])).toEqual([
      ["Snapshot", "1 Day", 149],
      ["Routine Map", "1 Week", 390],
      ["Deep Audit", "1 Month", 990],
    ]);
  });

  it("uses the approved fixed whole-pound UK prices", () => {
    expect(Object.values(CONSULTATION_TIERS).map((tier) => [tier.name, tier.price.gbp])).toEqual([
      ["Snapshot", 109],
      ["Routine Map", 290],
      ["Deep Audit", 750],
    ]);
  });

  it("highlights only Routine Map as most popular", () => {
    expect(Object.values(CONSULTATION_TIERS).filter((tier) => tier.popular).map((tier) => tier.name)).toEqual(["Routine Map"]);
  });
});
