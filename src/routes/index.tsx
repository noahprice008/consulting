import { trackLead } from "@/lib/tracking";
import { mainLink } from "@/lib/site-links";
import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { DarkSurface } from "@/components/page-blocks";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CONSULTATION_TIERS } from "@/lib/pricing";
import { useLocalizedPrice } from "@/hooks/use-currency";

export const WEBHOOK_URL = "https://n8n.elevex.digital/webhook/consult-intake";

const title = "AI & Automation Consultation | ELEVEX";
const pageDescription = "Find where AI and automation can save your business time with a 1-day or 1-week ELEVEX consultation. A 1-month version is available on quotation.";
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
  { name: "You Tell Us", description: "A few taps, then a 3-minute check-in each day. No logins, no system access." },
  { name: "We Identify", description: "We show you what can be simplified or automated." },
  { name: "We Deliver", description: "We build and set up the fix for you." },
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
          <div id="hero" className="max-w-4xl pb-12 pt-10 lg:pb-20 lg:pt-16">
            <p className="mb-3 text-sm font-bold text-electric">ELEVEX CONSULTING</p>
            <h1 className="text-4xl font-extrabold leading-[1.07] md:text-5xl lg:text-6xl">
              You could be saving hours every week without even knowing it.
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-cloud/85 md:text-xl">
              Most businesses don't know what AI and automation can do for them. We find where you're losing time, then build and set up the fix for you.
            </p>
            <p className="mt-6 text-xl font-extrabold text-cloud md:text-2xl">
              <span className="inline-block">Less Work.</span> <span className="inline-block">More Time.</span> <span className="inline-block">Peace of Mind.</span>
            </p>
            <div className="mt-6">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <a href="#consultation">Get Started</a>
              </Button>
              <p className="mt-3 text-sm text-cloud/70">A few taps. About a minute. No payment details.</p>
            </div>
          </div>
        </div>
      </DarkSurface>

      <section id="how" aria-labelledby="answer-heading" className="scroll-mt-20 border-b bg-secondary py-10 md:py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <h2 id="answer-heading" className="max-w-3xl text-2xl font-extrabold leading-tight md:text-4xl">
            You don't need to understand AI. That's our job.
          </h2>
          <p className="mt-3 max-w-3xl text-base text-foreground/80 md:text-lg">
            We watch how your business really runs, show you where the time goes and build the fix. No technical knowledge needed.
          </p>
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
        </div>
      </section>

      <section id="consultation" aria-labelledby="form-heading" className="scroll-mt-20 border-b bg-background py-10 md:py-16">
        <div className="mx-auto max-w-3xl px-5 lg:px-8">
          <h2 id="form-heading" className="text-3xl font-extrabold leading-tight md:text-5xl">
            Let's find out how much time you could save.
          </h2>
          <p className="mt-3 text-base text-foreground/80 md:text-lg">
            Tap your answers and we'll email you our consultation options and prices.
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-foreground/80">
            {["About 1 minute", "No payment required", "No obligation"].map((point) => (
              <li key={point} className="flex items-center gap-1.5">
                <Check className="size-4 text-primary" strokeWidth={2.5} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          <ConsultationForm />
          <p className="mt-4 text-sm text-foreground/70">
            Built on our own tools. Safe by design: no logins, no system access, no private content. Deleted 30 days after delivery.
          </p>
        </div>
      </section>

      <section id="options" aria-labelledby="options-heading" className="relative scroll-mt-20 overflow-hidden bg-navy py-10 text-cloud md:py-16">
        <div className="mesh-hero pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 pb-6 lg:px-8 md:pb-10">
          <h2 id="options-heading" className="max-w-3xl text-2xl font-extrabold leading-tight md:text-4xl">
            Every business is different. So is our approach.
          </h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3 md:gap-0">
            {Object.values(CONSULTATION_TIERS).map((option) => (
              <li key={option.name} className="border-t border-cloud/15 pt-4 first:border-t-0 first:pt-0 md:border-l md:border-t-0 md:border-electric/30 md:px-8 md:pt-0 md:first:border-l-0 md:first:pl-0">
                <p className="text-sm font-extrabold uppercase tracking-widest text-electric">
                  {option.duration}
                  {!option.available && <span className="ml-2 rounded-full border border-electric/50 px-2 py-0.5 text-xs normal-case tracking-normal">On quotation</span>}
                </p>
                <h3 className="mt-1 text-xl font-extrabold md:text-2xl">{option.name}</h3>
                <p className="mt-1 text-base text-cloud/80">{option.description}</p>
                {option.available && (
                  <ul className="mt-3 space-y-1.5 text-sm text-cloud/80">
                    {option.features.slice(0, 4).map((feature) => (
                      <li key={feature} className="flex gap-2">
                        <Check className="mt-0.5 size-4 shrink-0 text-electric" strokeWidth={2.5} aria-hidden="true" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-cloud/70">You'll get Quick Look and Working Week, with prices, by email once you've answered the questions above. Want the 1-month Full Picture? Reply to that email and we'll quote you.</p>
        </div>
        <div className="relative z-10 mx-auto max-w-4xl px-5 lg:px-8">
          <div className="border-l-4 border-electric pl-5">
            <h3 className="text-xl font-extrabold md:text-2xl">Your consultation fee goes towards your solution.</h3>
            <p className="mt-2 text-base text-cloud/85 md:text-lg">
              Build with ELEVEX and we'll credit your consultation fee towards the cost of the build, up to its full value. No double paying.
            </p>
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
] as const;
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

const STEP_TITLES = ["What takes up most of your working day?", "About your business", "Where should we send your prices?"] as const;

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

function ConsultationForm() {
  const { currency } = useLocalizedPrice();
  const [values, setValues] = useState<FormValues>(initialValues);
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
    const honeypot = (event?.currentTarget.elements.namedItem("company") as HTMLInputElement | null)?.value ?? "";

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
        <h3 id="confirmation-heading" className="mt-4 text-2xl font-extrabold">Thank you. Please check your inbox.</h3>
        <p className="mt-3 text-lg text-foreground/85">We've sent your options, prices and how it all works to <span className="font-bold">{values.email.trim()}</span>.</p>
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
  const last = step === STEP_TITLES.length - 1;
  const legend = "text-sm font-bold";

  return (
    <form onSubmit={handleSubmit} noValidate ref={topRef as React.RefObject<HTMLFormElement & HTMLDivElement>} className="relative mt-6 scroll-mt-24 rounded-2xl border bg-card p-5 md:p-8">
      <p className="text-sm font-bold text-primary">Step {step + 1} of {STEP_TITLES.length}</p>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-secondary" aria-hidden="true">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${((step + 1) / STEP_TITLES.length) * 100}%` }} />
      </div>
      <h3 className="mt-4 text-xl font-extrabold md:text-2xl">{STEP_TITLES[step]}</h3>

      <div className="mt-5 grid gap-6">
        {step === 0 && (
          <>
            <fieldset aria-describedby={errors.areas ? "areas-error" : undefined}>
              <legend className={legend}>Tap all that apply.</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {AREAS.map((area) => (
                  <Chip key={area} label={area} selected={values.areas.includes(area)} onToggle={() => toggleIn("areas", area)} />
                ))}
              </div>
              {errors.areas && <p id="areas-error" className={errorClassName}>{errors.areas}</p>}
            </fieldset>
            <fieldset>
              <legend className={legend}>What do you use today? <span className="font-normal text-muted-foreground">Tap any, or skip. You don't have to choose.</span></legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {TOOLS.map((tool) => (
                  <Chip key={tool} label={tool} selected={values.tools.includes(tool)} onToggle={() => toggleIn("tools", tool)} />
                ))}
              </div>
              <label htmlFor="notes" className="mt-4 block text-sm font-bold">Something else? <span className="font-normal text-muted-foreground">(optional)</span></label>
              <Input
                id="notes"
                placeholder="Another tool, or anything you'd like us to know"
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
              <p className="mt-2 text-sm text-muted-foreground">We'll email your prices here.</p>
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
              <label htmlFor="company">Company</label>
              <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
            </div>
          </>
        )}
      </div>

      {submitError && <p role="alert" className="mt-5 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm font-semibold text-destructive">{submitError}</p>}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {step > 0 && (
          <Button type="button" variant="ghost" size="lg" onClick={goBack}>Back</Button>
        )}
        {last ? (
          <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto">
            {submitting ? "Sending…" : "Send your prices"}
          </Button>
        ) : (
          <Button type="button" size="lg" onClick={goNext} className="w-full sm:w-auto">Next</Button>
        )}
      </div>
    </form>
  );
}
