/**
 * Ad and analytics events. The Meta Pixel (ELEVEX, 2584415815378384) and GA4 are loaded in
 * the root layout; this file only fires events and never throws, so tracking can never
 * break the page or the intake.
 */
type Fbq = (...args: unknown[]) => void;
type Gtag = (...args: unknown[]) => void;

function fire(meta: [string, string], ga: string) {
  if (typeof window === "undefined") return;
  try {
    const w = window as unknown as { fbq?: Fbq; gtag?: Gtag };
    w.fbq?.(meta[0], meta[1]);
    w.gtag?.("event", ga);
  } catch {
    /* tracking must never break the page */
  }
}

/** A visitor tapped a "Get Started" button or link. */
export const trackGetStarted = () => fire(["trackCustom", "GetStartedClick"], "get_started_click");

/** The intake was submitted and the server accepted it. Call only after success. */
export const trackLead = () => fire(["track", "Lead"], "generate_lead");

/** One delegated listener covers every "Get Started" control on the page. Returns a cleanup. */
export function initGetStartedTracking(): () => void {
  if (typeof document === "undefined") return () => {};
  const onClick = (event: MouseEvent) => {
    const el = (event.target as HTMLElement | null)?.closest?.("a,button,[role=button]");
    if (!el) return;
    const label = `${el.getAttribute("aria-label") ?? ""} ${el.textContent ?? ""}`.trim();
    if (/^get started/i.test(label)) trackGetStarted();
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}
