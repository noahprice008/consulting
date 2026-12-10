import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Eye, FileText, Wrench } from "lucide-react";
import { DarkSurface } from "@/components/page-blocks";
import { LogoLockup } from "@/components/elevex-logo";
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

function AutomationConsultationPage() {
  return (
    <main id="top" className="overflow-hidden">
      <DarkSurface>
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 lg:px-8">
          <header className="pt-7 md:pt-8">
            <a
              href="https://elevex.digital"
              aria-label="ELEVEX home"
              className="inline-flex rounded-md transition-opacity hover:opacity-90"
            >
              <LogoLockup />
            </a>
          </header>
          <div className="max-w-4xl pb-16 pt-14 lg:pb-24 lg:pt-20">
            <p className="mb-4 text-sm font-bold text-electric">ELEVEX CONSULTING</p>
            <h1 className="text-4xl font-extrabold leading-[1.07] md:text-5xl lg:text-6xl">
              Want to bring AI and automation into your business, but don't know where to start?
            </h1>
            <p className="mt-5 text-lg font-semibold text-cloud md:text-xl">
              Better Systems. Smarter Work. More Time.
            </p>
          </div>
        </div>
      </DarkSurface>

      <section aria-labelledby="answer-heading" className="border-b bg-secondary py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h2 id="answer-heading" className="text-3xl font-extrabold leading-tight md:text-4xl">
            The problem. Our answer.
          </h2>
          <p className="mt-5 max-w-3xl text-lg text-muted-foreground">
            Most businesses know what AI and automation can do. Few know exactly where they fit into their own operations. That's where ELEVEX comes in. We take a close look at how your business runs: your daily tasks, workflows, tools and where your time is being lost. Then we show you what can be simplified, improved or automated, with a clear, practical roadmap. No unnecessary technology. No complicated jargon.
          </p>
          <ol aria-label="How it works" className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { name: "Observe", description: "we look at how your business actually runs", icon: Eye },
              { name: "Report", description: "you get a clear picture of where time is lost and what can be automated", icon: FileText },
              { name: "Build", description: "we can build the solution for you", icon: Wrench },
            ].map(({ name, description, icon: Icon }) => (
              <li key={name} className="flex items-start gap-3 rounded-2xl border bg-card p-5 text-sm">
                <span className="flex size-8 shrink-0 items-center justify-center rounded border border-primary/25 bg-primary/5 text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <p className="text-muted-foreground">
                  <strong className="font-extrabold text-foreground">{name}:</strong> {description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="tiers-heading" className="bg-background py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h2 id="tiers-heading" className="text-3xl font-extrabold leading-tight md:text-5xl">
            The three tiers
          </h2>
          <p className="mt-4 max-w-2xl text-base text-muted-foreground">
            Answer a few quick questions about your business and we will show you the right tier and its price.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-3 md:items-stretch">
            {Object.values(CONSULTATION_TIERS).map((tier) => (
              <article
                key={tier.name}
                className={`relative flex flex-col rounded-2xl border p-7 md:p-8 ${
                  tier.popular
                    ? "border-primary bg-background shadow-[0_24px_60px_-30px_color-mix(in_oklab,var(--primary)_55%,transparent)]"
                    : "bg-card"
                }`}
              >
                {tier.popular && (
                  <span className="absolute -top-3 left-7 rounded-full bg-electric px-3 py-1 text-xs font-extrabold text-navy">
                    Most popular
                  </span>
                )}
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-2xl font-extrabold">{tier.name}</h3>
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-foreground">
                    {tier.duration}
                  </span>
                </div>
                <p className="mt-5 text-sm font-semibold text-foreground">{tier.description}</p>
                <ul className="mt-6 space-y-4 border-t pt-6 text-sm">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex gap-3">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded border border-primary/25 bg-primary/5 text-primary">
                        <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
                      </span>
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <h3 className="mt-8 text-center text-xl font-extrabold leading-tight md:text-2xl">
            We don't just show what's possible. We make it happen.
          </h3>
          <p className="mt-3 text-center text-sm font-semibold text-muted-foreground">
            Your consultation fee is deducted from your build fee if you go ahead and build with us, up to the full amount of the build fee.
          </p>
        </div>
      </section>

      <section aria-labelledby="form-heading" className="border-y bg-secondary py-16 md:py-24">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <h2 id="form-heading" className="text-3xl font-extrabold leading-tight md:text-5xl">
            Tell us about your business
          </h2>
          <p className="mt-4 text-sm text-muted-foreground">
            We only observe work patterns, not private content, and you stay in control of what is shared.
          </p>
          <ConsultationForm />
        </div>
      </section>

      <section aria-labelledby="about-heading" className="bg-background py-16 md:py-20">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <h2 id="about-heading" className="text-3xl font-extrabold leading-tight md:text-4xl">
            About ELEVEX
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            ELEVEX designs and builds apps, websites and automation for businesses. We help you work smarter by turning the repetitive parts of your day into simple, reliable systems.
          </p>
        </div>
      </section>

      <footer className="bg-navy py-8 text-cloud">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 text-sm sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <a href="https://elevex.digital" className="w-fit font-semibold text-electric underline-offset-4 hover:underline">
            ELEVEX builds apps, websites and automation for your business. Visit elevex.digital
          </a>
          <p className="text-cloud/60">© {new Date().getFullYear()} ELEVEX. All rights reserved.</p>
        </div>
      </footer>
    </main>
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

const STEP_TITLES = ["What takes your time?", "About your business", "Your tools and hours", "Where should we send it?"] as const;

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
      tier: tier.name,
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
          <p className="mt-4 text-sm font-semibold">Your consultation fee is deducted from your build fee if you go ahead and build with us, up to the full amount of the build fee.</p>
        </div>
        <p className="mt-5 text-muted-foreground">We have emailed this to {values.email.trim()}. Reply to that email if you would like a shorter or longer tier, and we will be in touch within 24 hours.</p>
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
            <legend className="text-sm font-bold">Choose everything that applies</legend>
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
          <Button type="button" size="lg" onClick={goNext} className="w-full sm:w-auto">Continue</Button>
        )}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">About a minute. No payment details.</p>
    </div>
  );
}
