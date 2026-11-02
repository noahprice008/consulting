import { Link } from "@tanstack/react-router";
import { Bot, Compass, Globe, AppWindow, type LucideIcon } from "lucide-react";

export const servicePaths: { title: string; copy: string; to: string; Icon: LucideIcon }[] = [
  {
    title: "AI Automation",
    copy: "Let AI and automations do the repetitive work — replying to customers, chasing leads and moving admin between your tools.",
    to: "/ai-automation",
    Icon: Bot,
  },
  {
    title: "Automation Consulting",
    copy: "Not sure where to start? We map your week, find the biggest time-wasters and hand you a clear, priced plan.",
    to: "/automation-consulting",
    Icon: Compass,
  },
  {
    title: "Website Design",
    copy: "A fast, modern website that makes people pick up the phone — designed, hosted and looked after for you.",
    to: "/website-design",
    Icon: Globe,
  },
  {
    title: "App Development",
    copy: "Software shaped around how you work — customer portals, staff tools and booking platforms.",
    to: "/app-development",
    Icon: AppWindow,
  },
];

export function ServicePathCards({ exclude }: { exclude?: string }) {
  const items = exclude ? servicePaths.filter((item) => item.to !== exclude) : servicePaths;
  return (
    <div className={`mt-12 grid gap-6 sm:grid-cols-2 ${items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
      {items.map(({ title, copy, to, Icon }) => (
        <Link
          key={to}
          to={to}
          className="group relative flex flex-col overflow-hidden rounded-xl border border-cloud/15 bg-navy/95 p-7 text-cloud shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset] transition-all duration-300 hover:-translate-y-1.5 hover:border-electric/60 hover:shadow-[0_24px_48px_-24px_rgba(56,189,248,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric md:p-8"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -top-24 h-40 bg-[radial-gradient(60%_100%_at_50%_100%,rgba(56,189,248,0.22),transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px scale-x-0 bg-gradient-to-r from-transparent via-electric to-transparent transition-transform duration-300 group-hover:scale-x-100"
          />
          <span className="relative flex h-12 w-12 items-center justify-center rounded-lg border border-electric/30 bg-electric/10 text-electric transition-all duration-300 group-hover:scale-110 group-hover:border-electric/60 group-hover:bg-electric/20" aria-hidden="true">
            <Icon className="h-6 w-6" />
          </span>
          <h3 className="relative mt-6 text-lg font-extrabold leading-snug transition-colors group-hover:text-electric">{title}</h3>
          <p className="relative mt-3 flex-1 text-sm text-cloud/65">{copy}</p>
          <span className="relative mt-7 inline-flex items-center gap-1.5 text-sm font-bold text-cloud/55 transition-colors group-hover:text-electric">
            Explore
            <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

export function ChooseYourPath() {
  return (
    <section id="choose-your-path" aria-label="Choose your path" className="relative overflow-hidden border-b bg-secondary py-20 md:py-24">
      <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
        <p className="text-xs font-extrabold uppercase tracking-widest text-primary">Choose Your Path</p>
        <h2 className="mt-5 max-w-4xl text-4xl font-extrabold leading-tight md:text-5xl">
          What would you like to fix first?
        </h2>
        <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
          Pick the one that sounds most like you. Each page shows what we'd build, how it works and what it costs.
        </p>
        <ServicePathCards />
      </div>
    </section>
  );
}

