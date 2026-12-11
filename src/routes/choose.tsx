import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { CONSULTATION_TIERS } from "@/lib/pricing";

export const ACCEPT_URL = "https://n8n.elevex.digital/webhook/consult-accept";

const PLAN_TIERS = { quick: "snapshot", week: "routine" } as const;
type PlanId = keyof typeof PLAN_TIERS;

export const Route = createFileRoute("/choose")({
  validateSearch: (search: Record<string, unknown>) => ({
    r: typeof search["r"] === "string" ? search["r"] : "",
    p: typeof search["p"] === "string" ? search["p"] : "",
  }),
  head: () => ({
    meta: [{ title: "Confirm your choice | ELEVEX" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: ChoosePage,
});

/** Email security scanners open links automatically, so the choice is only recorded when the person taps Confirm. */
function ChoosePage() {
  const { r, p } = Route.useSearch();
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const planId = p in PLAN_TIERS ? (p as PlanId) : null;
  const tier = planId ? CONSULTATION_TIERS[PLAN_TIERS[planId]] : null;
  const valid = Boolean(tier) && /^[A-Za-z0-9-]{8,64}$/.test(r);

  async function confirm() {
    setState("sending");
    try {
      const response = await fetch(ACCEPT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: r, plan: planId }),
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
        {!valid || !tier ? (
          <>
            <h1 className="text-3xl font-extrabold">{p === "full" ? "Full Picture is coming soon" : "This link isn't valid"}</h1>
            <p className="mt-3 text-lg text-foreground/80">
              {p === "full"
                ? "We are still building the tools for a full month. It is available now as a beta, on quotation. Just reply to your email and we'll quote you."
                : "Please use the button in your email, or just reply to it and we'll sort it out."}
            </p>
          </>
        ) : state === "done" ? (
          <div role="status">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Check className="size-6" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-3xl font-extrabold">Thank you. We have your choice.</h1>
            <p className="mt-3 text-lg text-foreground/80">You chose <strong>{tier.name}</strong>. We'll email your invoice within 24 hours. We've sent you a confirmation too.</p>
          </div>
        ) : (
          <>
            <p className="text-sm font-extrabold uppercase tracking-widest text-primary">{tier.duration}</p>
            <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">Confirm your choice: {tier.name}</h1>
            <p className="mt-3 text-lg text-foreground/80">{tier.description}</p>
            <p className="mt-3 text-base text-foreground/75">Nothing is charged now. We'll email your invoice within 24 hours, and start once it is paid.</p>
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
