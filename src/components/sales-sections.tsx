import { PhoneSlideshow, type SlideAxis } from "@/components/phone-frame";
import { useEffect, useRef, useState } from "react";
import {
  Apple,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Gift,
  Mail,
  Play,
  PlayCircle,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FOUNDING_OFFER,
  foundingDaysLeft,
  foundingOfferActive,
  foundingSpotsLeft,
} from "@/lib/pricing";
import { projects, type Project } from "@/lib/work";

/** Every call-to-action goes to the intake form, which feeds the n8n workflow. */
export const BOOK_HREF = "#consultation";
export const BOOK_LABEL = "Get Started";

/**
 * Set when a button has already opened the intake itself, so the page-wide
 * "Get Started" handler in the intake does not open it a second time.
 */
let intakeHandledAt = 0;
export const markIntakeHandled = () => {
  intakeHandledAt = Date.now();
};
export const intakeJustHandled = () => Date.now() - intakeHandledAt < 100;

/** Open the intake form with the first answer already filled in. */
export function startIntake(need: "app" | "social" | "website" | "both") {
  markIntakeHandled();
  window.dispatchEvent(new CustomEvent("elevex:need", { detail: need }));
}

/** Open the intake form with a note of the problem the visitor picked. */
export function startWithProblem(problem: string) {
  window.dispatchEvent(new CustomEvent("elevex:problem", { detail: problem }));
}

/* ------------------------------------------------------------------ */
/* Founding-client offer                                               */
/* ------------------------------------------------------------------ */
export function FoundingBadge({ dark = false }: { dark?: boolean }) {
  if (!foundingOfferActive()) return null;
  const left = foundingSpotsLeft();
  return (
    <a
      href="/#founding-offer"
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition-all hover:-translate-y-0.5 ${dark ? "border-electric/40 bg-electric/10 text-electric hover:bg-electric/20" : "border-primary/30 bg-primary/5 text-primary hover:bg-primary/10"}`}
    >
      <Gift className="h-3.5 w-3.5" aria-hidden="true" />
      Founding clients: {FOUNDING_OFFER.short} · {left} of {FOUNDING_OFFER.total} spots
      left
    </a>
  );
}

export function FoundingOfferSection() {
  if (!foundingOfferActive()) return null;
  const left = foundingSpotsLeft();
  return (
    <section id="founding-offer" className="scroll-mt-20 bg-navy py-20 text-cloud md:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8">
        <div>
          <p className="eyebrow text-electric">
            Founding client offer
          </p>
          <h2 className="mt-5 text-4xl font-extrabold leading-tight md:text-5xl">
            We're taking on five founding clients.
          </h2>
          <p className="mt-5 max-w-xl text-lg text-cloud/70">
            Five businesses we can give our full attention to. You pay no build fee and less each
            month. In return, we ask for {FOUNDING_OFFER.ask}.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {[
              "No build fee at all",
              `Your first ${FOUNDING_OFFER.monthsUpFront} months up front, then month to month`,
              `${Math.round(FOUNDING_OFFER.monthlyDiscount * 100)}% off every month, locked for as long as you stay`,
              "A free preview before you pay anything",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3 text-sm font-semibold text-cloud/85">
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-electric"
                  strokeWidth={3}
                  aria-hidden="true"
                />
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <a href={BOOK_HREF}>{BOOK_LABEL}</a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="/#plans">See the prices</a>
            </Button>
          </div>
        </div>

        <div className="rounded-3xl border border-cloud/10 bg-cloud/[0.04] p-8">
          <div className="flex items-center gap-3">
            <Users className="h-6 w-6 text-electric" aria-hidden="true" />
            <p className="text-lg font-extrabold">Founding spots</p>
          </div>
          <div
            className="mt-6 grid grid-cols-5 gap-2"
            aria-label={`${left} of ${FOUNDING_OFFER.total} spots left`}
          >
            {Array.from({ length: FOUNDING_OFFER.total }).map((_, i) => {
              const taken = i < FOUNDING_OFFER.taken;
              return (
                <span
                  key={i}
                  className={`flex aspect-square items-center justify-center rounded-xl border text-sm font-extrabold ${taken ? "border-cloud/10 bg-cloud/10 text-cloud/40 line-through" : "border-electric/50 bg-electric/15 text-electric"}`}
                >
                  {i + 1}
                </span>
              );
            })}
          </div>
          <p className="mt-5 text-3xl font-extrabold">
            {left}{" "}
            <span className="text-base font-semibold text-cloud/60">
              of {FOUNDING_OFFER.total} still available
            </span>
          </p>
          <p className="mt-3 text-sm text-cloud/60">
            Places go in the order clients approve their preview. After the fifth, our normal
            prices apply.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Proof strip                                                         */
/* ------------------------------------------------------------------ */

function StatusPill({ status }: { status: Project["status"] }) {
  const map = {
    live: [
      "Live",
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    ],
    demo: [
      "Try the live demo",
      "border-electric/40 bg-electric/10 text-primary dark:text-electric",
    ],
    soon: ["Coming soon", "border-border bg-secondary text-muted-foreground"],
  } as const;
  const [label, cls] = map[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${cls}`}
    >
      {status === "live" && (
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
      )}
      {label}
    </span>
  );
}

