import { describe, expect, it } from "vitest";
import { SPLASH, hostIsElevexFamily, splashBootScript, splashCss } from "./splash-settings";

describe("installed-app splash settings", () => {
  it("keeps the approved colours, timing, and enabled flag in one block", () => {
    expect(SPLASH.enabled).toBe(true);
    expect(SPLASH.background).toBe("#070d1a");
    expect(SPLASH.backgroundAlt).toBe("#0a0f1e");
    expect(SPLASH.durationMs).toBe(900);
  });

  it("treats ELEVEX family hosts as cross-link sources", () => {
    expect(hostIsElevexFamily("elevex.digital")).toBe(true);
    expect(hostIsElevexFamily("apps.elevex.digital")).toBe(true);
    expect(hostIsElevexFamily("consult.elevex.digital")).toBe(true);
    expect(hostIsElevexFamily("travelsafetywatch.com")).toBe(true);
    expect(hostIsElevexFamily("www.magenalert.com")).toBe(true);
    expect(hostIsElevexFamily("travelplay.fun")).toBe(true);
    expect(hostIsElevexFamily("getscenzy.com")).toBe(true);
    expect(hostIsElevexFamily("example.com")).toBe(false);
  });

  it("embeds reduced-motion, fallback timeout, and standalone checks", () => {
    const css = splashCss();
    const js = splashBootScript();
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain("#070d1a");
    expect(js).toContain("display-mode: standalone");
    expect(js).toContain(SPLASH.sessionKey);
    expect(js).toContain("document.referrer");
  });
});
