/**
 * Ad and analytics events. The Meta Pixel (ELEVEX, 2584415815378384) and GA4 are loaded in
 * the root layout; this file only fires events and never throws, so tracking can never
 * break the page or the intake.
 */
type Fbq = (...args: unknown[]) => void;
type Gtag = (...args: unknown[]) => void;

function fire(meta: [string, string], ga: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  try {
    const w = window as unknown as { fbq?: Fbq; gtag?: Gtag };
    if (params) {
      w.fbq?.(meta[0], meta[1], params);
      w.gtag?.("event", ga, params);
    } else {
      w.fbq?.(meta[0], meta[1]);
      w.gtag?.("event", ga);
    }
  } catch {
    /* tracking must never break the page */
  }
}

/** A visitor tapped a "Get Started" or discovery button or link. */
export const trackGetStarted = () => fire(["trackCustom", "GetStartedClick"], "get_started_click");

/** The intake was submitted and the server accepted it. Call only after success. */
export const trackLead = () => fire(["track", "Lead"], "generate_lead");

/**
 * Has this visitor allowed analytics? Same rule as the consent banner: visitors in Europe and the UK
 * must accept first, everyone else is counted unless they declined.
 */
function analyticsAllowed(): boolean {
  let choice: string | null = null;
  try {
    choice = localStorage.getItem("elevex-consent");
  } catch {
    /* storage unavailable */
  }
  if (choice) return choice === "granted";
  return (window as unknown as { __elevexConsentFirst?: boolean }).__elevexConsentFirst !== true;
}

export type FunnelEvent =
  | "review_options_view"
  | "book_call_clicked"
  | "booking_date_selected"
  | "booking_time_selected"
  | "booking_details_started"
  | "booking_completed"
  | "booking_error"
  | "email_options_clicked"
  | "email_options_submitted"
  | "email_options_error";

/**
 * Funnel steps, sent to GA4 only and only with consent. Landing views are GA4's own page_view and
 * paid reviews are the `purchase` event, so neither is repeated here.
 * Pass a placement or a short reason code, never anything the visitor typed.
 */
export function trackFunnel(event: FunnelEvent, params: { placement?: string; reason?: string } = {}): void {
  if (typeof window === "undefined") return;
  try {
    if (!analyticsAllowed()) return;
    (window as unknown as { gtag?: Gtag }).gtag?.("event", event, params);
  } catch {
    /* tracking must never break the page */
  }
}

/** The visitor touched the discovery form for the first time. */
export const trackDiscoveryStart = () => fire(["trackCustom", "DiscoveryStart"], "discovery_start");

/** The visitor moved on to stage 2 or 3 of the discovery form. */
export const trackDiscoveryStep = (step: number) => fire(["trackCustom", "DiscoveryStep"], "discovery_step", { step });

const ATTRIBUTION_KEY = "elevex-attribution";
const ATTRIBUTION_PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "need"] as const;

/**
 * Remembers which advert brought the visitor (UTM tags, Meta click id, ?need=) for this tab, so it
 * can ride along with the intake. First touch wins. Never throws.
 */
export function captureAttribution(): void {
  if (typeof window === "undefined") return;
  try {
    if (sessionStorage.getItem(ATTRIBUTION_KEY)) return;
    const query = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    for (const key of ATTRIBUTION_PARAMS) {
      const value = query.get(key);
      if (value) found[key] = value.slice(0, 200);
    }
    if (document.referrer) found["referrer"] = document.referrer.slice(0, 300);
    if (Object.keys(found).length > 0) sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(found));
  } catch {
    /* ignore */
  }
}

/** The saved advert details, or an empty object. */
export function getAttribution(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(sessionStorage.getItem(ATTRIBUTION_KEY) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

/** One delegated listener covers every "Get Started" control on the page. Returns a cleanup. */
export function initGetStartedTracking(): () => void {
  if (typeof document === "undefined") return () => {};
  const onClick = (event: MouseEvent) => {
    const el = (event.target as HTMLElement | null)?.closest?.("a,button,[role=button]");
    if (!el) return;
    const label = `${el.getAttribute("aria-label") ?? ""} ${el.textContent ?? ""}`.trim();
    if (/^(get started|start discovery|discover what)/i.test(label)) trackGetStarted();
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}

/** The visitor opened the sample report. */
export const trackSampleOpened = () => fire(["trackCustom", "SampleOpened"], "sample_opened");

/** A consultation was paid. Counted once per order in this browser, so a refresh is not a second sale. */
export function trackPurchase(order: string, value: number, currency: string): void {
  if (typeof window === "undefined" || !order) return;
  try {
    const key = `elevex-paid-${order}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
  } catch {
    /* private mode: still count it */
  }
  fire(["track", "Purchase"], "purchase", { transaction_id: order, value, currency });
}