/**
 * Each app's phone gets its own direction and pace, so a page of phones never changes
 * in unison. The direction suits the app: a feed scrolls up, a map moves sideways.
 */
const RHYTHM: Record<string, { axis: SlideAxis; every: number; delay: number }> = {
  "travel-safety-watch": { axis: "y", every: 4200, delay: 2600 },
  "magen-alert": { axis: "mix", every: 3900, delay: 1800 },
  scenzy: { axis: "x", every: 3600, delay: 1500 },
  mywall: { axis: "y", every: 4700, delay: 2900 },
  daywall: { axis: "mix", every: 4100, delay: 4200 },
  travelplay: { axis: "x", every: 5200, delay: 2100 },
  ikigai: { axis: "fade", every: 4400, delay: 3500 },
  wellness: { axis: "fade", every: 4900, delay: 3100 },
};
const DEFAULT_RHYTHM = { axis: "x" as SlideAxis, every: 4300, delay: 2400 };

/** The app's real screens, changing inside a phone (see phone-frame.tsx). */
function SlideShow({ p, compact = false }: { p: Project; compact?: boolean }) {
  // compact: used in the work explorer (smaller on phones so the section stays short)
  const r = RHYTHM[p.id] ?? DEFAULT_RHYTHM;
  return (
    <div
      className="flex h-full items-center justify-center overflow-hidden"
      style={{ background: `linear-gradient(135deg, ${p.accent}26, ${p.accent}08)` }}
    >
      <PhoneSlideshow
        slides={p.slides ?? []}
        label={`${p.name} screens`}
        axis={r.axis}
        interval={r.every}
        startDelay={r.delay}
        className={compact ? "my-6 w-[10.5rem] sm:w-[13rem]" : "my-9 w-[13rem] md:w-[16rem]"}
      />
    </div>
  );
}

