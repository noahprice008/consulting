import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { mountPhoneScene } from "@/lib/phone-scene";
import { paintScreen } from "@/lib/phone-screen-elevex";
import { elevexTabs } from "@/lib/phone-tabs-elevex";
import { elevexChips } from "@/lib/phone-chips";
import type { PhoneSceneConfig } from "@/lib/phone-scene-types";

/**
 * The hero's 3D scene: a floating phone showing a slideshow of what we build
 * (a booking, a social post, a website), five tabs orbiting it with their own little
 * animated graphics, and a field of particles. The engine lives in `phone-scene.ts`
 * so the other ELEVEX sites can use the very same scene.
 */
const config: PhoneSceneConfig = {
  slides: Array.from({ length: 9 }, (_, i) => `/phone/elevex-slide-${i + 1}.webp`),
  paintScreen,
  tabs: elevexTabs,
  chips: elevexChips,
  smallTabs: 3,
};

export function HeroScene({ className = "", interactive = false }: { className?: string; interactive?: boolean }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    return mountPhoneScene(host, config, () => setFailed(true));
  }, []);

  if (failed) return interactive ? <p className="p-6 text-center text-sm text-muted-foreground">The interactive preview isn’t available in this browser.</p> : null;
  if (!interactive) return <div ref={hostRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
  return <div role="region" aria-label="Interactive ELEVEX 3D phone" className="relative w-full min-w-0">
    <div ref={hostRef} data-testid="interactive-phone" data-motion-paused={paused ? "true" : "false"} aria-hidden="true" className={className} />
    <button type="button" aria-label={paused ? "Play animation" : "Pause animation"} title={paused ? "Play animation" : "Pause animation"} onClick={() => setPaused((value) => !value)} className="absolute bottom-0 right-0 flex size-8 items-center justify-center rounded-full text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">{paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}</button>
  </div>;
}
