import { trackLead, trackDiscoveryStart, captureAttribution, getAttribution } from "@/lib/tracking";
import { mainLink } from "@/lib/site-links";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BarChart3, CalendarClock, Check, FileText, Receipt, Repeat, UserPlus } from "lucide-react";
import { CallBooking, PersonalCallLink } from "@/components/call-booking";
import { DarkSurface } from "@/components/page-blocks";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CONSULTATION_TIERS } from "@/lib/pricing";
import { CREDIT_MONTHS, PAYPAL_LIVE } from "@/lib/checkout";
import { useLocalizedPrice } from "@/hooks/use-currency";
const InteractivePhone = lazy(() => import("@/components/hero-scene").then((module) => ({ default: module.HeroScene })));

export const WEBHOOK_URL = "https://n8n.elevex.digital/webhook/consult-intake";

const title = "Time-Saver Review | Book a free 15-minute video call | ELEVEX";
const pageDescription = "Book a free 15-minute video call to find where AI and automation can save your business time. No cost, no obligation, nothing to prepare.";
const pageUrl = "https://consult.elevex.digital/";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { need?: string } => {
    const need = search["need"];
    return typeof need === "string" ? { need } : {};
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: pageDescription },
      { property: "og:title", content: title },
      { property: "og:description", content: pageDescription },
      { property: "og:type", content: "website" },
      { property: "og:url", content: pageUrl },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: pageUrl }],
  }),
  component: AutomationConsultationPage,
});

export const CTA_LABEL = "Book My Free Call";
const SECTION_HEADING = "border-l-4 border-primary pl-4 text-3xl font-extrabold leading-tight tracking-tight text-foreground md:text-4xl";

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
  { name: "Book", description: "Book a free 15-minute introductory call." },
  { name: "Talk", description: "Discuss your business with our lead developer, learn how ELEVEX works and find the right starting point." },
  { name: "Review", description: "Choose a 1-day or 1-week Time-Saver Review. We look at where your time goes and identify what could be automated to make your business run more efficiently." },
  { name: "Build", description: "Ready to put the recommendations into action? We build and implement the solution, and your review fee is deducted from the build price, up to the full value of the build." },
] as const;

const FAQS = [
  { q: "What happens on the free introductory call?", a: "Discuss your business with our lead developer, learn how ELEVEX works and find the right starting point. It’s a free 15-minute introductory call, held by video. Nothing to prepare." },
  { q: "Do I have to buy anything?", a: "No. The introductory call is free, with no obligation to buy a review or a build." },
  { q: "Do I need to be technical?", a: "Not at all. We focus on how your business runs and explain every opportunity in plain English." },
  { q: "What does it cost?", a: "Time-Saver Reviews start from the prices shown above. The introductory call is free. Afterwards we email you your review options, and you choose whether to go ahead." },
  { q: "Do you need access to my business systems?", a: "No logins, no passwords and no private business content. What you share with us is deleted 30 days after delivery." },
  { q: "What happens to my Time-Saver Review fee if I build with ELEVEX?", a: `It becomes build credit for ${CREDIT_MONTHS} months. Your fee is deducted from the cost of your solution, up to the full value of the build, and we carry your tools and details over so you never start again.` },
  ...(PAYPAL_LIVE
    ? [
        { q: "How do I pay?", a: "Choose your Time-Saver Review from the email and pay securely through PayPal. We never see your card details. You can start straight away." },
        { q: "Can I get a refund?", a: "Yes. You can have a full refund any time before your first check-in is sent. Just reply to any of our emails." },
      ]
    : []),
];

