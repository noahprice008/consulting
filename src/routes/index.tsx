import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { NetworkVisual } from "@/components/network-visual";
import { ConsultationFlow } from "@/components/consultation-flow";
import { BackToTop } from "@/components/back-to-top";
import { FaqSection } from "@/components/faq-section";
import { useLocalizedPrice } from "@/hooks/use-currency";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StepFlow, processCallout, BOOKING_NOTE } from "@/components/page-blocks";
import { FoundingStrip, PricingSummary, homeSteps } from "@/components/home-sections";
import { ProblemsSection } from "@/components/problems-section";
import { FounderSection } from "@/components/trust-sections";
import { HeroActivity } from "@/components/hero-activity";
import { HeroScene } from "@/components/hero-scene";
import { CtaScene } from "@/components/cta-scene";
import { ArrowRight } from "lucide-react";
import { BOOK_HREF, BOOK_LABEL, StickyBookBar, WorkShowcase, startIntake } from "@/components/sales-sections";

const siteTitle = "ELEVEX | Digital Solutions & Systems Development: Apps, Websites & Social Media";
const siteDescription = "ELEVEX designs, builds and runs custom apps, websites and social media for your business. See a free working preview before you pay.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: siteTitle },
      { name: "description", content: siteDescription },
      { property: "og:title", content: siteTitle },
      { property: "og:description", content: siteDescription },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://elevex.digital/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: siteTitle },
      { name: "twitter:description", content: siteDescription },
    ],
    links: [{ rel: "canonical", href: "https://elevex.digital/" }],
  }),
  component: Index,
});

/**
 * An ad can link to /?need=app, /?need=social or /?need=website. The top of the page then says what the
 * ad promised, and the main button opens the questions with that answer already filled in.
 */
const AD_HEADLINES = {
  app: ["Need an app for your business?", "We build it."],
  social: ["Want your social media run for you?", "We run it."],
  website: ["Need a website that brings in customers?", "We build it."],
} as const;
type AdNeed = keyof typeof AD_HEADLINES;

