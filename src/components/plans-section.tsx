import { useEffect, useRef, useState } from "react";
import { Check, Globe, Megaphone, Smartphone, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocalizedPrice } from "@/hooks/use-currency";
import {
  appPlans,
  socialPlans,
  packages,
  extras,
  terms,
  BUNDLE_DISCOUNT,
  foundingOfferActive,
  FOUNDING_OFFER,
  type Money,
} from "@/lib/pricing";
import { BOOK_HREF, BOOK_LABEL, startIntake } from "@/components/sales-sections";
import { GuaranteeBand } from "@/components/pricing-section";

type TabId = "apps" | "social" | "websites";

type Card = {
  id: string;
  name: string;
  tagline: string;
  forWho: string;
  monthly: Money;
  build: Money;
  from?: boolean | undefined;
  popular?: boolean | undefined;
  note?: string | undefined;
  features: string[];
};

const tabs: { id: TabId; label: string; icon: LucideIcon; title: string; intro: string; cards: Card[] }[] = [
  {
    id: "apps",
    label: "An app",
    icon: Smartphone,
    title: "An app your customers open on their phone.",
    intro: "Choose the closest fit. If another one suits you better, we'll say so on the call.",
    cards: appPlans,
  },
  {
    id: "social",
    label: "Social media",
    icon: Megaphone,
    title: "We write the posts and put them up, every week.",
    intro:
      "You approve the month's posts once and we do the rest. Your pages stay yours. If you ever leave, you keep every account and everything on it.",
    cards: socialPlans,
  },
  {
    id: "websites",
    label: "A website",
    icon: Globe,
    title: "A website that brings in enquiries.",
    intro: "Built, hosted and looked after for you, the same way as our apps.",
    cards: packages.map((p) => ({ ...p, build: p.setup, note: p.launchTime })),
  },
];

function PlanCard({ card, tab }: { card: Card; tab: TabId }) {
  const { money } = useLocalizedPrice();
  return (
    <article
      className={`relative flex w-[84%] shrink-0 snap-center flex-col rounded-2xl border p-6 sm:w-[60%] md:p-7 lg:w-auto ${
        card.popular ? "border-primary bg-background shadow-[0_24px_60px_-34px_color-mix(in_oklab,var(--primary)_60%,transparent)]" : "bg-card"
      }`}
    >
      {card.popular && (
        <span className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
          Most chosen
        </span>
      )}
      <h4 className="text-xl font-extrabold md:text-2xl">{card.name}</h4>
      <p className="mt-1 text-sm font-semibold text-primary">{card.tagline}</p>
      <p className="mt-3 text-sm text-muted-foreground">{card.forWho}</p>

      <div className="mt-5 border-t pt-5">
        <p>
          {card.from && <span className="mr-1 text-sm font-bold text-muted-foreground">from</span>}
          <span className="text-4xl font-extrabold tracking-tight">{money(card.monthly)}</span>
          <span className="ml-1 text-base font-semibold text-muted-foreground">a month</span>
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          after {card.from ? "from " : ""}
          {money(card.build)} to build it, which includes your first month
        </p>
        {card.note && (
          <p className="mt-3 inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-bold">{card.note}</p>
        )}
      </div>

      <ul className="mt-5 flex-1 space-y-2.5 text-sm">
        {card.features.map((f) => (
          <li key={f} className="flex gap-3">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />
            <span className={f.startsWith("Everything in") ? "font-bold text-foreground" : "text-muted-foreground"}>
              {f}
            </span>
          </li>
        ))}
      </ul>

      <Button asChild size="lg" variant={card.popular ? "default" : "outline"} className="mt-7 w-full">
        <a
          href={BOOK_HREF}
          onClick={() => {
            if (tab !== "websites") startIntake(tab === "apps" ? "app" : "social");
          }}
        >
          {BOOK_LABEL}
        </a>
      </Button>
    </article>
  );
}

/**
 * Every price in one place. Three tabs instead of three stacked price grids,
 * so the page stays short and people only read the prices that apply to them.
 */
