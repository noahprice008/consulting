import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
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
const pageDescription = "Save time on missed calls, customer messages, bookings and paperwork. ELEVEX identifies and builds practical automation solutions. Book a free introductory call.";
const shareTitle = "Better Systems. Smarter Work. More Time. | ELEVEX";
const shareDescription = "Practical AI and automation solutions for trades and small businesses. Find out what's possible with a free introductory call.";
const pageUrl = "https://consult.elevex.digital/";
const shareImage = `${pageUrl}og-consulting.jpg?v=2`;
const shareImageAlt = "ELEVEX: Better Systems. Smarter Work. More Time. AI and automation for trades and small businesses.";

const REVIEWS = [
  {
    tier: CONSULTATION_TIERS.snapshot,
    kind: "1-day Time-Saver Review",
    bestFor: "Best for a quick, focused answer.",
    points: CONSULTATION_TIERS.snapshot.features.slice(0, 3),
  },
  {
    tier: CONSULTATION_TIERS.routine,
    kind: "1-week Time-Saver Review",
    bestFor: "Best for seeing your whole week.",
    points: CONSULTATION_TIERS.routine.features.slice(0, 3),
  },
] as const;

const FULL_PICTURE_POINTS = [
  "A full month mapped, including invoicing and reporting",
  "Full review of how you work and the tools you use",
  "Estimated hours saved for each automation",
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
      description: "A paid review of a business's routines, tools and processes that shows where time can be saved and what to automate first.",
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
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:locale", content: "en_GB" },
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
const SECTION = "scroll-mt-[4.5rem] py-9 md:py-11";
const SECTION_HEADING = "border-l-4 border-primary pl-4 text-3xl font-extrabold leading-tight tracking-tight text-foreground md:text-4xl";
/** Heading on the left, the working part on the right. */
const SPLIT = `${WRAP} grid gap-6 lg:grid-cols-[21rem_minmax(0,1fr)] lg:gap-12`;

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
  { icon: PhoneMissed, name: "Missed calls", pressure: "Missed calls", copy: "Reply to every missed call and new customer automatically." },
  { icon: MessageSquareText, name: "Customer communication", pressure: "Constant customer messages", copy: "Answer common questions without typing them again." },
  { icon: CalendarClock, name: "Scheduling and bookings", pressure: "Back-and-forth over bookings", copy: "Send confirmations and reminders automatically." },
  { icon: Files, name: "Everyday paperwork", pressure: "Hours lost to paperwork", copy: "Cut down on typing, copying and reporting by hand." },
  { icon: FileText, name: "Quotes and follow-ups", copy: "Send quotes faster and follow up every one." },
  { icon: Receipt, name: "Invoices and payments", copy: "Send payment reminders without the chasing." },
] as const;
const PRESSURES = EXAMPLES.flatMap((example) => ("pressure" in example ? [{ icon: example.icon, label: example.pressure }] : []));

const STEPS = [
  { name: "Book", description: "Pick a time for a free 15-minute video call." },
  { name: "Talk", description: "Tell us what takes up your time. We'll suggest where to start." },
  { name: "Review", description: "We review a day or a week of your work and show you what to automate first." },
  { name: "Build", description: `Go ahead within ${CREDIT_PERIOD} and your review fee comes off the build price.` },
] as const;

const NEXT_STEPS = [
  "Pick a day and time.",
  "We email you a video link.",
  "Click the link when it's time to talk.",
] as const;

const DELIVERS = [
  "The repetitive jobs that cost you time",
  "What can be automated, in plain English",
  "What to do first, and why",
  "A clear plan to follow",
] as const;

