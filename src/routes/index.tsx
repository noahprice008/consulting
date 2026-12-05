import { useEffect, useRef, useState, type FormEvent } from "react";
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
const pageUrl = "https://elevex.digital/automation-consulting";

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

type TierId = keyof typeof CONSULTATION_TIERS;
type FormValues = {
  name: string;
  industry: string;
  businessDescription: string;
  email: string;
  website: string;
  tier: TierId | "";
};
type FormErrors = Partial<Record<keyof FormValues, string>>;

const initialValues: FormValues = {
  name: "",
  industry: "",
  businessDescription: "",
  email: "",
  website: "",
  tier: "",
};

const fieldOrder = ["name", "industry", "businessDescription", "email", "website", "tier"] as const;

function AutomationConsultationPage() {
  const { money } = useLocalizedPrice();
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
                <p className="mt-5 text-4xl font-extrabold tracking-tight">{money(tier.price)}</p>
                <p className="mt-3 text-sm text-muted-foreground">{tier.description}</p>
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
            Your consultation fee is credited toward building your app or automations with us.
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
            ELEVEX is a digital studio that builds apps, websites and automation for businesses. We help you work smarter by turning the repetitive parts of your day into simple, reliable systems.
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

function ConsultationForm() {
  const { money } = useLocalizedPrice();
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (submitted) {
      successRef.current?.focus({ preventScroll: true });
      successRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [submitted]);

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    const email = values.email.trim();
    const website = values.website.trim();
    const selectedTier = values.tier ? CONSULTATION_TIERS[values.tier] : null;

    if (!values.name.trim()) nextErrors.name = "Enter your name.";
    if (!values.industry.trim()) nextErrors.industry = "Enter your industry or type of business.";
    if (!values.businessDescription.trim()) {
      nextErrors.businessDescription = "Tell us about your business and what takes up your time.";
    }
    if (!email) nextErrors.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = "Enter a valid email address.";
    if (website) {
      try {
        const url = new URL(website);
        if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Unsupported protocol");
      } catch {
        nextErrors.website = "Enter a full website address, including https://";
      }
    }
    if (!selectedTier) nextErrors.tier = "Choose a consultation tier.";

    if (Object.keys(nextErrors).length > 0 || !selectedTier) {
      setErrors(nextErrors);
      const firstInvalid = fieldOrder.find((field) => nextErrors[field]);
      if (firstInvalid === "tier") document.querySelector<HTMLInputElement>('input[name="tier"]')?.focus();
      else if (firstInvalid) document.getElementById(firstInvalid)?.focus();
      return;
    }

    const payload = {
      name: values.name.trim(),
      industry: values.industry.trim(),
      description: values.businessDescription.trim(),
      email,
      website,
      tier: selectedTier.name,
    };

    setSubmitting(true);
    setSubmitError("");
    try {
      if (WEBHOOK_URL) {
        const response = await fetch(WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error(`Submission failed with status ${response.status}`);
      } else {
        console.info("ELEVEX consultation submission", payload);
      }
      setSubmitted(true);
    } catch (error) {
      console.error("ELEVEX consultation submission failed", error);
      setSubmitError("We couldn't send your form. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div
        ref={successRef}
        role="status"
        aria-labelledby="confirmation-heading"
        tabIndex={-1}
        className="mt-8 scroll-mt-6 rounded-2xl border border-primary/25 bg-card p-8 text-center"
      >
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Check className="size-6" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <h3 id="confirmation-heading" className="mt-4 text-xl font-extrabold">Thank you for submitting!</h3>
        <p className="mt-3 text-muted-foreground">Our team is reviewing your request. Check your inbox. We'll be in touch within 24 hours.</p>
        <p className="mt-4 text-sm text-muted-foreground">Can't find our email? Check your spam or promotions folder.</p>
        <a href="#top" className="mt-6 inline-block text-sm font-semibold text-primary underline-offset-4 hover:underline">Back to the homepage</a>
      </div>
    );
  }

  const fieldClassName = "mt-2 h-12 rounded-xl bg-card px-4 text-base";
  const errorClassName = "mt-2 text-sm font-semibold text-destructive";

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-8 rounded-2xl border bg-card p-6 md:p-8">
      <div className="grid gap-5">
        <div>
          <label htmlFor="name" className="text-sm font-bold">Name <span className="text-destructive" aria-hidden="true">*</span></label>
          <Input
            id="name"
            name="name"
            autoComplete="name"
            required
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            className={fieldClassName}
          />
          {errors.name && <p id="name-error" className={errorClassName}>{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="industry" className="text-sm font-bold">Industry / type of business <span className="text-destructive" aria-hidden="true">*</span></label>
          <Input
            id="industry"
            name="industry"
            autoComplete="organization-title"
            required
            value={values.industry}
            onChange={(event) => updateField("industry", event.target.value)}
            aria-invalid={Boolean(errors.industry)}
            aria-describedby={errors.industry ? "industry-error" : undefined}
            className={fieldClassName}
          />
          {errors.industry && <p id="industry-error" className={errorClassName}>{errors.industry}</p>}
        </div>

        <div>
          <label htmlFor="businessDescription" className="text-sm font-bold">Short description of your business and what takes up your time <span className="text-destructive" aria-hidden="true">*</span></label>
          <Textarea
            id="businessDescription"
            name="description"
            required
            rows={5}
            value={values.businessDescription}
            onChange={(event) => updateField("businessDescription", event.target.value)}
            aria-invalid={Boolean(errors.businessDescription)}
            aria-describedby={errors.businessDescription ? "businessDescription-error" : undefined}
            className="mt-2 min-h-32 rounded-xl bg-card px-4 py-3 text-base"
          />
          {errors.businessDescription && <p id="businessDescription-error" className={errorClassName}>{errors.businessDescription}</p>}
        </div>

        <div>
          <label htmlFor="email" className="text-sm font-bold">Email (required)</label>
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={values.email}
            onChange={(event) => updateField("email", event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-helper email-error" : "email-helper"}
            className={fieldClassName}
          />
          <p id="email-helper" className="mt-2 text-sm text-muted-foreground">We'll reply to this address.</p>
          {errors.email && <p id="email-error" className={errorClassName}>{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="website" className="text-sm font-bold">Website <span className="font-normal text-muted-foreground">(optional)</span></label>
          <Input
            id="website"
            name="website"
            type="url"
            inputMode="url"
            autoComplete="url"
            placeholder="https://"
            value={values.website}
            onChange={(event) => updateField("website", event.target.value)}
            aria-invalid={Boolean(errors.website)}
            aria-describedby={errors.website ? "website-error" : undefined}
            className={fieldClassName}
          />
          {errors.website && <p id="website-error" className={errorClassName}>{errors.website}</p>}
        </div>

        <fieldset aria-describedby={errors.tier ? "tier-error" : undefined}>
          <legend className="text-sm font-bold">Which tier are you interested in? <span className="text-destructive" aria-hidden="true">*</span></legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {Object.entries(CONSULTATION_TIERS).map(([id, tier]) => (
              <label
                key={id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition-colors ${
                  values.tier === id ? "border-primary bg-primary/5" : "bg-background hover:border-primary/40"
                }`}
              >
                <input
                  type="radio"
                  name="tier"
                  value={id}
                  required
                  checked={values.tier === id}
                  onChange={() => updateField("tier", id as TierId)}
                  className="mt-1 size-4 shrink-0 accent-[var(--primary)]"
                />
                <span>
                  <span className="block font-extrabold">{tier.name}</span>
                  <span className="mt-1 block text-muted-foreground">{tier.duration} · {money(tier.price)}</span>
                </span>
              </label>
            ))}
          </div>
          {errors.tier && <p id="tier-error" className={errorClassName}>{errors.tier}</p>}
        </fieldset>
      </div>

      {submitError && <p role="alert" className="mt-5 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm font-semibold text-destructive">{submitError}</p>}
      <Button type="submit" size="lg" disabled={submitting} className="mt-7 w-full sm:w-auto">
        {submitting ? "Sending your request…" : "Send your request"}
      </Button>
      <p className="mt-3 text-sm text-muted-foreground">Once you submit, we'll review your request and get back to you by email within 24 hours.</p>
    </form>
  );
}
