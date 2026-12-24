import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { PayStep } from "@/components/pay-step";
import { PAYPAL_LIVE } from "@/lib/checkout";
import { CONSULTATION_TIERS } from "@/lib/pricing";

export const ACCEPT_URL = "https://n8n.elevex.digital/webhook/consult-accept";

const PLAN_TIERS = { quick: "snapshot", week: "routine" } as const;
type PlanId = keyof typeof PLAN_TIERS;

export const Route = createFileRoute("/choose")({
  validateSearch: (search: Record<string, unknown>) => ({
    r: typeof search["r"] === "string" ? search["r"] : "",
    p: typeof search["p"] === "string" ? search["p"] : "",
    /** c = currency of the price email, cancelled = back from PayPal, test = our test-mode code. */
    ...(search["c"] === "GBP" || search["c"] === "USD" ? { c: search["c"] as string } : {}),
    ...(String(search["cancelled"]) === "1" ? { cancelled: "1" } : {}),
    ...(/^[a-z0-9]{8,32}$/.test(String(search["test"] ?? "")) ? { test: String(search["test"]) } : {}),
  }),
  head: () => ({
    meta: [{ title: "Confirm your Time-Saver Review | ELEVEX" }, { name: "description", content: "Confirm your ELEVEX Time-Saver Review." }, { property: "og:title", content: "Confirm your Time-Saver Review | ELEVEX" }, { property: "og:description", content: "Confirm your ELEVEX review." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: ChoosePage,
});

/** Email security scanners open links automatically, so the choice is only recorded when the person taps Confirm. */
function ChoosePage() {
  const { r, p, c, cancelled, test } = Route.useSearch();
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const planId = p in PLAN_TIERS ? (p as PlanId) : null;
  const tier = planId ? CONSULTATION_TIERS[PLAN_TIERS[planId]] : null;
  const validId = /^[A-Za-z0-9-]{8,64}$/.test(r);
  const valid = Boolean(tier) && validId;
  const quote = p === "full" && validId;

  async function confirm() {
    setState("sending");
    try {
      const response = await fetch(ACCEPT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: r, plan: quote ? "full" : planId }),
      });
      setState(response.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto min-h-[70vh] max-w-xl px-5 pb-16 pt-28">
        {quote ? (
          state === "done" ? (
            <div role="status">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Check className="size-6" strokeWidth={2.5} aria-hidden="true" />
              </span>
              <h1 className="mt-4 text-3xl font-extrabold">Thank you. We'll be in touch.</h1>
              <p className="mt-3 text-lg text-foreground/80">We've got your request for a Full Picture quote. We'll email you to talk through what you need.</p>
            </div>
          ) : (
            <>
              <p className="text-sm font-extrabold uppercase tracking-widest text-primary">1 month</p>
              <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">Ask for a Full Picture quote</h1>
              <p className="mt-3 text-lg text-foreground/80">A full month of your business analysed, priced to fit your business.</p>
              <p className="mt-3 text-base text-foreground/75">We'll get in touch to talk through what you need, then send you a quote. Nothing is charged unless you go ahead.</p>
              {state === "error" && (
                <p role="alert" className="mt-5 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm font-semibold text-destructive">
                  We couldn't send your request. Please try again, or reply to our email.
                </p>
              )}
              <Button size="lg" className="mt-6 w-full sm:w-auto" disabled={state === "sending"} onClick={confirm}>
                {state === "sending" ? "Sending…" : "Ask for my quote"}
              </Button>
            </>
          )
        ) : !valid || !tier ? (
          <>
            <h1 className="text-3xl font-extrabold">This link isn't valid</h1>
            <p className="mt-3 text-lg text-foreground/80">Please use the button in your email, or just reply to it and we'll sort it out.</p>
          </>
        ) : planId && (PAYPAL_LIVE || test) ? (
          <PayStep id={r} plan={planId} tier={CONSULTATION_TIERS[PLAN_TIERS[planId]]} currency={c ?? ""} test={test ?? ""} cancelled={Boolean(cancelled)} />
        ) : state === "done" ? (
          <div role="status">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Check className="size-6" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-3xl font-extrabold">Thank you. We are preparing your {tier.name}.</h1>
            <p className="mt-3 text-lg text-foreground/80">Your {tier.name} Time-Saver Review is being tailored to you, and we've emailed you a confirmation.</p>
            <p className="mt-3 text-base text-foreground/75">We read every request personally before anything is invoiced. That is why your invoice comes from us by hand, within 24 hours, rather than from an automated system. Once it is paid, your toolkit takes shape around your answers.</p>
          </div>
        ) : (
          <>
            <p className="text-sm font-extrabold uppercase tracking-widest text-primary">{planId === "quick" ? "1-day" : "1-week"} Time-Saver Review</p>
            <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">Confirm your choice: {tier.name}</h1>
            <p className="mt-3 text-lg text-foreground/80">{tier.description}</p>
            <p className="mt-3 text-base text-foreground/75">Nothing is charged now. Here is exactly how it works, so you know what to expect before you pay.</p>
            <ol className="mt-5 grid gap-3 rounded-2xl bg-muted/50 p-5 text-base text-foreground/80">
              <li><strong className="text-foreground">1. We review your details.</strong> We read every request personally before anything is invoiced. That is why we send your invoice by hand, within 24 hours.</li>
              <li><strong className="text-foreground">2. You pay, and we start.</strong> Once your invoice is paid, your {tier.name} begins and your toolkit starts to take shape.</li>
              <li><strong className="text-foreground">3. You tell us.</strong> A few quick questions, about 2 minutes, about your business and the tools you use. You also pick your start day and check-in times.</li>
              <li><strong className="text-foreground">4. You check in, three times a day.</strong> A morning plan, a midday check-in and an evening wrap-up, by email at the times you choose. Each takes 2 to 3 minutes and builds on the last: we ask how far you got with your list and where you got stuck. Describe the task, never the content. No passwords or customer details, ever.</li>
              <li><strong className="text-foreground">5. We design your toolkit.</strong> Our own tools add up where your time goes and spot what can be automated, then we shape it into suggestions made for you.</li>
              <li><strong className="text-foreground">6. You get your plan.</strong> A clear report, also as a PDF, showing what to automate first and what it could save you.</li>
            </ol>
            <p className="mt-4 text-sm text-muted-foreground">Safe by design: we never connect to your systems, and your answers are deleted 30 days after your report is delivered.</p>
            {state === "error" && (
              <p role="alert" className="mt-5 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm font-semibold text-destructive">
                We couldn't record your choice. Please try again, or reply to our email.
              </p>
            )}
            <Button size="lg" className="mt-6 w-full sm:w-auto" disabled={state === "sending"} onClick={confirm}>
              {state === "sending" ? "Sending…" : `Confirm ${tier.name}`}
            </Button>
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
