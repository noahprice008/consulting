import { trackLead, trackDiscoveryStart, trackDiscoveryStep, captureAttribution, getAttribution } from "@/lib/tracking";
import { mainLink } from "@/lib/site-links";
import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BarChart3, CalendarClock, Check, FileText, Inbox, Receipt, Repeat, Unplug, UserPlus } from "lucide-react";
import { DarkSurface } from "@/components/page-blocks";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { CONSULTATION_TIERS } from "@/lib/pricing";
import { useLocalizedPrice } from "@/hooks/use-currency";

export const WEBHOOK_URL = "https://n8n.elevex.digital/webhook/consult-intake";

const title = "Business Discovery: find where AI and automation save you time | ELEVEX";
const pageDescription = "Most businesses don't know how much of their day could run itself. Start a free discovery with ELEVEX, then we build the fix for you. Consultation fee credited towards your build.";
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

export const CTA_LABEL = "Discover What's Possible";
const CTA_NOTE = "Free to start · about 1 minute · no obligation";

/** Ad-matched hero lines, picked with /?need=… so each advert lands on a headline that echoes it. */
const NEEDS = {
  admin: { headline: "How much of your admin could run itself?", area: "Admin and paperwork" },
  leads: { headline: "How many leads are slipping through the cracks?", area: "Following up leads and quotes" },
  bookings: { headline: "Still handling bookings and messages by hand?", area: "Customer messages and bookings" },
  invoices: { headline: "Still chasing invoices and payments by hand?", area: "Invoicing and payments" },
  reports: { headline: "Spending hours on reports and spreadsheets?", area: "Reports and spreadsheets" },
} as const;
type NeedId = keyof typeof NEEDS;
const DEFAULT_HEADLINE = "Most businesses don't know how much of their day could run itself.";

const PROBLEMS = [
  { icon: Inbox, title: "Endless messages", text: "Emails, enquiries and customer follow-ups." },
  { icon: FileText, title: "Repetitive admin", text: "Paperwork, spreadsheets and data entry." },
  { icon: CalendarClock, title: "Time-consuming routines", text: "Bookings, reminders and scheduling." },
  { icon: Unplug, title: "Disconnected systems", text: "Too many tools doing too little together." },
] as const;

const STEPS = [
  { name: "Discover.", description: "We get to know your business, your daily routines, your tools and the tasks that take your time." },
  { name: "Simplify.", description: "We identify what can be improved, connected or automated, with a clear plan and estimated time savings." },
  { name: "Deliver.", description: "We build, connect and set up the agreed solutions. You don't work out the technology alone." },
] as const;

const FAQS = [
  { q: "Do I need to understand AI or technology?", a: "Not at all. We focus on how your business runs and explain every opportunity in plain English." },
  { q: "Is the discovery free?", a: "Yes. Answering the questions costs nothing and carries no obligation. We then email you our consultation options, and you choose whether to go ahead." },
  { q: "What happens after I answer the questions?", a: "You'll get an email from ELEVEX with your options and how it all works. Pick the one that suits you, and we take it from there." },
  { q: "Do you need access to my business systems?", a: "No logins, no passwords and no private business content. What you share with us is deleted 30 days after delivery." },
  { q: "What happens to my consultation fee if I build with ELEVEX?", a: "It becomes build credit. Your fee is deducted from the cost of your solution, up to the full value of the build, and we carry your tools and details over so you never start again. Yes, we build it too." },
] as const;

/** Phone-only bar that appears after the hero and hides while the questions are on screen. */
function StickyStart() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    const form = document.getElementById("consultation");
    if (!hero || !form || typeof IntersectionObserver === "undefined") return;
    let heroVisible = true;
    let formVisible = false;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) heroVisible = entry.isIntersecting;
        else formVisible = entry.isIntersecting;
      }
      setShow(!heroVisible && !formVisible);
    });
    observer.observe(hero);
    observer.observe(form);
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
        <a href="#consultation" tabIndex={show ? 0 : -1}>{CTA_LABEL}</a>
      </Button>
    </div>
  );
}

