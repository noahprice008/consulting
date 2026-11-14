import { Button } from "@/components/ui/button";
import { TiltCard } from "@/components/tilt-card";
import { useLocalizedPrice } from "@/hooks/use-currency";
import {
  appPlans,
  socialPlans,
  extras,
  terms,
  BUNDLE_DISCOUNT,
  foundingOfferActive,
  FOUNDING_OFFER,
  type Plan,
} from "@/lib/pricing";
import { BOOK_HREF, BOOK_LABEL } from "@/components/sales-sections";
import { Check, Smartphone, Megaphone } from "lucide-react";

function PlanCard({ plan }: { plan: Plan }) {
  const { money } = useLocalizedPrice();
  return (
    <TiltCard
      as="article"
      className={`flex flex-col rounded-2xl border p-6 md:p-7 ${
        plan.popular
          ? "border-primary bg-background shadow-[0_24px_60px_-30px_color-mix(in_oklab,var(--primary)_55%,transparent)] lg:-translate-y-3"
          : "bg-card hover:-translate-y-1 hover:shadow-lg"
      }`}
    >
      {plan.popular && (
        <span className="absolute -top-3 left-6 rounded-full bg-electric px-3 py-1 text-xs font-extrabold text-navy">
          Most popular
        </span>
      )}
      <h3 className="text-2xl font-extrabold">{plan.name}</h3>
      <p className="mt-1 text-sm font-semibold text-primary">{plan.tagline}</p>
      <p className="mt-4 text-sm text-muted-foreground">{plan.forWho}</p>

      <div className="mt-6 border-t pt-6">
        <p>
          <span className="text-4xl font-extrabold tracking-tight">{money(plan.monthly)}</span>
          <span className="ml-1 text-base font-bold text-muted-foreground">a month</span>
        </p>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          after {money(plan.build)} to build it, which includes your first month
        </p>
      </div>

      <ul className="mt-6 flex-1 space-y-3 text-sm">
        {plan.features.map((f) => (
          <li key={f} className="flex gap-3">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />
            <span className={f.startsWith("Everything in") ? "font-bold text-foreground" : "text-muted-foreground"}>
              {f}
            </span>
          </li>
        ))}
      </ul>

      <Button
        asChild
        size="lg"
        variant={plan.popular ? "default" : "outline"}
        className={`mt-8 w-full ${plan.popular ? "" : "border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 dark:border-electric/30 dark:bg-electric/5 dark:text-electric"}`}
      >
        <a href={BOOK_HREF}>{BOOK_LABEL} →</a>
      </Button>
    </TiltCard>
  );
}

function Group({
  id,
  icon: Icon,
  eyebrow,
  title,
  intro,
  plans,
  children,
}: {
  id: string;
  icon: typeof Smartphone;
  eyebrow: string;
  title: string;
  intro: string;
  plans: Plan[];
  children?: React.ReactNode;
}) {
  return (
    <div id={id} className="scroll-mt-20">
      <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-primary">
        <Icon className="h-4 w-4" aria-hidden="true" />
        {eyebrow}
      </p>
      <h3 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight md:text-4xl">{title}</h3>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{intro}</p>
      <div className="mt-12 grid gap-6 lg:grid-cols-3 lg:items-stretch">
        {plans.map((plan) => (
          <PlanCard key={plan.id} plan={plan} />
        ))}
      </div>
      {children}
    </div>
  );
}

export function PlansSection() {
  const { money } = useLocalizedPrice();
  const founding = foundingOfferActive();

  return (
    <section id="plans" className="scroll-mt-20 bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="text-xs font-extrabold uppercase tracking-widest text-primary">What it costs</p>
        <h2 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">
          Pick what sounds like you. See the price. Nothing to pay today.
        </h2>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
          One build fee to make it, which includes your first month. Then one monthly price to host it, look after it
          and keep improving it. No contract — stop whenever you like.
        </p>

        {founding && (
          <p className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2 text-sm font-bold text-primary dark:border-electric/40 dark:text-electric">
            Our first five clients: {FOUNDING_OFFER.short}.
            <a href="#founding-offer" className="font-semibold text-muted-foreground underline underline-offset-2">
              See how it works
            </a>
          </p>
        )}

        <div className="mt-16">
          <Group
            id="apps"
            icon={Smartphone}
            eyebrow="Your own app"
            title="An app your customers open on their phone."
            intro="Pick the one that sounds like you. Not sure? Pick the closest — we tell you on the call if another one suits you better."
            plans={appPlans}
          >
            <div className="mt-6 rounded-2xl border bg-secondary p-6 md:p-7">
              <h4 className="text-lg font-extrabold">{extras.storePublishing.name}</h4>
              <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
                {extras.storePublishing.copy} An extra, from {money(extras.storePublishing.price)}.{" "}
                {extras.storePublishing.note}
              </p>
            </div>
          </Group>
        </div>

        <div className="mt-20 border-t pt-20">
          <Group
            id="social"
            icon={Megaphone}
            eyebrow="Your social media"
            title="We write the posts and put them up, every week."
            intro="You approve the month's posts once, and we do the rest. Your pages stay yours — if you ever leave, you keep every account and everything on it."
            plans={socialPlans}
          />
        </div>

        {/* Both together */}
        <div className="mt-16 flex flex-col gap-5 rounded-2xl border-2 border-primary/25 bg-primary/[0.04] p-7 sm:flex-row sm:items-center sm:justify-between md:p-9">
          <div className="max-w-xl">
            <h3 className="text-2xl font-extrabold">Need both?</h3>
            <p className="mt-2 text-muted-foreground">
              Take an app plan and a social plan together and we take {Math.round(BUNDLE_DISCOUNT * 100)}% off your
              monthly payment, for as long as you stay.
            </p>
          </div>
          <Button asChild size="lg" className="shrink-0">
            <a href={BOOK_HREF}>{BOOK_LABEL} →</a>
          </Button>
        </div>

        <ul className="mt-10 grid gap-3 text-sm text-muted-foreground md:grid-cols-3">
          {[terms.payment, terms.term, terms.ownership].map((t) => (
            <li key={t} className="flex gap-3">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs text-muted-foreground">{terms.tax}</p>
      </div>
    </section>
  );
}
