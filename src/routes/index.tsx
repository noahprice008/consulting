import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { CalendarClock, Check, ChevronDown, FileText, Files, MessageSquareText, PhoneMissed, Receipt } from "lucide-react";
import { CallBooking, PersonalCallLink } from "@/components/call-booking";
import { BookCta, EmailOptionsLink, LinkedDetails } from "@/components/ctas";
import { EmailIntake } from "@/components/email-intake";
import { DarkSurface } from "@/components/page-blocks";
import { SampleReview } from "@/components/sample-report";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { useLocalizedPrice } from "@/hooks/use-currency";
import { CREDIT_PERIOD, PAYPAL_LIVE } from "@/lib/checkout";
import { CONSULTATION_TIERS } from "@/lib/pricing";
import { MAIN_SITE, mainLink } from "@/lib/site-links";
import { captureAttribution, trackFunnel } from "@/lib/tracking";

/** Three.js only downloads when a visitor is about to reach the phone. */
const InteractivePhone = lazy(() => import("@/components/hero-scene").then((module) => ({ default: module.HeroScene })));

const title = "AI & Automation for Small Businesses | ELEVEX";
const pageDescription = "Save time on enquiries, customer messages, bookings and paperwork. ELEVEX identifies and builds practical automation solutions. Book a free introductory call.";
const shareTitle = "Better Systems. Smarter Work. More Time. | ELEVEX";
const shareDescription = "Practical AI and automation solutions for trades and small businesses. Find out what's possible with a free introductory call.";
const pageUrl = "https://consult.elevex.digital/";
const shareImage = `${pageUrl}og-consulting.jpg?v=1`;
const shareImageAlt = "ELEVEX: Better Systems. Smarter Work. More Time. AI and automation for trades and small businesses.";

const REVIEWS = [
  {
    tier: CONSULTATION_TIERS.snapshot,
    kind: "1-day Time-Saver Review",
    bestFor: "Best for exploring immediate opportunities.",
    points: CONSULTATION_TIERS.snapshot.features.slice(0, 3),
  },
  {
    tier: CONSULTATION_TIERS.routine,
    kind: "1-week Time-Saver Review",
    bestFor: "Best for a more complete understanding of the business.",
    points: CONSULTATION_TIERS.routine.features.slice(0, 3),
  },
] as const;

const organisation = { "@id": `${MAIN_SITE}/#organization` };
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", ...organisation, name: "ELEVEX", url: `${MAIN_SITE}/`, logo: `${pageUrl}icon-512.png`, email: "sales@elevex.digital", slogan: "Digital Solutions & Systems Development" },
    { "@type": "WebSite", "@id": `${pageUrl}#website`, url: pageUrl, name: "ELEVEX", description: pageDescription, inLanguage: "en-GB", publisher: organisation },
    {
      "@type": "Service",
      "@id": `${pageUrl}#time-saver-review`,
      name: "Time-Saver Review",
      serviceType: "AI and automation review for small businesses",
      description: "A paid review of a business's routines, tools and processes that identifies and prioritises practical opportunities to save time.",
      url: `${pageUrl}#pricing`,
      provider: organisation,
      offers: REVIEWS.flatMap(({ tier, kind }) => [
        { "@type": "Offer", name: `${tier.name}: ${kind}`, price: tier.price.usd, priceCurrency: "USD" },
        { "@type": "Offer", name: `${tier.name}: ${kind}`, price: tier.price.gbp, priceCurrency: "GBP", eligibleRegion: "GB" },
      ]),
    },
  ],
};

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { need?: string } => {
    const need = search["need"];
    return typeof need === "string" ? { need } : {};
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: pageDescription },
      { property: "og:site_name", content: "ELEVEX" },
      { property: "og:title", content: shareTitle },
      { property: "og:description", content: shareDescription },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl },
      { property: "og:image", content: shareImage },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: shareImageAlt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: shareTitle },
      { name: "twitter:description", content: shareDescription },
      { name: "twitter:image", content: shareImage },
      { name: "twitter:image:alt", content: shareImageAlt },
    ],
    links: [{ rel: "canonical", href: pageUrl }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(structuredData) }],
  }),
  component: AutomationConsultationPage,
});

