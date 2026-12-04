import { ArrowRight, Globe, Megaphone, Smartphone, Users, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocalizedPrice } from "@/hooks/use-currency";
import {
  appPlans,
  socialPlans,
  packages,
  BUNDLE_LINE,
  FOUNDING_OFFER,
  foundingOfferActive,
  foundingSpotsLeft,
  type Money,
} from "@/lib/pricing";
import { BOOK_HREF, startIntake } from "@/components/sales-sections";

/**
 * Short versions of sections for the home page, so the page stays about ten phone
 * screens long and the questions sit near the top. The full versions live on
 * /how-it-works and /pricing.
 */

/** The process in three steps. The full five steps are on /how-it-works. */
export const homeSteps = [
  {
    n: "01",
    tag: "Nothing to pay",
    title: "Tell us what you need",
    copy: "A few simple questions with your guide. About two minutes, and you see your price as you answer.",
  },
  {
    n: "02",
    tag: "Nothing to pay",
    title: "See your free preview",
    copy: "We build a real, working version and show it to you on a short video call. You tell us what to change.",
  },
  {
    n: "03",
    tag: "Only if you say yes",
    paid: true,
    title: "Decide",
    copy: "Happy? Your build fee includes your first month, and we build it. Not for you? You've lost nothing.",
  },
];

/** The founding offer as one slim band, right above the questions. */
export function FoundingStrip() {
  if (!foundingOfferActive()) return null;
  const left = foundingSpotsLeft();
  return (
    <section id="founding-offer" className="scroll-mt-20 bg-navy text-cloud">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-10 md:flex-row md:items-center md:justify-between md:gap-10 md:py-12 lg:px-8">
        <div>
          <p className="eyebrow text-electric">Founding client offer</p>
          <h2 className="mt-2 text-2xl font-extrabold leading-tight md:text-3xl">
            {FOUNDING_OFFER.short}, for our first {FOUNDING_OFFER.total} clients.
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-cloud/70 md:text-base">
            Your first {FOUNDING_OFFER.monthsUpFront} months up front, then month to month. In return, we ask for{" "}
            {FOUNDING_OFFER.ask}.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <div className="flex gap-1.5" aria-hidden="true">
            {Array.from({ length: FOUNDING_OFFER.total }).map((_, i) => {
              const taken = i < FOUNDING_OFFER.taken;
              return (
                <span
                  key={i}
                  className={`flex size-8 items-center justify-center rounded-lg border text-xs font-extrabold ${
                    taken
                      ? "border-cloud/10 bg-cloud/10 text-cloud/40 line-through"
                      : "border-electric/50 bg-electric/15 text-electric"
                  }`}
                >
                  {i + 1}
                </span>
              );
            })}
          </div>
          <p className="text-sm font-semibold leading-tight text-cloud/80">
            <span className="block text-2xl font-extrabold text-cloud">{left}</span>
            of {FOUNDING_OFFER.total} left
          </p>
        </div>
      </div>
    </section>
  );
}

type Product = { need: "app" | "social" | "website"; label: string; icon: LucideIcon; line: string; plans: { monthly: Money; build: Money }[] };

const products: Product[] = [
  { need: "app", label: "A custom app", icon: Smartphone, line: "Bookings, sign-in, a place that is yours.", plans: appPlans },
  { need: "social", label: "Social media, run for you", icon: Megaphone, line: "We write and post for you, every week.", plans: socialPlans },
  {
    need: "website",
    label: "A website",
    icon: Globe,
    line: "A clear site that brings in enquiries.",
    plans: packages.map((p) => ({ monthly: p.monthly, build: p.setup })),
  },
];

const cheapest = (plans: Product["plans"]) =>
  plans.reduce((low, plan) => (plan.monthly.usd < low.monthly.usd ? plan : low), plans[0]!);

/** Prices at a glance. Every plan, with what's included, is on /pricing. */
export function PricingSummary() {
  const { money } = useLocalizedPrice();
  return (
    <section id="plans" className="scroll-mt-20 bg-background py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="eyebrow text-primary">What it costs</p>
        <h2 className="mt-3 max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">Every price, in the open.</h2>
        <p className="mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">
          One fee to build it, which includes your first month. Then one monthly price to host it and look after it.
          No contract. Your exact price shows as you answer the questions.
        </p>
        <div className="mt-8 grid gap-3 md:mt-10 md:grid-cols-3 md:gap-5">
          {products.map((product) => {
            const low = cheapest(product.plans);
            const Icon = product.icon;
            return (
              <a
                key={product.need}
                href={BOOK_HREF}
                onClick={() => startIntake(product.need)}
                className="group flex flex-col rounded-2xl border bg-card p-5 transition-colors hover:border-primary/50 md:p-7"
              >
                <span className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="text-lg font-extrabold leading-tight">{product.label}</span>
                </span>
                <span className="mt-3 text-sm text-muted-foreground">{product.line}</span>
                <span className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-sm font-semibold text-muted-foreground">from</span>
                  <span className="text-3xl font-extrabold">{money(low.monthly)}</span>
                  <span className="text-sm font-semibold text-muted-foreground">a month</span>
                </span>
                <span className="mt-1 text-sm text-muted-foreground">
                  {low.build.usd > 0 ? `after ${money(low.build)} to build it` : "No build fee. First month paid before we start."}
                </span>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">
                  Get your exact price
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
        {foundingOfferActive() && (
          <p className="mt-5 flex items-start gap-2 text-sm font-semibold text-muted-foreground">
            <Users className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            Founding clients: {FOUNDING_OFFER.short}. {BUNDLE_LINE}
          </p>
        )}
        <div className="mt-8">
          <Button asChild size="lg" variant="outline">
            <a href="/pricing">
              See every price and what's included <ArrowRight aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}

