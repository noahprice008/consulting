import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Featured app: Travel Safety Watch.
 * Shown near the top of the home page and the Our work page.
 * Videos live in /public/work/videos (9:16, ~13s each, with a poster .webp).
 */
const CLIPS = [
  { id: "tsw01_italy", label: "Italy trip", alt: "Travel Safety Watch: checking a trip to Italy" },
  { id: "tsw02_world", label: "The whole world", alt: "Travel Safety Watch: alerts for destinations worldwide" },
  { id: "tsw03_news", label: "Local news", alt: "Travel Safety Watch: local news, translated" },
] as const;

const TSW_URL = "https://travelsafetywatch.com/?utm_source=elevex&utm_medium=site&utm_campaign=featured";

const POINTS = [
  "Weather, official advice and local news in one calm view",
  "Local-language reports translated for you",
  "Trip alerts straight to your phone",
  "No ads. We never sell your data",
];

export function FeaturedApp({ id = "featured-app" }: { id?: string }) {
  const [clip, setClip] = useState(0);
  const c = CLIPS[clip]!;
  return (
    <section id={id} className="scroll-mt-20 bg-navy py-14 text-cloud md:py-24" aria-labelledby={`${id}-title`}>
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-16">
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

          <div className="mx-auto w-full max-w-[19rem] lg:max-w-none">
            <div className="overflow-hidden rounded-3xl border border-cloud/15 bg-black shadow-2xl">
              <video
                key={c.id}
                className="block aspect-[9/16] w-full object-cover"
                controls
                playsInline
                preload="none"
                poster={`/work/videos/${c.id}.webp`}
                aria-label={c.alt}
              >
                <source src={`/work/videos/${c.id}.mp4`} type="video/mp4" />
              </video>
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-2" role="group" aria-label="Choose a video">
              {CLIPS.map((x, n) => (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => setClip(n)}
                  aria-pressed={n === clip}
                  className={`min-h-10 rounded-full border px-4 text-sm font-bold transition-colors ${
                    n === clip
                      ? "border-electric bg-electric/15 text-cloud"
                      : "border-cloud/20 text-cloud/65 hover:border-electric hover:text-cloud"
                  }`}
                >
                  {x.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
