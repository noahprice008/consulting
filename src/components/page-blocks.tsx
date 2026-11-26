import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check as CheckIcon, ChevronLeft, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NetworkVisual } from "@/components/network-visual";
import { useLocalizedPrice } from "@/hooks/use-currency";
import { ConsultationFlow } from "@/components/consultation-flow";
import { BOOK_LABEL } from "@/components/sales-sections";

const KEEP_CAPS = ["ELEVEX", "AI", "FAQ", "CRM", "UK", "US", "ROI"];
/** Labels were written in capitals. Show them in plain sentence case instead. */
export function sentence(text: string) {
  if (text !== text.toUpperCase()) return text;
  const lower = text.toLowerCase();
  const out = lower.charAt(0).toUpperCase() + lower.slice(1);
  return KEEP_CAPS.reduce((acc, word) => acc.replace(new RegExp(`\\b${word.toLowerCase()}\\b`, "gi"), word), out);
}

export function Eyebrow({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <p className={`eyebrow ${dark ? "text-electric" : "text-primary"}`}>
      {typeof children === "string" ? sentence(children) : children}
    </p>
  );
}

export function Check({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />
      <span className="text-muted-foreground">{children}</span>
    </li>
  );
}

/** The dark surface every page opens and closes on. */
export function DarkSurface({ children, className = "", intensity = 1.2 }: { children: ReactNode; className?: string; intensity?: number }) {
  return (
    <section className={`grain relative overflow-hidden bg-navy text-cloud ${className}`}>
      <NetworkVisual className="pointer-events-none absolute inset-0 h-full w-full opacity-70" forceDark intensity={intensity} />
      <div className="mesh-hero pointer-events-none absolute inset-0" aria-hidden="true" />
      {children}
    </section>
  );
}

