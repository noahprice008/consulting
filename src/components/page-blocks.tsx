import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { NetworkVisual } from "@/components/network-visual";
import { useLocalizedPrice } from "@/hooks/use-currency";
import { ConsultationFlow } from "@/components/consultation-flow";

export function Eyebrow({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <p className={`inline-flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-widest ${dark ? "text-electric" : "text-primary"}`}>
      <span aria-hidden="true" className={`h-px w-8 ${dark ? "bg-electric/60" : "bg-primary/50"}`} />
      {children}
    </p>
  );
}

export function Check({ children }: { children: ReactNode }) {
  return <li className="flex gap-3"><span aria-hidden="true" className="font-bold text-primary">✓</span><span className="text-muted-foreground">{children}</span></li>;
}

export function PageHero({ eyebrow, title, subtitle, primary, secondary, badge }: {
  eyebrow: string; title: string; subtitle: string;
  primary: { label: string; note?: string }; secondary?: { label: string; note?: string }; badge: string;
}) {
  return (
    <section className="relative overflow-hidden bg-navy pt-28 text-cloud">
      <NetworkVisual className="pointer-events-none absolute inset-0 h-full w-full" forceDark intensity={1.4} />
      <div className="relative z-10 mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
        <Link to="/" className="text-xs font-bold uppercase text-cloud/50 hover:text-electric">← Back to ELEVEX</Link>
        <div className="mt-8 max-w-4xl">
          <Eyebrow dark>{eyebrow}</Eyebrow>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] md:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-7 max-w-3xl text-lg text-cloud/75">{subtitle}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg"><a href="#consultation">{primary.label}</a></Button>
            {secondary && <Button asChild size="lg" variant="outline"><a href="#consultation">{secondary.label}</a></Button>}
          </div>
          <div className="mt-4 flex flex-col gap-1 text-sm font-semibold text-cloud/60">
            {primary.note && <span>{primary.note}</span>}
            {secondary?.note && <span>{secondary.note}</span>}
          </div>
          <p className="mt-6 text-sm font-extrabold text-electric">{badge}</p>
        </div>
      </div>
    </section>
  );
}

export function PainPoints({ title, body, items, closing }: {
  title: string; body: string; items: [string, string][] | string[]; closing?: string;
}) {
  return (
    <section className="bg-secondary py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Eyebrow>THE REALITY TODAY</Eyebrow>
        <h2 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">{title}</h2>
        <p className="mt-6 max-w-3xl text-lg text-muted-foreground">{body}</p>
        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border bg-border md:grid-cols-2">
          {items.map((item) => {
            const [head, copy] = Array.isArray(item) ? item : [null, item];
            return (
              <div key={Array.isArray(item) ? item[0] : item} className="bg-background p-6 md:p-8">
                {head && <h3 className="text-lg font-extrabold">{head}</h3>}
                <p className={`text-muted-foreground ${head ? "mt-3 text-sm" : ""}`}>{copy}</p>
              </div>
            );
          })}
        </div>
        {closing && <p className="mt-10 max-w-3xl text-lg font-semibold text-foreground">{closing}</p>}
      </div>
    </section>
  );
}