/** Phone-only bar that hides over the booking form and footer so their controls remain clear. */
function StickyStart() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    const form = document.getElementById("book");
    const footer = document.getElementById("contact");
    if (!hero || !form || typeof IntersectionObserver === "undefined") return;
    let heroVisible = true;
    let formVisible = false;
    let footerVisible = false;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) heroVisible = entry.isIntersecting;
        else if (entry.target === form) formVisible = entry.isIntersecting;
        else if (entry.target === footer) footerVisible = entry.isIntersecting;
      }
      setShow(!heroVisible && !formVisible && !footerVisible);
    });
    observer.observe(hero);
    observer.observe(form);
    if (footer) observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-cloud/10 bg-navy/95 p-3 backdrop-blur transition-transform duration-200 md:hidden ${
        show ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <Button asChild size="lg" className="w-full">
        <a href="#book" tabIndex={show ? 0 : -1}>{CTA_LABEL}</a>
      </Button>
    </div>
  );
}

function AutomationConsultationPage() {
  const { need } = Route.useSearch();
  const { money } = useLocalizedPrice();
  const fromPrice = money(CONSULTATION_TIERS.snapshot.price);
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
          <div id="hero" className="grid gap-4 pb-6 pt-4 md:grid-cols-[1.2fr_1fr] md:items-center md:gap-10 md:py-12">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-electric md:text-sm">AI &amp; Automation for Trades and Small Businesses</p>
              <h1 className="text-[1.75rem] font-extrabold leading-[1.1] sm:text-4xl md:text-5xl">{headline}</h1>
              <p className="mt-3 max-w-2xl text-sm text-cloud/85 md:text-lg">Missed enquiries. Delayed quotes. Unpaid invoices. Hours lost to paperwork. Discover what AI and automation can take off your plate — and let us make it happen.</p>
              <p className="mt-3 text-sm font-bold text-cloud md:text-lg">Better Systems. Smarter Work. More Time.</p>
            </div>
            <div data-testid="hero-call-card" className="relative isolate overflow-hidden rounded-2xl border border-cloud/20 bg-navy p-5 text-center shadow-lg md:p-6">
              <img src="/intake-videos/INT-01-welcome.jpg" alt="ELEVEX lead developer" width={720} height={1280} fetchPriority="high" className="mx-auto h-auto w-[105px] rounded-xl md:w-[130px]" />
              <p className="mt-2 text-sm font-semibold text-cloud">Noah Price - Lead Developer, ELEVEX</p>
              <h2 className="mt-4 text-xl font-extrabold leading-tight text-cloud md:text-2xl">Let's talk about your business.</h2>
              <p className="mt-2 text-sm font-semibold text-cloud/85">Free 15-minute introductory call</p>
              <p className="mt-3 text-sm leading-relaxed text-cloud/80">Meet our lead developer over a short video call. Discuss your business, learn how ELEVEX works and find the right starting point.</p>
              <Button asChild size="lg" className="mt-4 w-full bg-electric text-navy shadow-none! hover:shadow-none! hover:translate-y-0 hover:brightness-100 hover:bg-electric/90"><a href="#book">{CTA_LABEL}</a></Button>
              <p className="mt-2 text-xs text-cloud/75">Free · No obligation</p>
            </div>
          </div>
        </div>
      </DarkSurface>
      <section id="book" aria-labelledby="book-heading" className="scroll-mt-24 bg-secondary py-10 md:py-14">
        <div className="mx-auto max-w-3xl px-5 lg:px-8"><h2 id="book-heading" className={`${SECTION_HEADING} mb-7`}>Book your free introductory call</h2><p className="-mt-3 mb-5 text-sm text-muted-foreground">15 minutes · Held by video · Free · No obligation</p><CallBooking /></div>
      </section>

      <section id="how" aria-labelledby="answer-heading" className="scroll-mt-20 border-b bg-secondary py-10 md:py-14">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <h2 id="answer-heading" className={SECTION_HEADING}>How it works</h2>
          <ol className="mt-7 grid gap-5">
            {STEPS.map((step, index) => (
              <li key={step.name} className="flex gap-4">
                <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground">{index + 1}</span>
                <div>
                  <h3 className="mb-1 text-lg font-extrabold text-primary">{step.name}</h3>
                  <p className="text-sm text-foreground/75">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="pricing" aria-labelledby="reviews-heading" className="scroll-mt-24 border-b bg-background py-10 md:py-14">
        <div className="mx-auto max-w-3xl px-5 lg:px-8"><h2 id="reviews-heading" className={SECTION_HEADING}>Your Time-Saver Review options</h2><div className="mt-7 grid gap-4 md:grid-cols-2">
          {[CONSULTATION_TIERS.snapshot, CONSULTATION_TIERS.routine].map((tier) => <article key={tier.intakeName} className="flex flex-col rounded-2xl border bg-card p-5"><h3 className="text-xl font-extrabold">{tier.name}</h3><p className="mt-1 font-semibold text-primary">{tier === CONSULTATION_TIERS.snapshot ? "1-day" : "1-week"} Time-Saver Review</p><p className="mt-3 text-foreground/75">{tier === CONSULTATION_TIERS.snapshot ? "A focused look at your business, identifying the top three opportunities to save time and providing a clear next step." : "A full working week mapped out, including your routines, processes and tools, with a prioritised plan of what to automate first."}</p><p className="mt-auto pt-4 font-bold">From {money(tier.price)}</p></article>)}
        </div>
        <div className="mt-6 text-center"><p className="text-foreground/80">Not sure which review is right for your business? We'll help you decide during your free introductory call.</p><Button asChild size="lg" className="mt-4 w-full sm:w-auto"><a href="#book">{CTA_LABEL}</a></Button><p className="mt-2 text-sm text-muted-foreground">Free · No obligation</p></div>
        <p className="mt-6 rounded-xl border border-primary/25 bg-primary/5 p-4 text-center font-semibold">Go ahead with a build, and your review fee is deducted from the build price, up to the full value of the build.</p></div>
      </section>

      <section id="about" aria-label="About ELEVEX" className="scroll-mt-20 border-b bg-secondary py-10 md:py-14">
        <div className="mx-auto grid max-w-3xl items-center justify-items-center gap-6 px-5 text-center md:grid-cols-[15rem_minmax(0,1fr)] md:gap-8 md:text-left lg:px-8">
          <div className="w-full max-w-60">
            <ClientOnly fallback={<div className="h-60" />}><Suspense fallback={<div className="h-60" />}><InteractivePhone interactive className="h-60 w-full" /></Suspense></ClientOnly>
          </div>
          <figure className="min-w-0">
            <blockquote className="text-lg font-semibold leading-relaxed md:text-xl">
              “Technology should make life easier, not more complicated. I lead every ELEVEX project personally, from the first call to launch and beyond.”
            </blockquote>
            <figcaption className="mt-3 text-sm">
              <span className="font-extrabold">Noah Price</span>
              <span className="text-foreground/75"> · Founder and Lead Developer, ELEVEX</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-20 bg-background py-10 md:py-16">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <h2 id="faq-heading" className={SECTION_HEADING}>A few things worth knowing.</h2>
          <Accordion type="single" collapsible className="mt-7">
            {FAQS.map((item, index) => (
              <AccordionItem key={item.q} value={`faq-${index}`}>
                <AccordionTrigger className="py-4 text-left text-base font-bold md:text-lg">{item.q}</AccordionTrigger>
                <AccordionContent className="text-base text-foreground/80">{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
          <div className="mt-10 text-center">
            <p className="text-xl font-extrabold md:text-2xl">Less time running the business. More time for what matters.</p>
            <Button asChild size="lg" className="mt-5 w-full sm:w-auto">
              <a href="#book">{CTA_LABEL}<ArrowRight className="ml-2 size-5" aria-hidden="true" /></a>
            </Button>
            <p className="mt-3 text-sm text-foreground/70">Free · No obligation</p>
          </div>
        </div>
      </section>
      <section aria-labelledby="personal-link-heading" className="border-t bg-secondary py-10"><div className="mx-auto max-w-3xl px-5 lg:px-8"><h2 id="personal-link-heading" className={SECTION_HEADING}>Had your introductory call? Get your personal link</h2><PersonalCallLink /></div></section>
      <section id="consultation" className="scroll-mt-24 border-t bg-background py-10"><div className="mx-auto max-w-3xl px-5 lg:px-8"><details><summary className="cursor-pointer text-2xl font-extrabold leading-tight tracking-tight text-foreground">Rather not have an introductory call? Get the options by email</summary><ConsultationForm {...(needId ? { needArea: NEEDS[needId].area } : {})} /><p className="mt-4 text-center text-sm text-muted-foreground">No logins, no system access, no private content needed. Deleted 30 days after delivery.</p></details></div></section>
    </main>
    <StickyStart />
    <SiteFooter />
    </>
  );
}

type TierId = keyof typeof CONSULTATION_TIERS;

const AREAS = [
  "Admin and paperwork",
  "Following up leads and quotes",
  "Customer messages and bookings",
  "Invoicing and payments",
  "Reports and spreadsheets",
  "Other repetitive tasks",
] as const;
const AREA_ICONS = [FileText, UserPlus, CalendarClock, Receipt, BarChart3, Repeat] as const;
type FormValues = {
  areas: string[];
  tools: string[];
  notes: string;
  industry: string;
  teamSize: string;
  hoursLost: string;
  name: string;
  email: string;
  website: string;
};
type FormErrors = Partial<Record<keyof FormValues, string>>;

const initialValues: FormValues = {
  areas: [],
  tools: [],
  notes: "",
  industry: "",
  teamSize: "",
  hoursLost: "",
  name: "",
  email: "",
  website: "",
};

/** Picks the plan to highlight in the email: a long list of tasks suggests the full week. */
function recommendTier(values: FormValues): TierId {
  return values.areas.length >= 4 ? "routine" : "snapshot";
}

function AreaCard({ label, icon: Icon, selected, onToggle }: { label: string; icon: (typeof AREA_ICONS)[number]; selected: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={`flex min-h-14 flex-col items-start gap-2 rounded-xl border px-2.5 py-3 min-[440px]:flex-row min-[440px]:items-center text-left text-sm font-semibold transition-colors ${
        selected ? "border-primary bg-primary/10 text-foreground ring-1 ring-primary" : "bg-background hover:border-primary/50"
      }`}
    >
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${selected ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"}`}>
        {selected ? <Check className="size-5" strokeWidth={3} aria-hidden="true" /> : <Icon className="size-5" aria-hidden="true" />}
      </span>
      {label}
    </button>
  );
}

function ConsultationForm({ needArea }: { needArea?: string }) {
  const { currency } = useLocalizedPrice();
  const [values, setValues] = useState<FormValues>({ ...initialValues, areas: needArea ? [needArea] : [] });
  const started = useRef(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent) {
      successRef.current?.focus({ preventScroll: true });
      successRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [sent]);

  function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    if (!started.current) {
      started.current = true;
      trackDiscoveryStart();
    }
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setSubmitError("");
  }

  function toggleArea(item: string) {
    const list = values.areas;
    updateField("areas", list.includes(item) ? list.filter((a) => a !== item) : [...list, item]);
  }

  function validate(): FormErrors {
    const next: FormErrors = {};
    const email = values.email.trim();
    if (values.areas.length === 0) next.areas = "Tap at least one.";
    if (!values.name.trim()) next.name = "Enter your first name.";
    if (!email) next.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    return next;
  }

  async function handleSubmit(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const honeypot = (event?.currentTarget.elements.namedItem("hp-ref") as HTMLInputElement | null)?.value ?? "";

    const tier = CONSULTATION_TIERS[recommendTier(values)];
    const payload = {
      name: values.name.trim(),
      industry: values.industry,
      description: values.notes.trim(),
      email: values.email.trim(),
      website: values.website.trim(),
      tier: tier.intakeName,
      tierLabel: tier.name,
      areas: values.areas.join(", "),
      teamSize: values.teamSize,
      tools: values.tools.join(", "),
      notes: values.notes.trim(),
      hoursLost: values.hoursLost,
      currency,
      ...getAttribution(),
      company: honeypot,
      submittedAt: new Date().toISOString(),
    };

    setSubmitting(true);
    setSubmitError("");
    try {
      const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`Submission failed with status ${response.status}`);
      trackLead();
      setSent(true);
    } catch (error) {
      console.error("ELEVEX review request failed", error);
      setSubmitError("We couldn't send your answers. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div
        ref={successRef}
        role="status"
        aria-labelledby="confirmation-heading"
        tabIndex={-1}
        className="mt-6 scroll-mt-24 rounded-2xl border border-primary/25 bg-card p-6 text-card-foreground md:p-8"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Check className="size-6" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <h3 id="confirmation-heading" className="mt-4 text-2xl font-extrabold">Thank you. Your options are on their way.</h3>
        <p className="mt-3 text-lg text-foreground/85">We've sent your options, and exactly how it all works, to <span className="font-bold">{values.email.trim()}</span>. Choose the one you want from that email.</p>
        <p className="mt-3 text-sm text-foreground/75">{PAYPAL_LIVE
          ? "Pay securely with PayPal and start straight away. A real person checks every report before it reaches you."
          : "We read every request personally before anything is invoiced, so your invoice comes from us by hand, not an automated system."}</p>
        <p className="mt-3 text-sm text-muted-foreground">It comes from ELEVEX. Can't find it? Check your spam or promotions folder.</p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-4 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          Wrong address? Go back
        </button>
        <div className="mt-6 rounded-xl bg-muted/50 p-4">
          <p className="text-sm font-bold">While you wait, see what we build</p>
          <p className="mt-1 text-sm text-muted-foreground">Real apps, websites and social media, designed, built and run by ELEVEX.</p>
          <a href={mainLink("/work", "consult-thanks")} className="mt-3 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline">See our work</a>
        </div>
        <a href="#top" className="mt-6 block text-sm font-semibold text-primary underline-offset-4 hover:underline">Back to the top</a>
      </div>
    );
  }

  const fieldClassName = "mt-2 h-12 rounded-xl bg-card px-4 text-base";
  const errorClassName = "mt-2 text-sm font-semibold text-destructive";
  const legend = "text-sm font-bold";

  return (
    <form onSubmit={handleSubmit} noValidate className="relative mx-auto mt-3 max-w-[720px] rounded-2xl bg-card p-5 text-card-foreground shadow-2xl shadow-black/40 md:p-8">
      <fieldset aria-describedby={errors.areas ? "areas-error" : undefined}>
        <legend className="text-xl font-extrabold">What takes up your time?</legend>
        <p className="mt-1 text-sm text-muted-foreground">Tap all that apply.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {AREAS.map((area, index) => (
            <AreaCard key={area} label={area} icon={AREA_ICONS[index] ?? FileText} selected={values.areas.includes(area)} onToggle={() => toggleArea(area)} />
          ))}
        </div>
        {errors.areas && <p id="areas-error" className={errorClassName}>{errors.areas}</p>}
      </fieldset>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={legend}>First name</label>
          <Input id="name" autoComplete="given-name" value={values.name} onChange={(event) => updateField("name", event.target.value)} aria-invalid={Boolean(errors.name)} className={fieldClassName} />
          {errors.name && <p className={errorClassName}>{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="email" className={legend}>Email</label>
          <Input id="email" type="email" inputMode="email" autoComplete="email" value={values.email} onChange={(event) => updateField("email", event.target.value)} aria-invalid={Boolean(errors.email)} className={fieldClassName} />
          {errors.email && <p className={errorClassName}>{errors.email}</p>}
        </div>
      </div>
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="hp-ref">Leave this field empty</label>
        <input id="hp-ref" name="hp-ref" type="text" tabIndex={-1} autoComplete="off" data-lpignore="true" data-form-type="other" />
      </div>

      {submitError && <p role="alert" className="mt-5 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm font-semibold text-destructive">{submitError}</p>}
      <Button type="submit" size="lg" disabled={submitting} className="mt-5 w-full">
        {submitting ? "Sending…" : "Email me my options"}
      </Button>
      <p className="mt-2 text-center text-sm text-muted-foreground">Free to ask. No obligation.</p>
    </form>
  );
}
