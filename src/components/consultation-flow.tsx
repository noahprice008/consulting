import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Check,
  CalendarCheck,
  ShoppingBag,
  Info,
  Users,
  HelpCircle,
  Smartphone,
  Megaphone,
  Layers,
  type LucideIcon,
} from "lucide-react";
import { useLocalizedPrice } from "@/hooks/use-currency";
import {
  appPlans,
  socialPlans,
  getPlan,
  calculateEstimate,
  foundingOfferActive,
  foundingSpotsLeft,
  queueStatus,
  CAPACITY,
  FOUNDING_OFFER,
  extras,
  type AppPlanId,
  type SocialPlanId,
  type Plan,
} from "@/lib/pricing";
import {
  formSubmissionTestWebhook,
  formSubmissionProductionWebhook,
  sendToBothEndpoints,
} from "@/lib/webhooks";

/* --------------------------------- types --------------------------------- */

type Need = "app" | "social" | "both";
type AppPurpose = "bookings" | "selling" | "information" | "staff" | "other";
type YesNo = "yes" | "no" | "unsure";
type Frequency = "monthly" | "weekly" | "daily";

type FormData = {
  need: Need | "";
  appPurpose: AppPurpose | "";
  appSignIn: YesNo | "";
  appPayments: YesNo | "";
  platforms: string[];
  postFrequency: Frequency | "";
  appPlanId: AppPlanId | "";
  socialPlanId: SocialPlanId | "";
  wantsStorePublishing: boolean;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  website: string;
  /** Kept in the same shape the n8n workflow already parses: names + data URLs. */
  logoNames: string[];
  logoBase64: string[];
};

const initialData: FormData = {
  need: "",
  appPurpose: "",
  appSignIn: "",
  appPayments: "",
  platforms: [],
  postFrequency: "",
  appPlanId: "",
  socialPlanId: "",
  wantsStorePublishing: false,
  fullName: "",
  businessName: "",
  email: "",
  phone: "",
  website: "",
  logoNames: [],
  logoBase64: [],
};

/* --------------------------------- options -------------------------------- */

const needOptions: { id: Need; title: string; copy: string; icon: LucideIcon }[] = [
  { id: "app", title: "An app", copy: "Something your customers open on their phone.", icon: Smartphone },
  { id: "social", title: "My social media handled", copy: "We write and post for you, every week.", icon: Megaphone },
  { id: "both", title: "Both", copy: "An app and your social media, with 10% off every month.", icon: Layers },
];

const purposeOptions: { id: AppPurpose; title: string; icon: LucideIcon }[] = [
  { id: "bookings", title: "Taking bookings", icon: CalendarCheck },
  { id: "selling", title: "Selling something", icon: ShoppingBag },
  { id: "information", title: "Showing my information", icon: Info },
  { id: "staff", title: "Something for my staff", icon: Users },
  { id: "other", title: "Something else", icon: HelpCircle },
];

const yesNoOptions: { id: YesNo; title: string }[] = [
  { id: "yes", title: "Yes" },
  { id: "no", title: "No" },
  { id: "unsure", title: "Not sure" },
];

const platformOptions = ["Facebook", "Instagram", "TikTok", "LinkedIn", "X", "YouTube", "I do not have any yet"];

const frequencyOptions: { id: Frequency; title: string; copy: string }[] = [
  { id: "monthly", title: "A few times a month", copy: "Enough to look active." },
  { id: "weekly", title: "Every week", copy: "Steady, and people start to notice." },
  { id: "daily", title: "Every day", copy: "You want to be hard to miss." },
];

/* ------------------------- which plan suits them -------------------------- */

function suggestAppPlan(data: FormData): AppPlanId {
  if (data.appPayments === "yes" || data.appPurpose === "selling") return "app-complete";
  if (data.appSignIn === "yes" || data.appPurpose === "bookings" || data.appPurpose === "staff") return "app-standard";
  return "app-simple";
}

