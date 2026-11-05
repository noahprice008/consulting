import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Gift,
  Mail,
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

/** Every "book a call" button goes to the intake form, which feeds the n8n booking workflow. */
export const BOOK_HREF = "#consultation";
export const BOOK_LABEL = "Book a free demo call";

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
      Founding clients: 50% off setup + first month free · {left} of {FOUNDING_OFFER.total} spots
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
          <p className="text-xs font-extrabold uppercase tracking-widest text-electric">
            Founding client offer
          </p>
          <h2 className="mt-5 text-4xl font-extrabold leading-tight md:text-5xl">
            Be one of our first five clients — and pay half the setup.
          </h2>
          <p className="mt-5 max-w-xl text-lg text-cloud/70">
            We're choosing five businesses to grow with. You get our full attention and a founding
            price. In return, we ask for {FOUNDING_OFFER.ask}.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {[
              "50% off the one-off setup fee",
              "Your first month's plan free",
              "Free homepage preview before you pay",
              "Same launch guarantee as every client",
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
              <a href={BOOK_HREF}>Claim a founding spot →</a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="/#pricing">See founding prices</a>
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
            When the five spots are gone, the offer closes. Spots are given in the order clients
            approve their preview.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Proof strip                                                         */
/* ------------------------------------------------------------------ */
export function ProofStrip() {
  const shown = projects.filter((p) => p.status !== "soon");
  return (
    <section aria-label="Platforms we've built" className="border-b bg-background py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-5 md:flex-row md:justify-between lg:px-8">
        <p className="text-xs font-extrabold uppercase tracking-widest text-muted-foreground">
          Live platforms we built and run
        </p>
        <ul className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2">
          {shown.map((p) => (
            <li key={p.id}>
              <a
                href={`/work#${p.id}`}
                className="inline-flex items-center gap-2 text-sm font-extrabold text-foreground/75 transition-colors hover:text-primary"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ background: p.accent }}
                  aria-hidden="true"
                />
                {p.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Work showcase                                                       */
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

/** Auto-playing slideshow for tall promo slides. Pauses on hover/focus and for reduced motion. */
function SlideShow({ p, compact = false }: { p: Project; compact?: boolean }) {
  const slides = p.slides ?? [];
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), {
      threshold: 0.3,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (paused || !inView || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % slides.length), 3500);
    return () => window.clearInterval(t);
  }, [paused, inView, slides.length]);
  return (
    <div
      ref={ref}
      className="relative flex h-full items-center justify-center overflow-hidden"
      style={{ background: `linear-gradient(135deg, ${p.accent}26, ${p.accent}08)` }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${p.name} screenshots`}
    >
      <div
        className={`relative aspect-[9/16] overflow-hidden rounded-2xl shadow-2xl ring-1 ring-black/10 ${compact ? "my-7 h-[22rem]" : "my-9 h-[28rem] md:h-[34rem]"}`}
      >
        {slides.map((s, n) => (
          <img
            key={s.src}
            src={s.src}
            alt={s.alt}
            loading="lazy"
            aria-hidden={n !== i}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${n === i ? "scale-100 opacity-100" : "scale-[1.03] opacity-0"}`}
          />
        ))}
      </div>
      {slides.length > 1 && (
        <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1.5">
          {slides.map((s, n) => (
            <button
              key={s.src}
              type="button"
              onClick={() => setI(n)}
              aria-label={`Show slide ${n + 1} of ${slides.length}`}
              aria-current={n === i}
              className={`h-1.5 rounded-full transition-all ${n === i ? "w-6 bg-foreground/70" : "w-1.5 bg-foreground/25 hover:bg-foreground/45"}`}
            />
          ))}
        </div>
      )}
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

export function ProjectCard({ p }: { p: Project }) {
  return (
    <article
      id={p.id}
      className="group grid scroll-mt-24 overflow-hidden rounded-3xl border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:grid-cols-[minmax(0,15rem)_1fr]"
    >
      <div className="h-[26rem] border-b sm:h-auto sm:min-h-[24rem] sm:border-b-0 sm:border-r">
        <ProjectVisual p={p} compact />
      </div>
      <div className="flex min-w-0 flex-col p-6 md:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill status={p.status} />
        </div>
        <h3 className="mt-3 text-2xl font-extrabold">{p.name}</h3>
        <p className="mt-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          {p.kind}
        </p>
        <p className="mt-3 text-sm text-muted-foreground">{p.summary}</p>
        <ul className="mt-4 grid gap-1.5">
          {p.features.slice(0, 3).map((f) => (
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
        <ProjectLinks p={p} />
      </div>
    </article>
  );
}

/** Home-page version: ABC Security featured, the rest as cards. */
export function WorkShowcase() {
  const featured = projects.find((p) => p.id === "abc-security")!;
  const rest = projects.filter((p) => p.id !== "abc-security");
  return (
    <section id="work" className="scroll-mt-20 bg-secondary py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="text-xs font-extrabold uppercase tracking-widest text-primary">Our work</p>
        <div className="mt-5 grid gap-6 lg:grid-cols-2 lg:items-end">
          <h2 className="text-4xl font-extrabold leading-tight md:text-5xl">
            Don't take our word for it. Try it.
          </h2>
          <p className="max-w-xl text-lg text-muted-foreground">
            Every platform below is live right now and built by us. Open the demo, click around —
            this is the kind of system we build for you.
          </p>
        </div>
        <div className="mt-12">
          <FeaturedProject p={featured} />
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {rest
            .filter((p) => p.status !== "soon")
            .slice(0, 4)
            .map((p) => (
              <ProjectCard key={p.id} p={p} />
            ))}
        </div>
        <div className="mt-10 text-center">
          <Button asChild size="lg" variant="outline">
            <a href="/work">
              See all our work <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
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
        <p className="text-xs font-extrabold uppercase tracking-widest text-primary">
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
export function PromoBar() {
  const days = useOfferCountdown();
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
    <div className="relative z-10 bg-gradient-to-r from-primary via-[#3b5bff] to-electric text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-x-3 gap-y-1 px-10 py-2 text-center text-[13px] font-semibold sm:flex-row">
        <Gift className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />
        <p>
          <span className="font-extrabold">Founding client offer:</span> 50% off setup + first month
          free
          <span className="hidden opacity-90 md:inline"> · {offerLine(days)}</span>
        </p>
        <a
          href="/#founding-offer"
          className="shrink-0 rounded-full bg-white/20 px-3 py-0.5 text-xs font-extrabold transition-colors hover:bg-white/30"
        >
          Claim your spot →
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
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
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
        aria-label={`Founding offer: 50% off setup, ${left} spots left. ${BOOK_LABEL}`}
        className={`fixed bottom-4 left-3 z-40 flex h-12 w-[calc(100vw-5.5rem)] items-center gap-2 rounded-full border border-primary/25 bg-background/95 pl-3 pr-1.5 shadow-[0_12px_30px_-12px_rgba(10,20,60,0.5)] backdrop-blur transition-all duration-300 sm:hidden ${motion}`}
      >
        <Gift className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-xs font-bold">
          50% off setup · {left} spot{left === 1 ? "" : "s"} left
        </span>
        <span className="shrink-0 rounded-full bg-primary px-3 py-2 text-xs font-extrabold text-primary-foreground">
          Book a call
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
        <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-primary">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-electric" />
          </span>
          Founding offer · {left} spot{left === 1 ? "" : "s"} left
        </p>
        <p className="mt-1.5 pr-4 text-sm font-extrabold leading-snug">
          50% off setup + your first month free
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
        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-electric">
          Founding client offer · {left} of {FOUNDING_OFFER.total} spots left
        </span>
        <span className="mt-0.5 block text-base font-extrabold text-cloud md:text-lg">
          50% off setup + your first month free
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
    ["Free", "homepage preview before you pay"],
    ["Guaranteed", "or your setup fee back"],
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