const WRAP = "mx-auto max-w-6xl px-5 lg:px-8";
const SECTION = "scroll-mt-[4.5rem] py-10 md:py-14";
const SECTION_HEADING = "border-l-4 border-primary pl-4 text-3xl font-extrabold leading-tight tracking-tight text-foreground md:text-4xl";
/** Heading on the left, the working part on the right. */
const SPLIT = `${WRAP} grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-14`;

/** Ad-matched hero lines, picked with /?need=… so each advert lands on a headline that echoes it. */
const NEEDS = {
  admin: { headline: "How much of your admin could run itself?", area: "Admin and paperwork" },
  leads: { headline: "How many leads are slipping through the cracks?", area: "Following up leads and quotes" },
  bookings: { headline: "Still handling bookings and messages by hand?", area: "Customer messages and bookings" },
  invoices: { headline: "Still chasing invoices and payments by hand?", area: "Invoicing and payments" },
  reports: { headline: "Spending hours on reports and spreadsheets?", area: "Reports and spreadsheets" },
} as const;
type NeedId = keyof typeof NEEDS;
const DEFAULT_HEADLINE = "Too busy doing the work to grow the business?";

/** Most common first. The first four carry a short `pressure` line and also appear under the headline. */
const EXAMPLES = [
  { icon: PhoneMissed, name: "Missed enquiries", pressure: "Missed enquiries", copy: "Automatically respond to missed calls and new customer enquiries." },
  { icon: MessageSquareText, name: "Customer communication", pressure: "Constant customer messages", copy: "Reduce time spent answering repetitive customer questions." },
  { icon: CalendarClock, name: "Scheduling and bookings", pressure: "Back-and-forth over bookings", copy: "Manage appointments, confirmations and reminders automatically." },
  { icon: Files, name: "Everyday paperwork", pressure: "Hours lost to paperwork", copy: "Reduce manual data entry, reporting and repetitive administrative work." },
  { icon: FileText, name: "Quotes and follow-ups", copy: "Prepare quotes faster and automatically follow up with potential customers." },
  { icon: Receipt, name: "Invoices and payments", copy: "Send payment reminders without manually chasing every invoice." },
] as const;
const PRESSURES = EXAMPLES.flatMap((example) => ("pressure" in example ? [{ icon: example.icon, label: example.pressure }] : []));

const STEPS = [
  { name: "Book", description: "Book a free 15-minute introductory call." },
  { name: "Talk", description: "Discuss your business with our lead developer, learn how ELEVEX works and find the right starting point." },
  { name: "Review", description: "Choose a 1-day or 1-week Time-Saver Review. We look at where your time goes and identify practical opportunities to automate repetitive work." },
  { name: "Build", description: "If you decide to go ahead, we build and implement the solution. Your review fee is deducted from the build price, subject to the build-credit terms." },
] as const;

const DELIVERS = [
  "Identify repetitive, time-consuming tasks.",
  "Discover practical automation opportunities.",
  "Understand which improvements to prioritise.",
  "Get a clear plan for moving forward.",
] as const;

