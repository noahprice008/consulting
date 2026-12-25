import { useState } from "react";
import { Check, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocalizedPrice } from "@/hooks/use-currency";
import { CREDIT_MONTHS, REFUND_LINE, startCheckout, type CheckoutPlan } from "@/lib/checkout";
import { mainLink } from "@/lib/site-links";
import type { CONSULTATION_TIERS } from "@/lib/pricing";

type Tier = (typeof CONSULTATION_TIERS)["snapshot" | "routine"];
type State = "idle" | "sending" | "error" | "pending" | "closed" | "invalid";

const NEXT = [
  ["Pay", "Straight away, through PayPal."],
  [
    "Tell us about your business",
    "A few quick questions, about 2 minutes. You pick your start day and check-in times.",
  ],
  [
    "Check in",
    "Three short emails a day, 2 to 3 minutes each. Describe the task, never the content.",
  ],
  ["Get your report", "What to automate first and what it could save you, also as a PDF."],
] as const;

const PROBLEM: Partial<Record<State, string>> = {
  error:
    "We couldn't open PayPal just now, and nothing has been charged. Please try again, or reply to our email.",
  pending:
    "PayPal is still processing your payment, so please don't pay again. We'll email you as soon as it clears.",
  closed:
    "This order was refunded, so it can't be paid again. Reply to our email if you'd like to start a new one.",
  invalid:
    "This link isn't valid any more. Please use the button in your email, or just reply to it.",
};

/** The order page: what they chose, the total and one button. PayPal takes the payment on its own page. */
export function PayStep({
  id,
  plan,
  tier,
  currency,
  test,
  cancelled,
}: {
  id: string;
  plan: CheckoutPlan;
  tier: Tier;
  currency: string;
  test: string;
  cancelled: boolean;
}) {
  const { currency: guessed } = useLocalizedPrice();
  const gbp = (currency || guessed) === "GBP";
  const total = gbp ? `£${tier.price.gbp}` : `$${tier.price.usd}`;
  const [state, setState] = useState<State>("idle");

  async function pay() {
    setState("sending");
    const reply = await startCheckout(id, plan, test);
    if (reply.state === "go") window.location.assign(reply.url);
    else if (reply.state === "paid") window.location.assign(reply.next);
    else setState(reply.state);
  }

  const problem = PROBLEM[state];
  return (
    <>
      <h1 className="text-3xl font-extrabold md:text-4xl">Your order</h1>
      {cancelled && state === "idle" && (
        <p role="status" className="mt-4 rounded-xl bg-muted p-4 text-base">
          The payment was cancelled and nothing was charged. You can carry on whenever you're ready.
        </p>
      )}
      <div className="mt-5 rounded-2xl border bg-card p-5 text-card-foreground md:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold">{tier.name}</h2>
            <p className="text-sm text-muted-foreground">{tier.duration.toLowerCase().replace(" ", "-")} Time-Saver Review</p>
          </div>
          <p className="text-xl font-extrabold tabular-nums">{total}</p>
        </div>
        <ul className="mt-4 grid gap-2 text-base text-foreground/80">
          {tier.features.slice(0, 4).map((feature) => (
            <li key={feature} className="flex gap-2">
              <Check
                className="mt-1 size-4 shrink-0 text-primary"
                strokeWidth={3}
                aria-hidden="true"
              />
              {feature}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex items-center justify-between border-t pt-4 text-lg font-extrabold">
          <span>Total today</span>
          <span className="tabular-nums">{total}</span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">One payment. No subscription.</p>

        {problem && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm font-semibold text-destructive"
          >
            {problem}
          </p>
        )}
        <Button
          size="lg"
          className="mt-5 h-14 w-full whitespace-normal text-lg font-extrabold leading-tight"
          disabled={state !== "idle" && state !== "error"}
          onClick={pay}
        >
          {state === "sending" ? "Opening PayPal…" : `Pay ${total} with PayPal`}
        </Button>
        <p className="mt-3 flex items-start justify-center gap-2 text-center text-sm text-muted-foreground">
          <Lock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Secure payment by PayPal. We never see your card details.
        </p>
      </div>

      <ul className="mt-5 grid gap-2 text-base text-foreground/80">
        <li>
          <strong className="text-foreground">{REFUND_LINE}</strong>
        </li>
        <li>
          <strong className="text-foreground">Your fee comes back as credit.</strong> Build with
          ELEVEX within {CREDIT_MONTHS} months of paying and it comes off the build price, up to its
          full value.
        </li>
        <li>
          <strong className="text-foreground">Checked by a person.</strong> A real person checks
          every report before it reaches you.
        </li>
      </ul>

      <h2 className="mt-9 text-xl font-extrabold">What happens next</h2>
      <ol className="mt-4 grid gap-4">
        {NEXT.map(([name, copy], index) => (
          <li key={name} className="flex gap-4">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground"
            >
              {index + 1}
            </span>
            <p className="pt-0.5 text-base text-foreground/80">
              <strong className="text-foreground">{name}.</strong> {copy}
            </p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-muted-foreground">
        We never connect to your systems. Your answers are deleted 30 days after your report is
        delivered. By paying you agree to our{" "}
        <a
          href={mainLink("/terms", "checkout")}
          className="font-semibold underline underline-offset-4"
        >
          terms
        </a>
        .
      </p>
    </>
  );
}