function suggestSocialPlan(data: FormData): SocialPlanId {
  const realPlatforms = data.platforms.filter((p) => p !== "I do not have any yet").length;
  if (data.postFrequency === "daily" || realPlatforms >= 5) return "social-full";
  if (data.postFrequency === "weekly" || realPlatforms >= 3) return "social-plus";
  return "social-basic";
}

const emailValid = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

/** Read a file as a data URL, which is what the n8n workflow expects. */
const fileToBase64 = (file: File) =>
  new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });

/* ------------------------------- primitives ------------------------------- */

/** A big, obvious thing to tap. Tall enough for a thumb, readable without glasses. */
function BigChoice({
  title,
  copy,
  selected,
  onClick,
  icon: Icon,
}: {
  title: string;
  copy?: string;
  selected: boolean;
  onClick: () => void;
  icon?: LucideIcon;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex min-h-16 w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:p-5 ${
        selected
          ? "border-primary bg-primary/[0.06] shadow-sm"
          : "border-border bg-background hover:border-primary/50"
      }`}
    >
      {Icon && (
        <span
          className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${selected ? "bg-primary text-primary-foreground" : "bg-secondary text-primary"}`}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <strong className="block text-base font-extrabold leading-snug md:text-lg">{title}</strong>
        {copy && <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{copy}</span>}
      </span>
      <span
        className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
        aria-hidden="true"
      >
        {selected && <Check className="size-3.5" strokeWidth={3} />}
      </span>
    </button>
  );
}

function StepHeading({ title, copy }: { title: string; copy?: string }) {
  return (
    <div className="mb-7">
      <h3 className="text-2xl font-extrabold leading-tight md:text-3xl">{title}</h3>
      {copy && <p className="mt-2 text-base text-muted-foreground">{copy}</p>}
    </div>
  );
}

function StepShell({ children }: { children: ReactNode }) {
  return <div className="animate-step-in">{children}</div>;
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  error,
  required = true,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  error?: string | undefined;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label className="block text-base font-bold">
      {label}
      {!required && <span className="font-normal text-muted-foreground"> (optional)</span>}
      {hint && <span className="mt-0.5 block text-sm font-normal text-muted-foreground">{hint}</span>}
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        className={`mt-2 h-14 w-full rounded-xl border-2 bg-background px-4 text-base font-normal transition-colors focus:outline-none ${error ? "border-destructive" : "border-border focus:border-primary"}`}
      />
      {error && (
        <span role="alert" className="mt-1.5 block text-sm font-semibold text-destructive">
          {error}
        </span>
      )}
    </label>
  );
}

/** One plan, with its price. Tapping it changes the estimate. */
function PlanCard({ plan, selected, onClick }: { plan: Plan; selected: boolean; onClick: () => void }) {
  const { money } = useLocalizedPrice();
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex w-full flex-col rounded-2xl border-2 p-5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        selected ? "border-primary bg-primary/[0.06] shadow-sm" : "border-border bg-background hover:border-primary/50"
      }`}
    >
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <strong className="block text-lg font-extrabold">{plan.name}</strong>
          <span className="mt-0.5 block text-sm text-muted-foreground">{plan.tagline}</span>
        </span>
        <span
          className={`mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border-2 ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
          aria-hidden="true"
        >
          {selected && <Check className="size-3.5" strokeWidth={3} />}
        </span>
      </span>
      <span className="mt-4 block border-t pt-4">
        <span className="block text-2xl font-extrabold">{money(plan.monthly)}<span className="text-base font-bold text-muted-foreground"> a month</span></span>
        <span className="mt-0.5 block text-sm font-semibold text-muted-foreground">
          after {money(plan.build)} to build it, which includes your first month
        </span>
      </span>
      <span className="mt-4 block space-y-2 text-sm">
        {plan.features.map((f) => (
          <span key={f} className="flex gap-2.5">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />
            <span className="text-muted-foreground">{f}</span>
          </span>
        ))}
      </span>
    </button>
  );
}