function ProjectVisual({ p, compact = false }: { p: Project; compact?: boolean }) {
  if (p.slides?.length) return <SlideShow p={p} compact={compact} />;
  if (p.image && p.imageShape === "phone") {
    return (
      <div className="flex h-full items-end justify-center bg-gradient-to-br from-secondary to-background px-6 pt-8">
        <div className="w-[62%] max-w-[15rem] overflow-hidden rounded-t-[1.75rem] border-[6px] border-b-0 border-navy shadow-2xl">
          <img src={p.image} alt={`${p.name} on a phone`} loading="lazy" className="block w-full" />
        </div>
      </div>
    );
  }
  if (p.image) {
    return (
      <div className="flex h-full items-center bg-gradient-to-br from-secondary to-background p-5 md:p-7">
        <div className="w-full overflow-hidden rounded-xl border bg-navy shadow-xl">
          <div className="flex items-center gap-1.5 border-b border-cloud/10 px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-cloud/25" />
            <span className="h-2 w-2 rounded-full bg-cloud/25" />
            <span className="h-2 w-2 rounded-full bg-cloud/25" />
            <span className="ml-2 truncate rounded bg-cloud/10 px-2 py-0.5 text-[10px] text-cloud/60">
              {p.url?.replace("https://", "")}
            </span>
          </div>
          <img src={p.image} alt={`${p.name} website`} loading="lazy" className="block w-full" />
        </div>
      </div>
    );
  }
  return (
    <div
      className="flex h-full items-center justify-center p-8"
      style={{ background: `linear-gradient(135deg, ${p.accent}22, transparent)` }}
    >
      <div className="text-center">
        <span
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-white"
          style={{ background: p.accent }}
        >
          <Sparkles className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="mt-4 text-lg font-extrabold">{p.name}</p>
        <p className="mt-1 text-xs font-semibold text-muted-foreground">
          {p.url ? p.url.replace("https://", "") : "In development"}
        </p>
      </div>
    </div>
  );
}