function Index() {
  const { smallCoin } = useLocalizedPrice();
  const [adNeed, setAdNeed] = useState<AdNeed | null>(null);
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("need");
    if (value === "app" || value === "social" || value === "website") setAdNeed(value);
  }, []);
  const headline = adNeed ? AD_HEADLINES[adNeed] : (["Tell us what you need.", "We build it."] as const);
  return (
    <main id="top" className="overflow-hidden">
      <SiteHeader />

      {/* 1. Hero */}
      <section className="grain relative flex min-h-[88vh] items-center overflow-hidden bg-navy pt-28 text-cloud">
        <NetworkVisual className="pointer-events-none absolute inset-0 h-full w-full" forceDark intensity={1.4} />
        <div className="mesh-hero pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-4 px-5 py-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:px-8 lg:py-20">
          <div>
            <h1 className="text-balance text-[2rem] font-extrabold leading-[1.12] sm:text-[2.6rem] md:text-5xl lg:text-[3.5rem]">
              <span className="block">{headline[0]}</span>
              <span className="block">{headline[1]}</span>
              <span className="block">No more worries.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-cloud/80 md:text-xl">
              Most business owners don't want to learn software. They want a system that works. Answer a few
              simple questions and we'll build you a free preview
              <span className="hidden sm:inline">. You won't pay a {smallCoin} until you've seen it</span>.
            </p>
            <p className="mt-3 text-sm font-semibold text-cloud/60">Custom apps, websites and social media. Designed, built and run for you by ELEVEX.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg"><a href={BOOK_HREF} onClick={() => adNeed && startIntake(adNeed)}>{BOOK_LABEL} <ArrowRight aria-hidden="true" /></a></Button>
            </div>
            <p className="mt-3 text-sm font-semibold text-cloud/60">Takes about two minutes. You see your price as you answer. No card needed. Nothing to pay until you've seen it.</p>

            {/* The three paths: each one opens the questions with the first answer filled in. */}
            <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
              {([
                { need: "app", title: "A custom app for your business", short: "Custom app", copy: "Bookings, sign-in, a place that is yours." },
                { need: "social", title: "Social media, run for you", short: "Social media", copy: "We write and post for you, every week." },
                { need: "website", title: "A website for your business", short: "Website", copy: "A clear site that brings in customers." },
              ] as const).map((path) => (
                <a
                  key={path.need}
                  href={BOOK_HREF}
                  onClick={() => startIntake(path.need)}
                  className="group flex min-h-[44px] flex-col justify-center rounded-xl border border-cloud/15 bg-cloud/[0.04] px-2.5 py-3 sm:px-3 transition-colors hover:border-electric/50 hover:bg-cloud/[0.07] sm:rounded-2xl sm:p-5"
                >
                  <span className="flex items-center justify-between gap-2">
                    <strong className="whitespace-nowrap text-[0.8125rem] font-extrabold leading-tight text-cloud sm:whitespace-normal sm:text-base md:text-lg">
                      <span className="sm:hidden">{path.short}</span>
                      <span className="hidden sm:inline">{path.title}</span>
                    </strong>
                    <ArrowRight className="hidden h-4 w-4 shrink-0 text-electric transition-transform group-hover:translate-x-0.5 sm:block" aria-hidden="true" />
                  </span>
                  <span className="mt-1.5 hidden text-sm leading-snug text-cloud/65 sm:block">{path.copy}</span>
                </a>
              ))}
            </div>
          </div>
          <div className="relative -mt-2 touch-none select-none h-[330px] sm:h-[430px] lg:mt-0 lg:sticky lg:top-24 lg:h-[690px] lg:self-start">
            {/* On computers the phone keeps the top part and the activity cards get their own space
                underneath, so they never cover the bottom of the phone. */}
            <HeroScene className="absolute inset-y-0 -inset-x-6 lg:bottom-[14.75rem] lg:-inset-x-16" />
            <HeroActivity compact />
          </div>
        </div>
      </section>


      {/* The page after the hero. Light sections alternate white and tinted, with a hairline
          where two meet, so each one reads as its own block (see .home-flow in styles.css). */}
      <div className="home-flow">
        {/* 2. How it works, in three steps (all five on /how-it-works) */}
        <div data-tone="tint">
          <StepFlow
            title="You see it working before you pay for it."
            steps={homeSteps}
            callout={processCallout}
            more={{ label: "See every step", href: "/how-it-works" }}
          />
        </div>

        {/* 3. Founding offer, one slim band right above the questions */}
        <FoundingStrip />

        {/* 4. The questions with your guide → n8n workflow */}
        <div data-tone="white" data-pad="own">
          <section id="consultation" className="scroll-mt-16 bg-background pb-16 pt-8 md:scroll-mt-20 md:py-24">
            <div className="mx-auto max-w-7xl px-5 lg:px-8">
              <div className="mx-auto max-w-3xl">
                <p className="eyebrow text-primary">Start here</p>
                <h2 className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl md:text-5xl">Tell us what you need. We'll show you what we'd build.</h2>
                <p className="mt-2 text-sm text-muted-foreground max-sm:hidden sm:mt-4 sm:text-base">{BOOKING_NOTE} Prefer email? <a href="mailto:sales@elevex.digital" className="font-semibold text-primary underline-offset-4 hover:underline">sales@elevex.digital</a></p>
              </div>
              <div className="mt-5 md:mt-10"><ConsultationFlow /></div>
            </div>
          </section>
        </div>

        {/* 5. What we fix: each card opens the questions with that problem noted */}
        <div data-tone="tint"><ProblemsSection /></div>

        {/* 6. Our work: proof */}
        <div data-tone="white"><WorkShowcase /></div>

        {/* 7. Prices at a glance (every plan on /pricing) */}
        <div data-tone="tint"><PricingSummary /></div>

        {/* 8. About */}
        <div data-tone="white"><FounderSection compact /></div>

        {/* 9. The six questions people ask first (all of them on /pricing) */}
        <div data-tone="tint"><FaqSection short /></div>
      </div>

      <section className="grain relative overflow-hidden bg-navy py-20 text-cloud md:py-28">
        <NetworkVisual className="pointer-events-none absolute inset-0 h-full w-full opacity-60" forceDark intensity={0.9} />
        <div className="mesh-hero pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-5 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:px-8">
          <CtaScene className="order-first h-[240px] sm:h-[320px] lg:order-last lg:h-[460px]" />
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-extrabold leading-tight md:text-6xl">Let's build something that works for you.</h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-cloud/70 lg:mx-0">Tell us what you need and we'll build you a free preview. If it's not right for you, you've lost nothing.</p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Button asChild size="lg"><a href={BOOK_HREF}>{BOOK_LABEL} <ArrowRight aria-hidden="true" /></a></Button>
              <Button asChild size="lg" variant="outline"><a href="mailto:sales@elevex.digital">Email us instead</a></Button>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
      <BackToTop />
      <StickyBookBar />
    </main>
  );
}