const FAQS = [
  { q: "What happens on the free introductory call?", a: "It's a free 15-minute video call with our lead developer. We'll talk about your business, explain how ELEVEX works and help you decide on the right next step. There's nothing to prepare." },
  { q: "Do I have to buy anything?", a: "No. The call is free, with no obligation. Buying a review doesn't commit you to a build either." },
  { q: "Do I need to be technical, or change the tools I use?", a: "You don't need to be technical. We explain everything in plain English and look at the tools you already use before suggesting anything new." },
  { q: "What will I receive after my Time-Saver Review?", a: "A clear report showing where you could save time and what to automate first. The Quick Look gives you your top three opportunities and a next step. The Working Week maps a full week and gives you a plan of what to automate first." },
  { q: "What does it cost?", a: "The call is free. The Quick Look and Working Week prices are shown above, and the Full Picture is priced to fit your business. Prices are in pounds for the UK and in US dollars everywhere else. We work online with businesses worldwide." },
  { q: "Do you need access to my business systems?", a: "Not for the review. We don't need logins, passwords or private business content. If we later build something that connects to your systems, we'll agree the access with you first." },
  { q: "What happens to my review fee if I build with ELEVEX?", a: `It becomes build credit for ${CREDIT_PERIOD} from the day you pay for the review. It comes off the build price, up to the full value of the build. It can be used once and can't be exchanged for cash.` },
  ...(PAYPAL_LIVE
    ? [{ q: "How do I pay, and can I get a refund?", a: "You pay securely through PayPal, and ELEVEX never receives your card details. You can have a full refund any time before your first check-in is sent. Just reply to any of our emails." }]
    : []),
];
const FAQ_COLUMNS = [FAQS.slice(0, Math.ceil(FAQS.length / 2)), FAQS.slice(Math.ceil(FAQS.length / 2))];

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
                <div className="flex items-center gap-4 text-left">
                  <img
                    src="/lead-developer-390.webp?v=2"
                    srcSet="/lead-developer-260.webp?v=2 260w, /lead-developer-390.webp?v=2 390w"
                    sizes="(min-width: 768px) 112px, 88px"
                    alt="Noah Price, Lead Developer at ELEVEX"
                    width={390}
                    height={465}
                    fetchPriority="high"
                    decoding="async"
                    className="aspect-[130/155] w-[88px] shrink-0 rounded-xl object-cover md:w-[112px]"
                  />
                  <div className="min-w-0">
                    <h2 className="text-xl font-extrabold leading-tight text-cloud md:text-2xl">Let's talk about your business.</h2>
                    <p className="mt-2 text-sm font-bold leading-snug text-cloud">Noah Price</p>
                    <p className="text-sm leading-snug text-cloud/80">Lead Developer</p>
                  </div>
                </div>
                <p className="mt-4 text-base font-semibold text-cloud">Free 15-minute introductory call</p>
                <p className="mt-1 text-balance text-[0.9375rem] leading-relaxed text-cloud/85">Tell us about your business. We'll show you where you could save time.</p>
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
            <ul className="mt-5 grid gap-3 min-[360px]:grid-cols-2 lg:grid-cols-3 lg:gap-4">
              {EXAMPLES.map(({ icon: Icon, name, copy }) => (
                <li key={name} className="rounded-2xl border bg-card p-3.5 sm:flex sm:gap-3 sm:p-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <div className="mt-2 min-w-0 sm:mt-0">
                    <h3 className="text-base font-extrabold leading-snug">{name}</h3>
                    <p className="mt-0.5 text-[0.9375rem] leading-snug text-foreground/80">{copy}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-center font-semibold">Every business is different, so we look at how yours works first.</p>
          </div>
        </section>

        <section id="how" aria-labelledby="answer-heading" className={`${SECTION} border-y bg-secondary`}>
          <div className={WRAP}>
            <h2 id="answer-heading" className={SECTION_HEADING}>How it works</h2>
            <ol className="mt-5 grid sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
              {STEPS.map((step, index) => (
                <li key={step.name} className="group relative flex gap-4 pb-5 last:pb-0 sm:pb-0 lg:block">
                  <span aria-hidden="true" className="absolute bottom-0 left-[1.125rem] top-9 w-px bg-primary/30 group-last:hidden sm:hidden lg:-right-6 lg:bottom-auto lg:left-9 lg:top-[1.125rem] lg:block lg:h-px lg:w-auto" />
                  <span aria-hidden="true" className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-cta text-sm font-extrabold text-cta-foreground">{index + 1}</span>
                  <div className="lg:mt-2.5">
                    <h3 className="text-lg font-extrabold text-primary">{step.name}</h3>
                    <p className="text-[0.9375rem] leading-snug text-foreground/80">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-5 text-center text-[0.9375rem] text-foreground/80">Already know what you need built? Tell us on the call. You may not need a review.</p>
          </div>
        </section>

        <section aria-labelledby="deliver-heading" className="bg-background py-9 md:py-11">
          <div className={WRAP}>
            <div className="grid gap-4 lg:grid-cols-2 lg:items-center lg:gap-12">
              <div>
                <h2 id="deliver-heading" className={SECTION_HEADING}>Find out what's worth automating first.</h2>
                <p className="mt-3 text-foreground/80">A Time-Saver Review shows where your time goes and what could run itself. When you're ready, ELEVEX can build it for you.</p>
              </div>
              <ul className="grid gap-x-6 gap-y-2.5 rounded-2xl border bg-card p-4 sm:grid-cols-2 sm:p-5">
                {DELIVERS.map((point) => <Tick key={point}>{point}</Tick>)}
              </ul>
            </div>
            <SampleReview />

            <div id="pricing" ref={optionsRef} className="mt-9 scroll-mt-24">
              <h2 id="reviews-heading" className={SECTION_HEADING}>Your Time-Saver Review options</h2>
              <div className="mt-5 grid gap-3 md:grid-cols-3 md:grid-rows-[repeat(5,auto)] md:gap-x-4 md:gap-y-0">
                {REVIEWS.map(({ tier, kind, bestFor, points }) => (
                  <ReviewCard key={tier.intakeName} name={tier.name} kind={kind} bestFor={bestFor} points={points}>
                    {money(tier.price)} <span className="text-sm font-semibold text-muted-foreground">{currency}</span>
                  </ReviewCard>
                ))}
                <ReviewCard name={CONSULTATION_TIERS.deep.name} kind="1-month Time-Saver Review" bestFor="Best for the full monthly picture." points={FULL_PICTURE_POINTS}>
                  <span className="text-xl">Price on request</span>
                </ReviewCard>
              </div>
              <p className="mt-3 text-center text-sm text-foreground/70">We review your work through short check-ins by email. The 1 day, 1 week or 1 month is the time we review, not a delivery date for your report. For the Full Picture, nothing is charged unless you accept the quote.</p>
              <div id="build-credit" className="mt-4 scroll-mt-24 rounded-2xl border border-primary/30 bg-primary/5 p-4 text-center sm:p-5">
                <h3 className="text-lg font-extrabold">Build with us and your review fee comes off the price.</h3>
                <p className="mx-auto mt-1 max-w-3xl text-foreground/80">Go ahead within {CREDIT_PERIOD} of paying for your review and the fee is deducted from the build price, up to the full value of the build.</p>
              </div>
              <div className="mt-5 text-center">
                <p className="text-foreground/80">Not sure which one is right? We'll help you choose on your free call.</p>
                <BookCta placement="pricing" size="lg" className="mt-3 w-full sm:w-auto" />
                <p className="mt-2 text-sm text-foreground/70">Free · No obligation</p>
              </div>
            </div>
          </div>
        </section>

        <section id="book" aria-labelledby="book-heading" className={`${SECTION} border-y bg-secondary`}>
          <div className={SPLIT}>
            <div>
              <h2 id="book-heading" className={SECTION_HEADING}>Book your free introductory call</h2>
              <p className="mt-3 text-foreground/80">15 minutes · Nothing to prepare. We'll email you a video link. Just click it to join.</p>
              <div className="mt-5 hidden rounded-2xl border bg-card p-5 lg:block">
                <div className="flex items-center gap-3">
                  {/* His photo is at the top of the page. One picture of him per page, so this is the ELEVEX X. */}
                  <img src="/elevex-x-small.webp" alt="" loading="lazy" decoding="async" className="size-12 shrink-0 object-contain" />
                  <p className="text-[0.9375rem] leading-snug"><span className="font-extrabold">You'll speak with Noah Price</span><br />Lead Developer, ELEVEX</p>
                </div>
                <h3 className="mt-4 border-t pt-4 font-extrabold">What happens next</h3>
                <ol className="mt-3 grid gap-3">
                  {NEXT_STEPS.map((step, index) => (
                    <li key={step} className="flex items-center gap-3 text-[0.9375rem]">
                      <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-extrabold text-primary">{index + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            <CallBooking />
          </div>
        </section>

        <section id="about" aria-labelledby="about-heading" className={`${SECTION} bg-background`}>
          <div className={WRAP}>
            <div className="grid items-center gap-5 md:grid-cols-2 md:gap-10">
              <div>
                <h2 id="about-heading" className={SECTION_HEADING}>Real people. Practical solutions.</h2>
                <p className="mt-4 text-foreground/80">Technology should make running a business easier, not more complicated. We learn how your business works, suggest practical improvements and build the systems behind them.</p>
                <figure className="mt-5 rounded-2xl border bg-card p-5">
                  <blockquote className="text-lg font-bold leading-snug">“You'll deal directly with me, from our first call to the finished system.”</blockquote>
                  <figcaption className="mt-3 text-[0.9375rem]"><span className="font-extrabold">Noah Price</span>, Lead Developer, ELEVEX</figcaption>
                </figure>
              </div>
              <div className="mx-auto w-full max-w-sm empty:hidden md:max-w-md">
                <ClientOnly fallback={<div className="h-64 md:h-[22rem]" />}><Suspense fallback={<div className="h-64 md:h-[22rem]" />}><InteractivePhone interactive className="h-64 w-full md:h-[22rem]" /></Suspense></ClientOnly>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-heading" className={`${SECTION} border-y bg-secondary`}>
          <div className={WRAP}>
            <h2 id="faq-heading" className={SECTION_HEADING}>Frequently asked questions</h2>
            {/* The browser's own accordion: one open at a time, and every answer is in the page for search engines. */}
            <div className="mt-5 grid items-start gap-y-3 md:grid-cols-2 md:gap-x-4">
              {FAQ_COLUMNS.map((column, index) => (
                <div key={index} className="grid gap-3">
                  {column.map((item) => (
                    <details key={item.q} name="faq" className="group rounded-2xl border bg-card px-4 sm:px-5">
                      <summary className="flex min-h-14 cursor-pointer list-none md:min-h-[4.5rem] lg:min-h-14 items-center justify-between gap-4 py-3 hover:text-primary [&::-webkit-details-marker]:hidden">
                        <h3 className="text-base font-bold leading-snug">{item.q}</h3>
                        <ChevronDown className="size-5 shrink-0 text-primary transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <p className="pb-4 text-foreground/80">{item.a}</p>
                    </details>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="consultation" aria-labelledby="email-heading" className={`${SECTION} bg-background`}>
          <div className={`${WRAP} grid gap-4 lg:grid-cols-[21rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12`}>
            <div>
              <h2 id="email-heading" className={SECTION_HEADING}>Prefer email?</h2>
              <p className="mt-3 text-foreground/80">Tell us what takes up your time and we'll email you the review options. No call needed.</p>
            </div>
            <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <EmailIntake {...(needId ? { needArea: NEEDS[needId].area } : {})} />
            </div>
            <p className="text-sm text-foreground/70">No logins or private business content needed. If you buy a review, your answers, check-ins and report are deleted 30 days after the report is delivered. Payment records are kept for as long as the law requires. <a href={mainLink("/privacy", "email-options")} className="underline underline-offset-4">Privacy Policy</a></p>
          </div>
        </section>

        <section id="start" aria-labelledby="start-heading" className="bg-navy py-9 text-center text-cloud md:py-11">
          <div className={WRAP}>
            <h2 id="start-heading" className="text-3xl font-extrabold leading-tight md:text-4xl">Less time on admin. More time for what matters.</h2>
            <p className="mt-3 text-cloud/85">Let's discuss your business and find the right starting point.</p>
            <BookCta placement="final" size="lg" className="mt-5 w-full sm:w-auto" />
            <p className="mt-2 text-sm text-cloud/80">Free · No obligation</p>
            <EmailOptionsLink placement="final" className="text-cloud/85 hover:text-electric">Get my options by email</EmailOptionsLink>
          </div>
        </section>

        <section aria-labelledby="personal-link-heading" className="border-t bg-secondary py-2">
          <div className={WRAP}>
            <LinkedDetails id="existing-client" summary={<h2 id="personal-link-heading" className="text-base font-bold underline decoration-primary/40 underline-offset-4">Had your call? Get your options here.</h2>}>
              <div className="max-w-2xl pb-4">
                <p className="text-sm text-foreground/80">Enter your email address and we'll send your review options again.</p>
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

/** The three options share one card, and their rows line up on wide screens. */
function ReviewCard({ name, kind, bestFor, points, children }: { name: string; kind: string; bestFor: string; points: readonly string[]; children: ReactNode }) {
  return (
    <article className="rounded-2xl border bg-card p-4 md:row-span-5 md:grid md:grid-rows-subgrid lg:p-5">
      <h3 className="text-xl font-extrabold">{name}</h3>
      <p className="font-semibold text-primary">{kind}</p>
      <p className="mt-1 text-foreground/80">{bestFor}</p>
      <p className="mt-2 flex min-h-9 items-center gap-1.5 text-2xl font-extrabold tabular-nums">{children}</p>
      <ul className="mt-3 grid content-start gap-2 border-t pt-3">
        {points.map((point) => <Tick key={point}>{point}</Tick>)}
      </ul>
    </article>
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