function ProjectLinks({ p }: { p: Project }) {
  return (
    <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-6">
      {p.demoUrl && (
        <Button asChild size="sm">
          <a href={p.demoUrl} target="_blank" rel="noopener">
            <PlayCircle className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Open the live demo
          </a>
        </Button>
      )}
      {p.url && p.status !== "soon" && (
        <a
          href={p.url}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:text-electric"
        >
          Visit {p.url.replace("https://", "")}{" "}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

export function FeaturedProject({ p, reverse = false }: { p: Project; reverse?: boolean }) {
  return (
    <article id={p.id} className="scroll-mt-24 overflow-hidden rounded-3xl border bg-card">
      <div className={`grid lg:grid-cols-2 ${reverse ? "lg:[&>*:first-child]:order-2" : ""}`}>
        <div className="min-h-[16rem] border-b lg:border-b-0 lg:border-r">
          <ProjectVisual p={p} />
        </div>
        <div className="flex flex-col p-7 md:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <StatusPill status={p.status} />
            <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {p.kind}
            </span>
          </div>
          <h3 className="mt-4 text-3xl font-extrabold">{p.name}</h3>
          <p className="mt-3 text-muted-foreground">{p.summary}</p>
          <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
            {p.features.map((f) => (
              <li key={f} className="flex gap-2.5 text-sm">
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-xl bg-secondary p-4 text-sm">
            <span className="font-extrabold">Great for: </span>
            <span className="text-muted-foreground">{p.goodFor}</span>
          </p>
          <ProjectLinks p={p} />
        </div>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* App store sticker + badges                                          */
/* ------------------------------------------------------------------ */
/** Tilted sticker on the app visual: "Coming soon on Google Play & the App Store". */
function StoreSticker({ p }: { p: Project }) {
  if (!p.stores) return null;
  const soon = p.stores.google === "soon" || p.stores.apple === "soon";
  return (
    <div className="pointer-events-none absolute left-3 top-3 z-10 -rotate-[4deg] rounded-xl bg-navy px-3 py-2 text-cloud shadow-lg ring-1 ring-white/10">
      <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-electric">
        {soon ? "Coming soon" : "Download now"}
      </p>
      <p className="mt-1 flex items-center gap-2 text-[11px] font-bold">
        <span className="inline-flex items-center gap-1">
          <Play className="h-3 w-3 fill-current" aria-hidden="true" /> Google Play
        </span>
        <span className="text-cloud/40">·</span>
        <span className="inline-flex items-center gap-1">
          <Apple className="h-3 w-3" aria-hidden="true" /> App Store
        </span>
      </p>
    </div>
  );
}

function StoreBadge({
  store,
  status,
  url,
}: {
  store: "google" | "apple";
  status: "soon" | "live";
  url?: string | undefined;
}) {
  const Icon = store === "google" ? Play : Apple;
  const name = store === "google" ? "Google Play" : "App Store";
  const top =
    status === "live" ? (store === "google" ? "Get it on" : "Download on the") : "Coming soon to";
  const body = (
    <>
      <Icon
        className={`h-5 w-5 shrink-0 ${store === "google" ? "fill-current" : ""}`}
        aria-hidden="true"
      />
      <span className="flex flex-col leading-tight">
        <span className="text-xs font-semibold uppercase tracking-wider opacity-70">{top}</span>
        <span className="text-sm font-extrabold">{name}</span>
      </span>
    </>
  );
  const cls =
    "inline-flex items-center gap-2 rounded-xl border border-navy/80 bg-navy px-3 py-1.5 text-cloud";
  if (status === "live" && url) {
    return (
      <a href={url} target="_blank" rel="noopener" className={`${cls} hover:bg-navy/85`}>
        {body}
      </a>
    );
  }
  // Not out yet: a quiet label, so it doesn't look like a store button you can tap.
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-muted-foreground/40 px-3 py-1 text-xs font-semibold text-muted-foreground">
      <Icon className={`h-3.5 w-3.5 shrink-0 ${store === "google" ? "fill-current" : ""}`} aria-hidden="true" />
      Coming soon to {name}
    </span>
  );
}

function StoreBadges({ p }: { p: Project }) {
  if (!p.stores) return null;
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      <StoreBadge store="google" status={p.stores.google} url={p.stores.googleUrl} />
      <StoreBadge store="apple" status={p.stores.apple} url={p.stores.appleUrl} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Work explorer: every app in one compact, tabbed showcase            */
/* ------------------------------------------------------------------ */
const GROUP_LABEL: Record<Project["group"], string> = {
  live: "Live apps",
  demo: "Industry demos",
  free: "More apps",
  next: "Coming next",
};

function NextVisual() {
  return (
    <div className="relative flex h-full min-h-[19rem] items-center justify-center overflow-hidden bg-navy p-8 text-center text-cloud">
      <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(rgba(125,211,252,0.35)_1px,transparent_1px)] [background-size:18px_18px]" />
      <div className="relative">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-electric/15 ring-1 ring-electric/40">
          <Sparkles
            className="h-7 w-7 text-electric motion-safe:animate-pulse"
            aria-hidden="true"
          />
        </div>
        <p className="mt-5 text-2xl font-extrabold">Watch this space</p>
        <p className="mt-2 text-sm text-cloud/70">New products in the workshop</p>
        <div className="mt-5 flex justify-center gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((n) => (
            <span
              key={n}
              className="h-2 w-2 rounded-full bg-electric motion-safe:animate-bounce"
              style={{ animationDelay: `${n * 150}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function ExplorerChip({
  p,
  active,
  index,
  onPick,
}: {
  p: Project;
  active: boolean;
  index: number;
  onPick: () => void;
}) {
  const thumb = p.icon ?? p.slides?.[0]?.src ?? p.image;
  return (
    <button
      type="button"
      role="tab"
      id={`work-tab-${p.id}`}
      aria-selected={active}
      aria-controls="work-panel"
      data-i={index}
      onClick={onPick}
      className={`flex shrink-0 snap-start items-center gap-2.5 rounded-full border py-1.5 pl-1.5 pr-4 text-sm font-bold transition-all ${
        active
          ? "border-primary bg-primary text-primary-foreground shadow-md"
          : "border-border bg-card text-foreground hover:-translate-y-0.5 hover:border-primary/50"
      }`}
    >
      <span
        className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full ring-2 ring-white/60"
        style={{ background: p.accent }}
      >
        {thumb ? (
          <img
            src={thumb}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <Sparkles className="m-2 h-4 w-4 text-white" aria-hidden="true" />
        )}
      </span>
      <span className="whitespace-nowrap">{p.name}</span>
      {p.status === "live" && p.group === "live" && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${active ? "bg-white" : "bg-emerald-500"} motion-safe:animate-pulse`}
          aria-label="live"
        />
      )}
    </button>
  );
}

/**
 * All our work in one compact block: a scrollable row of app tabs (grouped), and one
 * panel that shows the chosen app. Swipe, arrows or tabs move between apps.
 * `full` shows every feature and the "Great for" line (used on /work).
 */
export function WorkExplorer({ full = false }: { full?: boolean }) {
  const [idx, setIdx] = useState(0);
  const railRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const first = useRef(true);
  const p = projects[idx]!;
  const count = projects.length;
  const go = (n: number) => setIdx((n + count) % count);

  // /work#travel-safety-watch opens that app.
  useEffect(() => {
    const pick = () => {
      const i = projects.findIndex((x) => x.id === window.location.hash.slice(1));
      if (i >= 0) {
        setIdx(i);
        document.getElementById("work-explorer")?.scrollIntoView({ block: "start" });
      }
    };
    pick();
    window.addEventListener("hashchange", pick);
    return () => window.removeEventListener("hashchange", pick);
  }, []);

  // Keep the active tab in view inside the row (without moving the page).
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const rail = railRef.current;
    const chip = rail?.querySelector<HTMLElement>(`[data-i="${idx}"]`);
    if (rail && chip) {
      rail.scrollTo({
        left: chip.offsetLeft - rail.clientWidth / 2 + chip.clientWidth / 2,
        behavior: "smooth",
      });
    }
  }, [idx]);

  const groups = (["live", "demo", "free", "next"] as const).map((g) => ({
    g,
    items: projects.map((x, i) => ({ x, i })).filter(({ x }) => x.group === g),
  }));
  const next = projects[(idx + 1) % count]!;
  const features = full ? p.features : p.features.slice(0, 4);
  const [more, setMore] = useState(false);

  return (
    <div id="work-explorer" className="scroll-mt-24">
      {/* Tabs */}
      <div
        ref={railRef}
        role="tablist"
        aria-label="Our apps and demos"
        className="-mx-5 flex snap-x items-end gap-5 overflow-x-auto px-5 pb-3 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {groups.map(({ g, items }) => (
          <div key={g} className="flex shrink-0 flex-col gap-2">
            <span className="pl-2 text-xs font-extrabold uppercase tracking-widest text-muted-foreground">
              {GROUP_LABEL[g]}
            </span>
            <div className="flex gap-2">
              {items.map(({ x, i }) => (
                <ExplorerChip
                  key={x.id}
                  p={x}
                  index={i}
                  active={i === idx}
                  onPick={() => setIdx(i)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Panel */}
      <div
        id="work-panel"
        role="tabpanel"
        aria-labelledby={`work-tab-${p.id}`}
        className="mt-4 overflow-hidden rounded-3xl border bg-card shadow-sm"
        onTouchStart={(e) => {
          touchX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          const end = e.changedTouches[0]?.clientX;
          touchX.current = null;
          if (start == null || end == null) return;
          const dx = end - start;
          if (Math.abs(dx) > 60) go(idx + (dx < 0 ? 1 : -1));
        }}
      >
        <div
          key={p.id}
          className="grid motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 lg:grid-cols-[minmax(0,26rem)_1fr]"
        >
          <div className="relative border-b lg:border-b-0 lg:border-r">
            {p.group === "next" ? <NextVisual /> : <ProjectVisual p={p} compact />}
            <StoreSticker p={p} />
          </div>
          <div className="flex min-w-0 flex-col p-5 md:p-9">
            <div className="flex flex-wrap items-center gap-2">
              {p.group !== "next" && <StatusPill status={p.status} />}
              <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                {p.kind}
              </span>
            </div>
            <h3 className="mt-3 text-2xl font-extrabold md:text-3xl">{p.name}</h3>
            <p className={`mt-3 text-muted-foreground ${full || more ? "" : "max-md:line-clamp-3"}`}>{p.summary}</p>
            {!full && (
              <button
                type="button"
                onClick={() => setMore((v) => !v)}
                aria-expanded={more}
                className="mt-2 inline-flex min-h-10 items-center self-start text-sm font-bold text-primary md:hidden"
              >
                {more ? "Show less" : "Read more"}
              </button>
            )}
            <ul className={`mt-5 gap-2 sm:grid-cols-2 ${full || more ? "grid" : "hidden md:grid"}`}>
              {features.map((f) => (
                <li key={f} className="flex gap-2 text-sm">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <StoreBadges p={p} />
            {full && p.group !== "next" && (
              <p className="mt-5 rounded-xl bg-secondary p-4 text-sm">
                <span className="font-extrabold">Great for: </span>
                <span className="text-muted-foreground">{p.goodFor}</span>
              </p>
            )}
            {p.group === "next" ? (
              <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-6">
                <Button asChild size="sm">
                  <a href={BOOK_HREF}>Have an idea? Tell us about it</a>
                </Button>
                <a
                  href="mailto:sales@elevex.digital?subject=Keep%20me%20posted%20on%20new%20ELEVEX%20products"
                  className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:text-electric"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" /> Get updates
                </a>
              </div>
            ) : (
              <ProjectLinks p={p} />
            )}

            {/* Prev / next */}
            <div className="mt-6 flex items-center justify-between gap-3 border-t pt-4">
              <button
                type="button"
                onClick={() => go(idx - 1)}
                aria-label="Previous app"
                className="grid h-10 w-10 place-items-center rounded-full border transition-colors hover:border-primary hover:text-primary"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <span className="text-xs font-bold text-muted-foreground" aria-live="polite">
                {idx + 1} / {count}
              </span>
              <button
                type="button"
                onClick={() => go(idx + 1)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-bold transition-colors hover:border-primary hover:text-primary"
              >
                <span className="max-[380px]:hidden">Next:</span> {next.name}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Home page "Our work": the compact explorer. */
export function WorkShowcase() {
  return (
    <section id="work" className="scroll-mt-20 border-b bg-secondary py-14 md:py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="eyebrow text-primary">Our work</p>
        <div className="mt-3 grid gap-3 lg:grid-cols-2 lg:items-end lg:gap-6">
          <h2 className="text-3xl font-extrabold leading-tight md:text-5xl">
            Real apps you can open and try.
          </h2>
          <p className="max-w-xl text-base text-muted-foreground md:text-lg">
            We built and run every one of these. Open a demo and click around. Yours would be
            made the same way, around how you work.
          </p>
        </div>
        <div className="mt-7 md:mt-10">
          <WorkExplorer />
        </div>
        <div className="mt-8 text-center">
          <Button asChild size="lg" variant="outline">
            <a href="/work">
              See all projects <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}

/** Industry pages: show the matching live demo right under the hero. */
export function IndustryDemo({ projectId }: { projectId: string }) {
  const p = projects.find((x) => x.id === projectId);
  if (!p) return null;
  return (
    <section className="bg-secondary py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="eyebrow text-primary">
          {p.status === "soon" ? "Coming soon" : "See it working"}
        </p>
        <h2 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight md:text-4xl">
          {p.status === "soon"
            ? "A live demo for your industry is on its way."
            : "Open a live demo of the platform we'd build for you."}
        </h2>
        <div className="mt-10">
          <FeaturedProject p={p} />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Promotion: bar, floating card, hero offer, trust stats              */
/* ------------------------------------------------------------------ */
const DISMISS_BAR = "elevex-promo-bar-closed";
const DISMISS_FLOAT = "elevex-promo-float-closed";

/** Days left, computed in the browser so server and client never disagree. */
function useOfferCountdown() {
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => setDays(foundingDaysLeft()), []);
  return days;
}

function offerLine(days: number | null) {
  const left = foundingSpotsLeft();
  const spots = `${left} of ${FOUNDING_OFFER.total} spots left`;
  return days === null
    ? spots
    : `${spots} · ends ${FOUNDING_OFFER.endsLabel} (${days} day${days === 1 ? "" : "s"})`;
}

/** Slim announcement bar shown above the header on every page. */
export function PromoBar({ className = "relative z-10" }: { className?: string }) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    try {
      if (sessionStorage.getItem(DISMISS_BAR)) setOpen(false);
    } catch {
      /* storage unavailable */
    }
  }, []);
  if (!foundingOfferActive() || !open) return null;
  return (
    <div className={`${className} border-b border-cloud/10 bg-primary/25 text-cloud`}>
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-x-3 gap-y-1 px-10 py-2 text-center text-[13px] font-semibold sm:flex-row">
        <Gift className="hidden h-4 w-4 shrink-0 text-electric sm:block" aria-hidden="true" />
        <p>
          <span className="font-extrabold">Founding clients:</span> {FOUNDING_OFFER.short}
          <span className="hidden text-cloud/70 md:inline">, for our first {FOUNDING_OFFER.total} clients</span>
        </p>
        <a
          href="https://elevex.digital/#founding-offer"
          className="-my-2 inline-flex min-h-10 shrink-0 items-center px-1 font-bold text-electric underline-offset-4 hover:underline"
        >
          How it works
        </a>
      </div>
      <button
        type="button"
        onClick={() => {
          setOpen(false);
          try {
            sessionStorage.setItem(DISMISS_BAR, "1");
          } catch {
            /* storage unavailable */
          }
        }}
        aria-label="Hide offer bar"
        className="absolute right-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-cloud/70 hover:bg-cloud/10 hover:text-cloud"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

/** Floating offer card, bottom-left, appears after the hero. */
export function FloatingOffer() {
  const days = useOfferCountdown();
  const [show, setShow] = useState(false);
  const [closed, setClosed] = useState(true);
  useEffect(() => {
    try {
      setClosed(!!sessionStorage.getItem(DISMISS_FLOAT));
    } catch {
      setClosed(false);
    }
    const onScroll = () => {
      const pastHero = window.scrollY > window.innerHeight * 0.9;
      const booking = document.getElementById("consultation");
      const atBooking = booking
        ? booking.getBoundingClientRect().top < window.innerHeight * 0.8
        : false;
      setShow(pastHero && !atBooking);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!foundingOfferActive() || closed) return null;
  const left = foundingSpotsLeft();
  const motion = show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0";
  return (
    <>
      {/* Phones: one slim row that leaves room for the buttons on the right */}
      <a
        href="/#consultation"
        aria-label={`Founding offer: ${FOUNDING_OFFER.short}, ${left} spots left. ${BOOK_LABEL}`}
        className={`fixed bottom-4 left-3 z-40 flex h-12 w-[calc(100vw-5.5rem)] items-center gap-2 rounded-full border border-primary/25 bg-background/95 pl-3 pr-1.5 shadow-[0_12px_30px_-12px_rgba(10,20,60,0.5)] backdrop-blur transition-all duration-300 sm:hidden ${motion}`}
      >
        <Gift className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-xs font-bold">
          No build fee · {left} spot{left === 1 ? "" : "s"} left
        </span>
        <span className="shrink-0 rounded-full bg-primary px-3 py-2 text-xs font-extrabold text-primary-foreground">
          Get Started
        </span>
      </a>
      <aside
        aria-label="Founding client offer"
        className={`fixed bottom-4 left-4 z-40 hidden w-[19rem] rounded-2xl sm:block border border-primary/25 bg-background/95 p-4 shadow-[0_20px_50px_-20px_rgba(10,20,60,0.45)] backdrop-blur transition-all duration-300 ${motion}`}
      >
        <button
          type="button"
          onClick={() => {
            setClosed(true);
            try {
              sessionStorage.setItem(DISMISS_FLOAT, "1");
            } catch {
              /* storage unavailable */
            }
          }}
          aria-label="Hide offer"
          className="absolute right-2 top-2 rounded-full p-1 text-muted-foreground hover:bg-secondary"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-primary">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-electric" />
          </span>
          Founding offer · {left} spot{left === 1 ? "" : "s"} left
        </p>
        <p className="mt-1.5 pr-4 text-sm font-extrabold leading-snug">
          {FOUNDING_OFFER.short}
        </p>
        {days !== null && (
          <p className="mt-0.5 text-xs text-muted-foreground">
            Ends {FOUNDING_OFFER.endsLabel} — {days} days to go
          </p>
        )}
        <a
          href="/#consultation"
          className="mt-3 flex h-10 items-center justify-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground transition-opacity hover:opacity-90"
        >
          {BOOK_LABEL} →
        </a>
        <a
          href="mailto:sales@elevex.digital?subject=Founding%20client%20offer"
          className="mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <Mail className="h-3.5 w-3.5" aria-hidden="true" /> or email sales@elevex.digital
        </a>
      </aside>
    </>
  );
}

/** Offer card that sits in the hero, under the headline. */
export function HeroOffer() {
  const days = useOfferCountdown();
  if (!foundingOfferActive()) return null;
  const left = foundingSpotsLeft();
  return (
    <a
      href="#founding-offer"
      className="group mt-7 flex max-w-xl items-center gap-4 rounded-2xl border border-electric/35 bg-gradient-to-r from-electric/15 to-primary/10 p-4 transition-all hover:-translate-y-0.5 hover:border-electric/60"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-electric text-navy">
        <Gift className="h-6 w-6" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-extrabold uppercase tracking-wider text-electric">
          Founding client offer · {left} of {FOUNDING_OFFER.total} spots left
        </span>
        <span className="mt-0.5 block text-base font-extrabold text-cloud md:text-lg">
          {FOUNDING_OFFER.short}
        </span>
        <span className="block text-xs text-cloud/65">
          {days !== null ? `Ends ${FOUNDING_OFFER.endsLabel} · ${days} days to go · ` : ""}See the
          details →
        </span>
      </span>
    </a>
  );
}

/** Quiet credibility row under the hero buttons. */
export function TrustStats({ dark = false }: { dark?: boolean }) {
  const live = projects.filter((p) => p.status !== "soon").length;
  const items: [string, string][] = [
    [`${live}`, "live platforms we built and run"],
    ["2–6 wks", "from approval to launch"],
    ["Free", "preview before you pay anything"],
    ["Guaranteed", "or your build fee back"],
  ];
  return (
    <dl
      className={`mt-9 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-4 border-t pt-6 sm:grid-cols-4 ${dark ? "border-cloud/10" : ""}`}
    >
      {items.map(([v, l]) => (
        <div key={l}>
          <dt className={`text-xl font-extrabold ${dark ? "text-cloud" : ""}`}>{v}</dt>
          <dd
            className={`mt-0.5 text-xs leading-snug ${dark ? "text-cloud/60" : "text-muted-foreground"}`}
          >
            {l}
          </dd>
        </div>
      ))}
    </dl>
  );
}


/**
 * Phones only: one slim bar with the main button. It appears once the visitor has scrolled past the
 * top of the page and steps aside while the questions are on screen, so it never covers the form.
 * The right edge is left clear for the back-to-top and chat buttons.
 */
export function StickyBookBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      const pastHero = window.scrollY > window.innerHeight * 0.9;
      const form = document.getElementById("consultation")?.getBoundingClientRect();
      const formInView = !!form && form.top < window.innerHeight * 0.85 && form.bottom > window.innerHeight * 0.15;
      setShow(pastHero && !formInView);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  if (!show) return null;
  const offer = foundingOfferActive();
  const left = foundingSpotsLeft();
  return (
    <a
      href="/#consultation"
      aria-label={`${BOOK_LABEL}: free preview before you pay`}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-3 z-40 flex h-12 w-[calc(100vw-5.5rem)] items-center gap-2 rounded-full border border-primary/25 bg-background/95 pl-4 pr-1.5 shadow-[0_12px_30px_-12px_rgba(10,20,60,0.5)] backdrop-blur sm:hidden"
    >
      <span className="min-w-0 flex-1 truncate text-xs font-bold">
        {offer ? `No build fee · ${left} spot${left === 1 ? "" : "s"} left` : "Free preview. Pay nothing till you've seen it"}
      </span>
      <span className="shrink-0 rounded-full bg-primary px-3 py-2 text-xs font-extrabold text-primary-foreground">{BOOK_LABEL}</span>
    </a>
  );
}
