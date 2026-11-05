import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { NetworkVisual } from "@/components/network-visual";
import { ConsultationFlow } from "@/components/consultation-flow";
import { BackToTop } from "@/components/back-to-top";
import { FaqSection } from "@/components/faq-section";
import { useLocalizedPrice } from "@/hooks/use-currency";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SavingsPill } from "@/components/savings-pill";
import { StepFlow, processSteps, processCallout, BOOKING_NOTE } from "@/components/page-blocks";
import { PricingSection } from "@/components/pricing-section";
import { FounderSection } from "@/components/trust-sections";
import { HeroActivity } from "@/components/hero-activity";
import { heroPromises } from "@/components/service-page";
import { BOOK_HREF, BOOK_LABEL, FoundingBadge, FoundingOfferSection, ProofStrip, WorkShowcase } from "@/components/sales-sections";

const siteTitle = "ELEVEX — Websites, Automation & AI for Small Businesses";
const siteDescription = "Websites, automations and AI that win you work and take the admin off your desk. Try our live platforms, book a free demo call and see a preview of your homepage before you pay.";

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
      <section className="relative flex min-h-[88vh] items-center overflow-hidden bg-navy pt-20 text-cloud">
        <NetworkVisual className="pointer-events-none absolute inset-0 h-full w-full" forceDark intensity={1.4} />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_80%_40%,color-mix(in_oklab,var(--electric)_14%,transparent),transparent)]" aria-hidden="true" />
        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-14 px-5 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:py-24">
          <div className="animate-reveal">
            <FoundingBadge dark />
            <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.05] tracking-tight md:text-6xl lg:text-[4.1rem]">
              Your Website, Smart Automations, and AI That Work For You — <span className="bg-gradient-to-r from-electric to-cloud bg-clip-text text-transparent">Day and Night</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-cloud/80 md:text-xl">
              We build it, connect it to the tools you already use, and look after it every month. Book a free call and see a preview of your new homepage before you pay a {smallCoin}.
            </p>
            <ul className="mt-7 grid gap-2 sm:grid-cols-3 sm:gap-4">
              {heroPromises.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm font-semibold text-cloud/85">
                  <span aria-hidden="true" className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-electric/15 text-[11px] font-extrabold text-electric">✓</span>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg"><a href={BOOK_HREF}>{BOOK_LABEL} →</a></Button>
              <Button asChild size="lg" variant="outline"><a href="#work">See our work</a></Button>
            </div>
          </div>
          <HeroActivity />
        </div>
      </section>

      {/* 2. Proof */}
      <ProofStrip />

      {/* 3. Our work */}
      <WorkShowcase />

      {/* 4. What we fix */}
      <section id="solutions" className="scroll-mt-20 bg-background py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <Eyebrow>WHAT WE FIX</Eyebrow>
          <div className="mt-5 grid gap-6 lg:grid-cols-2 lg:items-end">
            <h2 className="text-4xl font-extrabold leading-tight md:text-5xl">Four everyday problems. Fixed for good.</h2>
            <p className="max-w-xl text-lg text-muted-foreground">We don't sell technology for its own sake. We find what's costing you time and money, then fix it with the simplest thing that works.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {solutions.map((item) => (
              <article key={item.n} className="flex flex-col rounded-2xl border bg-card p-6 transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
                <span className="text-sm font-extrabold text-primary">{item.n}</span>
                <h3 className="mt-3 text-xl font-extrabold">{item.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground"><span className="font-bold text-foreground/70">Today: </span>{item.before}</p>
                <p className="mt-3 text-sm"><span className="font-bold text-primary">With ELEVEX: </span>{item.after}</p>
                <p className="mt-auto pt-5 text-sm font-extrabold">{item.change}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Founding offer */}
      <FoundingOfferSection />

      {/* 6. How it works */}
      <StepFlow
        title="From first call to launch — and you see it before you pay."
        sub="Every project follows the same simple path, whether it's a new website, a few automations or a full AI setup."
        steps={processSteps}
        callout={processCallout}
      />

      {/* 7. Pricing */}
      <PricingSection />

      {/* 8. About */}
      <FounderSection />

      {/* Booking form → n8n intake workflow */}
      <section id="consultation" className="scroll-mt-20 border-t bg-secondary py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <Eyebrow>BOOK YOUR FREE CALL</Eyebrow>
          <h2 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight md:text-5xl">Tell us what you need. We'll show you what it could look like.</h2>
          <p className="mt-4 max-w-2xl text-sm font-semibold text-muted-foreground">{BOOKING_NOTE} Prefer email? <a href="mailto:sales@elevex.digital" className="text-primary hover:text-electric">sales@elevex.digital</a></p>
          <div className="mt-10"><ConsultationFlow /></div>
        </div>
      </section>

      {/* 9. FAQ */}
      <FaqSection />

      <section className="relative overflow-hidden bg-navy py-24 text-cloud md:py-28">
        <NetworkVisual className="pointer-events-none absolute inset-0 h-full w-full opacity-60" forceDark intensity={0.9} />
        <div className="relative mx-auto max-w-7xl px-5 text-center lg:px-8">
          <Eyebrow dark>READY WHEN YOU ARE</Eyebrow>
          <h2 className="mt-5 text-4xl font-extrabold md:text-6xl">Let's build something that works for you.</h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-cloud/65">A free 30-minute call, a free preview of your homepage, and a clear price. If it's not right for you, you've lost nothing.</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="lg"><a href={BOOK_HREF}>{BOOK_LABEL} →</a></Button>
            <Button asChild size="lg" variant="outline"><a href="mailto:sales@elevex.digital">Email sales@elevex.digital</a></Button>
          </div>
          <div className="mt-8 flex justify-center"><FoundingBadge dark /></div>
        </div>
      </section>

      <SiteFooter />
      <BackToTop />
      <SavingsPill />
    </main>
  );
}

function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return <p className={`text-xs font-extrabold uppercase tracking-widest ${dark ? "text-electric" : "text-primary"}`}>{children}</p>;
}
