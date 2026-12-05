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
  Globe,
  Pencil,
  ChevronUp,
  ArrowLeft,
  X,
  Facebook,
  Instagram,
  Youtube,
  Linkedin,
  Twitter,
  Music,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useLocalizedPrice } from "@/hooks/use-currency";
import { IntakeCall, IntakeLobby, IntakeWelcome, playGuideClip } from "@/components/intake-call";
import { intakeJustHandled } from "@/components/sales-sections";
import {
  appPlans,
  socialPlans,
  packages,
  getPlan,
  getPackage,
  calculateEstimate,
  foundingOfferActive,
  foundingSpotsLeft,
  queueStatus,
  CAPACITY,
  FOUNDING_OFFER,
  extras,
  FREE_PRICE,
  type AppPlanId,
  type SocialPlanId,
  type PackageId,
  type Money,
} from "@/lib/pricing";
import {
  formSubmissionTestWebhook,
  formSubmissionProductionWebhook,
  sendToBothEndpoints,
} from "@/lib/webhooks";

/* --------------------------------- types --------------------------------- */

type Product = "app" | "social" | "website";
/** What other parts of the page may ask the form to open with. */
type Need = Product | "both";
type AppPurpose = "bookings" | "selling" | "information" | "staff" | "other";
type YesNo = "yes" | "no" | "unsure";
type Frequency = "monthly" | "weekly" | "daily";

type FormData = {
  /** Everything they asked for. One, two or all three. */
  needs: Product[];
  appPurpose: AppPurpose | "";
  appSignIn: YesNo | "";
  appPayments: YesNo | "";
  platforms: string[];
  postFrequency: Frequency | "";
  appPlanId: AppPlanId | "";
  socialPlanId: SocialPlanId | "";
  websitePlanId: PackageId | "";
  wantsStorePublishing: boolean;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  website: string;
  /** Kept in the same shape the n8n workflow already parses: names + data URLs. */
  logoNames: string[];
  logoBase64: string[];
  /** Just starting out: no website, no logo yet. */
  isNewBusiness: boolean;
  /** They want us to design a logo for them. */
  needsLogo: boolean;
  /** Anything else they want us to know, in their own words. */
  notes: string;
};

const initialData: FormData = {
  needs: [],
  appPurpose: "",
  appSignIn: "",
  appPayments: "",
  platforms: [],
  postFrequency: "",
  appPlanId: "",
  socialPlanId: "",
  websitePlanId: "",
  wantsStorePublishing: false,
  fullName: "",
  businessName: "",
  email: "",
  phone: "",
  website: "",
  logoNames: [],
  logoBase64: [],
  isNewBusiness: false,
  needsLogo: false,
  notes: "",
};

/* --------------------------------- options -------------------------------- */

const needOptions: { id: Product; title: string; short: string; copy: string; icon: LucideIcon }[] = [
  { id: "app", title: "An app", short: "App", copy: "Something your customers open on their phone.", icon: Smartphone },
  { id: "social", title: "My social media handled", short: "Social media", copy: "We write and post for you, every week.", icon: Megaphone },
  { id: "website", title: "A website", short: "Website", copy: "A site that brings in enquiries.", icon: Globe },
];
/** Always app, social, website, whatever order they were tapped in. */
const orderNeeds = (needs: Product[]): Product[] => needOptions.map((o) => o.id).filter((id) => needs.includes(id));
const needsLabel = (needs: Product[], key: "title" | "short" = "title") =>
  needOptions.filter((o) => needs.includes(o.id)).map((o) => o[key]).join(" + ");

/** One question decides the website plan. The plan can still be changed on the next screen. */
const websiteOptions: { id: PackageId; title: string }[] = [
  { id: "launch", title: "Show my business and bring in enquiries" },
  { id: "grow", title: "Take bookings and follow up for me" },
  { id: "scale", title: "Answer customers day and night" },
];
const websitePurposeLabel = (id: PackageId | "") => websiteOptions.find((o) => o.id === id)?.title ?? "";

/** A plan card can show an app plan, a social plan or a website package. */
type CardPlan = {
  id: string;
  kind: "app" | "social" | "website";
  name: string;
  tagline: string;
  build: Money;
  monthly: Money;
  features: string[];
};
const websitePlans: CardPlan[] = packages.map((p) => ({
  id: p.id, kind: "website", name: p.name, tagline: p.tagline, build: p.setup, monthly: p.monthly, features: p.features,
}));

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

const platformOptions: { label: string; icon?: LucideIcon }[] = [
  { label: "Facebook", icon: Facebook },
  { label: "Instagram", icon: Instagram },
  { label: "TikTok", icon: Music },
  { label: "LinkedIn", icon: Linkedin },
  { label: "X", icon: Twitter },
  { label: "YouTube", icon: Youtube },
  { label: "I do not have any yet" },
];

const yesNoIcons: Record<YesNo, LucideIcon> = { yes: Check, no: X, unsure: HelpCircle };
const yesNoLabel = (value: YesNo | ""): string =>
  value === "yes" ? "Yes" : value === "no" ? "No" : value === "unsure" ? "Not sure" : "Skipped";
const frequencyLabel = (value: Frequency | ""): string =>
  frequencyOptions.find((o) => o.id === value)?.title ?? "Skipped";