export function Pillars({ title, sub, items }: {
  title: string; sub?: string; items: { n: string; title: string; copy: string; bullets?: string[] }[];
}) {
  return (
    <section className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Eyebrow>WHAT WE BUILD</Eyebrow>
        <h2 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">{title}</h2>
        {sub && <p className="mt-6 max-w-3xl text-lg text-muted-foreground">{sub}</p>}
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border bg-border md:grid-cols-2">
          {items.map((item) => (
            <article key={item.n} className="bg-background p-7 transition-transform hover:-translate-y-1 md:p-10">
              <span className="text-sm font-extrabold text-primary">{item.n}</span>
              <h3 className="mt-5 text-2xl font-extrabold">{item.title}</h3>
              <p className="mt-5 text-muted-foreground">{item.copy}</p>
              {item.bullets && <ul className="mt-5 space-y-3 text-sm">{item.bullets.map((b) => <Check key={b}>{b}</Check>)}</ul>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StepFlow({ title, sub, steps, callout }: {
  title: string; sub?: string; steps: { n: string; title: string; copy: string; highlight?: boolean; badge?: string }[]; callout?: string;
}) {
  const cols = steps.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-5";
  const { text } = useLocalizedPrice();
  return (
    <section id="how-we-deliver" className="border-y bg-secondary py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Eyebrow>HOW WE DELIVER</Eyebrow>
        <h2 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">{title}</h2>
        {sub && <p className="mt-5 max-w-3xl text-lg text-muted-foreground">{sub}</p>}
        <div className={`mt-14 grid gap-6 md:grid-cols-2 ${cols} lg:items-start`}>
          {steps.map((step) => (
            <article key={step.n} className={`relative rounded-2xl border p-6 ${step.highlight ? "border-primary bg-background shadow-lg md:p-8" : "border-border bg-background"}`}>
              <span className="text-sm font-extrabold text-primary">{step.n}</span>
              {step.badge && <span className="absolute -top-3 right-4 rounded-full bg-electric px-3 py-1 text-xs font-extrabold text-navy">{step.badge}</span>}
              <h3 className="mt-4 text-xl font-extrabold">{step.title}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{text(step.copy)}</p>
            </article>
          ))}
        </div>
        {callout && <div className="mt-12 rounded-2xl bg-navy px-6 py-6 text-center text-lg font-extrabold text-cloud md:text-xl">{callout}</div>}
      </div>
    </section>
  );
}

export function QaStrip({ eyebrow, title, items }: { eyebrow: string; title: string; items: [string, string][] }) {
  return (
    <section className="bg-navy py-20 text-cloud md:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Eyebrow dark>{eyebrow}</Eyebrow>
        <h2 className="mt-5 max-w-3xl text-3xl font-extrabold leading-tight md:text-4xl">{title}</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {items.map(([head, copy]) => (
            <div key={head} className="rounded-2xl border border-cloud/15 p-6">
              <h3 className="text-base font-extrabold">{head}</h3>
              <p className="mt-3 text-sm text-cloud/65">{copy}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta({ title, body, button, subtext, email }: {
  title: string; body?: string; button: string; subtext?: string; email?: string;
}) {
  return (
    <section className="bg-navy py-24 text-cloud md:py-28">
      <div className="mx-auto max-w-7xl px-5 text-center lg:px-8">
        <Eyebrow dark>READY TO MOVE FORWARD?</Eyebrow>
        <h2 className="mt-5 text-4xl font-extrabold md:text-5xl">{title}</h2>
        {body && <p className="mx-auto mt-6 max-w-3xl text-lg text-cloud/65">{body}</p>}
        <div className="mt-9 flex justify-center"><Button asChild size="lg"><a href="#consultation">{button}</a></Button></div>
        {subtext && <p className="mt-5 text-sm text-cloud/60">{subtext}</p>}
        {email && <p className="mt-3 text-sm text-cloud/60">Prefer email? <a href={`mailto:${email}`} className="font-semibold text-electric hover:underline">{email}</a></p>}
      </div>
    </section>
  );
}

/** What happens after the form: matches the n8n intake → review → preview-email workflow. */
export const BOOKING_NOTE =
  "About a minute, no payment details. You see your price as you answer. Then we build your free preview and show it to you on a short video call.";

export function ConsultationSection({ industry, heading = "Tell us what you need and see your price." }: { industry?: string; heading?: string }) {
  return (
    <section id="consultation" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Eyebrow>SEE YOUR PRICE</Eyebrow>
        <h2 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">{heading}</h2>
        <p className="mt-4 max-w-2xl text-sm font-semibold text-muted-foreground">
          {BOOKING_NOTE} Prefer email? <a href="mailto:sales@elevex.digital" className="text-primary hover:text-electric">sales@elevex.digital</a>
        </p>
        <div className="mt-12"><ConsultationFlow industry={industry} /></div>
      </div>
    </section>
  );
}

export { PricingSection, GuaranteeBand } from "@/components/pricing-section";

/** The ELEVEX process — used on every page so the story is always the same. */
export const processSteps: { n: string; title: string; copy: string; highlight?: boolean; badge?: string }[] = [
  { n: "01", title: "Tell us what you need", copy: "A few simple questions, no technical words. Takes about a minute, and your price appears on the page as you answer." },
  { n: "02", title: "We build your free preview", copy: "A real, working version of what you asked for. Nothing to pay, and nothing for you to do while we make it.", highlight: true, badge: "Free" },
  { n: "03", title: "We show you, on a call", copy: "A short video call. We put your preview on the screen and walk through it together, you tell us what to change, and we confirm your price. Still nothing to pay." },
  { n: "04", title: "You pay and we build", copy: "Your one-off build fee includes your first month. Once it arrives we build the whole thing, connected to the tools you already use." },
  { n: "05", title: "One simple monthly payment", copy: "Hosting, security, backups, support and monthly improvements. No contract — stop whenever you like." },
];
export const processCallout = "See it before you pay. No contract. Money back if it doesn't do what we agreed.";
