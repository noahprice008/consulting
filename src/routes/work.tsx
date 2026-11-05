import { createFileRoute } from "@tanstack/react-router";
import { AudienceLayout } from "@/components/audience-layout";
import { ConsultationSection } from "@/components/page-blocks";
import { NetworkVisual } from "@/components/network-visual";
import { Button } from "@/components/ui/button";
import { BOOK_HREF, BOOK_LABEL, FeaturedProject, FoundingBadge } from "@/components/sales-sections";
import { projects } from "@/lib/work";

const title = "Our Work — Live Platforms Built by ELEVEX";
const description =
  "Try the platforms we've built: a complete business platform with AI assistant and dashboards, live alert apps, mobile web apps and interactive tools.";

export const Route = createFileRoute("/work")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://elevex.digital/work" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://elevex.digital/work" }],
  }),
  component: WorkPage,
});

function WorkPage() {
  return (
    <AudienceLayout>
      <section className="relative overflow-hidden bg-navy pt-28 text-cloud">
        <NetworkVisual
          className="pointer-events-none absolute inset-0 h-full w-full"
          forceDark
          intensity={1.2}
        />
        <div className="relative z-10 mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
          <a href="/" className="text-xs font-bold uppercase text-cloud/50 hover:text-electric">
            ← Back to ELEVEX
          </a>
          <p className="mt-8 text-xs font-extrabold uppercase tracking-widest text-electric">
            Our work
          </p>
          <h1 className="mt-6 max-w-4xl text-4xl font-extrabold leading-[1.08] md:text-6xl">
            Live platforms you can open, click and try — right now.
          </h1>
          <p className="mt-6 max-w-3xl text-lg text-cloud/75">
            We build and run these ourselves. Each one shows something we can build for your
            business: a website that wins work, an AI assistant, dashboards for your team, apps your
            customers love, and automations that run day and night.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <a href={BOOK_HREF}>{BOOK_LABEL} →</a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="https://abcsecurity.elevex.digital/demo" target="_blank" rel="noopener">
                Try the platform demo
              </a>
            </Button>
          </div>
          <div className="mt-6">
            <FoundingBadge dark />
          </div>
        </div>
      </section>

      <section className="bg-secondary py-16 md:py-24">
        <div className="mx-auto flex max-w-7xl flex-col gap-10 px-5 lg:px-8">
          {projects.map((p, i) => (
            <FeaturedProject key={p.id} p={p} reverse={i % 2 === 1} />
          ))}
        </div>
      </section>

      <ConsultationSection heading="Want one of these for your business? Book your free demo call." />
    </AudienceLayout>
  );
}
