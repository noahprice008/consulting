import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { DarkSurface } from "@/components/page-blocks";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CONSULTATION_TIERS } from "@/lib/pricing";
import { useLocalizedPrice } from "@/hooks/use-currency";

export const WEBHOOK_URL = "https://n8n.elevex.digital/webhook/consult-intake";

const title = "AI & Automation Consultation | ELEVEX";
const pageDescription = "Find where AI and automation can save your business time with a 1-day, 1-week or 1-month ELEVEX consultation.";
const pageUrl = "https://consult.elevex.digital/";

export const Route = createFileRoute("/")({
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

const STEPS = [
  { name: "We Observe", description: "We watch how your business really runs: your daily tasks, tools and where the hours go." },
  { name: "We Identify", description: "We show you what can be simplified, improved or automated." },
  { name: "We Deliver", description: "We build, implement and set up the right solutions for your business." },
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
        <a href="#consultation" tabIndex={show ? 0 : -1}>Get Started</a>
      </Button>
    </div>
  );
}

function AutomationConsultationPage() {
  return (
    <>
    <SiteHeader />
    <main id="top" className="overflow-hidden">
      <DarkSurface>
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 lg:px-8">
          <div className="h-[4.5rem]" aria-hidden="true" />
          <div id="hero" className="max-w-4xl pb-16 pt-14 lg:pb-24 lg:pt-20">
            <p className="mb-4 text-sm font-bold text-electric">ELEVEX CONSULTING</p>
            <h1 className="text-4xl font-extrabold leading-[1.07] md:text-5xl lg:text-6xl">
              You could be saving hours every week without even knowing it.
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-cloud/85 md:text-xl">
              Most businesses don't know what AI and automation can do for them. We find where you're losing time, then build and set up the fix for you.
            </p>
            <p className="mt-8 text-xl font-extrabold text-cloud md:text-2xl">
              <span className="inline-block">Less Work.</span> <span className="inline-block">More Time.</span> <span className="inline-block">Peace of Mind.</span>
            </p>
            <div className="mt-8">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <a href="#consultation">Get Started</a>
              </Button>
              <p className="mt-3 text-sm text-cloud/70">A few quick questions. About a minute. No payment details.</p>
            </div>
          </div>
        </div>
      </DarkSurface>

      <section id="how" aria-labelledby="answer-heading" className="scroll-mt-20 border-b bg-secondary py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h2 id="answer-heading" className="max-w-3xl text-3xl font-extrabold leading-tight md:text-4xl">
            You don't need to understand AI. That's our job.
          </h2>
          <div className="mt-5 max-w-3xl space-y-3 text-lg text-foreground/80">
            <p>Most small business owners don't realise how much of their daily work could be simplified or automated with today's technology.</p>
            <p>We watch how your business really runs, show you where the time goes and, most importantly, build and set up the fix for you.</p>
            <p className="font-semibold text-foreground">No technical knowledge needed. No unnecessary complexity.</p>
          </div>
          <p className="mt-12 text-sm font-extrabold uppercase tracking-widest text-primary">From first look to working solution</p>
          <ol aria-label="How it works" className="mt-5 grid gap-6 md:grid-cols-3 md:gap-0">
            {STEPS.map((step, index) => (
              <li key={step.name} className="border-t border-primary/20 pt-6 first:border-t-0 first:pt-0 md:border-l md:border-t-0 md:border-primary/25 md:px-8 md:pt-0 md:first:border-l-0 md:first:pl-0">
                <span aria-hidden="true" className="block text-5xl font-extrabold leading-none text-primary/80">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-xl font-extrabold">{step.name}</h3>
                <p className="mt-2 text-base text-foreground/75">{step.description}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-base font-semibold text-foreground/80">From identifying the problem to delivering the solution.</p>
        </div>
      </section>

      <section id="options" aria-labelledby="options-heading" className="scroll-mt-20 bg-background py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h2 id="options-heading" className="max-w-3xl text-3xl font-extrabold leading-tight md:text-4xl">
            Every business is different. So is our approach.
          </h2>
          <p className="mt-4 max-w-2xl text-lg text-foreground/80">
            From a quick assessment to a complete business review, we'll help you find the right starting point. We watch how your work really runs, then show you where the time goes.
          </p>
          <ul className="mt-10 grid gap-6 md:grid-cols-3 md:gap-0">
            {Object.values(CONSULTATION_TIERS).map((option) => (
              <li key={option.name} className="border-t border-primary/20 pt-6 first:border-t-0 first:pt-0 md:border-l md:border-t-0 md:border-primary/25 md:px-8 md:pt-0 md:first:border-l-0 md:first:pl-0">
                <p className="text-sm font-extrabold uppercase tracking-widest text-primary">{option.duration}</p>
                <h3 className="mt-2 text-2xl font-extrabold">{option.name}</h3>
                <p className="mt-2 text-base text-foreground/75">{option.description}</p>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-lg font-bold text-foreground">Build with us and your fee is credited towards it.</p>
          <p className="mt-1 text-base text-foreground/75">Not sure which is right for you? The questions below will recommend one.</p>
        </div>
      </section>

      <section aria-labelledby="credit-heading" className="relative overflow-hidden border-y border-electric/25 bg-navy py-14 text-cloud md:py-20">
        <div className="mesh-hero pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-4xl px-5 lg:px-8">
          <p className="text-sm font-extrabold uppercase tracking-widest text-electric">From consultation to implementation</p>
          <h2 id="credit-heading" className="mt-3 text-3xl font-extrabold leading-tight md:text-4xl">
            We don't just show what's possible. We make it happen.
          </h2>
          <p className="mt-4 text-lg text-cloud/85">
            We can build, implement and set up the solutions for your business, so you don't have to.
          </p>
          <div className="mt-8 border-l-4 border-electric pl-5 md:pl-6">
            <h3 className="text-2xl font-extrabold md:text-3xl">Your consultation fee goes towards your solution.</h3>
            <p className="mt-3 text-lg text-cloud/85">
              Choose ELEVEX to build your solution and we'll credit your consultation fee towards the cost of the build, up to its full value.
            </p>
            <p className="mt-3 text-lg font-bold text-electric">No double paying. Just a clear path forward.</p>
          </div>
        </div>
      </section>

      <section id="consultation" aria-labelledby="form-heading" className="scroll-mt-20 border-y bg-secondary py-14 md:py-20">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <h2 id="form-heading" className="text-3xl font-extrabold leading-tight md:text-5xl">
            Let's find out how much time you could save.
          </h2>
          <p className="mt-4 text-lg text-foreground/80">
            Answer a few simple questions and we'll recommend the right consultation for your business, along with its price.
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-foreground/80">
            {["About 1 minute", "No payment required", "No obligation"].map((point) => (
              <li key={point} className="flex items-center gap-1.5">
                <Check className="size-4 text-primary" strokeWidth={2.5} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          <ConsultationForm />
          <p className="mt-4 text-sm text-foreground/70">
            We observe how you work, not your private content. You stay in control of what's shared.
          </p>
        </div>
      </section>

      <section aria-labelledby="about-heading" className="bg-background py-14 pb-28 md:py-20 md:pb-20">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <h2 id="about-heading" className="text-3xl font-extrabold leading-tight md:text-4xl">
            About ELEVEX
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            ELEVEX designs and builds apps, websites and automation for businesses. We help you work smarter by turning the repetitive parts of your day into simple, reliable systems.
          </p>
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
  "Something else",
] as const;
const TEAM_SIZES = ["Just me", "2 to 5 people", "6 to 20 people", "More than 20"] as const;
const HOURS = ["Under 5 hours", "5 to 15 hours", "15 to 30 hours", "More than 30 hours"] as const;

type FormValues = {
  areas: string[];
  industry: string;
  teamSize: string;
  businessDescription: string;
  tools: string;
  hoursLost: string;
  name: string;
  email: string;
  website: string;
};
type FormErrors = Partial<Record<keyof FormValues, string>>;

const initialValues: FormValues = {
  areas: [],
  industry: "",
  teamSize: "",
  businessDescription: "",
  tools: "",
  hoursLost: "",
  name: "",
  email: "",
  website: "",
};

const STEP_TITLES = ["What takes up most of your working day?", "About your business", "Your tools and hours", "Where should we send it?"] as const;

/** Picks the tier that fits the answers. Hours lost matters most, a bigger team nudges it up. */
function recommendTier(values: FormValues): TierId {
  let score = HOURS.indexOf(values.hoursLost as (typeof HOURS)[number]);
  if (score < 0) score = 1;
  const teamBump = values.teamSize === "6 to 20 people" || values.teamSize === "More than 20" ? 1 : 0;
  const areaBump = values.areas.length >= 4 ? 1 : 0;
  const total = score + teamBump + areaBump;
  if (total <= 1) return "snapshot";
  if (total <= 3) return "routine";
  return "deep";
}

function ConsultationForm() {
  const { money, currency } = useLocalizedPrice();
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [recommended, setRecommended] = useState<TierId | null>(null);
  const [submitError, setSubmitError] = useState("");
  const topRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (recommended) {
      successRef.current?.focus({ preventScroll: true });
      successRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [recommended]);

  function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
    setSubmitError("");
  }

  function toggleArea(area: string) {
    updateField("areas", values.areas.includes(area) ? values.areas.filter((a) => a !== area) : [...values.areas, area]);
  }

  function validate(forStep: number): FormErrors {
    const next: FormErrors = {};
    if (forStep === 0 && values.areas.length === 0) next.areas = "Choose at least one.";
    if (forStep === 1) {
      if (!values.industry.trim()) next.industry = "Enter your industry or type of business.";
      if (!values.teamSize) next.teamSize = "Choose your team size.";
      if (!values.businessDescription.trim()) next.businessDescription = "Tell us a little about your business.";
    }
    if (forStep === 2 && !values.hoursLost) next.hoursLost = "Choose the closest answer.";
    if (forStep === 3) {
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
    setStep((current) => current + 1);
    topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function goBack() {
    setErrors({});
    setStep((current) => Math.max(0, current - 1));
    topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  async function handleSubmit() {
    const found = validate(3);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const tierId = recommendTier(values);
    const tier = CONSULTATION_TIERS[tierId];
    const payload = {
      name: values.name.trim(),
      industry: values.industry.trim(),
      description: values.businessDescription.trim(),
      email: values.email.trim(),
      website: values.website.trim(),
      tier: tier.intakeName,
      tierLabel: tier.name,
      areas: values.areas.join(", "),
      teamSize: values.teamSize,
      tools: values.tools.trim(),
      hoursLost: values.hoursLost,
      tierDuration: tier.duration,
      priceUsd: tier.price.usd,
      priceGbp: tier.price.gbp,
      currency,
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
      setRecommended(tierId);
    } catch (error) {
      console.error("ELEVEX consultation submission failed", error);
      setSubmitError("We couldn't send your answers. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (recommended) {
    const tier = CONSULTATION_TIERS[recommended];
    return (
      <div
        ref={successRef}
        role="status"
        aria-labelledby="confirmation-heading"
        tabIndex={-1}
        className="mt-8 scroll-mt-6 rounded-2xl border border-primary/25 bg-card p-8"
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Check className="size-6" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <h3 id="confirmation-heading" className="mt-4 text-xl font-extrabold">Thank you. Here is what fits you best.</h3>
        <div className="mt-5 rounded-2xl border-2 border-primary/30 bg-primary/[0.04] p-6">
          <p className="text-sm font-extrabold uppercase tracking-widest text-primary">Recommended for you</p>
          <p className="mt-2 text-2xl font-extrabold">{tier.name} <span className="text-base font-bold text-muted-foreground">· {tier.duration}</span></p>
          <p className="mt-3 text-4xl font-extrabold tracking-tight">{money(tier.price)}</p>
          <p className="mt-2 text-sm text-muted-foreground">{tier.description}</p>
          <ul className="mt-4 space-y-2 text-sm">
            {tier.features.map((feature) => (
              <li key={feature} className="flex gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />
                <span className="text-muted-foreground">{feature}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm font-semibold">Your consultation fee is credited towards your build if you go ahead and build with us, up to the full value of the build.</p>
        </div>
        <p className="mt-5 text-muted-foreground">We have emailed this to {values.email.trim()}. Reply to that email if you would like a shorter or longer consultation, and we will be in touch within 24 hours.</p>
        <p className="mt-3 text-sm text-muted-foreground">Can't find our email? Check your spam or promotions folder.</p>
        <a href="#top" className="mt-6 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline">Back to the top</a>
      </div>
    );
  }

  const fieldClassName = "mt-2 h-12 rounded-xl bg-card px-4 text-base";
  const errorClassName = "mt-2 text-sm font-semibold text-destructive";
  const choiceClassName = (selected: boolean) =>
    `flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition-colors ${
      selected ? "border-primary bg-primary/5" : "bg-background hover:border-primary/40"
    }`;
  const last = step === STEP_TITLES.length - 1;

  return (
    <div ref={topRef} className="mt-8 scroll-mt-6 rounded-2xl border bg-card p-6 md:p-8">
      <p className="text-sm font-bold text-primary">Step {step + 1} of {STEP_TITLES.length}</p>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary" aria-hidden="true">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${((step + 1) / STEP_TITLES.length) * 100}%` }} />
      </div>
      <h3 className="mt-5 text-2xl font-extrabold">{STEP_TITLES[step]}</h3>

      <div className="mt-6 grid gap-5">
        {step === 0 && (
          <fieldset aria-describedby={errors.areas ? "areas-error" : undefined}>
            <legend className="text-sm font-bold">Select all that apply.</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {AREAS.map((area) => (
                <label key={area} className={choiceClassName(values.areas.includes(area))}>
                  <input
                    type="checkbox"
                    checked={values.areas.includes(area)}
                    onChange={() => toggleArea(area)}
                    className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]"
                  />
                  <span className="font-semibold">{area}</span>
                </label>
              ))}
            </div>
            {errors.areas && <p id="areas-error" className={errorClassName}>{errors.areas}</p>}
          </fieldset>
        )}

        {step === 1 && (
          <>
            <div>
              <label htmlFor="industry" className="text-sm font-bold">Industry / type of business</label>
              <Input
                id="industry"
                autoComplete="organization-title"
                value={values.industry}
                onChange={(event) => updateField("industry", event.target.value)}
                aria-invalid={Boolean(errors.industry)}
                className={fieldClassName}
              />
              {errors.industry && <p className={errorClassName}>{errors.industry}</p>}
            </div>
            <fieldset>
              <legend className="text-sm font-bold">How many people work in your business?</legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {TEAM_SIZES.map((size) => (
                  <label key={size} className={choiceClassName(values.teamSize === size)}>
                    <input
                      type="radio"
                      name="teamSize"
                      checked={values.teamSize === size}
                      onChange={() => updateField("teamSize", size)}
                      className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]"
                    />
                    <span className="font-semibold">{size}</span>
                  </label>
                ))}
              </div>
              {errors.teamSize && <p className={errorClassName}>{errors.teamSize}</p>}
            </fieldset>
            <div>
              <label htmlFor="businessDescription" className="text-sm font-bold">Short description of your business</label>
              <Textarea
                id="businessDescription"
                rows={4}
                value={values.businessDescription}
                onChange={(event) => updateField("businessDescription", event.target.value)}
                aria-invalid={Boolean(errors.businessDescription)}
                className="mt-2 min-h-28 rounded-xl bg-card px-4 py-3 text-base"
              />
              {errors.businessDescription && <p className={errorClassName}>{errors.businessDescription}</p>}
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <fieldset>
              <legend className="text-sm font-bold">Roughly how many hours a week go on repetitive tasks?</legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {HOURS.map((hours) => (
                  <label key={hours} className={choiceClassName(values.hoursLost === hours)}>
                    <input
                      type="radio"
                      name="hoursLost"
                      checked={values.hoursLost === hours}
                      onChange={() => updateField("hoursLost", hours)}
                      className="mt-0.5 size-4 shrink-0 accent-[var(--primary)]"
                    />
                    <span className="font-semibold">{hours}</span>
                  </label>
                ))}
              </div>
              {errors.hoursLost && <p className={errorClassName}>{errors.hoursLost}</p>}
            </fieldset>
            <div>
              <label htmlFor="tools" className="text-sm font-bold">Tools and software you use today <span className="font-normal text-muted-foreground">(optional)</span></label>
              <Textarea
                id="tools"
                rows={3}
                placeholder="For example: Excel, WhatsApp, Xero, a booking app"
                value={values.tools}
                onChange={(event) => updateField("tools", event.target.value)}
                className="mt-2 min-h-24 rounded-xl bg-card px-4 py-3 text-base"
              />
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <label htmlFor="name" className="text-sm font-bold">Name</label>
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
              <label htmlFor="email" className="text-sm font-bold">Email</label>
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
              <p className="mt-2 text-sm text-muted-foreground">Your price appears on screen next, and we email it to this address.</p>
              {errors.email && <p className={errorClassName}>{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="website" className="text-sm font-bold">Website <span className="font-normal text-muted-foreground">(optional)</span></label>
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
          </>
        )}
      </div>

      {submitError && <p role="alert" className="mt-5 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm font-semibold text-destructive">{submitError}</p>}
      <div className="mt-7 flex flex-wrap items-center gap-3">
        {step > 0 && (
          <Button type="button" variant="ghost" size="lg" onClick={goBack}>Back</Button>
        )}
        {last ? (
          <Button type="button" size="lg" disabled={submitting} onClick={handleSubmit} className="w-full sm:w-auto">
            {submitting ? "Sending…" : "See your price"}
          </Button>
        ) : (
          <Button type="button" size="lg" onClick={goNext} className="w-full sm:w-auto">Next question</Button>
        )}
      </div>
    </div>
  );
}
