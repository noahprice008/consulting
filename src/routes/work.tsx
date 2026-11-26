import { createFileRoute } from "@tanstack/react-router";
import { AudienceLayout } from "@/components/audience-layout";
import { ConsultationSection } from "@/components/page-blocks";
import { FeaturedApp } from "@/components/featured-app";
import { NetworkVisual } from "@/components/network-visual";
import { Button } from "@/components/ui/button";
import { BOOK_HREF, BOOK_LABEL, WorkExplorer } from "@/components/sales-sections";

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
      <section className="grain relative overflow-hidden bg-navy pt-28 text-cloud">
        <NetworkVisual
          className="pointer-events-none absolute inset-0 h-full w-full"
          forceDark
          intensity={1.2}
        />
        <div className="mesh-hero pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-7xl px-5 pb-16 pt-12 lg:px-8 lg:pb-24 lg:pt-20">
          <a href="/" className="text-sm font-semibold text-cloud/55 hover:text-electric">
            ELEVEX home
          </a>
          <p className="mt-8 eyebrow text-electric">
            Our work
          </p>
          <h1 className="mt-6 max-w-4xl text-4xl font-extrabold leading-[1.08] md:text-6xl">
            Live platforms you can open, click and try.
          </h1>
          <p className="mt-6 max-w-3xl text-lg text-cloud/75">
            We build and run these ourselves. Each one shows something we can build for your
            business: a website that wins work, an AI assistant, dashboards for your team, apps your
            customers love, and automations that run day and night.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <a href={BOOK_HREF}>{BOOK_LABEL}</a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="https://abcsecurity.elevex.digital/demo" target="_blank" rel="noopener">
                Try the platform demo
              </a>
            </Button>
          </div>
        </div>
      </section>

      <FeaturedApp />

      <section className="bg-secondary py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <WorkExplorer full />
        </div>
      </section>

      <section className="bg-navy py-14 text-cloud md:py-20" id="testers">
        <div className="mx-auto max-w-4xl px-5 text-center lg:px-8">
          <p className="eyebrow text-electric">ELEVEX Apps</p>
          <h2 className="mt-4 text-3xl font-extrabold md:text-4xl">
            These are some of the apps we're building.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-cloud/75">
            Feel free to try them and let us know what you think. Want to be a tester on Google
            Play? Send us your email and we'll be in touch.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg">
              <a href="https://elevexapps.elevex.digital/#tester">Become a tester</a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="https://elevexapps.elevex.digital">Browse all ELEVEX Apps</a>
            </Button>
          </div>
        </div>
      </section>

      <ConsultationSection heading="Want one of these for your business? Tell us what you need." />
    </AudienceLayout>
  );
}
