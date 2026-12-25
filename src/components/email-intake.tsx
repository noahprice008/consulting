import { useEffect, useRef, useState } from "react";
import { BarChart3, CalendarClock, Check, FileText, Receipt, Repeat, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocalizedPrice } from "@/hooks/use-currency";
import { PAYPAL_LIVE } from "@/lib/checkout";
import { CONSULTATION_TIERS } from "@/lib/pricing";
import { mainLink } from "@/lib/site-links";
import { getAttribution, trackDiscoveryStart, trackFunnel, trackLead } from "@/lib/tracking";

/** The email route: the visitor says what takes up their time and n8n emails the review options. */
const WEBHOOK_URL = "https://n8n.elevex.digital/webhook/consult-intake";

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

export function EmailIntake({ needArea }: { needArea?: string }) {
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
    if (values.areas.length === 0) next.areas = "Select at least one.";
    if (!values.name.trim()) next.name = "Enter your first name.";
    if (!email) next.email = "Enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    return next;
  }

  async function handleSubmit(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const found = validate();
    setErrors(found);
    const form = event?.currentTarget;
    if (found.areas) form?.querySelector<HTMLElement>("[aria-pressed]")?.focus();
    else if (found.name) form?.querySelector<HTMLElement>("#name")?.focus();
    else if (found.email) form?.querySelector<HTMLElement>("#email")?.focus();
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
      trackFunnel("email_options_submitted");
      setSent(true);
    } catch (error) {
      console.error("ELEVEX review request failed", error);
      trackFunnel("email_options_error", { reason: "connection" });
      setSubmitError("We couldn't send your answers. They are still here, so please try again.");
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
        className="scroll-mt-24 rounded-2xl border border-primary/25 bg-card p-6 text-card-foreground md:p-8"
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
    <form onSubmit={handleSubmit} noValidate className="relative rounded-2xl border bg-card p-4 text-card-foreground sm:p-6 md:p-7">
      <fieldset aria-describedby={errors.areas ? "areas-error" : undefined}>
        <legend className="text-xl font-extrabold">What takes up your time?</legend>
        <p className="mt-1 text-sm text-muted-foreground">Select all that apply.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {AREAS.map((area, index) => (
            <AreaCard key={area} label={area} icon={AREA_ICONS[index] ?? FileText} selected={values.areas.includes(area)} onToggle={() => toggleArea(area)} />
          ))}
        </div>
        {errors.areas && <p id="areas-error" role="alert" className={errorClassName}>{errors.areas}</p>}
      </fieldset>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={legend}>First name</label>
          <Input id="name" required aria-describedby={errors.name ? "name-error" : undefined} autoComplete="given-name" value={values.name} onChange={(event) => updateField("name", event.target.value)} aria-invalid={Boolean(errors.name)} className={fieldClassName} />
          {errors.name && <p id="name-error" className={errorClassName}>{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="email" className={legend}>Email</label>
          <Input id="email" required aria-describedby={errors.email ? "email-error" : undefined} type="email" inputMode="email" autoComplete="email" value={values.email} onChange={(event) => updateField("email", event.target.value)} aria-invalid={Boolean(errors.email)} className={fieldClassName} />
          {errors.email && <p id="email-error" className={errorClassName}>{errors.email}</p>}
        </div>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">Choose at least one task and add your first name and email. That's all we need.</p>
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="hp-ref">Leave this field empty</label>
        <input id="hp-ref" name="hp-ref" type="text" tabIndex={-1} autoComplete="off" data-lpignore="true" data-form-type="other" />
      </div>

      {submitError && <p role="alert" className="mt-5 rounded-xl border border-destructive/25 bg-destructive/5 p-4 text-sm font-semibold text-destructive">{submitError}</p>}
      <Button type="submit" size="lg" disabled={submitting} className="mt-5 w-full">
        {submitting ? "Sending…" : "Email Me My Options"}
      </Button>
      <p className="mt-2 text-center text-sm text-muted-foreground">Free to ask · No obligation</p>
    </form>
  );
}
