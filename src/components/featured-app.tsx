import { ArrowUpRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PhoneSlideshow } from "@/components/phone-frame";
import { projects } from "@/lib/work";

/** Featured app: Travel Safety Watch. Its real screens scroll inside a phone (no video, no sound). */
const SCREENS = projects.find((x) => x.id === "travel-safety-watch")?.slides ?? [];

const TSW_URL = "https://travelsafetywatch.com/?utm_source=elevex&utm_medium=site&utm_campaign=featured";

const POINTS = [
  "Weather, official advice and local news in one calm view",
  "Local-language reports translated for you",
  "Trip alerts straight to your phone",
  "No ads. We never sell your data",
];

export function FeaturedApp({ id = "featured-app" }: { id?: string }) {
  return (
    <section id={id} className="scroll-mt-20 bg-navy py-14 text-cloud md:py-24" aria-labelledby={`${id}-title`}>
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-16">
          <div>
            <p className="eyebrow text-electric">Featured app</p>
            <h2 id={`${id}-title`} className="mt-3 text-3xl font-extrabold leading-tight md:text-5xl">
              Travel Safety Watch
            </h2>
            <p className="mt-2 text-xl font-bold text-electric">Travel informed</p>
            <p className="mt-5 max-w-xl text-base text-cloud/75 md:text-lg">
              Our most complete app, live today. It follows the weather, official government advice and
              local news for destinations around the world, and turns them into clear, calm alerts for
              each trip. Built by ELEVEX, run automatically day and night.
            </p>
            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {POINTS.map((f) => (
                <li key={f} className="flex gap-2.5 text-sm text-cloud/85">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-electric" strokeWidth={2.5} aria-hidden="true" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <a href={TSW_URL} target="_blank" rel="noopener">
                  Try Travel Safety Watch <ArrowUpRight className="ml-1 h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="/work#travel-safety-watch">See how it works</a>
              </Button>
            </div>
            <p className="mt-4 text-xs text-cloud/55">
              Independent. Not a government service. Always check official sources. Coming soon to Google Play
              and the App Store.
            </p>
          </div>

          <div className="relative mx-auto w-full text-cloud">
            <div className="pointer-events-none absolute inset-x-0 top-1/4 mx-auto size-64 rounded-full bg-electric/20 blur-3xl" aria-hidden="true" />
            <PhoneSlideshow slides={SCREENS} label="Travel Safety Watch screens" axis="y" interval={4200} startDelay={2600} className="w-[15rem] sm:w-[17rem] lg:w-[19rem]" />
          </div>
        </div>
      </div>
    </section>
  );
}