export function PlansSection({ title, intro }: { title?: string; intro?: string }) {
  const { money } = useLocalizedPrice();
  const founding = foundingOfferActive();
  const [tab, setTab] = useState<TabId>("apps");
  const sectionRef = useRef<HTMLElement>(null);
  const active = tabs.find((t) => t.id === tab)!;

  // Links such as /#social or /#pricing open the matching tab.
  useEffect(() => {
    const fromHash = () => {
      const hash = window.location.hash.slice(1);
      const next = hash === "pricing" ? "websites" : (tabs.find((t) => t.id === hash)?.id ?? null);
      if (!next) return;
      setTab(next);
      sectionRef.current?.scrollIntoView({ block: "start" });
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const onKey = (event: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === tab);
    const move = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!move) return;
    event.preventDefault();
    const next = tabs[(i + move + tabs.length) % tabs.length]!;
    setTab(next.id);
    document.getElementById(`plans-tab-${next.id}`)?.focus();
  };

  return (
    <section ref={sectionRef} id="plans" className="scroll-mt-20 bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="eyebrow text-primary">What it costs</p>
        <h2 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">
          {title ?? "Every price, in the open."}
        </h2>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
          {intro ??
            "One fee to build it, which includes your first month. Then one monthly price to host it, look after it and keep improving it. No contract, and nothing to pay until you've seen your free preview."}
        </p>

        <div
          role="tablist"
          aria-label="What do you need?"
          onKeyDown={onKey}
          className="mt-9 inline-flex max-w-full gap-1 rounded-full border bg-secondary p-1"
        >
          {tabs.map(({ id, label, icon: Icon }) => {
            const on = id === tab;
            return (
              <button
                key={id}
                id={`plans-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="plans-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setTab(id)}
                className={`flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors sm:px-5 ${
                  on ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="hidden h-4 w-4 min-[400px]:block" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>

        <div id="plans-panel" role="tabpanel" aria-labelledby={`plans-tab-${tab}`} key={tab} className="animate-step-in">
          <h3 className="mt-9 max-w-3xl text-2xl font-extrabold leading-tight md:text-3xl">{active.title}</h3>
          <p className="mt-3 max-w-2xl text-muted-foreground">{active.intro}</p>

          <div className="snap-row -mx-5 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 pt-4 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0">
            {active.cards.map((card) => (
              <PlanCard key={card.id} card={card} tab={tab} />
            ))}
          </div>
          <p className="text-xs font-semibold text-muted-foreground lg:hidden">Swipe to see all three.</p>

          {tab === "apps" && (
            <div className="mt-6 rounded-2xl border bg-secondary p-6">
              <h4 className="text-base font-extrabold">{extras.storePublishing.name}</h4>
              <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
                {extras.storePublishing.copy} An extra, from {money(extras.storePublishing.price)}.{" "}
                {extras.storePublishing.note}
              </p>
            </div>
          )}
          {tab === "websites" && (
            <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border bg-secondary p-6 sm:flex-row sm:items-center">
              <div className="max-w-xl">
                <h4 className="text-base font-extrabold">{extras.audit.name}</h4>
                <p className="mt-1 text-sm text-muted-foreground">{extras.audit.copy}</p>
              </div>
              <div className="shrink-0 sm:text-right">
                <p className="text-2xl font-extrabold">{money(extras.audit.price)}</p>
                <p className="text-xs font-semibold text-muted-foreground">{extras.audit.note}</p>
              </div>
            </div>
          )}
          {tab !== "websites" && (
            <p className="mt-6 text-sm text-muted-foreground">
              <span className="font-bold text-foreground">Need an app and social media?</span> Take both and we take{" "}
              {Math.round(BUNDLE_DISCOUNT * 100)}% off your monthly payment, for as long as you stay.
              {founding && (
                <>
                  {" "}
                  <a href="#founding-offer" className="font-semibold text-primary underline-offset-4 hover:underline">
                    Founding clients: {FOUNDING_OFFER.short.toLowerCase()}.
                  </a>
                </>
              )}
            </p>
          )}
        </div>

        <div className="mt-10">
          <GuaranteeBand />
        </div>
        <ul className="mt-8 grid gap-4 text-sm text-muted-foreground md:grid-cols-3">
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
