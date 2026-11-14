import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { NetworkVisual } from "@/components/network-visual";
import { ConsultationFlow } from "@/components/consultation-flow";
import { BackToTop } from "@/components/back-to-top";
import { FaqSection } from "@/components/faq-section";
import { useLocalizedPrice } from "@/hooks/use-currency";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StepFlow, processSteps, processCallout, BOOKING_NOTE } from "@/components/page-blocks";
import { PlansSection } from "@/components/plans-section";
import { FounderSection } from "@/components/trust-sections";
import { HeroActivity } from "@/components/hero-activity";
import { HeroScene } from "@/components/hero-scene";
import { CtaScene } from "@/components/cta-scene";
import { ArrowRight } from "lucide-react";
import { BOOK_HREF, BOOK_LABEL, FoundingOfferSection, ProofStrip, WorkShowcase, startIntake } from "@/components/sales-sections";

const siteTitle = "ELEVEX — Apps and Social Media, Done For You";
const siteDescription = "We build your app and run your social media, so you don't have to. Answer a few simple questions, see your price in about a minute, and get a free preview before you pay anything.";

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

const solutions = [
  {
    n: "01",
    title: "A website that wins the job",
    before: "People find you, see a dated page and call the next business on the list.",
    after: "A fast, phone-friendly site that shows your best work and reviews, with a one-tap way to ask for a quote — day or night.",
    change: "More enquiries, and evenings that stay yours.",
    tags: ["Websites", "Landing pages", "Google profile"],
  },
  {
    n: "02",
    title: "No more typing things twice",
    before: "One enquiry means re-typing the same details into a quote, a CRM and a calendar.",
    after: "One enquiry updates your calendar, your CRM and your inbox on its own — the tools you already pay for, finally talking to each other.",
    change: "Hours of admin back every week.",
    tags: ["Automations", "CRM", "Your existing tools"],
  },
  {
    n: "03",
    title: "Answers at 9pm, not 9am",
    before: "An enquiry lands after hours and waits until morning. By then they've booked someone else.",
    after: "An AI assistant answers common questions instantly, sorts serious leads from time-wasters and leaves you a short summary.",
    change: "You stop losing work to whoever replies first.",
    tags: ["AI assistant", "Instant replies", "Lead sorting"],
  },
  {
    n: "04",
    title: "A diary that fills itself",
    before: "Phone tag to book people in, quotes that go quiet and no-shows that cost you a slot.",
    after: "Customers book into your real availability, get reminders automatically, and quiet quotes get a polite follow-up.",
    change: "A full diary without chasing anyone.",
    tags: ["Online booking", "Reminders", "Follow-ups"],
  },
];

