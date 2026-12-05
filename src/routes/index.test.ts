import { describe, expect, it } from "vitest";
import { CONSULTATION_TIERS } from "./index";

describe("automation consultation tiers", () => {
  it("keeps the three fixed USD consultation prices", () => {
    expect(Object.values(CONSULTATION_TIERS).map((tier) => [tier.name, tier.duration, tier.price])).toEqual([
      ["Snapshot", "1 Day", 149],
      ["Routine Map", "1 Week", 390],
      ["Deep Audit", "1 Month", 990],
    ]);
  });

  it("highlights only Routine Map as most popular", () => {
    expect(Object.values(CONSULTATION_TIERS).filter((tier) => tier.popular).map((tier) => tier.name)).toEqual(["Routine Map"]);
  });
});
