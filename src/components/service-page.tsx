import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BackToTop } from "@/components/back-to-top";
import { ConsultationFlow } from "@/components/consultation-flow";
import { FaqSection } from "@/components/faq-section";
import { Check as CheckIcon } from "lucide-react";
import { StepFlow, PricingSection, Check, DarkSurface, sentence, processSteps, processCallout, BOOKING_NOTE } from "@/components/page-blocks";
import { BOOK_LABEL } from "@/components/sales-sections";
import { NEXT_AVAILABLE, type PackageId } from "@/lib/pricing";
import { ServicePathCards } from "@/components/service-paths";

export const serviceSteps = processSteps;

export const heroPromises = ["A free preview before you pay", "Live in as little as 2 weeks", "Money back if it doesn't do what we agreed"];

export function Breadcrumbs({ label }: { label: string }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm font-semibold text-cloud/55">
      <ol className="flex flex-wrap items-center gap-2">
        <li><Link to="/" className="hover:text-electric">Home</Link></li>
        <li aria-hidden="true">/</li>
        <li><a href="/#choose-your-path" className="hover:text-electric">Services</a></li>
        <li aria-hidden="true">/</li>
        <li className="text-cloud/80">{label}</li>
      </ol>
    </nav>
  );
}

export function ServiceHero({ eyebrow, title, subtitle, breadcrumb }: {
  eyebrow: string; title: string; subtitle: string; primary: string; secondary: string; breadcrumb: string;
}) {
  return (
    <DarkSurface className="pt-28">
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-16 pt-12 lg:px-8 lg:pb-24 lg:pt-20">
        <Breadcrumbs label={breadcrumb} />
        <div className="mt-8 max-w-4xl">
          <p className="eyebrow text-electric">{sentence(eyebrow)}</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.07] md:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-6 max-w-2xl text-lg text-cloud/75 md:text-xl">{subtitle}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg"><a href="#consultation">{BOOK_LABEL}</a></Button>
            <Button asChild size="lg" variant="outline"><a href="#how-we-deliver">See how it works</a></Button>
          </div>
          <p className="mt-4 text-sm font-semibold text-cloud/60">Now taking on builds for {NEXT_AVAILABLE}. Nothing to pay until you've seen your preview.</p>
          <ul className="mt-8 flex flex-col gap-x-6 gap-y-2 border-t border-cloud/10 pt-6 text-sm font-semibold text-cloud/80 sm:flex-row sm:flex-wrap">
            {heroPromises.map((item) => (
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

export function ServiceExplanation({ eyebrow, title, intro, blocks, result }: {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  blocks: { title: string; copy?: ReactNode; bullets?: string[] }[];
  result: string[];
}) {
  return (
    <section className="bg-secondary py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="eyebrow text-primary">{sentence(eyebrow)}</p>
        <h2 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">{title}</h2>
        <div className="mt-6 max-w-3xl space-y-4 text-lg text-muted-foreground">{intro}</div>
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {blocks.map((block) => (
            <article key={block.title} className="rounded-2xl border bg-card p-7 md:p-9">
              <h3 className="text-xl font-extrabold md:text-2xl">{block.title}</h3>
              {block.copy && <div className="mt-4 space-y-3 text-muted-foreground">{block.copy}</div>}
              {block.bullets && <ul className="mt-5 space-y-3 text-sm">{block.bullets.map((b) => <Check key={b}>{b}</Check>)}</ul>}
            </article>
          ))}
        </div>
        <p className="mt-10 max-w-3xl border-l-2 border-primary pl-5 text-lg font-bold md:text-xl">{result.join(" ")}</p>
      </div>
    </section>
  );
}

export function ServicePage({ hero, explanation, serviceFocus, ctaLabel, path, recommend }: {
  hero: Parameters<typeof ServiceHero>[0];
  explanation: Parameters<typeof ServiceExplanation>[0];
  serviceFocus: string;
  ctaLabel: string;
  path: string;
  recommend?: PackageId;
}) {
  return (
    <main id="top" className="overflow-hidden">
      <SiteHeader />
      <ServiceHero {...hero} />
      <ServiceExplanation {...explanation} />
      <StepFlow
        title="You see it working before you pay for it."
        steps={serviceSteps}
        callout={processCallout}
      />
      <PricingSection recommend={recommend} product={path === "/app-development" ? "apps" : path === "/website-design" ? "websites" : "automation"} />
      <section id="consultation" className="scroll-mt-20 bg-secondary py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h2 className="max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">{ctaLabel}</h2>
          <p className="mt-4 max-w-2xl text-base text-muted-foreground">{BOOKING_NOTE}</p>
          <div className="mt-12"><ConsultationFlow serviceFocus={serviceFocus} /></div>
        </div>
      </section>
      <FaqSection />
      <section aria-label="Other ELEVEX services" className="border-t bg-background py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h2 className="max-w-3xl text-3xl font-extrabold leading-tight md:text-4xl">Other things we can take off your plate.</h2>
          <ServicePathCards exclude={path} />
        </div>
      </section>
      <SiteFooter />
      <BackToTop />
    </main>
  );
}
