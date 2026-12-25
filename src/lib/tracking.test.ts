import { afterEach, describe, expect, it, vi } from "vitest";
import { trackFunnel } from "./tracking";

function visitor(choice: string | null, mustChooseFirst: boolean) {
  const gtag = vi.fn();
  vi.stubGlobal("window", { gtag, __elevexConsentFirst: mustChooseFirst });
  vi.stubGlobal("localStorage", { getItem: () => choice });
  trackFunnel("book_call_clicked", { placement: "hero" });
  return gtag;
}

describe("funnel tracking follows the visitor's consent", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("sends nothing in the UK or Europe before a choice", () => expect(visitor(null, true)).not.toHaveBeenCalled());
  it("sends nothing after Decline", () => expect(visitor("denied", false)).not.toHaveBeenCalled());
  it("sends the step after Accept", () => expect(visitor("granted", true)).toHaveBeenCalledWith("event", "book_call_clicked", { placement: "hero" }));
});