/* ------------------------------ the price box ----------------------------- */

function PriceBox({
  appPlanId,
  socialPlanId,
  compact = false,
}: {
  appPlanId: AppPlanId | "";
  socialPlanId: SocialPlanId | "";
  compact?: boolean;
}) {
  const { money } = useLocalizedPrice();
  const isFounding = foundingOfferActive();
  const estimate = calculateEstimate({
    ...(appPlanId ? { appPlanId } : {}),
    ...(socialPlanId ? { socialPlanId } : {}),
    isFounding,
  });

  if (!appPlanId && !socialPlanId) return null;

  if (compact) {
    return (
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">To get started</p>
          <p className="text-lg font-extrabold leading-tight">{money(estimate.payNow)}</p>
        </div>
        <div className="min-w-0 text-right">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Then every month</p>
          <p className="text-lg font-extrabold leading-tight">{money(estimate.monthly)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border-2 border-primary/30 bg-primary/[0.04] p-5 md:p-6">
      <p className="text-3xl font-extrabold leading-tight">
        To get started: {money(estimate.payNow)}
      </p>
      <p className="mt-1 text-sm font-semibold text-muted-foreground">{estimate.payNowReason}</p>

      <p className="mt-5 text-3xl font-extrabold leading-tight">
        Then every month: {money(estimate.monthly)}
      </p>
      {estimate.monthlySaving.usd > 0 && (
        <p className="mt-1 text-sm font-bold text-primary dark:text-electric">
          You save {money(estimate.monthlySaving)} every month
          {estimate.hasBundle && isFounding
            ? " (10% for taking both, plus your founding discount)"
            : estimate.hasBundle
              ? " for taking both"
              : " as a founding client"}
          .
        </p>
      )}

      <p className="mt-5 border-t border-primary/20 pt-4 text-sm font-semibold">
        Nothing is taken today and we never ask for card details. You pay only once you have seen your free preview
        on our call and said yes.
      </p>
    </div>
  );
}

/* ---------------------------------- flow ---------------------------------- */

type StepId = "need" | "app" | "social" | "plans" | "details";

export function ConsultationFlow({
  serviceFocus,
  industry,
}: { serviceFocus?: string | undefined; industry?: string | undefined } = {}) {
  const [data, setData] = useState<FormData>(initialData);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [complete, setComplete] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const isFounding = foundingOfferActive();
  const queue = queueStatus(CAPACITY.inProgressNow);

  const update = <K extends keyof FormData>(key: K, value: FormData[K]) =>
    setData((current) => ({ ...current, [key]: value }));

  /**
   * Add or remove one value from a list answer.
   *
   * This reads the list inside the state updater, not from the render it was
   * called in. Computing it outside meant two quick taps both read the same
   * stale list, so the second one wiped the first: tapping Facebook then
   * Instagram saved Instagram alone.
   */
  const toggleInList = (key: "platforms", value: string) =>
    setData((current) => ({ ...current, [key]: toggle(current[key], value) }));

  const steps = useMemo<StepId[]>(() => {
    const list: StepId[] = ["need"];
    if (data.need === "app" || data.need === "both") list.push("app");
    if (data.need === "social" || data.need === "both") list.push("social");
    if (data.need) list.push("plans", "details");
    return list;
  }, [data.need]);

  const step = steps[index] ?? "need";
  /**
   * Before a need is chosen we only know about one step, and "Step 1 of 1" with a
   * full bar reads as finished before you have started. Show the shortest honest
   * journey instead: this question, one about it, your plans, your details.
   */
  const total = data.need ? steps.length : 4;

  // Going back and changing "both" to just one thing makes the journey shorter,
  // so make sure we are never pointing past the end of it.
  useEffect(() => {
    if (index > steps.length - 1) setIndex(Math.max(0, steps.length - 1));
  }, [steps.length, index]);

  // Move the top of the form to the top of the screen on every step change, so
  // nobody has to scroll up to find the next question. Never on first render.
  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      return;
    }
    const node = topRef.current;
    if (!node) return;
    const reduce = document.documentElement.classList.contains("a11y-reduce-motion");
    const top = node.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  }, [index, complete]);

  /** Fill in the suggested plans the moment we have enough to suggest them. */
  const goNext = () => {
    if (step === "need" && !data.need) {
      setError("Please choose one to carry on.");
      return;
    }
    if (step === "app" && !data.appPurpose) {
      setError("Please choose what your app is for.");
      return;
    }
    if (step === "social" && data.platforms.length === 0) {
      setError("Please choose at least one, or 'I do not have any yet'.");
      return;
    }

    setError("");
    const next = index + 1;

    // Suggest plans as we arrive at the plans step, without overwriting a choice
    // the visitor has already made by hand.
    if (steps[next] === "plans") {
      setData((current) => ({
        ...current,
        appPlanId:
          current.appPlanId || (current.need === "app" || current.need === "both" ? suggestAppPlan(current) : ""),
        socialPlanId:
          current.socialPlanId ||
          (current.need === "social" || current.need === "both" ? suggestSocialPlan(current) : ""),
      }));
    }
    setIndex(Math.min(steps.length - 1, next));
  };

  const goBack = () => {
    setError("");
    setIndex((current) => Math.max(0, current - 1));
  };

  const validateDetails = () => {
    const errors: Partial<Record<keyof FormData, string>> = {};
    if (!data.fullName.trim()) errors.fullName = "Please tell us your name.";
    if (!data.businessName.trim()) errors.businessName = "Please tell us your business name.";
    if (!emailValid(data.email)) errors.email = "Please check your email address.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submit = async () => {
    if (!validateDetails()) {
      setError("Please fill in the highlighted boxes.");
      return;
    }
    setError("");
    setSubmitting(true);

    const estimate = calculateEstimate({
      ...(data.appPlanId ? { appPlanId: data.appPlanId } : {}),
      ...(data.socialPlanId ? { socialPlanId: data.socialPlanId } : {}),
      isFounding,
    });

    const payload = {
      ...data,
      serviceFocus: serviceFocus ?? "",
      industry: industry ?? "",
      appPlanName: data.appPlanId ? getPlan(data.appPlanId).name : "",
      socialPlanName: data.socialPlanId ? getPlan(data.socialPlanId).name : "",
      customerType: isFounding ? "Founding" : "Regular",
      payNowUsd: estimate.payNow.usd,
      payNowGbp: estimate.payNow.gbp,
      monthlyUsd: estimate.monthly.usd,
      monthlyGbp: estimate.monthly.gbp,
      monthlyBeforeDiscountUsd: estimate.monthlyBeforeDiscount.usd,
      hasBundle: estimate.hasBundle,
      monthsUpFront: isFounding ? FOUNDING_OFFER.monthsUpFront : 0,
      acceptedEstimate: true,
      queuePlace: queue.place,
      startsNow: queue.startsNow,
      submittedAt: new Date().toISOString(),
    };

    try {
      await sendToBothEndpoints(formSubmissionTestWebhook, formSubmissionProductionWebhook, payload);
    } catch (submissionError) {
      // Never block the visitor on our own plumbing.
      console.error("[ELEVEX intake submission failed]", submissionError);
    } finally {
      setSubmitting(false);
      setComplete(true);
    }
  };

  /* ------------------------------- complete ------------------------------- */

  if (complete) {
    return (
      <div
        ref={topRef}
        className="mx-auto max-w-2xl animate-step-in rounded-2xl border bg-background/70 p-7 text-center shadow-sm backdrop-blur md:p-10"
      >
        <span className="mb-5 inline-flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
          <Check className="size-6" strokeWidth={2.5} aria-hidden="true" />
        </span>
        <h3 className="text-3xl font-extrabold md:text-4xl">Thank you. We have your answers.</h3>
        <p className="mx-auto mt-4 max-w-lg text-base text-muted-foreground">{queue.message}</p>
        <ul className="mx-auto mt-7 grid max-w-md gap-3 text-left text-base">
          {[
            data.appPlanId
              ? "We build your free preview — a real, working version of your app."
              : "We write you a free sample of the posts we would put out for you.",
            "Then we email you to book a short video call, and show it to you on screen.",
            "You decide on the call. Nothing to pay until you do.",
          ].map((item) => (
            <li key={item} className="flex items-start gap-3">
              <Check className="mt-1 size-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />
              <span className="text-muted-foreground">{item}</span>
            </li>
          ))}
        </ul>
        <p className="mt-7 text-base font-bold">There is nothing for you to do right now.</p>
        <div className="mt-7">
          <Button asChild size="lg">
            <a href="/">Back to the homepage</a>
          </Button>
        </div>
      </div>
    );
  }

  /* --------------------------------- form --------------------------------- */

  const showPrice = step === "plans" || step === "details";
  const appChosen = data.need === "app" || data.need === "both";
  const socialChosen = data.need === "social" || data.need === "both";

  const barShowing = showPrice && Boolean(data.appPlanId || data.socialPlanId);

  return (
    <div ref={topRef} className={`relative ${barShowing ? "pb-24 md:pb-0" : ""}`}>
      <div className="mx-auto w-full max-w-3xl scroll-mt-24 rounded-2xl border bg-background/60 p-5 shadow-sm backdrop-blur md:p-9">
        {/* Where am I? */}
        <div className="mb-7">
          <div className="mb-2.5 flex items-baseline justify-between gap-3">
            <p className="text-sm font-extrabold uppercase tracking-widest text-primary">
              Step {index + 1} of {total}
            </p>
            {isFounding && (
              <p className="text-sm font-bold text-muted-foreground">
                {foundingSpotsLeft()} of {FOUNDING_OFFER.total} founding places left
              </p>
            )}
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-border"
            role="progressbar"
            aria-valuenow={index + 1}
            aria-valuemin={1}
            aria-valuemax={total}
            aria-label="How far through the questions you are"
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${((index + 1) / total) * 100}%` }}
            />
          </div>
        </div>

        {step === "need" && (
          <StepShell>
            <StepHeading
              title="What do you need?"
              copy="Pick the one that sounds most like you. You can change your mind later."
            />
            <div className="grid gap-3">
              {needOptions.map((option) => (
                <BigChoice
                  key={option.id}
                  title={option.title}
                  copy={option.copy}
                  icon={option.icon}
                  selected={data.need === option.id}
                  onClick={() => {
                    update("need", option.id);
                    setError("");
                  }}
                />
              ))}
            </div>
          </StepShell>
        )}

        {step === "app" && (
          <StepShell>
            <StepHeading title="What is your app for?" copy="Just the closest answer is fine." />
            <div className="grid gap-3">
              {purposeOptions.map((option) => (
                <BigChoice
                  key={option.id}
                  title={option.title}
                  icon={option.icon}
                  selected={data.appPurpose === option.id}
                  onClick={() => {
                    update("appPurpose", option.id);
                    setError("");
                  }}
                />
              ))}
            </div>

            <fieldset className="mt-9">
              <legend className="mb-3 text-lg font-extrabold">
                Do your customers need to sign in with their own password?
              </legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {yesNoOptions.map((option) => (
                  <BigChoice
                    key={option.id}
                    title={option.title}
                    selected={data.appSignIn === option.id}
                    onClick={() => update("appSignIn", option.id)}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-9">
              <legend className="mb-3 text-lg font-extrabold">Do you need to take money in the app?</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {yesNoOptions.map((option) => (
                  <BigChoice
                    key={option.id}
                    title={option.title}
                    selected={data.appPayments === option.id}
                    onClick={() => update("appPayments", option.id)}
                  />
                ))}
              </div>
            </fieldset>

            <p className="mt-7 rounded-xl bg-secondary p-4 text-sm text-muted-foreground">
              "Not sure" is a perfectly good answer. We work it out together on the call.
            </p>
          </StepShell>
        )}

        {step === "social" && (
          <StepShell>
            <StepHeading title="Where should we post?" copy="Tap every one you use." />
            <div className="grid gap-3 sm:grid-cols-2">
              {platformOptions.map((platform) => (
                <BigChoice
                  key={platform}
                  title={platform}
                  selected={data.platforms.includes(platform)}
                  onClick={() => {
                    toggleInList("platforms", platform);
                    setError("");
                  }}
                />
              ))}
            </div>

            <fieldset className="mt-9">
              <legend className="mb-3 text-lg font-extrabold">How often would you like us to post?</legend>
              <div className="grid gap-3">
                {frequencyOptions.map((option) => (
                  <BigChoice
                    key={option.id}
                    title={option.title}
                    copy={option.copy}
                    selected={data.postFrequency === option.id}
                    onClick={() => update("postFrequency", option.id)}
                  />
                ))}
              </div>
            </fieldset>
          </StepShell>
        )}

        {step === "plans" && (
          <StepShell>
            <StepHeading
              title="Here is what we think you need"
              copy="We have picked what fits your answers. Change it if you want something bigger or smaller — the price changes with it."
            />

            {appChosen && (
              <fieldset>
                <legend className="mb-4 text-lg font-extrabold">Your app</legend>
                <div className="grid gap-3">
                  {appPlans.map((plan) => (
                    <PlanCard
                      key={plan.id}
                      plan={plan}
                      selected={data.appPlanId === plan.id}
                      onClick={() => update("appPlanId", plan.id as AppPlanId)}
                    />
                  ))}
                </div>
                <label className="mt-4 flex min-h-16 w-full cursor-pointer items-start gap-4 rounded-2xl border-2 border-dashed border-border p-4 text-left transition-colors hover:border-primary/50">
                  <input
                    type="checkbox"
                    checked={data.wantsStorePublishing}
                    onChange={(event) => update("wantsStorePublishing", event.target.checked)}
                    className="mt-0.5 size-6 shrink-0 accent-[var(--primary)]"
                  />
                  <span className="min-w-0 flex-1">
                    <strong className="block text-base font-extrabold">
                      Also put my app in Google Play and the App Store
                    </strong>
                    <span className="mt-0.5 block text-sm text-muted-foreground">
                      An extra, <StorePrice />, in your own Apple and Google accounts. We confirm the price on
                      the call. Apple and Google decide approval, so we cannot promise a date.
                    </span>
                  </span>
                </label>
              </fieldset>
            )}

            {socialChosen && (
              <fieldset className={appChosen ? "mt-10" : ""}>
                <legend className="mb-4 text-lg font-extrabold">Your social media</legend>
                <div className="grid gap-3">
                  {socialPlans.map((plan) => (
                    <PlanCard
                      key={plan.id}
                      plan={plan}
                      selected={data.socialPlanId === plan.id}
                      onClick={() => update("socialPlanId", plan.id as SocialPlanId)}
                    />
                  ))}
                </div>
              </fieldset>
            )}

            <div className="mt-8">
              <PriceBox appPlanId={data.appPlanId} socialPlanId={data.socialPlanId} />
            </div>
          </StepShell>
        )}

        {step === "details" && (
          <StepShell>
            <StepHeading
              title="How do we reach you?"
              copy="We email you to arrange a short video call. That is all we need — no payment details."
            />
            <div className="grid gap-5">
              <Field
                label="Your name"
                value={data.fullName}
                onChange={(value) => update("fullName", value)}
                error={fieldErrors.fullName}
              />
              <Field
                label="Your business name"
                value={data.businessName}
                onChange={(value) => update("businessName", value)}
                error={fieldErrors.businessName}
              />
              <Field
                label="Your email"
                type="email"
                value={data.email}
                onChange={(value) => update("email", value)}
                error={fieldErrors.email}
              />
              <Field
                label="Your phone"
                type="tel"
                required={false}
                hint="We only use this if your email bounces back."
                value={data.phone}
                onChange={(value) => update("phone", value)}
              />
              <Field
                label="Your website"
                required={false}
                placeholder="www.yourbusiness.com"
                value={data.website}
                onChange={(value) => update("website", value)}
              />

              {/* Optional, but it makes the free preview look like their business
                  rather than a template. */}
              <label className="block cursor-pointer rounded-xl border-2 border-dashed border-border bg-background/70 p-4 transition-colors hover:border-primary/50">
                <span className="block text-base font-bold">
                  Your logo <span className="font-normal text-muted-foreground">(optional)</span>
                </span>
                <span className="mt-0.5 block text-sm font-normal text-muted-foreground">
                  If you have one, send it and your preview will look like your business. Any picture file is fine,
                  up to 5 of them.
                </span>
                <input
                  type="file"
                  multiple
                  accept=".svg,.png,.jpg,.jpeg,.webp,.pdf"
                  className="mt-3 block w-full text-sm file:mr-3 file:min-h-11 file:rounded-lg file:border-0 file:bg-secondary file:px-4 file:font-semibold file:text-foreground hover:file:bg-secondary/80"
                  onChange={async (event) => {
                    const files = Array.from(event.target.files ?? []).slice(0, 5);
                    update("logoNames", files.map((file) => file.name));
                    update("logoBase64", await Promise.all(files.map((file) => fileToBase64(file))));
                  }}
                />
                {data.logoNames.length > 0 && (
                  <span className="mt-2 block text-sm font-semibold text-primary">
                    Got it ({data.logoNames.length}/5): {data.logoNames.join(", ")}
                  </span>
                )}
              </label>
            </div>

            <div className="mt-8">
              <PriceBox appPlanId={data.appPlanId} socialPlanId={data.socialPlanId} />
            </div>

            <p className="mt-5 text-sm text-muted-foreground">
              By sending this, you agree that ELEVEX can contact you about it.
            </p>
          </StepShell>
        )}

        {/* Back / forward */}
        <div className="mt-9 border-t pt-6">
          <div className="flex flex-wrap items-center gap-3">
            {index > 0 && (
              <Button type="button" variant="ghost" size="lg" onClick={goBack}>
                ← Back
              </Button>
            )}
            {step !== "details" ? (
              <Button type="button" size="lg" className="min-h-14 flex-1 sm:flex-none" onClick={goNext}>
                Continue →
              </Button>
            ) : (
              <Button
                type="button"
                size="lg"
                className="min-h-14 flex-1 sm:flex-none"
                onClick={submit}
                disabled={submitting}
              >
                {submitting ? "Sending…" : "Accept. Pay Nothing Today →"}
              </Button>
            )}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Takes about a minute • No payment details • Nothing to pay today
          </p>
          {error && (
            <p role="alert" className="mt-3 text-sm font-semibold text-destructive">
              {error}
            </p>
          )}
        </div>
      </div>

      {/* The price stays at the bottom of the screen on a phone, so it is always
          visible while they change their mind. pr-20 keeps the monthly figure
          clear of the floating back-to-top button. */}
      {barShowing && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-5 pr-20 pt-3 shadow-[0_-8px_24px_-12px_rgba(10,20,60,0.35)] backdrop-blur md:hidden">
          <PriceBox appPlanId={data.appPlanId} socialPlanId={data.socialPlanId} compact />
        </div>
      )}
    </div>
  );
}

/** The store-publishing price, in the visitor's own currency. */
function StorePrice() {
  const { money } = useLocalizedPrice();
  return <>from {money(extras.storePublishing.price)}</>;
}
