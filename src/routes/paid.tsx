import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { finishCheckout, type PaidReply } from "@/lib/checkout";
import { trackPurchase } from "@/lib/tracking";

/** PayPal sends the customer back here with ?token=<PayPal order>. n8n takes the payment and confirms it. */
export const Route = createFileRoute("/paid")({
  head: () => ({
    meta: [{ title: "Your review payment | ELEVEX" }, { name: "description", content: "Confirm your ELEVEX Time-Saver Review payment." }, { property: "og:title", content: "Your review payment | ELEVEX" }, { property: "og:description", content: "Confirm your ELEVEX review payment." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: PaidPage,
});

const MESSAGES: Record<Exclude<PaidReply["state"], "paid">, [title: string, copy: string]> = {
  pending: [
    "Your payment is being processed",
    "PayPal has your payment and is still checking it. Please don't pay again. We'll email you the moment it clears, with your next step.",
  ],
  declined: [
    "PayPal couldn't take that payment",
    "Nothing has been charged. Please try again with another card or PayPal account.",
  ],
  open: [
    "Your payment isn't finished",
    "Nothing has been charged. You can carry on whenever you're ready.",
  ],
  refunded: [
    "This payment was refunded",
    "There is nothing more to do. Reply to our email if you'd like to start again.",
  ],
  failed: [
    "We couldn't confirm your payment",
    "Please check your email before you try again. If you've paid, your confirmation will arrive within a few minutes.",
  ],
  unknown: [
    "We couldn't find this payment",
    "Please check your email for your confirmation, or reply to it and we'll sort it out.",
  ],
  error: [
    "We couldn't confirm your payment yet",
    "Please don't pay again. If your payment went through, your confirmation will arrive by email within a few minutes. You can also refresh this page.",
  ],
};

function PaidPage() {
  const [reply, setReply] = useState<PaidReply | null>(null);
  const asked = useRef(false);

  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    // Read as plain text: the router would turn an id such as 12E345 into a number.
    const token = new URLSearchParams(window.location.search).get("token") ?? "";
    void finishCheckout(/^[A-Z0-9]{10,30}$/.test(token) ? token : "").then((r) => {
      setReply(r);
      if (r.state === "paid") trackPurchase(r.order_no, r.amount, r.currency);
    });
  }, []);

  const money = reply ? `${reply.currency === "GBP" ? "£" : "$"}${reply.amount}` : "";
  return (
    <>
      <SiteHeader />
      <main className="mx-auto min-h-[70vh] max-w-xl px-5 pb-16 pt-28">
        {!reply ? (
          <div role="status" className="py-16 text-center">
            <Loader2 className="mx-auto size-10 animate-spin text-primary" aria-hidden="true" />
            <h1 className="mt-5 text-2xl font-extrabold">Confirming your payment…</h1>
            <p className="mt-2 text-base text-foreground/75">
              This takes a few seconds. Please keep this page open.
            </p>
          </div>
        ) : reply.state === "paid" ? (
          <div role="status">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Check className="size-6" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-3xl font-extrabold md:text-4xl">
              Payment received. Thank you.
            </h1>
            <p className="mt-3 text-lg text-foreground/80">
              One quick step left: tell us about your business and pick your start day. It takes
              about 2 minutes.
            </p>
            <Button asChild size="lg" className="mt-6 h-14 w-full text-lg font-extrabold">
              <a href={reply.next}>
                Tell us about your business
                <ArrowRight className="ml-2 size-5" aria-hidden="true" />
              </a>
            </Button>
            <dl className="mt-7 grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 rounded-2xl border bg-card p-5 text-base">
              <dt className="text-muted-foreground">Order</dt>
              <dd className="text-right font-bold">{reply.order_no}</dd>
              <dt className="text-muted-foreground">Paid with PayPal</dt>
              <dd className="text-right font-bold tabular-nums">{money}</dd>
            </dl>
            <p className="mt-4 text-sm text-muted-foreground">
              We've emailed your confirmation with the same link, so you can do this later if you
              prefer.
            </p>
          </div>
        ) : (
          <div role="alert">
            <h1 className="text-3xl font-extrabold">{MESSAGES[reply.state][0]}</h1>
            <p className="mt-3 text-lg text-foreground/80">{MESSAGES[reply.state][1]}</p>
            {reply.again && (
              <Button asChild size="lg" className="mt-6">
                <a href={reply.again}>Back to your order</a>
              </Button>
            )}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
