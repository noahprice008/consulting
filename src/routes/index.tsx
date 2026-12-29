import { useEffect, useRef, useState, type ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check, Plus } from "lucide-react";
import { CallBooking, PersonalCallLink } from "@/components/call-booking";
import { BookCta, EmailOptionsLink, LinkedDetails } from "@/components/ctas";
import { EmailIntake } from "@/components/email-intake";
import { DayScene } from "@/components/day-scene";
import { ReviewSpan } from "@/components/review-span";
import { SampleReview } from "@/components/sample-report";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { useLocalizedPrice } from "@/hooks/use-currency";
import { useSeen } from "@/hooks/use-seen";
import { CREDIT_PERIOD, PAYPAL_LIVE } from "@/lib/checkout";
import { CONSULTATION_TIERS } from "@/lib/pricing";
import { appsLink, DIVISIONS, MAIN_SITE, mainLink } from "@/lib/site-links";
import { captureAttribution, trackFunnel } from "@/lib/tracking";

const title = "AI & Automation for Small Businesses | ELEVEX";
const pageDescription = "Save time on missed calls, customer messages, bookings and paperwork. ELEVEX identifies and builds practical automation solutions. Book a free introductory call.";
const shareTitle = "Too busy doing the work to grow the business? | ELEVEX";
const shareDescription = "Practical AI and automation solutions for trades and small businesses. Find out what's possible with a free introductory call.";
const pageUrl = "https://consult.elevex.digital/";
const shareImage = `${pageUrl}og-consulting.jpg?v=3`;
const shareImageAlt = "ELEVEX Consulting: Too busy doing the work to grow the business? A small office at night with one light still on.";

