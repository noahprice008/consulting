/**
 * PayPal checkout. The price is worked out by the n8n workflow "ELEVEX Checkout: PayPal (shared)"
 * (id a6spLAPLA7bCEFly), never by this site, and only n8n decides that something is paid.
 *
 * PAYPAL_LIVE is the go-live switch for the whole site: pay page, form message and questions.
 * While it is false, visitors keep the invoice flow and only a link with our &test= code opens the
 * pay page (in PayPal's test mode). Go-live steps are in AGENTS.md.
 */
export const PAYPAL_LIVE = true;

const API = "https://n8n.elevex.digital/webhook/";
export const CHECKOUT_CREATE_URL = `${API}checkout-create`;
export const CHECKOUT_CAPTURE_URL = `${API}checkout-capture`;

/** How long the consultation fee can be used towards a build. Also in the emails and the terms. */
export const CREDIT_MONTHS = 3;
/** The same period in words. It runs from the day the review is paid for (Terms of Service, section 3). */
export const CREDIT_PERIOD = "three months";
export const REFUND_LINE = "Full refund any time before your first check-in is sent.";

export type CheckoutPlan = "quick" | "week";
export type StartReply =
  | { state: "go"; url: string }
  | { state: "paid"; next: string }
  | { state: "pending" | "closed" | "invalid" | "error" };
export type PaidReply = {
  state: "paid" | "pending" | "declined" | "open" | "refunded" | "failed" | "unknown" | "error";
  order_no: string;
  item: string;
  amount: number;
  currency: string;
  next: string;
  again: string;
};

async function post(url: string, body: unknown): Promise<Record<string, unknown> | null> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return response.ok ? ((await response.json()) as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const isHost = (value: unknown, hosts: string[]): value is string => {
  try {
    const url = new URL(String(value));
    return url.protocol === "https:" && hosts.includes(url.hostname);
  } catch {
    return false;
  }
};
const PAYPAL_HOSTS = ["www.paypal.com", "www.sandbox.paypal.com"];
const OUR_HOSTS = ["consult.elevex.digital"];

export async function startCheckout(
  id: string,
  plan: CheckoutPlan,
  test: string,
): Promise<StartReply> {
  const d = await post(CHECKOUT_CREATE_URL, { site: "consult", id, plan, test });
  if (d?.["state"] === "go" && isHost(d["url"], PAYPAL_HOSTS))
    return { state: "go", url: d["url"] };
  if (d?.["state"] === "paid" && isHost(d["next"], OUR_HOSTS))
    return { state: "paid", next: d["next"] };
  if (d?.["state"] === "pending" || d?.["state"] === "closed" || d?.["state"] === "invalid")
    return { state: d["state"] };
  return { state: "error" };
}

const PAID_STATES = [
  "paid",
  "pending",
  "declined",
  "open",
  "refunded",
  "failed",
  "unknown",
] as const;

export async function finishCheckout(token: string): Promise<PaidReply> {
  const d = await post(CHECKOUT_CAPTURE_URL, { token });
  const state = PAID_STATES.find((s) => s === d?.["state"]) ?? "error";
  const text = (key: string) => (typeof d?.[key] === "string" ? (d[key] as string) : "");
  return {
    state,
    order_no: text("order_no"),
    item: text("item"),
    amount: Number(d?.["amount"]) || 0,
    currency: text("currency"),
    next: isHost(d?.["next"], OUR_HOSTS) ? d["next"] : "",
    again: isHost(d?.["again"], OUR_HOSTS) ? d["again"] : "",
  };
}
