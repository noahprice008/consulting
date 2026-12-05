import { Button } from "@/components/ui/button";
import { TiltCard } from "@/components/tilt-card";
import { useLocalizedPrice } from "@/hooks/use-currency";
import { packages, appPlans, extras, terms, BUNDLE_LINE, WEBSITE_NOTE, type PackageId } from "@/lib/pricing";
import { BOOK_HREF, BOOK_LABEL } from "@/components/sales-sections";
import { Check, ShieldCheck } from "lucide-react";

export function PriceTag({ amount, from, suffix, className = "" }: { amount: string; from?: boolean | undefined; suffix?: string; className?: string }) {
  return (
    <p className={className}>
      {from && <span className="mr-1 align-top text-sm font-bold text-muted-foreground">from</span>}
      <span className="text-4xl font-extrabold tracking-tight">{amount}</span>
      {suffix && <span className="ml-1 text-base font-bold text-muted-foreground">{suffix}</span>}
    </p>
  );
}

export function GuaranteeBand({ dark = false }: { dark?: boolean }) {
  return (
    <div className={`flex flex-col gap-4 rounded-2xl border p-6 sm:flex-row sm:items-center md:p-7 ${dark ? "border-electric/25 bg-electric/[0.06] text-cloud" : "border-primary/20 bg-primary/[0.04]"}`}>
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${dark ? "bg-electric/15 text-electric" : "bg-primary/10 text-primary"}`}>
        <ShieldCheck className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
      </span>
      <div>
        <p className="text-base font-extrabold">Our launch guarantee</p>
        <p className={`mt-1 text-sm ${dark ? "text-cloud/70" : "text-muted-foreground"}`}>{terms.guarantee}</p>
      </div>
    </div>
  );
}

export function PricingSection({ recommend, title, intro, product = "websites" }: { recommend?: PackageId | undefined; title?: string; intro?: string; product?: "apps" | "websites" | "automation" }) {
  const { money } = useLocalizedPrice();
  const cards = product === "apps" ? appPlans.map((p) => ({ ...p, setup: p.build, from: false, launchTime: "" })) : product === "automation" ? packages.filter((p) => p.id !== "launch") : packages;
  return (
    <section id="pricing" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="eyebrow text-primary">Simple, honest pricing</p>
        <h2 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">{title ?? "Three clear packages. No surprises."}</h2>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
          {intro ?? "One build fee to make it, which includes your first month, then one monthly price to host it, look after it and keep improving it. You see a free preview before you pay anything, and there is no contract."}
        </p>

        <div className="mt-14 grid gap-6 lg:grid-cols-3 lg:items-stretch">
          {product === "automation" && <AuditCard />}
          {cards.map((p) => {
            const highlighted = recommend ? recommend === p.id : p.popular;
            const badge = recommend === p.id ? "Recommended for you" : p.popular && !recommend ? "Most popular" : null;
            return (
              <TiltCard
                as="article"
                key={p.id}
                className={`flex flex-col rounded-2xl border p-7 md:p-8 ${highlighted ? "border-primary bg-background shadow-[0_24px_60px_-30px_color-mix(in_oklab,var(--primary)_55%,transparent)] lg:-translate-y-3" : "bg-card hover:-translate-y-1 hover:shadow-lg"}`}
              >
                {badge && <span className="absolute -top-3 left-7 rounded-full bg-electric px-3 py-1 text-xs font-extrabold text-navy">{badge}</span>}
                <h3 className="text-2xl font-extrabold">{p.name}</h3>
                <p className="mt-1 text-sm font-semibold text-primary">{p.tagline}</p>
                <p className="mt-4 text-sm text-muted-foreground">{p.forWho}</p>
                <div className="mt-6 border-t pt-6">
                  <PriceTag amount={money(p.monthly)} from={p.from} suffix="/month" />
                  <p className="mt-1 text-sm font-semibold text-muted-foreground">
                    after {p.from ? "from " : ""}{money(p.setup)} to build it, which includes your first month
                  </p>
                  {p.launchTime && <p className="mt-3 inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-bold text-foreground">{p.launchTime}</p>}
                </div>
                <ul className="mt-6 flex-1 space-y-3 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-3">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />
                      <span className={f.startsWith("Everything in") ? "font-bold text-foreground" : "text-muted-foreground"}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button asChild size="lg" variant={highlighted ? "default" : "outline"} className={`mt-8 w-full ${highlighted ? "" : "border-primary/30 bg-primary/5 text-primary hover:bg-primary/10 dark:border-electric/30 dark:bg-electric/5 dark:text-electric"}`}>
                  <a href={BOOK_HREF}>{BOOK_LABEL}</a>
                </Button>
              </TiltCard>
            );
          })}
        </div>

        {product === "websites" && <p className="mt-6 text-sm text-muted-foreground">{WEBSITE_NOTE}</p>}
        <div className="mt-6">
          {product !== "automation" && <AuditCard />}
          <article className="mt-6 rounded-2xl border bg-secondary p-6">
            <h3 className="text-lg font-extrabold">{extras.storePublishing.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{extras.storePublishing.copy} An extra, from {money(extras.storePublishing.price)}. {extras.storePublishing.note}</p>
          </article>
        </div>
        <p className="mt-6 text-sm text-muted-foreground">{BUNDLE_LINE}</p>

        <div className="mt-10"><GuaranteeBand /></div>

        <ul className="mt-8 grid gap-3 text-sm text-muted-foreground md:grid-cols-3">
          {[terms.payment, terms.term, terms.ownership].map((t) => (
            <li key={t} className="flex gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" /><span>{t}</span></li>
          ))}
        </ul>
        <p className="mt-6 text-xs text-muted-foreground">
          {terms.tax} <a href="https://elevex.digital/pricing" className="font-semibold text-primary hover:text-electric">Compare packages in detail →</a>
        </p>
      </div>
    </section>
  );
}

function AuditCard() {
  const { money } = useLocalizedPrice();
  return <article className="flex flex-col justify-between gap-4 rounded-2xl border bg-secondary p-6 md:p-7">
    <div className="max-w-md"><h3 className="text-lg font-extrabold">{extras.audit.name}</h3><p className="mt-1 text-sm text-muted-foreground">{extras.audit.copy}</p></div>
    <div><p className="text-2xl font-extrabold">{money(extras.audit.price)}</p><p className="text-xs font-semibold text-muted-foreground">{extras.audit.note}</p></div>
  </article>;
}
