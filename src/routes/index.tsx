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
import { PricingSection } from "@/components/pricing-section";
import { PlansSection } from "@/components/plans-section";
import { FounderSection } from "@/components/trust-sections";
import { HeroActivity } from "@/components/hero-activity";
import { HeroScene } from "@/components/hero-scene";
import { TiltCard } from "@/components/tilt-card";
import { CapabilityTicker } from "@/components/capability-ticker";
import { CtaScene } from "@/components/cta-scene";
import { BOOK_HREF, BOOK_LABEL, FoundingBadge, FoundingOfferSection, HeroOffer, ProofStrip, TrustStats, WorkShowcase } from "@/components/sales-sections";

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
        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-14 px-5 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-24">
          <div className="animate-reveal">
            <p className="text-xs font-extrabold uppercase tracking-widest text-electric">Apps and social media, done for you</p>
            <h1 className="mt-4 text-[2.1rem] font-extrabold leading-[1.08] tracking-tight sm:text-[2.6rem] sm:leading-[1.05] md:text-6xl lg:text-[4.1rem]">
              You tell us what you need. We build it. You <span className="bg-gradient-to-r from-electric to-cloud bg-clip-text text-transparent">stop worrying about it</span>.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-cloud/80 md:text-xl">
              Most people who come to us don't want to learn software. They want the thing to work. Answer a few simple
              questions and see your price in about a minute
              <span className="hidden sm:inline">. You won't pay a {smallCoin} until you've seen it</span>.
            </p>
            {/* The offer already sits in the bar at the very top of the screen, so on a
                phone this card only pushes the button below the fold. */}
            <div className="hidden sm:block">
              <HeroOffer />
            </div>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg"><a href={BOOK_HREF}>{BOOK_LABEL} →</a></Button>
              <Button asChild size="lg" variant="outline"><a href="#work">See our work</a></Button>
            </div>
            <p className="mt-4 text-sm font-semibold text-cloud/60">No phone call needed to get your price. No card needed.</p>

            {/* The two paths */}
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                { href: "#apps", title: "I need an app", copy: "Something your customers open on their phone. Bookings, sign-in, a place that is yours." },
                { href: "#social", title: "I need my social media handled", copy: "We write and post for you, every week, so your pages stay busy without you." },
              ].map((path) => (
                <a
                  key={path.href}
                  href={path.href}
                  className="group rounded-2xl border border-cloud/15 bg-cloud/[0.04] p-5 transition-all hover:-translate-y-0.5 hover:border-electric/50 hover:bg-cloud/[0.07]"
                >
                  <span className="flex items-center justify-between gap-3">
                    <strong className="text-base font-extrabold text-cloud md:text-lg">{path.title}</strong>
                    <span aria-hidden="true" className="text-electric transition-transform group-hover:translate-x-0.5">→</span>
                  </span>
                  <span className="mt-1.5 block text-sm leading-snug text-cloud/65">{path.copy}</span>
                </a>
              ))}
            </div>

            <TrustStats dark />
          </div>
          <div className="relative -mt-6 h-[400px] sm:h-[480px] lg:mt-0 lg:sticky lg:top-24 lg:h-[620px] lg:self-start">
            <HeroScene className="absolute inset-y-0 -inset-x-6 lg:-inset-x-16" />
            <HeroActivity compact />
          </div>
        </div>
      </section>

      <CapabilityTicker />

      {/* 2. Proof */}
      <ProofStrip />

      {/* 3. How it works */}
      <StepFlow
        title="From first click to launch — and you see it before you pay."
        sub="Every job follows the same simple path, whether it's an app, your social media, or both."
        steps={processSteps}
        callout={processCallout}
      />

      {/* 4. The plans — the headline offer */}
      <PlansSection />

      {/* 5. Founding offer */}
      <FoundingOfferSection />

      {/* 6. Intake form → n8n workflow */}
      <section id="consultation" className="scroll-mt-20 border-t bg-secondary py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <Eyebrow>SEE YOUR PRICE</Eyebrow>
          <h2 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">Tell us what you need. See your price, then a free preview.</h2>
          <p className="mt-4 max-w-2xl text-sm font-semibold text-muted-foreground">{BOOKING_NOTE} Prefer email? <a href="mailto:sales@elevex.digital" className="text-primary hover:text-electric">sales@elevex.digital</a></p>
          <div className="mt-10"><ConsultationFlow /></div>
        </div>
      </section>

      {/* 7. Our work */}
      <WorkShowcase />

      {/* 8. What we fix */}
      <section id="solutions" className="scroll-mt-20 bg-background py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <Eyebrow>WHAT WE FIX</Eyebrow>
          <div className="mt-5 grid gap-6 lg:grid-cols-2 lg:items-end">
            <h2 className="text-4xl font-extrabold leading-tight md:text-5xl">Four everyday problems. Fixed for good.</h2>
            <p className="max-w-xl text-lg text-muted-foreground">We don't sell technology for its own sake. We find what's costing you time and money, then fix it with the simplest thing that works.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {solutions.map((item) => (
              <TiltCard as="article" key={item.n} className="scroll-reveal flex flex-col rounded-2xl border bg-card p-6 hover:border-primary/40">
                <span className="text-sm font-extrabold text-primary">{item.n}</span>
                <h3 className="mt-3 text-xl font-extrabold">{item.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground"><span className="font-bold text-foreground/70">Today: </span>{item.before}</p>
                <p className="mt-3 text-sm"><span className="font-bold text-primary">With ELEVEX: </span>{item.after}</p>
                <p className="mt-auto pt-5 text-sm font-extrabold">{item.change}</p>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* 9. More services — websites, now secondary */}
      <PricingSection
        title="We also build websites."
        intro="Apps and social media are what we do best. If you need a website first, we build those too — the same way: one build fee that includes your first month, then one monthly price, and no contract."
      />

      {/* 10. About */}
      <FounderSection />

      {/* 11. FAQ */}
      <FaqSection />

      <section className="grain relative overflow-hidden bg-navy py-20 text-cloud md:py-28">
        <NetworkVisual className="pointer-events-none absolute inset-0 h-full w-full opacity-60" forceDark intensity={0.9} />
        <div className="mesh-hero pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-6 px-5 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10 lg:px-8">
          <CtaScene className="order-first h-[280px] sm:h-[340px] lg:order-last lg:h-[480px]" />
          <div className="text-center lg:text-left">
          <Eyebrow dark>READY WHEN YOU ARE</Eyebrow>
          <h2 className="mt-5 text-4xl font-extrabold md:text-6xl">Let's build something that works for you.</h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-cloud/65 lg:mx-0">Your price in about a minute, a free preview built for you, and a short video call. If it's not right for you, you've lost nothing.</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
            <Button asChild size="lg"><a href={BOOK_HREF}>{BOOK_LABEL} →</a></Button>
            <Button asChild size="lg" variant="outline"><a href="mailto:sales@elevex.digital">Email sales@elevex.digital</a></Button>
          </div>
          <div className="mt-8 flex justify-center lg:justify-start"><FoundingBadge dark /></div>
          </div>
        </div>
      </section>

      <SiteFooter />
      <BackToTop />
    </main>
  );
}

function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return <p className={`text-xs font-extrabold uppercase tracking-widest ${dark ? "text-electric" : "text-primary"}`}>{children}</p>;
}