const FAQS = [
  { q: "What happens on the free introductory call?", a: "It's a free 15-minute video conversation with our lead developer. We'll discuss your business, explain how ELEVEX works and help you decide on the right next step. There's nothing to prepare." },
  { q: "Do I have to buy anything?", a: "No. The introductory call is free, with no obligation to buy a review or a build." },
  { q: "Do I need to be technical?", a: "Not at all. We focus on how your business runs and explain the options in plain English." },
  { q: "What will I receive after my Time-Saver Review?", a: "A clear view of the opportunities to save time, what could be automated and what to prioritise. The Quick Look identifies the top three opportunities and a next step. The Working Week maps a full week and provides a prioritised automation plan." },
  { q: "What's the difference between the 1-day and 1-week reviews?", a: "The Quick Look is a focused review of immediate opportunities. The Working Week takes a broader look at routines, tools and processes across a full working week. There is also the Full Picture, which covers a full month and is priced on quotation. We'll help you choose the right option during your introductory call." },
  { q: "What does it cost?", a: "The introductory call is free. Quick Look and Working Week are priced as shown above, and the Full Picture is quoted to fit your business. After the call, you'll receive your options and can decide whether to proceed." },
  { q: "Will I need to change the tools I already use?", a: "Not necessarily. We'll look at the tools and processes already in use before recommending a solution." },
  { q: "Do you need access to my business systems?", a: "During the review, no logins, passwords or private business content are required. If we later build a solution that needs integration with existing systems, we'll agree the necessary authorised access with you first." },
  { q: "Do I have to build the solution with ELEVEX?", a: "No. The introductory call and the review do not commit you to a build." },
  { q: "Can ELEVEX build something without a Time-Saver Review?", a: "If you already know what you need, discuss it during your introductory call. We'll help determine whether a review or another approach is more suitable." },
  { q: "What happens to my Time-Saver Review fee if I build with ELEVEX?", a: `Your review fee becomes build credit for ${CREDIT_PERIOD} from the day you pay for the review. It is deducted from the build price, up to the full value of the build. It can be used once and can't be exchanged for cash.` },
  ...(PAYPAL_LIVE
    ? [
        { q: "How do I pay?", a: "Choose your Time-Saver Review using the options we send you and pay securely through PayPal. ELEVEX does not receive your card details." },
        { q: "Can I get a refund?", a: "Yes. You can have a full refund any time before your first check-in is sent. Just reply to any of our emails." },
      ]
    : []),
  { q: "Do you work with businesses outside the UK and US?", a: "Yes. ELEVEX works online with businesses worldwide, including the UK, USA and Canada. Prices are in pounds for the UK and in US dollars everywhere else." },
];

/**
 * Phone-only bar. It hides while another booking button, the booking form, the email form or the footer
 * is in view. At the top of the page it only shows on phones too narrow for the header button.
 */