function Index() {
  const { smallCoin } = useLocalizedPrice();
  return (
    <main id="top" className="overflow-hidden">
      <SiteHeader />

      {/* 1. Hero */}
      <section className="grain relative flex min-h-[88vh] items-center overflow-hidden bg-navy pt-28 text-cloud">
        <NetworkVisual className="pointer-events-none absolute inset-0 h-full w-full" forceDark intensity={1.4} />
        <div className="mesh-hero pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-4 px-5 py-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14 lg:px-8 lg:py-20">
          <div className="animate-reveal">
            <p className="eyebrow text-electric">Apps and social media, done for you</p>
            <h1 className="mt-4 text-[2.1rem] font-extrabold leading-[1.08] sm:text-[2.6rem] sm:leading-[1.05] md:text-6xl lg:text-[4.1rem]">
              You tell us what you need. We build it. You stop worrying about it.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-cloud/80 md:text-xl">
              Most people who come to us don't want to learn software. They want the thing to work. Answer a few
              simple questions and we'll build you a free preview
              <span className="hidden sm:inline">. You won't pay a {smallCoin} until you've seen it</span>.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg"><a href={BOOK_HREF}>{BOOK_LABEL} <ArrowRight aria-hidden="true" /></a></Button>
              <Button asChild size="lg" variant="outline"><a href="#work">See our work</a></Button>
            </div>
            <p className="mt-4 text-sm font-semibold text-cloud/60">Takes about a minute. You see your price as you answer. No call and no card needed.</p>

            {/* The two paths: each one opens the questions with the first answer filled in. */}
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {([
                { need: "app", title: "I need an app", copy: "Something your customers open on their phone. Bookings, sign-in, a place that is yours." },
                { need: "social", title: "I need my social media handled", copy: "We write and post for you, every week, so your pages stay busy without you." },
              ] as const).map((path) => (
                <a
                  key={path.need}
                  href={BOOK_HREF}
                  onClick={() => startIntake(path.need)}
                  className="group rounded-2xl border border-cloud/15 bg-cloud/[0.04] p-5 transition-colors hover:border-electric/50 hover:bg-cloud/[0.07]"
                >
                  <span className="flex items-center justify-between gap-3">
                    <strong className="text-base font-extrabold text-cloud md:text-lg">{path.title}</strong>
                    <ArrowRight className="h-4 w-4 shrink-0 text-electric transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                  <span className="mt-1.5 block text-sm leading-snug text-cloud/65">{path.copy}</span>
                </a>
              ))}
            </div>
          </div>
          <div className="relative -mt-2 h-[330px] sm:h-[430px] lg:mt-0 lg:sticky lg:top-24 lg:h-[620px] lg:self-start">
            <HeroScene className="absolute inset-y-0 -inset-x-6 lg:-inset-x-16" />
            <HeroActivity compact />
          </div>
        </div>
      </section>

      {/* 2. Proof */}
      <ProofStrip />

      {/* 3. What we fix: the problem first, then what changes */}
      <section id="solutions" className="scroll-mt-20 bg-background py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-16">
            <h2 className="text-3xl font-extrabold leading-tight md:text-5xl">Four everyday problems we fix for good.</h2>
            <p className="max-w-xl text-lg text-muted-foreground">We don't sell technology for its own sake. We find what's costing you time and money, then fix it with the simplest thing that works.</p>
          </div>
          <div className="mt-12 border-b">
            <div className="hidden grid-cols-[1fr_1.15fr_1.35fr] gap-10 pb-3 text-sm font-bold text-muted-foreground lg:grid">
              <span>The problem</span><span>Today</span><span>Once we've fixed it</span>
            </div>
            {solutions.map((item) => (
              <article key={item.n} className="grid gap-3 border-t py-7 lg:grid-cols-[1fr_1.15fr_1.35fr] lg:gap-10 lg:py-8">
                <h3 className="text-xl font-extrabold leading-snug md:text-2xl">{item.title}</h3>
                <p className="text-muted-foreground"><span className="font-bold text-foreground/70 lg:hidden">Today: </span>{item.before}</p>
                <div>
                  <p><span className="font-bold text-primary lg:hidden">Once we've fixed it: </span>{item.after}</p>
                  <p className="mt-2 font-extrabold text-primary">{item.change}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-8 text-lg">
            <span className="text-muted-foreground">Recognise one of these?</span>{" "}
            <a href={BOOK_HREF} className="inline-flex items-center gap-1.5 font-bold text-primary underline-offset-4 hover:underline">
              Tell us which, and we'll show you the fix <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </p>
        </div>
      </section>

      {/* 4. Our work */}
      <WorkShowcase />

      {/* 5. How it works */}
      <StepFlow
        title="You see it working before you pay for it."
        sub="Every job follows the same path, whether it's an app, your social media, or both."
        steps={processSteps}
        callout={processCallout}
      />

      {/* 6. Intake form → n8n workflow */}
      <section id="consultation" className="scroll-mt-20 bg-background py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-3xl font-extrabold leading-tight md:text-5xl">Tell us what you need. We'll show you what we'd build.</h2>
            <p className="mt-4 text-base text-muted-foreground">{BOOKING_NOTE} Prefer email? <a href="mailto:sales@elevex.digital" className="font-semibold text-primary underline-offset-4 hover:underline">sales@elevex.digital</a></p>
          </div>
          <div className="mt-10"><ConsultationFlow /></div>
        </div>
      </section>

      {/* 7. Every price, one tab each */}
      <div className="border-t"><PlansSection /></div>

      {/* 8. Founding clients */}
      <FoundingOfferSection />

      {/* 9. About */}
      <FounderSection />

      {/* 10. FAQ */}
      <FaqSection />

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
    </main>
  );
}