const REVIEWS = [
  {
    tier: CONSULTATION_TIERS.snapshot,
    span: "day",
    kind: "1-day Time-Saver Review",
    bestFor: "Best for a quick, focused answer.",
    points: CONSULTATION_TIERS.snapshot.features.slice(0, 3),
  },
  {
    tier: CONSULTATION_TIERS.routine,
    span: "week",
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

/* The same measures as elevex.digital and myoffice.elevex.digital. */
const WRAP = "mx-auto max-w-7xl px-5 lg:px-8";
const SECTION = "scroll-mt-[4.5rem] py-11 md:py-28";
const H2 = "text-balance text-3xl font-extrabold leading-[1.1] md:text-5xl";
const INTRO = "mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground md:text-xl";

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

/** The rest of ELEVEX, for people who need something else. */
const officeBuilders = DIVISIONS("next").find(([label]) => label === "Office Builders")?.[1] ?? MAIN_SITE;
const MORE = [
  { name: "Digital offices", text: "See every department and deadline in one live office.", href: officeBuilders },
  { name: "Apps, websites and AI", text: "Tell us what you need built and we'll build it.", href: mainLink("/solutions", "next") },
  { name: "Our own products", text: "Ready-made and free apps we designed, built and run.", href: appsLink("next") },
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

function AutomationConsultationPage() {
  const { need } = Route.useSearch();
  const { money, currency } = useLocalizedPrice();
  const optionsRef = useSeen<HTMLDivElement>(() => trackFunnel("review_options_view"));
  const needId = (need && need in NEEDS ? need : undefined) as NeedId | undefined;
  const headline = needId ? NEEDS[needId].headline : DEFAULT_HEADLINE;

  useEffect(() => {
    captureAttribution();
  }, []);

  return (
    <>
      <SiteHeader />
      <main id="top">
        <section id="hero" className="hero night">
          <Night light="on" priority />
          <div className={`hero-words ${WRAP}`}>
            <h1 className="max-w-[17ch]">{headline}</h1>
            <p className="hero-text">We identify where AI and automation can save time, then build the systems that make it happen.</p>
            <div id="hero-cta" className="hero-links">
              <BookCta placement="hero" size="lg" />
              <Button asChild size="lg" variant="outline" className="on-sky"><a href="#how">See how it works</a></Button>
            </div>
          </div>
        </section>

        <section id="examples" aria-labelledby="examples-heading" className="border-t-4 border-primary bg-background"><DayScene h2={H2} /></section>

        <section id="how" aria-labelledby="answer-heading" className={`${SECTION} deep`}>
          <div className={WRAP}>
            <h2 id="answer-heading" className={H2}>How it works</h2>
            <ol className="mt-8 border-t border-white/20 md:mt-10">
              {STEPS.map((step, index) => (
                <li key={step.name} className="grid grid-cols-[2.25rem_1fr] gap-x-4 gap-y-0.5 border-b border-white/20 py-4 md:grid-cols-[3rem_minmax(12rem,1fr)_2.4fr] md:items-baseline md:gap-x-10 md:py-7">
                  <span aria-hidden="true" className="text-3xl font-extrabold leading-none tabular-nums text-electric md:text-4xl">{index + 1}</span>
                  <h3 className="text-2xl font-extrabold leading-tight md:text-3xl">{step.name}</h3>
                  <p className="col-start-2 text-lg leading-relaxed text-white/85 md:col-start-3">{step.description}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 hidden text-lg text-white/85 md:block">Already know what you need built? Tell us on the call. You may not need a review.</p>
          </div>
        </section>

        <section aria-labelledby="deliver-heading" className={`${SECTION} band`}>
          <div className={`${WRAP} grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:items-center lg:gap-16`}>
            <div>
              <h2 id="deliver-heading" className={H2}>Find out what's worth automating first</h2>
              <p className={`${INTRO} hidden md:block`}>A Time-Saver Review shows where your time goes and what could run itself. When you're ready, ELEVEX can build it for you.</p>
              <ul className="mt-6 hidden gap-3 text-lg font-semibold md:grid">{DELIVERS.map((point) => <Tick key={point}>{point}</Tick>)}</ul>
            </div>
            <SampleReview />
          </div>
        </section>

        <section id="pricing" aria-labelledby="reviews-heading" className={`${SECTION} bg-background`}>
          <div className={WRAP}>
            <h2 id="reviews-heading" className={H2}>Your Time-Saver Review options</h2>
            <p className={INTRO}>We review your work through short check-ins by email, for a day, a week or a month.</p>
            <div ref={optionsRef} className="mt-8 grid gap-5 md:mt-10 md:grid-cols-3 lg:gap-7">
              {REVIEWS.map(({ tier, kind, span, bestFor, points }) => (
                <ReviewCard key={tier.intakeName} span={span} name={tier.name} kind={kind} bestFor={bestFor} points={points}>
                  {money(tier.price)} <span className="text-base font-semibold text-white/75">{currency}</span>
                </ReviewCard>
              ))}
              <ReviewCard span="month" name={CONSULTATION_TIERS.deep.name} kind="1-month Time-Saver Review" bestFor="Best for the full monthly picture." points={FULL_PICTURE_POINTS}>
                <span className="text-2xl lg:text-3xl">Price on request</span>
              </ReviewCard>
            </div>
            <p className="mt-6 max-w-4xl text-muted-foreground">The 1 day, 1 week or 1 month is the time we review, not a delivery date for your report. For the Full Picture, nothing is charged unless you accept the quote.</p>
            <div className="mt-10 grid gap-8 border-t pt-10 lg:grid-cols-[1.6fr_1fr] lg:items-center lg:gap-16">
              <div id="build-credit" className="scroll-mt-24">
                <h3 className="text-balance text-2xl font-extrabold leading-tight md:text-3xl">Build with us and your review fee comes off the price</h3>
                <p className="mt-3 text-lg leading-relaxed text-muted-foreground">Go ahead within {CREDIT_PERIOD} of paying for your review and the fee is deducted from the build price, up to the full value of the build.</p>
              </div>
              {/* Phones have the booking button at the bottom of the screen here. */}
              <div className="hidden md:block">
                <p className="text-lg font-semibold">Not sure which one is right? We'll help you choose on your free call.</p>
                <BookCta placement="pricing" size="lg" className="mt-4 w-full sm:w-auto" />
              </div>
            </div>
          </div>
        </section>

        <section id="book" aria-labelledby="book-heading" className={`${SECTION} deep book-sky`}>
          <div className={`${WRAP} grid gap-8 lg:grid-cols-[1fr_minmax(0,1.25fr)] lg:items-center lg:gap-16`}>
            <div>
              <h2 id="book-heading" className={H2}>Book your free introductory call</h2>
              <p className="mt-4 text-lg leading-relaxed text-white/85 md:text-xl">15 minutes with Noah Price, our Lead Developer. By video, with nothing to prepare and no obligation.</p>
              <ol className="mt-8 hidden border-t border-white/20 lg:block">
                {NEXT_STEPS.map((step, index) => (
                  <li key={step} className="flex items-baseline gap-5 border-b border-white/20 py-4 text-lg font-semibold">
                    <span aria-hidden="true" className="text-2xl font-extrabold tabular-nums text-electric">{index + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
              <EmailOptionsLink placement="book" className="mt-2 text-base text-white/85 hover:text-electric lg:mt-5">Prefer email? Get your options by email.</EmailOptionsLink>
            </div>
            <CallBooking />
          </div>
        </section>

        <section id="about" aria-labelledby="about-heading" className={`${SECTION} bg-background`}>
          <div className={`${WRAP} grid gap-8 md:grid-cols-[minmax(0,22rem)_1fr] md:items-center md:gap-14 lg:gap-20`}>
            {/* The only picture of Noah on this page. Never add a second one. */}
            <img src="/founder-blue.webp" alt="Noah Price, Lead Developer at ELEVEX" width={480} height={720} loading="lazy" decoding="async" className="order-2 aspect-[4/3] w-full rounded-[1.75rem] object-cover object-[50%_22%] md:order-none md:aspect-[4/5] md:object-[50%_35%]" />
            <div className="contents md:block">
              <div>
                <h2 id="about-heading" className={H2}>One person, start to finish</h2>
                <p className={`${INTRO} hidden md:block`}>We learn how your business works, suggest practical improvements and build the systems behind them.</p>
              </div>
              <figure className="order-3 md:mt-10 md:border-t md:pt-10">
                <blockquote className="text-balance text-2xl font-extrabold leading-snug md:text-3xl">“You'll deal directly with me, from our first call to the finished system.”</blockquote>
                <figcaption className="mt-4 text-lg text-muted-foreground"><strong className="font-extrabold text-foreground">Noah Price</strong>, Lead Developer, ELEVEX</figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section aria-labelledby="more-heading" className="band py-11 md:py-20">
          <div className={`${WRAP} grid gap-x-16 gap-y-6 lg:grid-cols-[1fr_2.4fr]`}>
            <h2 id="more-heading" className="text-balance text-2xl font-extrabold leading-tight md:text-4xl">More from ELEVEX</h2>
            <ul className="grid gap-x-10 md:grid-cols-3">
              {MORE.map((item) => (
                <li key={item.name} className="border-t py-3.5 md:py-5">
                  <a href={item.href} className="group flex items-start justify-between gap-4">
                    <span><b className="block text-xl font-extrabold leading-snug group-hover:text-primary">{item.name}</b><span className="mt-1 hidden leading-snug text-muted-foreground md:block md:text-lg md:leading-relaxed">{item.text}</span></span>
                    <ArrowRight aria-hidden="true" className="mt-1 size-6 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-heading" className={`${SECTION} bg-background`}>
          <div className={`${WRAP} grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.7fr]`}>
            <h2 id="faq-heading" className={H2}>Questions people ask</h2>
            {/* The browser's own accordion: one open at a time, and every answer is in the page for search engines. */}
            <div className="border-t">
              {FAQS.map((item) => (
                <details key={item.q} name="faq" className="group border-b">
                  <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 py-4 hover:text-primary [&::-webkit-details-marker]:hidden">
                    <h3 className="text-lg font-bold leading-snug md:text-xl">{item.q}</h3>
                    <Plus className="size-6 shrink-0 text-primary transition-transform duration-200 group-open:rotate-45" aria-hidden="true" />
                  </summary>
                  <p className="max-w-3xl pb-6 text-lg leading-relaxed text-muted-foreground">{item.a}</p>
                </details>
              ))}
              <LinkedDetails id="existing-client" summary={<h3 className="text-lg font-bold underline decoration-primary/40 underline-offset-4">Had your call? Get your options here.</h3>}>
                <div className="max-w-2xl pb-4">
                  <p className="text-muted-foreground">Enter your email address and we'll send your review options again.</p>
                  <PersonalCallLink />
                </div>
              </LinkedDetails>
            </div>
          </div>
        </section>

        <section id="start" aria-labelledby="start-heading" className="night ending">
          <Night light="off" />
          <div className={`${WRAP} grid gap-10 lg:grid-cols-[1fr_minmax(0,1.1fr)] lg:gap-16`}>
            <div>
              <h2 id="start-heading" className={H2}>Less time on admin. More time for what matters.</h2>
              <p className="mt-4 text-lg leading-relaxed text-white/85 md:text-xl">Let's discuss your business and find the right starting point.</p>
              <BookCta placement="final" size="lg" className="mt-6 w-full sm:w-auto" />
            </div>
            <FoldedOnPhones id="consultation" title="Prefer email?">
              <p className="mb-5 mt-2 text-lg leading-relaxed text-white/85">Tell us what takes up your time and we'll email you the review options. No call needed.</p>
              <EmailIntake {...(needId ? { needArea: NEEDS[needId].area } : {})} />
              <p className="mt-4 text-sm leading-relaxed text-white/80">No logins or private business content needed. If you buy a review, your answers, check-ins and report are deleted 30 days after the report is delivered. Payment records are kept for as long as the law requires. <a href={mainLink("/privacy", "email-options")} className="underline underline-offset-4">Privacy Policy</a></p>
            </FoldedOnPhones>
          </div>
        </section>
      </main>
      <StickyStart />
      <SiteFooter />
    </>
  );
}

/** The email form: open on computers, one tap on phones. Any link to it, or an address ending in it, opens it. */
function FoldedOnPhones({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    if (!wide && window.location.hash !== `#${id}`) setOpen(false);
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (link?.hash === `#${id}`) setOpen(true);
    };
    const onHash = () => { if (window.location.hash === `#${id}`) setOpen(true); };
    document.addEventListener("click", onClick, true);
    window.addEventListener("hashchange", onHash);
    return () => { document.removeEventListener("click", onClick, true); window.removeEventListener("hashchange", onHash); };
  }, [id]);
  return (
    <details id={id} open={open} onToggle={(event) => setOpen(event.currentTarget.open)} className="group scroll-mt-24 border-t border-white/20 pt-3 lg:border-0 lg:pt-0">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 lg:pointer-events-none [&::-webkit-details-marker]:hidden">
        <h3 className="text-2xl font-extrabold leading-tight md:text-3xl">{title}</h3>
        <Plus aria-hidden="true" className="size-7 text-electric transition-transform group-open:rotate-45 lg:hidden" />
      </summary>
      {children}
    </details>
  );
}

/** One ELEVEX Place in the evening. At the top one room is still lit; at the end of the page that light goes out as you reach it. */
function Night({ light, priority = false }: { light: "on" | "off"; priority?: boolean }) {
  const end = useRef<HTMLImageElement>(null);
  const [lit, setLit] = useState<boolean>();

  useEffect(() => {
    const picture = end.current;
    if (!picture || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setLit(true);
    let wait = 0;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      wait = window.setTimeout(() => setLit(false), 700);
    }, { threshold: 0.6 });
    observer.observe(picture);
    return () => { observer.disconnect(); window.clearTimeout(wait); };
  }, []);

  const picture = (state: "on" | "off", alt: string, over = false) => (
    <picture {...(alt ? {} : { "aria-hidden": true })}>
      <source media="(max-width: 699px), (max-width: 1100px) and (orientation: portrait)" srcSet={`/night/office-${state}-phone.webp`} />
      <img src={`/night/office-${state}.webp`} alt={alt} width={2400} height={992} decoding="async" {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} {...(over ? { ref: end, "data-lit": lit } : {})} className={`night-picture ${over ? "night-light" : ""}`} />
    </picture>
  );
  if (light === "on") return picture("on", "A small brick office at night. Everyone has gone home except one person, still working in the only room with a light on.");
  return <>{picture("off", "The same office at night, now with every light off")}{picture("on", "", true)}</>;
}

/** The three options share one card: a picture of the time we look at, then the price. */
function ReviewCard({ span, name, kind, bestFor, points, children }: { span: "day" | "week" | "month"; name: string; kind: string; bestFor: string; points: readonly string[]; children: ReactNode }) {
  return (
    <article className="division">
      <div className="review-picture"><ReviewSpan span={span} /></div>
      <div className="flex flex-1 flex-col p-5 md:p-6 lg:p-8">
        <h3 className="text-2xl font-extrabold leading-tight lg:text-3xl">{name}</h3>
        <p className="mt-1 font-bold text-electric">{kind}</p>
        <p className="mt-4 flex min-h-11 flex-wrap items-baseline gap-x-2 text-4xl font-extrabold leading-none lg:text-5xl">{children}</p>
        <p className="mt-3 hidden text-lg font-semibold md:block">{bestFor}</p>
        <ul className="mt-4 hidden gap-2.5 border-t border-white/20 pt-4 text-white/85 md:grid">{points.map((point) => <Tick key={point}>{point}</Tick>)}</ul>
        <details className="group mt-3 border-t border-white/20 md:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between pt-1 font-bold [&::-webkit-details-marker]:hidden">What you get<Plus aria-hidden="true" className="size-5 text-electric transition-transform group-open:rotate-45" /></summary>
          <ul className="grid gap-2 pb-1 text-white/85">{points.map((point) => <Tick key={point}>{point}</Tick>)}</ul>
        </details>
      </div>
    </article>
  );
}

function Tick({ children }: { children: string }) {
  return (
    <li className="flex gap-3">
      <Check className="mt-1 size-5 shrink-0 text-[var(--btn-ink)]" strokeWidth={3} aria-hidden="true" />
      {children}
    </li>
  );
}