function StickyStart() {
  const [covered, setCovered] = useState(true);
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const inView = new Set<Element>();
    const hero = document.getElementById("hero");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) setAtTop(entry.isIntersecting);
        else if (entry.isIntersecting) inView.add(entry.target);
        else inView.delete(entry.target);
      }
      setCovered(inView.size > 0);
    });
    if (hero) observer.observe(hero);
    for (const id of ["hero-cta", "book", "start", "consultation", "contact"]) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <div
      inert={covered}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-cloud/10 bg-navy/95 p-3 backdrop-blur transition-transform duration-200 md:hidden ${
        covered ? "translate-y-full" : atTop ? "translate-y-0 min-[390px]:invisible min-[390px]:translate-y-full" : "translate-y-0"
      }`}
    >
      <BookCta placement="sticky" size="lg" className="w-full" />
    </div>
  );
}

/** Counts the pricing area once, when a good part of it is really on screen. */
function useReviewOptionsView() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      trackFunnel("review_options_view");
    }, { threshold: 0.4 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return ref;
}

function AutomationConsultationPage() {
  const { need } = Route.useSearch();
  const { money, currency } = useLocalizedPrice();
  const optionsRef = useReviewOptionsView();
  const needId = (need && need in NEEDS ? need : undefined) as NeedId | undefined;
  const headline = needId ? NEEDS[needId].headline : DEFAULT_HEADLINE;

  useEffect(() => {
    captureAttribution();
  }, []);

  return (
    <>
      <SiteHeader />
      <main id="top" className="overflow-hidden">
        <DarkSurface>
          <div className="relative z-10 mx-auto w-full max-w-6xl px-5 lg:px-8">
            <div className="h-[4.5rem]" aria-hidden="true" />
            <div id="hero" className="grid items-start gap-6 pb-8 pt-5 md:grid-cols-[1.25fr_1fr] md:gap-10 md:pb-10 md:pt-6">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-widest text-electric md:text-sm">AI &amp; Automation for Trades and Small Businesses</p>
                <h1 className="text-[1.75rem] font-extrabold leading-[1.1] sm:text-4xl md:text-5xl">{headline}</h1>
                <ul aria-label="Everyday business pressures" className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm font-medium text-cloud/90">
                  {PRESSURES.map(({ icon: Icon, label }) => (
                    <li key={label} className="flex min-w-0 items-start gap-2">
                      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-electric" strokeWidth={1.75} />
                      <span className="min-w-0 leading-snug">{label}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 max-w-2xl text-base text-cloud/85 md:text-lg">We identify where AI and automation can save time, then build the systems that make it happen.</p>
                <p className="mt-3 text-base font-bold text-cloud md:text-lg">Better Systems. Smarter Work. More Time.</p>
                <a href="#how" className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-cloud/85 underline underline-offset-4 hover:text-electric">See how it works</a>
              </div>
              <div data-testid="hero-call-card" className="relative isolate rounded-2xl border border-cloud/20 bg-navy px-5 pb-3 pt-5 text-center shadow-lg">
                <img
                  src="/lead-developer-390.webp"
                  srcSet="/lead-developer-260.webp 260w, /lead-developer-390.webp 390w"
                  sizes="(min-width: 768px) 130px, 108px"
                  alt="Noah Price, Lead Developer at ELEVEX"
                  width={390}
                  height={465}
                  fetchPriority="high"
                  className="mx-auto aspect-[130/155] w-[108px] rounded-xl object-cover md:w-[130px]"
                />
                <p className="mt-2 text-sm font-bold leading-snug text-cloud">Noah Price</p>
                <p className="text-sm leading-snug text-cloud/80">Lead Developer</p>
                <h2 className="mt-3 text-xl font-extrabold leading-tight text-cloud md:text-2xl">Let's talk about your business.</h2>
                <p className="mt-1 text-sm font-semibold text-cloud/90">Free 15-minute introductory call</p>
                <p className="mt-2 text-sm leading-relaxed text-cloud/80">Tell me about your business, learn how we work and let's find the right starting point together.</p>
                <div id="hero-cta"><BookCta placement="hero" size="lg" className="mt-3 w-full" /></div>
                <p className="mt-2 text-sm text-cloud/80">Held by video · No obligation</p>
                <EmailOptionsLink placement="hero" className="text-cloud/85 hover:text-electric">Prefer email? Get your options by email.</EmailOptionsLink>
              </div>
            </div>
          </div>
        </DarkSurface>

        <section id="examples" aria-labelledby="examples-heading" className={`${SECTION} bg-background`}>
          <div className={WRAP}>
            <h2 id="examples-heading" className={SECTION_HEADING}>What could run itself?</h2>
            <ul className="mt-7 grid gap-x-5 gap-y-6 min-[360px]:grid-cols-2 lg:grid-cols-3 lg:gap-x-10">
              {EXAMPLES.map(({ icon: Icon, name, copy }) => (
                <li key={name} className="sm:flex sm:gap-3">
                  <Icon className="size-6 shrink-0 text-primary sm:mt-0.5" strokeWidth={1.9} aria-hidden="true" />
                  <div className="mt-2 min-w-0 sm:mt-0">
                    <h3 className="text-base font-extrabold leading-snug">{name}</h3>
                    <p className="mt-1 text-sm text-foreground/80">{copy}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-7 font-semibold">Every business is different. That's why we review how yours works before recommending a solution.</p>
          </div>
        </section>

        <section id="how" aria-labelledby="answer-heading" className={`${SECTION} border-y bg-secondary`}>
          <div className={WRAP}>
            <h2 id="answer-heading" className={SECTION_HEADING}>How it works</h2>
            <ol className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, index) => (
                <li key={step.name} className="flex gap-4 lg:block">
                  <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cta text-sm font-extrabold text-cta-foreground">{index + 1}</span>
                  <div className="lg:mt-3">
                    <h3 className="mb-1 text-lg font-extrabold text-primary">{step.name}</h3>
                    <p className="text-sm text-foreground/80">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm text-foreground/80">Already know what you need built? Tell us on the call. A review isn't always the right first step.</p>
          </div>
        </section>

        <section aria-labelledby="deliver-heading" className="bg-background py-10 md:py-14">
          <div className={WRAP}>
            <div className="grid gap-5 lg:grid-cols-2 lg:gap-12">
              <div>
                <h2 id="deliver-heading" className={SECTION_HEADING}>Know what to automate before spending money building it.</h2>
                <p className="mt-4 text-foreground/80">Our Time-Saver Reviews identify where time is being lost, which processes could be improved and what is worth automating first.</p>
              </div>
              <div className="lg:pt-2">
                <ul className="grid gap-2">
                  {DELIVERS.map((point) => <Tick key={point}>{point}</Tick>)}
                </ul>
                <p className="mt-4 font-semibold">When you're ready, ELEVEX can build and implement the solution.</p>
              </div>
            </div>
            <SampleReview />

            <div id="pricing" ref={optionsRef} className="mt-8 scroll-mt-24 md:mt-10">
              <h2 id="reviews-heading" className={SECTION_HEADING}>Your Time-Saver Review options</h2>
              <div className="mt-6 grid gap-4 md:grid-cols-2 md:grid-rows-[repeat(5,auto)] md:gap-y-0">
                {REVIEWS.map(({ tier, kind, bestFor, points }) => (
                  <article key={tier.intakeName} className="rounded-2xl border bg-card p-5 md:row-span-5 md:grid md:grid-rows-subgrid md:p-6">
                    <h3 className="text-xl font-extrabold">{tier.name}</h3>
                    <p className="mt-1 font-semibold text-primary">{kind}</p>
                    <p className="mt-2 text-foreground/80">{bestFor}</p>
                    <p className="mt-3 text-2xl font-extrabold tabular-nums">{money(tier.price)} <span className="text-sm font-semibold text-muted-foreground">{currency}</span></p>
                    <ul className="mt-4 grid content-start gap-2 border-t pt-4">
                      {points.map((point) => <Tick key={point}>{point}</Tick>)}
                    </ul>
                  </article>
                ))}
              </div>
              <article className="mt-4 rounded-2xl border bg-card p-5 md:p-6">
                <h3 className="text-xl font-extrabold">{CONSULTATION_TIERS.deep.name}</h3>
                <p className="mt-1 font-semibold text-primary">1-month Time-Saver Review · On quotation</p>
                <p className="mt-2 text-foreground/80">A full month of your business analysed, quoted to fit your business.</p>
                <ul className="mt-4 grid content-start gap-2 border-t pt-4">
                  {CONSULTATION_TIERS.deep.features.map((point) => <Tick key={point}>{point}</Tick>)}
                </ul>
                <p className="mt-4 text-sm text-muted-foreground">Ask about it on your free introductory call. Nothing is charged unless you accept the quote.</p>
              </article>
              <p className="mt-3 text-sm text-muted-foreground">The 1 day, 1 week or 1 month is the working time we review, through short check-ins by email. It isn't a delivery date for your report.</p>
              <div id="build-credit" className="mt-5 scroll-mt-24 rounded-2xl border border-primary/30 bg-primary/5 p-5">
                <h3 className="text-lg font-extrabold">Build with us. Put your review fee towards the build.</h3>
                <p className="mt-1 text-foreground/80">If you proceed with ELEVEX within {CREDIT_PERIOD} of paying for your review, your review fee is deducted from the build price, up to the full value of the build.</p>
              </div>
              <div className="mt-6 text-center">
                <p className="text-foreground/80">Not sure which review is right for your business? We'll help you decide during your free introductory call.</p>
                <BookCta placement="pricing" size="lg" className="mt-4 w-full sm:w-auto" />
                <p className="mt-2 text-sm text-muted-foreground">Free · No obligation</p>
              </div>
            </div>
          </div>
        </section>

        <section id="book" aria-labelledby="book-heading" className={`${SECTION} border-y bg-secondary`}>
          <div className={SPLIT}>
            <div>
              <h2 id="book-heading" className={SECTION_HEADING}>Book your free introductory call</h2>
              <p className="mt-4 text-foreground/80">15 minutes · Held by video · No preparation needed</p>
            </div>
            <CallBooking />
          </div>
        </section>

        <section id="about" aria-labelledby="about-heading" className={`${SECTION} bg-background`}>
          <div className={WRAP}>
            <h2 id="about-heading" className={SECTION_HEADING}>Real people. Practical solutions.</h2>
            <div className="mt-5 grid max-w-3xl gap-3 text-foreground/80">
              <p>At ELEVEX, we believe technology should make running a business easier, not more complicated.</p>
              <p>We take the time to understand how a business works, recommend practical improvements and build the systems that make those improvements possible.</p>
              <p>From the first conversation to implementation, you'll deal directly with our development team.</p>
            </div>
            <p className="mt-4 text-sm"><span className="font-extrabold">Noah Price</span><br />Lead Developer, ELEVEX</p>
            <div className="mx-auto mt-5 w-full max-w-60 empty:hidden md:mx-0">
              <ClientOnly fallback={<div className="h-60" />}><Suspense fallback={<div className="h-60" />}><InteractivePhone interactive className="h-60 w-full" /></Suspense></ClientOnly>
            </div>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-heading" className={`${SECTION} border-y bg-secondary`}>
          <div className={SPLIT}>
            <h2 id="faq-heading" className={`${SECTION_HEADING} self-start`}>Frequently asked questions</h2>
            {/* The browser's own accordion: one open at a time, and every answer is in the page for search engines. */}
            <div className="border-t">
              {FAQS.map((item) => (
                <details key={item.q} name="faq" className="group border-b">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 hover:text-primary [&::-webkit-details-marker]:hidden">
                    <h3 className="text-base font-bold leading-snug">{item.q}</h3>
                    <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="pb-4 text-foreground/80">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="start" aria-labelledby="start-heading" className="bg-navy py-10 text-center text-cloud md:py-14">
          <div className={WRAP}>
            <h2 id="start-heading" className="text-3xl font-extrabold leading-tight md:text-4xl">Less time running the business. More time for what matters.</h2>
            <p className="mt-3 text-cloud/85">Let's discuss your business and find the right starting point.</p>
            <BookCta placement="final" size="lg" className="mt-5 w-full sm:w-auto" />
            <p className="mt-2 text-sm text-cloud/80">Free · No obligation</p>
            <EmailOptionsLink placement="final" className="text-cloud/85 hover:text-electric">Get my options by email</EmailOptionsLink>
          </div>
        </section>

        <section id="consultation" aria-labelledby="email-heading" className={`${SECTION} bg-background`}>
          <div className={SPLIT}>
            <div>
              <h2 id="email-heading" className={SECTION_HEADING}>Prefer email?</h2>
              <p className="mt-4 text-foreground/80">Tell us a little about your business and we'll send you the review options, without needing to book a call.</p>
            </div>
            <div>
              <EmailIntake {...(needId ? { needArea: NEEDS[needId].area } : {})} />
              <p className="mt-3 text-sm text-muted-foreground">No logins or private business content needed. If you buy a review, your answers, check-ins and report are deleted 30 days after the report is delivered. Payment records are kept for as long as the law requires. <a href={mainLink("/privacy", "email-options")} className="underline underline-offset-4">Privacy Policy</a></p>
            </div>
          </div>
        </section>

        <section aria-labelledby="personal-link-heading" className="border-t bg-secondary py-4">
          <div className={WRAP}>
            <LinkedDetails id="existing-client" summary={<h2 id="personal-link-heading" className="text-base font-bold">Already spoken with us?</h2>}>
              <div className="max-w-2xl pb-4">
                <p className="text-sm text-foreground/80">Enter your email address to retrieve your personalised review options.</p>
                <PersonalCallLink />
              </div>
            </LinkedDetails>
          </div>
        </section>
      </main>
      <StickyStart />
      <SiteFooter />
    </>
  );
}

function Tick({ children }: { children: string }) {
  return (
    <li className="flex gap-2.5">
      <Check className="mt-1 size-4 shrink-0 text-primary" strokeWidth={3} aria-hidden="true" />
      {children}
    </li>
  );
}