/** The questions, in order, for a given answer to "what do you need?". One question per screen. */
function buildSteps(needs: Product[]): StepId[] {
  const list: StepId[] = ["need"];
  if (needs.includes("app")) list.push("purpose", "signin", "payments");
  if (needs.includes("social")) list.push("platforms", "frequency");
  if (needs.includes("website")) list.push("website");
  if (needs.length > 0) list.push("plans", "details", "review");
  return list;
}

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
/** How long we wait after an answer before moving on by ourselves. */
const SINGLE_PAUSE_MS = 600;
const MULTI_PAUSE_MS = 2200;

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
  compact = false,
}: {
  title: string;
  copy?: string;
  selected: boolean;
  onClick: () => void;
  icon?: LucideIcon;
  /** Short answers (Yes / No): a big centred tile instead of a row. */
  compact?: boolean;
}) {
  const state = selected
    ? "border-primary bg-primary/[0.08] shadow-md ring-2 ring-primary/25"
    : "border-border bg-background hover:border-primary/50 active:scale-[0.99]";

  if (compact) {
    return (
      <button
        type="button"
        aria-pressed={selected}
        onClick={onClick}
        className={`flex min-h-20 w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 p-3 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${state}`}
      >
        {Icon && (
          <span
            className={`flex size-9 items-center justify-center rounded-full ${selected ? "bg-primary text-primary-foreground" : "bg-secondary text-primary"}`}
          >
            <Icon className="size-4" strokeWidth={2.5} aria-hidden="true" />
          </span>
        )}
        <strong className="block text-base font-bold leading-tight">{title}</strong>
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex min-h-14 w-full items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${state}`}
    >
      {Icon && (
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${selected ? "bg-primary text-primary-foreground" : "bg-secondary text-primary"}`}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <strong className="block text-base font-bold leading-snug">{title}</strong>
        {copy && <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">{copy}</span>}
      </span>
      <span
        className={`flex size-6 shrink-0 items-center justify-center rounded-full border-2 ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
        aria-hidden="true"
      >
        {selected && <Check className="size-4" strokeWidth={3} />}
      </span>
    </button>
  );
}

function StepHeading({ title, copy }: { title: string; copy?: string }) {
  return (
    <div className="mb-3 md:mb-5">
      <h3 className="text-xl font-extrabold leading-tight md:text-2xl">{title}</h3>
      {copy && <p className="mt-1.5 text-sm leading-snug text-muted-foreground md:text-base">{copy}</p>}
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
function PlanCard({
  plan,
  selected,
  onClick,
  badge,
}: {
  plan: CardPlan;
  selected: boolean;
  onClick: () => void;
  badge?: string | undefined;
}) {
  const { money } = useLocalizedPrice();
  const founding = foundingOfferActive();
  const est = calculateEstimate({
    ...(plan.kind === "app"
      ? { appPlanId: plan.id as AppPlanId }
      : plan.kind === "social"
        ? { socialPlanId: plan.id as SocialPlanId }
        : { websitePlanId: plan.id as PackageId }),
    isFounding: founding,
  });
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex w-full flex-col rounded-2xl border-2 p-5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        selected
          ? "border-primary bg-primary/[0.08] shadow-md ring-2 ring-primary/25"
          : "border-border bg-background hover:border-primary/50"
      }`}
    >
      {badge && (
        <span className="mb-3 inline-flex self-start rounded-full bg-primary px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-primary-foreground">
          {badge}
        </span>
      )}
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0">
          <strong className="block text-xl font-extrabold">{plan.name}</strong>
          <span className="mt-0.5 block text-base text-muted-foreground">{plan.tagline}</span>
        </span>
        <span
          className={`mt-1 flex size-7 shrink-0 items-center justify-center rounded-full border-2 ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
          aria-hidden="true"
        >
          {selected && <Check className="size-4" strokeWidth={3} />}
        </span>
      </span>
      <span className="mt-4 block border-t pt-4">
        <span className="block text-3xl font-extrabold">
          {money(est.monthly)}
          <span className="text-base font-bold text-muted-foreground"> a month</span>
        </span>
        {founding ? (
          <span className="mt-1 block text-sm font-semibold text-muted-foreground">
            <s>{money(plan.monthly)}</s> normal price. Founding price, kept for as long as you stay. No build fee.
          </span>
        ) : (
          <span className="mt-1 block text-sm font-semibold text-muted-foreground">
            {plan.kind === "social" ? "No build fee. Your first month is paid before we start." : <>Plus {money(plan.build)} once to build it, which includes your first month.</>}
          </span>
        )}
      </span>
      <span className="mt-4 block space-y-2 text-base">
        {plan.features.map((f) => (
          <span key={f} className="flex gap-2.5">
            <Check className="mt-1 size-4 shrink-0 text-primary" strokeWidth={2.5} aria-hidden="true" />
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
  websitePlanId,
}: {
  appPlanId: AppPlanId | "";
  socialPlanId: SocialPlanId | "";
  websitePlanId: PackageId | "";
}) {
  const { money } = useLocalizedPrice();
  const isFounding = foundingOfferActive();
  const estimate = calculateEstimate({
    ...(appPlanId ? { appPlanId } : {}),
    ...(socialPlanId ? { socialPlanId } : {}),
    ...(websitePlanId ? { websitePlanId } : {}),
    isFounding,
  });

  if (!appPlanId && !socialPlanId && !websitePlanId) return null;

  return (
    <div className="rounded-2xl border-2 border-primary/30 bg-primary/[0.04] p-5 md:p-6">
      <p className="text-sm font-extrabold uppercase tracking-widest text-primary dark:text-electric">Your price</p>
      <p className="mt-2 text-4xl font-extrabold leading-tight">
        {money(estimate.monthly)}
        <span className="text-lg font-bold text-muted-foreground"> a month</span>
      </p>
      {estimate.monthlySaving.usd > 0 && (
        <p className="mt-1 text-base font-bold text-primary dark:text-electric">
          You save {money(estimate.monthlySaving)} every month
          {estimate.hasBundle && isFounding
            ? " (10% for taking more than one, plus your founding discount)"
            : estimate.hasBundle
              ? " for taking more than one"
              : " as a founding client"}
          .
        </p>
      )}
      <p className="mt-1 text-base text-muted-foreground">No contract. Cancel any time.</p>

      <div className="mt-5 rounded-xl bg-background p-4">
        <p className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
          {isFounding ? "Your first payment (there is no build fee)" : "Your first payment"}
        </p>
        <p className="mt-1 text-2xl font-extrabold">{money(estimate.payNow)}</p>
        <p className="mt-1 text-base text-muted-foreground">
          {isFounding
            ? `That is your first ${FOUNDING_OFFER.monthsUpFront} months, paid up front. `
            : "Your first month is included. "}
          You pay it only after you have seen your free preview on a video call and said yes.
        </p>
      </div>

      <p className="mt-4 flex items-start gap-2.5 text-lg font-extrabold">
        <Check className="mt-1 size-5 shrink-0 text-primary" strokeWidth={3} aria-hidden="true" />
        <span>To pay today: {money(FREE_PRICE)}. We never ask for card details.</span>
      </p>
    </div>
  );
}

/* ---------------------------- the estimate card ---------------------------- */

/**
 * The "here is your estimate" card at the top of the plans step. It is deliberately
 * unlike the plan cards below it (dark, glowing, one big number) so it reads as the answer,
 * and it is the first thing on the screen when the guide says the word "estimate".
 */
function EstimateCard({
  appPlanId,
  socialPlanId,
  websitePlanId,
}: {
  appPlanId: AppPlanId | "";
  socialPlanId: SocialPlanId | "";
  websitePlanId: PackageId | "";
}) {
  const { money } = useLocalizedPrice();
  const isFounding = foundingOfferActive();
  if (!appPlanId && !socialPlanId && !websitePlanId) return null;
  const estimate = calculateEstimate({
    ...(appPlanId ? { appPlanId } : {}),
    ...(socialPlanId ? { socialPlanId } : {}),
    ...(websitePlanId ? { websitePlanId } : {}),
    isFounding,
  });
  const monthly = money(estimate.monthly);

  return (
    <section
      aria-label="Your estimate"
      className="relative mb-6 overflow-hidden rounded-2xl border border-electric/50 bg-gradient-to-br from-[#0b1b4a] via-[#0a1740] to-[#07102e] p-5 text-white shadow-[0_0_0_1px_rgba(56,189,248,0.15),0_18px_40px_-18px_rgba(14,116,255,0.65)] md:p-6"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-electric/25 blur-3xl" aria-hidden="true" />
      <p className="relative flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-electric">
        <Sparkles className="size-4" aria-hidden="true" /> Your estimate
      </p>
      <p key={monthly} aria-live="polite" className="estimate-flash relative mt-2 text-5xl font-extrabold leading-none md:text-6xl">
        {monthly}
        <span className="ml-1.5 text-lg font-bold text-white/70">a month</span>
      </p>
      {estimate.monthlySaving.usd > 0 && (
        <p className="relative mt-2 text-base font-bold text-electric">
          You save {money(estimate.monthlySaving)} every month
          {estimate.hasBundle && isFounding ? " (founding discount and 10% for taking more than one)" : estimate.hasBundle ? " for taking more than one" : " as a founding client"}.
        </p>
      )}
      <div className="relative mt-4 grid grid-cols-2 gap-2.5">
        <div className="rounded-xl bg-white/[0.07] p-3 ring-1 ring-white/10">
          <p className="text-xs font-bold uppercase tracking-wide text-white/65">To pay today</p>
          <p className="mt-0.5 text-2xl font-extrabold">{money(FREE_PRICE)}</p>
        </div>
        <div className="rounded-xl bg-white/[0.07] p-3 ring-1 ring-white/10">
          <p className="text-xs font-bold uppercase tracking-wide text-white/65">{isFounding ? "First payment" : "First month"}</p>
          <p className="mt-0.5 text-2xl font-extrabold">{money(estimate.payNow)}</p>
        </div>
      </div>
      <p className="relative mt-3 text-sm leading-snug text-white/75">
        {isFounding ? `No build fee. The first payment is your first ${FOUNDING_OFFER.monthsUpFront} months. ` : ""}
        You pay it only after you have seen your free preview on a video call and said yes. No contract. Cancel any time. We never ask for card details.
      </p>
    </section>
  );
}

/* ---------------------------------- flow ---------------------------------- */

type StepId = "need" | "purpose" | "signin" | "payments" | "platforms" | "frequency" | "website" | "plans" | "details" | "review";

/** A plain-English row for the "check your answers" screen. */
function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b py-4 last:border-b-0">
      <div className="min-w-0">
        <p className="text-sm font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="mt-0.5 break-words text-base font-bold">{value || "—"}</p>
      </div>
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Change: ${label}`}
        className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-extrabold text-primary hover:bg-primary/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Pencil className="size-4" aria-hidden="true" />
        Change
      </button>
    </div>
  );
}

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
  /** Where to go after a quick edit, so changing one answer never means re-walking the form. */
  const [returnTo, setReturnTo] = useState<StepId | null>(null);
  const [inView, setInView] = useState(false);
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  /** lobby: the invitation on the page. call: the full-screen guided window. form: plain questions, no video. */
  const [mode, setMode] = useState<"lobby" | "call" | "form">("lobby");
  /** The greeting clip plays once, right after joining. */
  const [welcoming, setWelcoming] = useState(false);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const completeRef = useRef(false);
  /** The problem picked in "Fix this one for you", sent along with the answers. */
  const [problem, setProblem] = useState("");
  const topRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** The pause before we move on by ourselves. `id` restarts the countdown bar on every tap. */
  const [pending, setPending] = useState<{ ms: number; id: number } | null>(null);
  const [autoMove, setAutoMove] = useState(true);
  useEffect(() => {
    try {
      if (sessionStorage.getItem("elevex-automove-v2") === "off") setAutoMove(false);
    } catch {
      /* private mode: keep the default */
    }
  }, []);
  const changeAutoMove = (on: boolean) => {
    setAutoMove(on);
    try {
      sessionStorage.setItem("elevex-automove-v2", on ? "on" : "off");
    } catch {
      /* ignore */
    }
    if (!on) {
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
      advanceTimer.current = null;
      setPending(null);
    }
  };

  const isFounding = foundingOfferActive();
  const queue = queueStatus(CAPACITY.inProgressNow);
  /** The currency this visitor is shown, sent along so our emails match the site. */
  const { currency } = useLocalizedPrice();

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
  // Every "Get Started" link on the page starts the guide straight away (no scrolling to the
  // lobby and a second tap). The tap itself lets the clip play with sound.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
      const link = (event.target as HTMLElement | null)?.closest?.("a[href]");
      const href = link?.getAttribute("href") ?? "";
      if (!href.endsWith("#consultation")) return;
      if (href !== "#consultation" && window.location.pathname !== "/") return;
      // Lobby or typed form: either way, Get Started brings the guide back and picks up where they were.
      if (modeRef.current === "call" || completeRef.current || intakeJustHandled()) return;
      event.preventDefault();
      const fresh = indexRef.current === 0 && needsRef.current === 0;
      setWelcoming(fresh);
      playGuideClip(fresh ? "welcome" : stepRef.current);
      setMode("call");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // "I need an app" links elsewhere on the page open the form one step in.
  useEffect(() => {
    const onNeed = (event: Event) => {
      const need = (event as CustomEvent<Need>).detail;
      if (need !== "app" && need !== "social" && need !== "website" && need !== "both") return;
      const needs: Product[] = need === "both" ? ["app", "social"] : [need];
      setData((current) => (current.needs.length > 0 ? current : { ...current, needs }));
      setIndex((current) => (current === 0 ? 1 : current));
      // They already said what they need, so skip the greeting and ask the next question.
      setWelcoming(false);
      // This runs inside the tap on the "I need an app" link, so the clip can start with sound right now.
      const first = buildSteps(needs)[1];
      if (first) playGuideClip(first);
      setMode((current) => (current === "form" ? current : "call"));
      // Land on the question itself, not the heading above it.
      window.setTimeout(() => cardRef.current?.scrollIntoView({ block: "start" }), 80);
    };
    const onProblem = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (typeof detail !== "string") return;
      setProblem(detail.slice(0, 120));
      window.setTimeout(() => cardRef.current?.scrollIntoView({ block: "start" }), 80);
    };
    window.addEventListener("elevex:need", onNeed);
    window.addEventListener("elevex:problem", onProblem);
    return () => {
      window.removeEventListener("elevex:need", onNeed);
      window.removeEventListener("elevex:problem", onProblem);
    };
  }, []);

  const steps = useMemo<StepId[]>(() => buildSteps(data.needs), [data.needs]);

  const step = steps[index] ?? "need";
  completeRef.current = complete;
  const indexRef = useRef(index);
  indexRef.current = index;
  const needsRef = useRef(data.needs.length);
  needsRef.current = data.needs.length;
  const stepRef = useRef(step);
  stepRef.current = step;
  /**
   * Before a need is chosen we only know about one step, and "Step 1 of 1" with a
   * full bar reads as finished before you have started. Show the shortest honest
   * journey instead: this question, one about it, your plans, your details, and
   * a last look at your answers.
   */
  const pathKnown = data.needs.length > 0;
  const total = pathKnown ? steps.length : 7;
  /** "Step 2 of 9" once we know the whole journey; just "Step 1" before that. */
  const stepText = pathKnown ? `Step ${index + 1} of ${total}` : `Step ${index + 1}`;

  // Only the plans that match what they asked for count. Switching from "both"
  // to one thing must not leave the other plan quietly in the price.
  const appChosen = data.needs.includes("app");
  const socialChosen = data.needs.includes("social");
  const websiteChosen = data.needs.includes("website");
  const appPlanId: AppPlanId | "" = appChosen ? data.appPlanId : "";
  const socialPlanId: SocialPlanId | "" = socialChosen ? data.socialPlanId : "";
  const websitePlanId: PackageId | "" = websiteChosen ? data.websitePlanId : "";

  // Is the form on screen? The bottom bar only exists while it is, so it never
  // follows people down the rest of the page.
  useEffect(() => {
    const node = cardRef.current;
    if (!node) return;
    // No observer (very old browsers): keep the bar up so the buttons are never lost.
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => setInView(Boolean(entry?.isIntersecting)), {
      threshold: 0.05,
    });
    observer.observe(node);
    return () => observer.disconnect();
    // The form is drawn again when the call opens or closes, so watch the new one.
  }, [complete, mode]);

  // Tell the page the bar is up, so the back-to-top button steps aside on phones.
  const inCall = mode === "call";
  const barOn = (inView || inCall) && !complete;
  useEffect(() => {
    const root = document.documentElement;
    if (barOn) root.setAttribute("data-intake-bar", "");
    else root.removeAttribute("data-intake-bar");
    return () => root.removeAttribute("data-intake-bar");
  }, [barOn]);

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
    if (!node || inCall) return;
    const reduce = document.documentElement.classList.contains("a11y-reduce-motion");
    const top = node.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
  }, [index, complete]);

  const clearAdvance = () => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    advanceTimer.current = null;
    setPending(null);
  };
  useEffect(
    () => () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
    },
    [],
  );

  /**
   * After an answer, wait a moment (so there is time to change your mind or tap another),
   * then move on by ourselves. Pressing Continue just does it sooner. Every tap restarts the wait.
   */
  const armAdvance = (ms: number, override: Partial<FormData> = {}) => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    advanceTimer.current = null;
    if (!autoMove) {
      setPending(null);
      return;
    }
    setPending({ ms, id: Date.now() });
    advanceTimer.current = setTimeout(() => goNext(override), ms);
  };

  /**
   * Go on to the next question. `override` carries an answer that was only just
   * tapped, because state has not caught up yet when we move on straight away.
   */
  const goNext = (override: Partial<FormData> = {}) => {
    clearAdvance();
    const d: FormData = { ...data, ...override };
    const nextSteps = buildSteps(d.needs);

    if (step === "need" && d.needs.length === 0) {
      setError("Please choose at least one to carry on.");
      return;
    }
    if (step === "website" && !d.websitePlanId) {
      setError("Please choose what your website should do.");
      return;
    }
    if (step === "purpose" && !d.appPurpose) {
      setError("Please choose what your app is for.");
      return;
    }
    if (step === "platforms" && d.platforms.length === 0) {
      setError("Please choose at least one, or 'I do not have any yet'.");
      return;
    }
    if (step === "details" && !validateDetails()) {
      setError("Please fill in the highlighted boxes.");
      return;
    }

    setError("");

    // They came here from "Change" or a chip: send them straight back to where
    // they were, with everything they had already answered still in place.
    if (returnTo && step !== "need" && nextSteps.includes(returnTo)) {
      const back = nextSteps.indexOf(returnTo);
      setReturnTo(null);
      setIndex(back);
      return;
    }
    setReturnTo(null);

    const next = index + 1;

    // Suggest plans as we arrive at the plans step, without overwriting a choice
    // the visitor has already made by hand.
    if (nextSteps[next] === "plans") {
      setData((current) => ({
        ...current,
        appPlanId:
          current.appPlanId || (current.needs.includes("app") ? suggestAppPlan(current) : ""),
        socialPlanId:
          current.socialPlanId ||
          (current.needs.includes("social") ? suggestSocialPlan(current) : ""),
      }));
    }
    setIndex(Math.min(nextSteps.length - 1, next));
  };

  /**
   * Tapping one answer out of several: save it, show it as picked for a moment,
   * then move on. Nobody has to hunt for a Continue button after every question.
   */
  const choose = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    update(key, value);
    setError("");
    armAdvance(SINGLE_PAUSE_MS, { [key]: value } as Partial<FormData>);
  };

  const goBack = () => {
    clearAdvance();
    setError("");
    setReturnTo(null);
    setIndex((current) => Math.max(0, current - 1));
  };

  /** Jump to an earlier answer to change it. Everything else is kept. */
  const jumpTo = (target: StepId) => {
    const at = steps.indexOf(target);
    if (at < 0) return;
    clearAdvance();
    setError("");
    // Changing "what do you need" can change the whole journey, so that one
    // carries on forward as normal instead of returning.
    setReturnTo(target === "need" ? null : (returnTo ?? step));
    setIndex(at);
  };

  const validateDetails = () => {
    const errors: Partial<Record<keyof FormData, string>> = {};
    if (!data.fullName.trim()) errors.fullName = "Please tell us your name.";
    if (!data.isNewBusiness && !data.businessName.trim()) errors.businessName = "Please tell us your business name.";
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
      ...(appPlanId ? { appPlanId } : {}),
      ...(socialPlanId ? { socialPlanId } : {}),
      ...(websitePlanId ? { websitePlanId } : {}),
      isFounding,
    });

    const payload = {
      ...data,
      // A new business may not have a name yet; the workflow still gets plain words, never a blank.
      businessName: data.businessName.trim() || "New business (no name yet)",
      // The workflow reads `need` as plain words, e.g. "App + Website".
      need: needsLabel(data.needs, "short"),
      appPlanId,
      socialPlanId,
      websitePlanId,
      websitePlanName: websitePlanId ? getPackage(websitePlanId).name : "",
      websitePurpose: websitePurposeLabel(websitePlanId),
      currency,
      wantsStorePublishing: appChosen && data.wantsStorePublishing,
      serviceFocus: serviceFocus ?? "",
      industry: industry ?? "",
      problemToFix: problem,
      notes: data.notes.trim().slice(0, 1500),
      appPlanName: appPlanId ? getPlan(appPlanId).name : "",
      socialPlanName: socialPlanId ? getPlan(socialPlanId).name : "",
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
    const doneUi = (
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
            appPlanId
              ? "We build your free preview — a real, working version of your app."
              : websitePlanId
                ? "We build your free preview — a real, working version of your website."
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
    return inCall ? (
      <IntakeCall
        videoKey="done"
        stepKey="done"
        stepLabel="All done"
        onLeave={() => setMode("form")}
      >
        {doneUi}
      </IntakeCall>
    ) : (
      doneUi
    );
  }

  /* --------------------------------- form --------------------------------- */

  const hasPrice = Boolean(appPlanId || socialPlanId || websitePlanId);
  const showPrice = (step === "plans" || step === "details" || step === "review") && hasPrice;
  const isLast = step === "review";

  /** Short, plain labels for what they have answered so far. Tap one to change it. */
  const chips: { id: StepId; label: string }[] = [];
  if (data.needs.length > 0 && index > 0) {
    chips.push({ id: "need", label: needsLabel(data.needs, "short") });
    if (appChosen && data.appPurpose && steps.indexOf("purpose") < index)
      chips.push({ id: "purpose", label: purposeOptions.find((o) => o.id === data.appPurpose)?.title ?? "" });
    if (socialChosen && data.platforms.length > 0 && steps.indexOf("platforms") < index)
      chips.push({
        id: "platforms",
        label: data.platforms.length === 1 ? (data.platforms[0] ?? "") : `${data.platforms.length} places to post`,
      });
    if (hasPrice && steps.indexOf("plans") < index)
      chips.push({
        id: "plans",
        label: [
          appPlanId && getPlan(appPlanId).name,
          socialPlanId && getPlan(socialPlanId).name,
          websitePlanId && getPackage(websitePlanId).name,
        ]
          .filter(Boolean)
          .join(" + "),
      });
  }

  // Questions you may leave blank say "Skip" until you have answered them.
  const optionalUnanswered =
    (step === "signin" && !data.appSignIn) ||
    (step === "payments" && !data.appPayments) ||
    (step === "frequency" && !data.postFrequency);
  const suggestedApp = suggestAppPlan(data);
  const suggestedSocial = suggestSocialPlan(data);

  const nextLabel = step === "details" ? "Check answers" : optionalUnanswered ? "Skip this one" : "Continue";

  const multiStep = step === "need" || step === "platforms";
  const autoStep = ["need", "purpose", "signin", "payments", "platforms", "frequency", "website"].includes(step);
  const hintButton =
    "min-h-9 px-1 font-bold text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
  const autoHint = autoStep ? (
    pending ? (
      <p role="status" className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
        <span>{multiStep ? "Tap any others — we'll carry on in a moment." : "Moving on in a moment."}</span>
        <button type="button" className={hintButton} onClick={clearAdvance}>
          Stay here
        </button>
        <button type="button" className={hintButton} onClick={() => changeAutoMove(false)}>
          Turn off
        </button>
      </p>
    ) : !autoMove ? (
      <p className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
        <span>Auto-move is off.</span>
        <button type="button" className={hintButton} onClick={() => changeAutoMove(true)}>
          Turn on
        </button>
      </p>
    ) : null
  ) : null;
  const advanceFill =
    pending && !isLast ? (
      <span
        key={pending.id}
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 bg-white/25 advance-fill-bar"
        style={{ animation: `advance-fill ${pending.ms}ms linear forwards`, ["--fill-ms" as string]: `${pending.ms}ms` }}
      />
    ) : null;

  const formUi = (
    <div ref={topRef} className={`relative ${barOn && !inCall ? "pb-32 md:pb-0" : ""}`}>
      <div
        ref={cardRef}
        className={`mx-auto w-full max-w-3xl scroll-mt-36 ${
          inCall
            ? ""
            : "rounded-3xl border bg-card p-5 shadow-[0_30px_80px_-50px_color-mix(in_oklab,var(--primary)_55%,transparent)] md:p-10"
        }`}
      >
        {mode === "form" && (
          <button
            type="button"
            onClick={() => {
              setWelcoming(false);
              playGuideClip(step);
              setMode("call");
            }}
            className="mb-4 min-h-11 text-base font-bold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Prefer your guide to walk you through it? Get Started
          </button>
        )}

        {/* Where am I? */}
        <div className="mb-4 md:mb-7">
          <div className="mb-2.5 flex items-baseline justify-between gap-3">
            <p className="text-sm font-bold text-primary">{stepText}</p>
            <p className="text-sm font-semibold text-muted-foreground">Nothing to pay today</p>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-border"
            role="progressbar"
            aria-valuenow={index + 1}
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuetext={stepText}
            aria-label="How far through the questions you are"
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${((index + 1) / total) * 100}%` }}
            />
          </div>

          {problem && (
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-secondary px-3.5 py-2.5 text-sm">
              <span className="min-w-0 flex-1">
                <span className="font-bold">We'll fix: </span>
                <span className="text-muted-foreground">{problem}</span>
              </span>
              <button
                type="button"
                onClick={() => setProblem("")}
                aria-label="Remove this note"
                className="-my-1.5 -mr-2 flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-background hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </p>
          )}

          {/* What you have picked so far. Tap one to change it. */}
          {chips.length > 0 && !isLast && (
            <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1" aria-label="Your answers so far">
              {chips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => jumpTo(chip.id)}
                  aria-label={`Change: ${chip.label}`}
                  className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border bg-secondary px-3.5 text-sm font-bold hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {chip.label}
                  <Pencil className="size-3.5 text-primary" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>

        {step === "need" && (
          <StepShell>
            <StepHeading
              title="What do you need?"
              copy="Tap all that fit. We carry on a moment after your last tap, or press Continue."
            />
            <div className="grid gap-2">
              {needOptions.map((option) => (
                <BigChoice
                  key={option.id}
                  title={option.title}
                  copy={option.copy}
                  icon={option.icon}
                  selected={data.needs.includes(option.id)}
                  onClick={() => {
                    const needs = orderNeeds(toggle(data.needs, option.id) as Product[]);
                    setData((current) => ({ ...current, needs }));
                    setError("");
                    if (needs.length === 0) clearAdvance();
                    else armAdvance(MULTI_PAUSE_MS, { needs });
                  }}
                />
              ))}
            </div>
            {data.needs.length >= 2 && (
              <p className="mt-4 rounded-xl bg-secondary px-4 py-3 text-base font-bold" role="status">
                10% off every month for taking more than one.
              </p>
            )}
          </StepShell>
        )}

        {step === "purpose" && (
          <StepShell>
            <StepHeading title="What will your app do?" copy="Tap the closest one. It does not need to be perfect." />
            <div className="grid gap-2">
              {purposeOptions.map((option) => (
                <BigChoice
                  key={option.id}
                  title={option.title}
                  icon={option.icon}
                  selected={data.appPurpose === option.id}
                  onClick={() => choose("appPurpose", option.id)}
                />
              ))}
            </div>
          </StepShell>
        )}

        {step === "signin" && (
          <StepShell>
            <StepHeading
              title="Will your customers need to log in?"
              copy="For example, with their own email and password, so they can see their own bookings or orders."
            />
            <div className="grid grid-cols-3 gap-2">
              {yesNoOptions.map((option) => (
                <BigChoice
                  key={option.id}
                  compact
                  title={option.title}
                  icon={yesNoIcons[option.id]}
                  selected={data.appSignIn === option.id}
                  onClick={() => choose("appSignIn", option.id)}
                />
              ))}
            </div>
            <p className="mt-6 rounded-xl bg-secondary p-4 text-base text-muted-foreground">
              "Not sure" is a perfectly good answer. We work it out together on the call.
            </p>
          </StepShell>
        )}

        {step === "payments" && (
          <StepShell>
            <StepHeading
              title="Will people pay you through the app?"
              copy="For example, paying for a booking, or buying something from you."
            />
            <div className="grid grid-cols-3 gap-2">
              {yesNoOptions.map((option) => (
                <BigChoice
                  key={option.id}
                  compact
                  title={option.title}
                  icon={yesNoIcons[option.id]}
                  selected={data.appPayments === option.id}
                  onClick={() => choose("appPayments", option.id)}
                />
              ))}
            </div>
            <p className="mt-6 rounded-xl bg-secondary p-4 text-base text-muted-foreground">
              "Not sure" is a perfectly good answer. We work it out together on the call.
            </p>
          </StepShell>
        )}

        {step === "platforms" && (
          <StepShell>
            <StepHeading title="Where should we post for you?" copy="Tap every one you use. We carry on a moment after your last tap, or press Continue." />
            <div className="grid gap-2 sm:grid-cols-2">
              {platformOptions.map((platform) => (
                <BigChoice
                  key={platform.label}
                  title={platform.label}
                  {...(platform.icon ? { icon: platform.icon } : {})}
                  selected={data.platforms.includes(platform.label)}
                  onClick={() => {
                    const platforms = toggle(data.platforms, platform.label);
                    setData((current) => ({ ...current, platforms }));
                    setError("");
                    if (platforms.length === 0) clearAdvance();
                    else armAdvance(MULTI_PAUSE_MS, { platforms });
                  }}
                />
              ))}
            </div>
          </StepShell>
        )}

        {step === "frequency" && (
          <StepShell>
            <StepHeading title="How often should we post?" copy="You can change this later, any time." />
            <div className="grid gap-2">
              {frequencyOptions.map((option) => (
                <BigChoice
                  key={option.id}
                  title={option.title}
                  copy={option.copy}
                  selected={data.postFrequency === option.id}
                  onClick={() => choose("postFrequency", option.id)}
                />
              ))}
            </div>
          </StepShell>
        )}

        {step === "website" && (
          <StepShell>
            <StepHeading title="What should your website do?" copy="Tap the closest one. You can change it on the next screen." />
            <div className="grid gap-2">
              {websiteOptions.map((option) => (
                <BigChoice
                  key={option.id}
                  title={option.title}
                  copy={getPackage(option.id).name}
                  selected={data.websitePlanId === option.id}
                  onClick={() => choose("websitePlanId", option.id)}
                />
              ))}
            </div>
          </StepShell>
        )}

        {step === "plans" && (
          <StepShell>
            <StepHeading
              title="Here is your estimate"
              copy="Tap a different plan below to change it."
            />
            <EstimateCard appPlanId={appPlanId} socialPlanId={socialPlanId} websitePlanId={websitePlanId} />

            {appChosen && (
              <fieldset>
                <legend className="mb-4 text-lg font-extrabold">Your app</legend>
                <div className="grid gap-2">
                  {appPlans.map((plan) => (
                    <PlanCard
                      key={plan.id}
                      plan={plan}
                      selected={data.appPlanId === plan.id}
                      badge={plan.id === suggestedApp ? "Best fit for you" : undefined}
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
                      Also put your app in Google Play and the App Store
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
                <div className="grid gap-2">
                  {socialPlans.map((plan) => (
                    <PlanCard
                      key={plan.id}
                      plan={plan}
                      selected={data.socialPlanId === plan.id}
                      badge={plan.id === suggestedSocial ? "Best fit for you" : undefined}
                      onClick={() => update("socialPlanId", plan.id as SocialPlanId)}
                    />
                  ))}
                </div>
              </fieldset>
            )}

            {websiteChosen && (
              <fieldset className={appChosen || socialChosen ? "mt-10" : ""}>
                <legend className="mb-4 text-lg font-extrabold">Your website</legend>
                <div className="grid gap-2">
                  {websitePlans.map((plan) => (
                    <PlanCard
                      key={plan.id}
                      plan={plan}
                      selected={data.websitePlanId === plan.id}
                      onClick={() => update("websitePlanId", plan.id as PackageId)}
                    />
                  ))}
                </div>
              </fieldset>
            )}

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
                required={!data.isNewBusiness}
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
              <label className="flex min-h-16 w-full cursor-pointer items-start gap-4 rounded-2xl border-2 border-dashed border-border p-4 text-left transition-colors hover:border-primary/50">
                <input
                  type="checkbox"
                  checked={data.isNewBusiness}
                  onChange={(event) => update("isNewBusiness", event.target.checked)}
                  className="mt-0.5 size-6 shrink-0 accent-[var(--primary)]"
                />
                <span className="min-w-0 flex-1">
                  <strong className="block text-base font-extrabold">We are a new business</strong>
                  <span className="mt-0.5 block text-sm text-muted-foreground">Tick this if you are just starting out and do not have a website or logo yet. That is fine — we can help.</span>
                </span>
              </label>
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

              <label className="flex min-h-16 w-full cursor-pointer items-start gap-4 rounded-2xl border-2 border-dashed border-border p-4 text-left transition-colors hover:border-primary/50">
                <input
                  type="checkbox"
                  checked={data.needsLogo}
                  onChange={(event) => update("needsLogo", event.target.checked)}
                  className="mt-0.5 size-6 shrink-0 accent-[var(--primary)]"
                />
                <span className="min-w-0 flex-1">
                  <strong className="block text-base font-extrabold">Please design a logo for us</strong>
                  <span className="mt-0.5 block text-sm text-muted-foreground">No logo yet, or want a new one? Tick this and we will design one for you. We talk about it on the call.</span>
                </span>
              </label>

              <label className="block text-base font-bold">
                Anything else we should know?{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
                <span className="mt-0.5 block text-sm font-normal text-muted-foreground">
                  Write it in your own words. For example: "We need it in English and Spanish", or "We open next
                  month".
                </span>
                <textarea
                  rows={4}
                  maxLength={1500}
                  value={data.notes}
                  onChange={(event) => update("notes", event.target.value)}
                  className="mt-2 w-full rounded-xl border-2 border-border bg-background px-4 py-3 text-base font-normal transition-colors focus:border-primary focus:outline-none"
                />
              </label>
            </div>

          </StepShell>
        )}

        {step === "review" && (
          <StepShell>
            <StepHeading
              title="Check your answers"
              copy="Look right? Tap Change next to anything you want to fix. Your other answers are kept."
            />
            <div className="rounded-2xl border bg-background px-4 md:px-6">
              <ReviewRow
                label="What you need"
                value={needsLabel(data.needs)}
                onEdit={() => jumpTo("need")}
              />
              {appChosen && (
                <>
                  <ReviewRow
                    label="Your app is for"
                    value={purposeOptions.find((o) => o.id === data.appPurpose)?.title ?? ""}
                    onEdit={() => jumpTo("purpose")}
                  />
                  <ReviewRow
                    label="Customers log in"
                    value={yesNoLabel(data.appSignIn)}
                    onEdit={() => jumpTo("signin")}
                  />
                  <ReviewRow
                    label="Paying in the app"
                    value={yesNoLabel(data.appPayments)}
                    onEdit={() => jumpTo("payments")}
                  />
                </>
              )}
              {socialChosen && (
                <>
                  <ReviewRow
                    label="Where we post"
                    value={data.platforms.join(", ")}
                    onEdit={() => jumpTo("platforms")}
                  />
                  <ReviewRow
                    label="How often"
                    value={frequencyLabel(data.postFrequency)}
                    onEdit={() => jumpTo("frequency")}
                  />
                </>
              )}
              {websiteChosen && (
                <ReviewRow
                  label="Your website should"
                  value={websitePurposeLabel(data.websitePlanId)}
                  onEdit={() => jumpTo("website")}
                />
              )}
              <ReviewRow
                label="Your plan"
                value={[
                  appPlanId && `App: ${getPlan(appPlanId).name}`,
                  socialPlanId && `Social media: ${getPlan(socialPlanId).name}`,
                  websitePlanId && `Website: ${getPackage(websitePlanId).name}`,
                  appChosen && data.wantsStorePublishing && "Also in Google Play and the App Store",
                ]
                  .filter(Boolean)
                  .join(" · ")}
                onEdit={() => jumpTo("plans")}
              />
              <ReviewRow
                label="How we reach you"
                value={[data.fullName, data.businessName, data.email].filter(Boolean).join(" · ")}
                onEdit={() => jumpTo("details")}
              />
              {(data.isNewBusiness || data.needsLogo || data.notes.trim()) && (
                <ReviewRow
                  label="Your notes"
                  value={[
                    data.isNewBusiness && "New business",
                    data.needsLogo && "Please design a logo",
                    data.notes.trim(),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  onEdit={() => jumpTo("details")}
                />
              )}
            </div>

            <div className="mt-8">
              <PriceBox appPlanId={appPlanId} socialPlanId={socialPlanId} websitePlanId={websitePlanId} />
            </div>

            <p className="mt-5 text-sm text-muted-foreground">
              By sending this, you agree that ELEVEX can contact you about it.
            </p>
          </StepShell>
        )}

        {/* Back / forward. On a computer it sits here; on a phone the same
            buttons live in the bar fixed to the bottom of the screen. */}
        {/* In the guide window on a computer, this row stays pinned to the bottom while the
            form scrolls, so Continue is always in sight (phones use the fixed bar below). */}
        <div
          className={`mt-9 border-t pt-6 ${
            inCall
              ? "md:sticky md:-bottom-6 md:z-10 md:-mx-6 md:-mb-6 md:mt-6 md:bg-card md:px-6 md:pb-5 md:pt-4 md:shadow-[0_-14px_24px_-18px_rgba(10,20,60,0.35)]"
              : ""
          }`}
        >
          {autoHint && <div className="mb-3 max-md:hidden">{autoHint}</div>}
          <div className="hidden flex-wrap items-center gap-3 md:flex">
            {index > 0 && (
              <Button type="button" variant="ghost" size="lg" className="h-16 px-6 text-lg font-bold [&_svg]:size-5" onClick={goBack}>
                <ArrowLeft aria-hidden="true" /> Back
              </Button>
            )}
            {!isLast ? (
              <Button
                type="button"
                size="lg"
                className="relative h-16 min-w-64 overflow-hidden px-10 text-xl font-extrabold"
                onClick={() => goNext()}
              >
                {advanceFill}
                <span className="relative">{nextLabel}</span>
              </Button>
            ) : (
              <Button
                type="button"
                size="lg"
                className="h-16 min-w-64 px-10 text-xl font-extrabold"
                onClick={submit}
                disabled={submitting}
              >
                {submitting ? "Sending…" : "Send. Build your free preview"}
              </Button>
            )}
          </div>
          <p className="text-sm text-muted-foreground md:mt-3">
            Takes about two minutes. No payment details. You can change any answer before you send.
          </p>
          {error && (
            <p role="alert" className="mt-3 text-sm font-semibold text-destructive max-md:hidden">
              {error}
            </p>
          )}
        </div>
      </div>

      {/* Phone only. One bar, always in the same place: your price on the left
          (tap it to see how it adds up), the one button that moves you on at the
          right. It only shows while the form is on screen. */}
      {barOn && (
        <div className="fixed inset-x-0 bottom-0 z-[60] border-t bg-background/95 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_-12px_rgba(10,20,60,0.35)] backdrop-blur md:hidden">
          {error && (
            <p role="alert" className="px-4 pb-2 text-sm font-semibold text-destructive">
              {error}
            </p>
          )}
          {autoHint && <div className="px-4 pb-2 md:hidden">{autoHint}</div>}
          <div className="flex items-center gap-3 px-4">
            {index > 0 && (
              <button
                type="button"
                onClick={goBack}
                aria-label="Go back one step"
                className="flex size-16 shrink-0 items-center justify-center rounded-2xl border-2 bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <ArrowLeft className="size-6" aria-hidden="true" />
              </button>
            )}
            {showPrice && !isLast && (
              <BarPrice appPlanId={appPlanId} socialPlanId={socialPlanId} websitePlanId={websitePlanId} onOpen={() => setBreakdownOpen(true)} />
            )}
            {!isLast ? (
              <Button
                type="button"
                size="lg"
                className="relative h-16 min-w-0 flex-1 overflow-hidden px-3 text-lg font-extrabold whitespace-nowrap"
                onClick={() => goNext()}
              >
                {advanceFill}
                <span className="relative">{nextLabel}</span>
              </Button>
            ) : (
              <Button
                type="button"
                size="lg"
                className="h-16 min-w-0 flex-1 px-4 text-lg font-extrabold"
                onClick={submit}
                disabled={submitting}
              >
                {submitting ? "Sending…" : "Send. Build your free preview"}
              </Button>
            )}
          </div>
        </div>
      )}

      <Sheet open={breakdownOpen} onOpenChange={setBreakdownOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-2xl">
          <SheetHeader className="text-left">
            <SheetTitle className="text-xl font-extrabold">How your price adds up</SheetTitle>
            <SheetDescription>Change your plan any time and this updates.</SheetDescription>
          </SheetHeader>
          <div className="mt-4">
            <PriceBox appPlanId={appPlanId} socialPlanId={socialPlanId} websitePlanId={websitePlanId} />
          </div>
          {step !== "plans" && !isLast && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="mt-4 h-16 w-full border-2 border-primary text-lg font-extrabold text-foreground"
              onClick={() => {
                setBreakdownOpen(false);
                jumpTo("plans");
              }}
            >
              Change your plan
            </Button>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );

  if (mode === "lobby") {
    return (
      <IntakeLobby
        onJoin={() => {
          setWelcoming(index === 0 && data.needs.length === 0);
          setMode("call");
        }}
        onForm={() => setMode("form")}
      />
    );
  }

  if (mode === "call") {
    return (
      <IntakeCall
        videoKey={welcoming ? "welcome" : step}
        stepKey={welcoming ? "welcome" : step}
        stepLabel={welcoming ? "Hello" : stepText}
        upcoming={
          welcoming
            ? ["need"]
            : !pathKnown
              ? ["purpose", "platforms", "website"]
              : step === "review"
                ? ["done"]
                : steps.slice(index + 1, index + 3)
        }
        onVideoEnd={() => {
          if (welcoming) setWelcoming(false);
        }}
        onLeave={() => {
          setWelcoming(false);
          setMode("form");
          window.setTimeout(() => cardRef.current?.scrollIntoView({ block: "start" }), 80);
        }}
      >
        {welcoming ? <IntakeWelcome onSkip={() => setWelcoming(false)} /> : formUi}
      </IntakeCall>
    );
  }

  return formUi;
}

/** The price in the phone bar. A tap opens the full breakdown. */
function BarPrice({
  appPlanId,
  socialPlanId,
  websitePlanId,
  onOpen,
}: {
  appPlanId: AppPlanId | "";
  socialPlanId: SocialPlanId | "";
  websitePlanId: PackageId | "";
  onOpen: () => void;
}) {
  const { money } = useLocalizedPrice();
  const estimate = calculateEstimate({
    ...(appPlanId ? { appPlanId } : {}),
    ...(socialPlanId ? { socialPlanId } : {}),
    ...(websitePlanId ? { websitePlanId } : {}),
    isFounding: foundingOfferActive(),
  });
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="See how your price adds up"
      className="min-w-0 flex-1 rounded-xl py-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <span className="flex items-center gap-1 text-xl font-extrabold leading-tight">
        {money(estimate.monthly)}
        <span className="text-sm font-bold text-muted-foreground">/month</span>
        <ChevronUp className="size-4 text-primary" aria-hidden="true" />
      </span>
      <span className="block text-xs font-bold leading-tight text-primary dark:text-electric">
        {money(FREE_PRICE)} to pay today. Tap for details.
      </span>
    </button>
  );
}

/** The store-publishing price, in the visitor's own currency. */
function StorePrice() {
  const { money } = useLocalizedPrice();
  return <>from {money(extras.storePublishing.price)}</>;
}
