import { describe, expect, it } from "vitest";
import { SHARE_HOME, cleanShareUrl, isPrivateSharePath, sharePayload, shareTargets } from "./share";

describe("quick share URLs", () => {
  it("strips tracking parameters and keeps the public page", () => {
    expect(
      cleanShareUrl(
        "https://consult.elevex.digital/?utm_source=consult&utm_medium=site&fbclid=abc&gclid=xyz&need=admin",
      ),
    ).toBe("https://consult.elevex.digital/?need=admin");
  });

  it("shares the home page from intake, form, login, and account routes", () => {
    expect(isPrivateSharePath("/call")).toBe(true);
    expect(cleanShareUrl("https://consult.elevex.digital/call?r=abc&k=secret")).toBe(SHARE_HOME);
    expect(cleanShareUrl("https://consult.elevex.digital/choose?p=token")).toBe(SHARE_HOME);
    expect(cleanShareUrl("https://consult.elevex.digital/paid?token=paypal")).toBe(SHARE_HOME);
    expect(cleanShareUrl("https://consult.elevex.digital/consult/profile.html")).toBe(SHARE_HOME);
  });

  it("uses the existing page title and description", () => {
    const payload = sharePayload({
      href: "https://consult.elevex.digital/?utm_campaign=header",
      title: "AI & Automation for Small Businesses | ELEVEX",
      description: "Save time on missed calls, customer messages, bookings and paperwork.",
    });
    expect(payload.url).toBe("https://consult.elevex.digital/");
    expect(payload.title).toContain("ELEVEX");
    const targets = shareTargets(payload.url, payload.title, payload.text);
    expect(targets.whatsapp).toContain("wa.me");
    expect(targets.facebook).toContain(encodeURIComponent(payload.url));
    expect(targets.x).toContain("twitter.com/intent/tweet");
    expect(targets.linkedin).toContain("linkedin.com");
    expect(targets.email.startsWith("mailto:")).toBe(true);
  });
});
