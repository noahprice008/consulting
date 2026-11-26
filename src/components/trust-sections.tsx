import { ArrowUpRight, Bot, Workflow, CreditCard, MessageSquareText, Zap, MapPin, Mail } from "lucide-react";
import { NEXT_AVAILABLE } from "@/lib/pricing";

/* ------------------------------------------------------------------ */
/* Founder — set FOUNDER_PHOTO to "/founder.jpg" once the photo is in /public */
/* ------------------------------------------------------------------ */
const FOUNDER_PHOTO = "/founder.jpg";
const FOUNDER_NAME = "Noah Price";

export function FounderSection({ compact = false }: { compact?: boolean }) {
  return (
    <section id="about" aria-label="About ELEVEX" className="scroll-mt-20 bg-secondary py-20 md:py-28">
      <div className={`mx-auto grid max-w-7xl items-center px-5 lg:px-8 ${compact ? "gap-8 lg:grid-cols-[0.6fr_1.4fr] lg:gap-12" : "gap-12 lg:grid-cols-[0.8fr_1.2fr]"}`}>
        <div className={`relative mx-auto w-full ${compact ? "max-w-[13rem] lg:max-w-xs" : "max-w-sm"}`}>
          <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-electric/30 via-primary/10 to-transparent blur-2xl" aria-hidden="true" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border bg-navy">
            {FOUNDER_PHOTO ? (
              <img src={FOUNDER_PHOTO} alt={`${FOUNDER_NAME}, Founder and Lead Developer of ELEVEX`} width={800} height={1000} loading="lazy" className="h-full w-full object-cover" />
            ) : (
              <FounderPlaceholder />
            )}
          </div>
        </div>
        <div>
          <p className="eyebrow text-primary">About ELEVEX</p>
          <h2 className="mt-5 text-4xl font-extrabold leading-tight md:text-5xl">Big-company technology, built for businesses like yours.</h2>
          <div className="mt-6 max-w-2xl space-y-4 text-lg text-muted-foreground">
            <p>We started ELEVEX because small businesses deserve the same technology big companies use — without the jargon, the six-month projects or the scary invoices.</p>
            {!compact && (
              <>
                <p>We build and run our own live platforms every day, with the latest AI and automation tools. Then we set the same tools up for you, and explain them in plain English.</p>
                <p className="font-semibold text-foreground">Every project is planned with you, built properly and looked after afterwards. If something needs fixing, you message us and it's handled.</p>
              </>
            )}
          </div>
          <figure className="mt-8 max-w-2xl rounded-2xl border bg-background p-6">
            <blockquote className="text-lg font-semibold leading-relaxed">
              “I lead every ELEVEX project personally, from the first call to launch and beyond. You get the same tools and care we put into our own platforms — and someone who answers when you call.”
            </blockquote>
            <figcaption className="mt-4 text-sm">
              <span className="font-extrabold">{FOUNDER_NAME}</span>
              <span className="text-muted-foreground"> · Founder & Lead Developer, ELEVEX</span>
            </figcaption>
          </figure>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            <a href="mailto:sales@elevex.digital" className="inline-flex items-center gap-2 font-semibold text-primary hover:text-electric"><Mail className="h-4 w-4" aria-hidden="true" />sales@elevex.digital</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function FounderPlaceholder() {
  return (
    <svg viewBox="0 0 400 500" className="h-full w-full" role="img" aria-label="Founder portrait coming soon">
      <defs>
        <radialGradient id="fp-glow" cx="50%" cy="38%" r="60%">
          <stop offset="0%" stopColor="var(--electric)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--navy)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="500" fill="var(--navy)" />
      <rect width="400" height="500" fill="url(#fp-glow)" />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={30 + ((i * 97) % 340)} cy={40 + ((i * 61) % 420)} r={i % 4 === 0 ? 2.5 : 1.5} fill="var(--electric)" opacity={0.35} />
      ))}
      <circle cx="200" cy="190" r="70" fill="none" stroke="var(--electric)" strokeOpacity="0.5" strokeWidth="2" />
      <path d="M90 420c18-80 70-120 110-120s92 40 110 120" fill="none" stroke="var(--electric)" strokeOpacity="0.5" strokeWidth="2" />
      <text x="200" y="205" textAnchor="middle" fontFamily="Manrope, sans-serif" fontWeight="800" fontSize="44" fill="var(--cloud)">EX</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Built by ELEVEX — our own live platforms as proof                   */
/* To use real screenshots: add /public/builds/magen-alert.png etc and */
/* set `screenshot` below.                                              */
/* ------------------------------------------------------------------ */
const builds = [
  {
    name: "Magen Alert",
    url: "https://magenalert.com",
    domain: "magenalert.com",
    line: "Real-time safety alerts for Jewish communities worldwide, country by country. It collects reports from official sources and the news around the clock, checks them with AI and publishes them automatically — then sends a push alert to people nearby.",
    points: ["Runs 24/7, fully automated", "AI reviews every report", "Push alerts near you", "Live world map", "English & Hebrew"],
    screenshot: "",
    accent: "#ef4444",
  },
  {
    name: "Travel Safety Watch",
    url: "https://travelsafetywatch.com",
    domain: "travelsafetywatch.com",
    line: "Travel informed. Weather warnings, official travel advice and local news for destinations worldwide — local-language reports translated and turned into calm, clear alerts for your trip.",
    points: ["Covers the whole world", "Local news translated", "Trip-based push alerts", "Built and run by us"],
    screenshot: "",
    accent: "#14b8a6",
  },
];

export function BuiltByElevex() {
  return (
    <section id="our-platforms" aria-label="Platforms built by ELEVEX" className="bg-navy py-20 text-cloud md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <p className="eyebrow text-electric">Proof, not promises</p>
        <div className="mt-5 grid gap-6 lg:grid-cols-2 lg:items-end">
          <h2 className="text-4xl font-extrabold leading-tight md:text-5xl">We build and run our own live platforms.</h2>
          <p className="max-w-xl text-lg text-cloud/65">These are ELEVEX's own products — live right now, running on the same AI and automation we set up for clients. Have a look before you talk to us.</p>
        </div>
        <div className="mt-14 grid gap-8 lg:grid-cols-2">
          {builds.map((b) => (
            <article key={b.name} className="group flex flex-col overflow-hidden rounded-2xl border border-cloud/10 bg-cloud/[0.03] transition-all duration-300 hover:-translate-y-1 hover:border-electric/40">
              <div className="relative overflow-hidden border-b border-cloud/10 bg-gradient-to-br from-cloud/[0.06] to-transparent p-5 md:p-7">
                <BrowserFrame domain={b.domain}>
                  {b.screenshot ? <img src={b.screenshot} alt={`${b.name} live platform`} className="block w-full" loading="lazy" /> : <AlertsMock accent={b.accent} title={b.name} />}
                </BrowserFrame>
              </div>
              <div className="flex flex-1 flex-col p-7 md:p-8">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-2xl font-extrabold">{b.name}</h3>
                  <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-bold text-emerald-300"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />Live</span>
                </div>
                <p className="mt-3 text-cloud/70">{b.line}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {b.points.map((p) => <li key={p} className="rounded-full border border-cloud/15 px-3 py-1 text-xs font-semibold text-cloud/70">{p}</li>)}
                </ul>
                <a href={b.url} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex items-center gap-2 self-start text-sm font-bold text-electric hover:underline">
                  Visit {b.domain} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function BrowserFrame({ domain, children }: { domain: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-cloud/15 bg-navy shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] transition-transform duration-500 group-hover:scale-[1.015]">
      <div className="flex items-center gap-2 border-b border-cloud/10 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-cloud/20" /><span className="h-2.5 w-2.5 rounded-full bg-cloud/20" /><span className="h-2.5 w-2.5 rounded-full bg-cloud/20" />
        <span className="ml-3 flex-1 truncate rounded-md bg-cloud/[0.06] px-3 py-1 text-[11px] text-cloud/50">{domain}</span>
      </div>
      {children}
    </div>
  );
}

/** Illustrative alerts dashboard (artwork, not a screenshot). */
function AlertsMock({ accent, title }: { accent: string; title: string }) {
  const rows = [
    { w: 78, level: 1 },
    { w: 62, level: 0 },
    { w: 70, level: 2 },
    { w: 54, level: 0 },
  ];
  const levelColor = (l: number) => (l === 1 ? accent : l === 2 ? "#eab308" : "#38bdf8");
  return (
    <svg viewBox="0 0 560 300" className="block w-full" role="img" aria-label={`${title} — illustrative view`}>
      <rect width="560" height="300" fill="#0b1220" />
      <text x="24" y="36" fill="#e2e8f0" fontFamily="Manrope, sans-serif" fontWeight="800" fontSize="16">{title}</text>
      <rect x="430" y="20" width="106" height="24" rx="12" fill={accent} opacity="0.15" />
      <circle cx="446" cy="32" r="4" fill={accent} />
      <text x="456" y="36" fill={accent} fontFamily="Manrope, sans-serif" fontWeight="700" fontSize="11">LIVE FEED</text>
      {/* map panel */}
      <rect x="24" y="60" width="250" height="216" rx="12" fill="#111a2e" />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M24 ${80 + i * 22} Q 150 ${70 + i * 22 + (i % 2 ? 14 : -10)} 274 ${84 + i * 22}`} stroke="#1e2a44" fill="none" />
      ))}
      {([[90, 120, 1], [170, 160, 2], [120, 210, 0], [215, 110, 1], [200, 230, 0]] as const).map(([x, y, l], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="14" fill={levelColor(l)} opacity="0.15" />
          <circle cx={x} cy={y} r="5" fill={levelColor(l)} />
        </g>
      ))}
      {/* alert list */}
      {rows.map((r, i) => (
        <g key={i} transform={`translate(290 ${60 + i * 56})`}>
          <rect width="246" height="46" rx="10" fill="#111a2e" />
          <rect x="0" y="0" width="4" height="46" rx="2" fill={levelColor(r.level)} />
          <rect x="16" y="12" width={r.w * 2} height="8" rx="4" fill="#cbd5e1" opacity="0.8" />
          <rect x="16" y="28" width={r.w * 1.4} height="6" rx="3" fill="#64748b" opacity="0.7" />
          <text x="230" y="20" textAnchor="end" fill="#64748b" fontFamily="Manrope, sans-serif" fontSize="10">{2 + i * 3}m</text>
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* What's under the hood                                               */
/* ------------------------------------------------------------------ */
const stack = [
  { Icon: Bot, name: "Leading AI models", plain: "Claude & ChatGPT answer your customers" },
  { Icon: Workflow, name: "n8n automations", plain: "Moves the admin between your tools" },
  { Icon: CreditCard, name: "Stripe", plain: "Takes deposits and payments" },
  { Icon: MessageSquareText, name: "Twilio", plain: "Sends the texts and reminders" },
  { Icon: Zap, name: "Modern web tech", plain: "Fast sites that load in a blink" },
];

export function UnderTheHood() {
  return (
    <section aria-label="What's under the hood" className="border-y bg-background py-14 md:py-16">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-primary">What's under the hood</p>
            <h2 className="mt-3 text-2xl font-extrabold md:text-3xl">The latest tools — you'll never need to touch them.</h2>
          </div>
          <p className="text-sm text-muted-foreground">We set it up, run it and keep it up to date for you.</p>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-5">
          {stack.map(({ Icon, name, plain }) => (
            <li key={name} className="rounded-2xl border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40">
              <Icon className="h-6 w-6 text-primary" strokeWidth={1.8} aria-hidden="true" />
              <p className="mt-3 text-sm font-extrabold">{name}</p>
              <p className="mt-1 text-xs text-muted-foreground">{plain}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Honest availability pill (replaces "15 new builds this month")      */
/* ------------------------------------------------------------------ */
export function AvailabilityPill({ dark = false, href = "#consultation" }: { dark?: boolean; href?: string }) {
  return (
    <a
      href={href}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium uppercase tracking-wide transition-all duration-200 hover:-translate-y-0.5 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric ${dark ? "border-electric/40 bg-electric/10 text-electric hover:border-electric/70 hover:bg-electric/20" : "border-primary/25 bg-primary/5 text-primary hover:border-primary/50 hover:bg-primary/10"}`}
    >
      <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-electric" /></span>
      Now booking builds for {NEXT_AVAILABLE} — see your price
    </a>
  );
}

export function CompanyLine() {
  return (
    <span className="inline-flex items-center gap-2"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />Serving the UK, US & worldwide — online</span>
  );
}