export function PageHero({ eyebrow, title, subtitle, primary, badge }: {
  eyebrow: string; title: string; subtitle: string;
  primary: { label: string; note?: string }; secondary?: { label: string; note?: string }; badge: string;
}) {
  const promises = badge.split("•").map((item) => item.trim()).filter(Boolean);
  return (
    <DarkSurface className="pt-28">
      <div className="relative z-10 mx-auto max-w-7xl px-5 pb-16 pt-12 lg:px-8 lg:pb-24 lg:pt-20">
        <Link to="/" className="inline-flex items-center gap-1 text-sm font-semibold text-cloud/55 hover:text-electric">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" /> ELEVEX home
        </Link>
        <div className="mt-8 max-w-4xl">
          <Eyebrow dark>{eyebrow}</Eyebrow>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.08] md:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-6 max-w-2xl text-lg text-cloud/75 md:text-xl">{subtitle}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg"><a href="#consultation">{BOOK_LABEL}</a></Button>
            <Button asChild size="lg" variant="outline"><a href="#how-we-deliver">See how it works</a></Button>
          </div>
          {primary.note && <p className="mt-4 text-sm font-semibold text-cloud/60">{primary.note}</p>}
          <ul className="mt-8 flex flex-col gap-x-6 gap-y-2 border-t border-cloud/10 pt-6 text-sm font-semibold text-cloud/80 sm:flex-row sm:flex-wrap">
            {promises.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckIcon className="h-4 w-4 shrink-0 text-electric" strokeWidth={2.5} aria-hidden="true" />{item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DarkSurface>
  );
}

export function PainPoints({ title, body, items, closing }: {
  title: string; body: string; items: [string, string][] | string[]; closing?: string;
}) {
  return (
    <section className="bg-secondary py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <h2 className="text-3xl font-extrabold leading-tight md:text-5xl">{title}</h2>
          <p className="text-lg text-muted-foreground lg:pt-2">{body}</p>
        </div>
        <div className="mt-12 grid gap-x-12 md:grid-cols-2">
          {items.map((item) => {
            const [head, copy] = Array.isArray(item) ? item : [null, item];
            return (
              <div key={Array.isArray(item) ? item[0] : item} className="border-t py-6">
                {head && <h3 className="text-lg font-extrabold">{head}</h3>}
                <p className={`text-muted-foreground ${head ? "mt-2" : ""}`}>{copy}</p>
              </div>
            );
          })}
        </div>
        {closing && <p className="mt-8 max-w-3xl border-l-2 border-primary pl-5 text-lg font-semibold text-foreground">{closing}</p>}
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
        <Eyebrow>What we'd build for you</Eyebrow>
        <h2 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">{title}</h2>
        {sub && <p className="mt-5 max-w-3xl text-lg text-muted-foreground">{sub}</p>}
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {items.map((item) => (
            <article key={item.n} className="rounded-2xl border bg-card p-7 md:p-9">
              <h3 className="text-xl font-extrabold leading-snug md:text-2xl">{item.title}</h3>
              <p className="mt-4 text-muted-foreground">{item.copy}</p>
              {item.bullets && <ul className="mt-5 space-y-3 text-sm">{item.bullets.map((b) => <Check key={b}>{b}</Check>)}</ul>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

type Step = { n: string; title: string; copy: string; highlight?: boolean; badge?: string; tag?: string; paid?: boolean };

/** The path from first question to launch, drawn as one line you can follow. */
export function StepFlow({ title, sub, steps, callout, more }: {
  title: string; sub?: string; steps: Step[]; callout?: string;
  /** A link under the steps, e.g. to the full process on /how-it-works. */
  more?: { label: string; href: string };
}) {
  const cols = steps.length === 3 ? "lg:grid-cols-3" : steps.length === 4 ? "lg:grid-cols-4" : steps.length === 6 ? "lg:grid-cols-6" : "lg:grid-cols-5";
  const { text } = useLocalizedPrice();
  return (
    <section id="how-we-deliver" className="scroll-mt-20 border-y bg-secondary py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Eyebrow>How it works</Eyebrow>
        <h2 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">{title}</h2>
        {sub && <p className="mt-5 max-w-3xl text-lg text-muted-foreground">{sub}</p>}
        <ol className={`mt-12 grid gap-y-9 lg:mt-16 ${cols}`}>
          {steps.map((step, i) => {
            const last = i === steps.length - 1;
            return (
              <li key={step.n} className="relative pl-14 lg:pl-0 lg:pr-7">
                {!last && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-[-2.25rem] left-[1.0625rem] top-9 w-px bg-primary/25 lg:bottom-auto lg:left-9 lg:right-0 lg:top-[1.0625rem] lg:h-px lg:w-auto"
                  />
                )}
                <span
                  className={`absolute left-0 top-0 flex size-9 items-center justify-center rounded-full text-sm font-extrabold lg:static ${
                    step.paid ? "border-2 border-primary/40 bg-background text-primary" : "bg-primary text-primary-foreground"
                  }`}
                >
                  {i + 1}
                </span>
                {step.tag && (
                  <p className={`text-xs font-bold lg:mt-5 ${step.paid ? "text-muted-foreground" : "text-primary"}`}>{step.tag}</p>
                )}
                <h3 className={`text-lg font-extrabold leading-snug md:text-xl ${step.tag ? "mt-1" : "lg:mt-5"}`}>{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{text(step.copy)}</p>
              </li>
            );
          })}
        </ol>
        {callout && (
          <p className="mt-12 flex items-start gap-3 rounded-2xl border bg-background p-5 text-base font-bold md:items-center md:p-6 md:text-lg">
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-primary md:mt-0" strokeWidth={1.8} aria-hidden="true" />
            {callout}
          </p>
        )}
        {more && (
          <a href={more.href} className="mt-6 inline-flex min-h-11 items-center gap-1 text-sm font-bold text-primary underline-offset-4 hover:underline">
            {more.label} <span aria-hidden="true">→</span>
          </a>
        )}
      </div>
    </section>
  );
}

export function QaStrip({ eyebrow, title, items }: { eyebrow: string; title: string; items: [string, string][] }) {
  return (
    <section className="bg-navy py-20 text-cloud md:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Eyebrow dark>{eyebrow}</Eyebrow>
        <h2 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight md:text-4xl">{title}</h2>
        <div className="mt-10 grid gap-x-10 md:grid-cols-3">
          {items.map(([head, copy]) => (
            <div key={head} className="border-t border-cloud/15 py-6">
              <h3 className="text-lg font-extrabold">{head}</h3>
              <p className="mt-3 text-cloud/70">{copy}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta({ title, body, subtext, email }: {
  title: string; body?: string; button?: string; subtext?: string; email?: string;
}) {
  return (
    <DarkSurface className="py-24 md:py-28" intensity={0.9}>
      <div className="relative z-10 mx-auto max-w-4xl px-5 text-center lg:px-8">
        <h2 className="text-3xl font-extrabold leading-tight md:text-5xl">{title}</h2>
        {body && <p className="mx-auto mt-6 max-w-2xl text-lg text-cloud/70">{body}</p>}
        <div className="mt-9 flex justify-center">
          <Button asChild size="lg"><a href="#consultation">{BOOK_LABEL} <ArrowRight aria-hidden="true" /></a></Button>
        </div>
        {subtext && <p className="mt-5 text-sm text-cloud/60">{subtext}</p>}
        {email && <p className="mt-2 text-sm text-cloud/60">Prefer email? <a href={`mailto:${email}`} className="font-semibold text-electric hover:underline">{email}</a></p>}
      </div>
    </DarkSurface>
  );
}

/** What happens after the form: matches the n8n intake → review → preview-email workflow. */
export const BOOKING_NOTE =
  "About two minutes, no payment details. You see your price as you answer. Then we build your free preview and show it to you on a short video call.";

export function ConsultationSection({ industry, heading = "Tell us what you need. We'll show you what we'd build." }: { industry?: string; heading?: string }) {
  return (
    <section id="consultation" className="scroll-mt-16 bg-secondary pb-20 pt-4 md:scroll-mt-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <h2 className="max-w-3xl text-2xl font-extrabold sm:text-3xl leading-tight md:text-5xl">{heading}</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:mt-4 sm:text-base">
          {BOOKING_NOTE} Prefer email? <a href="mailto:sales@elevex.digital" className="text-primary hover:text-electric">sales@elevex.digital</a>
        </p>
        <div className="mt-4 md:mt-12"><ConsultationFlow industry={industry} /></div>
      </div>
    </section>
  );
}

export { PricingSection, GuaranteeBand } from "@/components/pricing-section";

/** The ELEVEX process — used on every page so the story is always the same. */
export const processSteps: { n: string; title: string; copy: string; highlight?: boolean; badge?: string; tag?: string; paid?: boolean }[] = [
  { n: "01", tag: "Nothing to pay", title: "Tell us what you need", copy: "A few simple questions, no technical words. Takes about two minutes, and your price appears on the page as you answer." },
  { n: "02", tag: "Nothing to pay", title: "We build your free preview", copy: "A real, working version of what you asked for. Nothing to pay, and nothing for you to do while we make it.", highlight: true, badge: "Free" },
  { n: "03", tag: "Nothing to pay", title: "We show you, on a call", copy: "A short video call. We put your preview on the screen and walk through it together, you tell us what to change, and we confirm your price. Still nothing to pay." },
  { n: "04", tag: "Only if you say yes", paid: true, title: "You pay and we build", copy: "Your one-off build fee includes your first month. Once it arrives we build the whole thing, connected to the tools you already use." },
  { n: "05", tag: "Month to month", paid: true, title: "One simple monthly payment", copy: "Hosting, security, backups, support and monthly improvements. No contract — stop whenever you like." },
];
export const processCallout = "See it before you pay. No contract. Money back if it doesn't do what we agreed.";