function AutomationConsultationPage() {
  const { need } = Route.useSearch();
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
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 lg:px-8">
          <div className="h-[4.5rem]" aria-hidden="true" />
          <div id="hero" className="max-w-4xl pb-12 pt-10 lg:pb-20 lg:pt-16">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-electric">ELEVEX Consulting</p>
            <h1 className="text-4xl font-extrabold leading-[1.07] md:text-5xl lg:text-6xl">{headline}</h1>
            <p className="mt-4 max-w-2xl text-lg text-cloud/85 md:text-xl">
              We discover where AI, automation and smarter systems can save you valuable time. Then we build and set up the fix for you.
            </p>
            <p className="mt-5 text-xl font-extrabold text-cloud md:text-2xl">
              <span className="inline-block">Better Systems.</span> <span className="inline-block">Smarter Work.</span> <span className="inline-block">More Time.</span>
            </p>
            <div className="mt-7">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <a href="#consultation">{CTA_LABEL}<ArrowRight className="ml-2 size-5" aria-hidden="true" /></a>
              </Button>
              <p className="mt-3 text-sm text-cloud/70">{CTA_NOTE}</p>
              <p className="mt-1 text-sm font-semibold text-electric">Your consultation fee is credited towards your build.</p>
            </div>
          </div>
        </div>
      </DarkSurface>

      <section id="problem" aria-labelledby="problem-heading" className="scroll-mt-20 border-b bg-background py-10 md:py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-widest text-primary">The opportunity</p>
          <h2 id="problem-heading" className="mt-2 max-w-3xl text-2xl font-extrabold leading-tight md:text-4xl">
            Running a business shouldn't mean doing everything manually.
          </h2>
          <ul className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROBLEMS.map(({ icon: Icon, title: t, text }) => (
              <li key={t} className="flex gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-extrabold">{t}</h3>
                  <p className="text-sm text-foreground/75">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-3xl text-base font-semibold md:text-lg">
            You don't need to understand AI. That's our job. No technical knowledge required.
          </p>
        </div>
      </section>

      <section id="how" aria-labelledby="answer-heading" className="scroll-mt-20 border-b bg-secondary py-10 md:py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-widest text-primary">The ELEVEX approach</p>
          <h2 id="answer-heading" className="mt-2 max-w-3xl text-2xl font-extrabold leading-tight md:text-4xl">
            Simple from start to finish.
          </h2>
          <ol aria-label="How it works" className="mt-6 grid gap-4 md:grid-cols-3 md:gap-0">
            {STEPS.map((step, index) => (
              <li key={step.name} className="flex gap-4 border-t border-primary/20 pt-4 first:border-t-0 first:pt-0 md:block md:border-l md:border-t-0 md:border-primary/25 md:px-8 md:pt-0 md:first:border-l-0 md:first:pl-0">
                <span aria-hidden="true" className="text-3xl font-extrabold leading-none text-primary/80 md:block md:text-5xl">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-lg font-extrabold md:mt-3 md:text-xl">{step.name}</h3>
                  <p className="mt-1 text-base text-foreground/75">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm font-semibold text-foreground/70">No complicated setup. No system access. No technical expertise required.</p>
        </div>
      </section>

      <section id="consultation" aria-labelledby="form-heading" className="relative scroll-mt-20 overflow-hidden bg-navy py-12 text-cloud md:py-20">
        <div className="mesh-hero pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-3xl px-5 lg:px-8">
          <p className="text-center text-sm font-bold uppercase tracking-widest text-electric">ELEVEX / Business Discovery</p>
          <h2 id="form-heading" className="mt-3 text-center text-3xl font-extrabold leading-tight md:text-5xl">
            A smarter business starts here.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-base text-cloud/85 md:text-lg">
            Tell us a little about how your business works. We'll recommend the right consultation options to uncover where time can be saved and work made simpler.
          </p>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-semibold text-cloud/85">
            {["About 1 minute", "Free to start", "No obligation"].map((point) => (
              <li key={point} className="flex items-center gap-1.5">
                <Check className="size-4 text-electric" strokeWidth={2.5} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          <ConsultationForm {...(needId ? { needArea: NEEDS[needId].area } : {})} />
          <p className="mt-4 text-center text-sm text-cloud/70">
            Private and secure by design. No logins, no system access, no private content needed. Deleted 30 days after delivery.
          </p>
        </div>
      </section>

      <section id="options" aria-labelledby="options-heading" className="scroll-mt-20 border-b bg-background py-10 md:py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-widest text-primary">The ELEVEX advantage</p>
          <h2 id="options-heading" className="mt-2 max-w-3xl text-2xl font-extrabold leading-tight md:text-4xl">
            We don't just show what's possible. We make it happen.
          </h2>
          <ol aria-label="Discover, consult, build" className="mt-6 grid gap-4 md:grid-cols-3 md:gap-0">
            {[
              { n: "Discover", d: "Understand your business, your needs and your challenges.", note: "Free · about 1 minute" },
              {
                n: "Consult",
                d: "Find the opportunities and what AI and automation can improve.",
                note: `${CONSULTATION_TIERS.snapshot.name} · ${CONSULTATION_TIERS.routine.name} · ${CONSULTATION_TIERS.deep.name}`,
              },
              { n: "Build", d: "We develop and set up the right solutions for your business.", note: "Your consultation fee is credited" },
            ].map((item, index) => (
              <li key={item.n} className="border-t border-primary/20 pt-4 first:border-t-0 first:pt-0 md:border-l md:border-t-0 md:border-primary/25 md:px-8 md:pt-0 md:first:border-l-0 md:first:pl-0">
                <p className="text-sm font-extrabold uppercase tracking-widest text-primary">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-1 text-xl font-extrabold md:text-2xl">{item.n}</h3>
                <p className="mt-1 text-base text-foreground/80">{item.d}</p>
                <p className="mt-2 text-sm font-semibold text-foreground/70">{item.note}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 max-w-3xl border-l-4 border-primary pl-5">
            <h3 className="text-xl font-extrabold md:text-2xl">Consultation fees become build credit.</h3>
            <p className="mt-2 text-base text-foreground/85 md:text-lg">
              Build with ELEVEX and your consultation fee is deducted from the cost of your solution, up to the full value of the build. No double paying. You'll get Quick Look and Working Week by email once you've answered the questions above, and Full Picture is available on quotation.
            </p>
            <Button asChild size="lg" className="mt-5 w-full sm:w-auto">
              <a href="#consultation">{CTA_LABEL}<ArrowRight className="ml-2 size-5" aria-hidden="true" /></a>
            </Button>
          </div>
        </div>
      </section>

      <section id="about" aria-label="The person behind ELEVEX" className="scroll-mt-20 border-b bg-secondary py-10 md:py-14">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 px-5 text-center sm:flex-row sm:items-start sm:gap-8 sm:text-left lg:px-8">
          <img src="/founder.webp" alt="Noah Price, Founder and Lead Developer of ELEVEX" width={800} height={1000} loading="lazy" className="size-28 shrink-0 rounded-full border-2 border-primary/40 object-cover object-top sm:size-36" />
          <figure>
            <p className="text-sm font-bold uppercase tracking-widest text-primary">The person behind ELEVEX</p>
            <blockquote className="mt-2 text-lg font-semibold leading-relaxed md:text-xl">
              “Technology should make life easier, not more complicated. I lead every ELEVEX project personally, from the first call to launch and beyond.”
            </blockquote>
            <figcaption className="mt-3 text-sm">
              <span className="font-extrabold">Noah Price</span>
              <span className="text-muted-foreground"> · Founder and Lead Developer, ELEVEX</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-20 bg-background py-10 md:py-16">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <h2 id="faq-heading" className="text-2xl font-extrabold leading-tight md:text-4xl">A few things worth knowing.</h2>
          <Accordion type="single" collapsible className="mt-5">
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
              <a href="#consultation">{CTA_LABEL}<ArrowRight className="ml-2 size-5" aria-hidden="true" /></a>
            </Button>
            <p className="mt-3 text-sm text-foreground/70">{CTA_NOTE}</p>
          </div>
        </div>
      </section>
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
const TOOLS = [
  "Excel",
  "Google Sheets or Drive",
  "Microsoft 365",
  "Gmail or Outlook",
  "WhatsApp",
  "QuickBooks or Xero",
  "A booking app",
  "Paper or notebook",
] as const;
const INDUSTRIES = ["Trades and construction", "Professional services", "Property", "Health and wellness", "Retail", "Hospitality", "Security and facilities", "Other"] as const;
const TEAM_SIZES = ["Just me", "2 to 5", "6 to 20", "More than 20"] as const;
const HOURS = ["Under 5 hours", "5 to 15 hours", "15 to 30 hours", "More than 30 hours"] as const;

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

const STAGES = [
  { label: "Daily tasks", title: "What keeps you busy?" },
  { label: "Your business", title: "About your business" },
  { label: "Final details", title: "Where should we send your options?" },
] as const;

/** Picks the plan to highlight in the email. Hours lost matters most, a bigger team nudges it up. */
function recommendTier(values: FormValues): TierId {
  let score = HOURS.indexOf(values.hoursLost as (typeof HOURS)[number]);
  if (score < 0) score = 1;
  const teamBump = values.teamSize === "6 to 20" || values.teamSize === "More than 20" ? 1 : 0;
  const areaBump = values.areas.length >= 4 ? 1 : 0;
  const total = score + teamBump + areaBump;
  if (total <= 1) return "snapshot";
  return "routine";
}

function Chip({ label, selected, onToggle }: { label: string; selected: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
        selected ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:border-primary/50"
      }`}
    >
      {selected && <Check className="size-4" strokeWidth={3} aria-hidden="true" />}
      {label}
    </button>
  );
}

function AreaCard({ label, icon: Icon, selected, onToggle }: { label: string; icon: (typeof AREA_ICONS)[number]; selected: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={`flex min-h-14 items-center gap-3 rounded-xl border px-3 py-3 text-left text-sm font-semibold transition-colors ${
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
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [showWebsite, setShowWebsite] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const topRef = useRef<HTMLDivElement>(null);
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

  function toggleIn(field: "areas" | "tools", item: string) {
    const list = values[field];
    updateField(field, list.includes(item) ? list.filter((a) => a !== item) : [...list, item]);
  }

  function pick(field: "industry" | "teamSize" | "hoursLost", item: string) {
    updateField(field, values[field] === item ? "" : item);
  }

  function validate(forStep: number): FormErrors {
    const next: FormErrors = {};
    if (forStep === 0 && values.areas.length === 0) next.areas = "Tap at least one.";
    if (forStep === 2) {
      const email = values.email.trim();
      const website = values.website.trim();
      if (!values.name.trim()) next.name = "Enter your name.";
      if (!email) next.email = "Enter your email address.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
      if (website) {
        try {
          const url = new URL(website);
          if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Unsupported protocol");
        } catch {
          next.website = "Enter a full website address, including https://";
        }
      }
    }
    return next;
  }

  function goNext() {
    const found = validate(step);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    trackDiscoveryStep(step + 2);
    setStep((current) => current + 1);
    topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function goBack() {
    setErrors({});
    setStep((current) => Math.max(0, current - 1));
    topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  async function handleSubmit(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const found = validate(2);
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
      console.error("ELEVEX consultation submission failed", error);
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
        className="mt-6 scroll-mt-24 rounded-2xl border border-primary/25 bg-card p-6 md:p-8"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Check className="size-6" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <h3 id="confirmation-heading" className="mt-4 text-2xl font-extrabold">Thank you. Your consultation is being tailored to you.</h3>
        <p className="mt-3 text-lg text-foreground/85">We've sent your options, and exactly how it all works, to <span className="font-bold">{values.email.trim()}</span>. Choose one with a single click.</p>
        <p className="mt-3 text-sm text-foreground/75">We read every request personally before anything is invoiced, so your invoice comes from us by hand, not an automated system.</p>
        <p className="mt-3 text-sm text-muted-foreground">It comes from ELEVEX. Can't find it? Check your spam or promotions folder.</p>
        <button
          type="button"
          onClick={() => { setSent(false); setStep(2); }}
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
  const last = step === STAGES.length - 1;
  const legend = "text-sm font-bold";

  return (
    <form onSubmit={handleSubmit} noValidate ref={topRef as React.RefObject<HTMLFormElement & HTMLDivElement>} className="relative mx-auto mt-7 max-w-[720px] scroll-mt-24 rounded-2xl bg-card p-5 text-card-foreground shadow-2xl shadow-black/40 md:p-8">
      <ol aria-label={`Step ${step + 1} of ${STAGES.length}`} className="grid grid-cols-3 gap-2">
        {STAGES.map((stage, index) => (
          <li key={stage.label} aria-current={index === step ? "step" : undefined}>
            <div className={`h-1.5 w-full rounded-full transition-colors ${index <= step ? "bg-primary" : "bg-secondary"}`} aria-hidden="true" />
            <p className={`mt-2 text-xs font-bold sm:text-sm ${index === step ? "text-primary" : "text-muted-foreground"}`}>{index + 1}. {stage.label}</p>
          </li>
        ))}
      </ol>
      <h3 className="mt-5 text-xl font-extrabold md:text-2xl">{STAGES[step]?.title}</h3>

      <div className="mt-5 grid gap-6">
        {step === 0 && (
          <>
            <fieldset aria-describedby={errors.areas ? "areas-error" : undefined}>
              <legend className={legend}>Select all the tasks that regularly take up your time.</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {AREAS.map((area, index) => (
                  <AreaCard key={area} label={area} icon={AREA_ICONS[index] ?? FileText} selected={values.areas.includes(area)} onToggle={() => toggleIn("areas", area)} />
                ))}
              </div>
              {errors.areas && <p id="areas-error" className={errorClassName}>{errors.areas}</p>}
            </fieldset>
            <fieldset>
              <legend className={legend}>Which tools do you currently use? <span className="font-normal text-muted-foreground">Optional. No technical knowledge needed.</span></legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {TOOLS.map((tool) => (
                  <Chip key={tool} label={tool} selected={values.tools.includes(tool)} onToggle={() => toggleIn("tools", tool)} />
                ))}
              </div>
              <label htmlFor="notes" className="mt-4 block text-sm font-bold">Anything else we should know? <span className="font-normal text-muted-foreground">(optional)</span></label>
              <Input
                id="notes"
                placeholder="Other tools or daily frustrations"
                value={values.notes}
                onChange={(event) => updateField("notes", event.target.value)}
                maxLength={300}
                className={fieldClassName}
              />
            </fieldset>
          </>
        )}

        {step === 1 && (
          <>
            <p className="text-sm text-muted-foreground">All optional. Tap what fits, or skip ahead.</p>
            <fieldset>
              <legend className={legend}>Type of business</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {INDUSTRIES.map((item) => (
                  <Chip key={item} label={item} selected={values.industry === item} onToggle={() => pick("industry", item)} />
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className={legend}>How many people work in your business?</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {TEAM_SIZES.map((item) => (
                  <Chip key={item} label={item} selected={values.teamSize === item} onToggle={() => pick("teamSize", item)} />
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className={legend}>Hours a week on repetitive tasks?</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {HOURS.map((item) => (
                  <Chip key={item} label={item} selected={values.hoursLost === item} onToggle={() => pick("hoursLost", item)} />
                ))}
              </div>
            </fieldset>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <label htmlFor="name" className={legend}>Name</label>
              <Input
                id="name"
                autoComplete="name"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
                className={fieldClassName}
              />
              {errors.name && <p className={errorClassName}>{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="email" className={legend}>Email</label>
              <Input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                className={fieldClassName}
              />
              <p className="mt-2 text-sm text-muted-foreground">We'll email your options here.</p>
              {errors.email && <p className={errorClassName}>{errors.email}</p>}
            </div>
            {showWebsite ? (
              <div>
                <label htmlFor="website" className={legend}>Website <span className="font-normal text-muted-foreground">(optional)</span></label>
                <Input
                  id="website"
                  type="url"
                  inputMode="url"
                  autoComplete="url"
                  placeholder="https://"
                  value={values.website}
                  onChange={(event) => updateField("website", event.target.value)}
                  aria-invalid={Boolean(errors.website)}
                  className={fieldClassName}
                />
                {errors.website && <p className={errorClassName}>{errors.website}</p>}
              </div>
            ) : (
              <button type="button" onClick={() => setShowWebsite(true)} className="justify-self-start text-sm font-semibold text-primary underline-offset-4 hover:underline">
                + Add your website (optional)
              </button>
            )}
            <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
              <label htmlFor="hp-ref">Leave this field empty</label>
              <input id="hp-ref" name="hp-ref" type="text" tabIndex={-1} autoComplete="off" data-lpignore="true" data-form-type="other" />
            </div>
          </>
        )}
      </div>

      {last && <p className="mt-4 rounded-xl bg-primary/10 p-3 text-sm font-semibold">Good to know: if you build with ELEVEX, your consultation fee is credited towards your build.</p>}
      {submitError && <p role="alert" className="mt-5 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm font-semibold text-destructive">{submitError}</p>}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {step > 0 && (
          <Button type="button" variant="ghost" size="lg" onClick={goBack}>Back</Button>
        )}
        {last ? (
          <Button key="send" type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
            {submitting ? "Sending…" : "Send your options"}
          </Button>
        ) : (
          <Button key="next" type="button" size="lg" onClick={goNext} className="w-full sm:w-auto">Continue</Button>
        )}
      </div>
    </form>
  );
}
