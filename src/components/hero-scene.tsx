import { useEffect, useRef, useState } from "react";
import { mountPhoneScene } from "@/lib/phone-scene";
import { paintScreen } from "@/lib/phone-screen-elevex";
import { elevexTabs } from "@/lib/phone-tabs-elevex";
import { elevexChips } from "@/lib/phone-chips";
import type { PhoneSceneConfig } from "@/lib/phone-scene-types";

/**
 * The hero's 3D scene: a floating phone playing a short silent loop of what we build
 * (a booking, a social post, a website), five tabs orbiting it with their own little
 * animated graphics, and a field of particles. The engine lives in `phone-scene.ts`
 * so the other ELEVEX sites can use the very same scene.
 */
const config: PhoneSceneConfig = {
  video: [
    { src: "/phone/elevex-screen.webm", type: 'video/webm; codecs="vp9"' },
    { src: "/phone/elevex-screen.mp4", type: 'video/mp4; codecs="avc1.42E01E"' },
  ],
  paintScreen,
  tabs: elevexTabs,
  chips: elevexChips,
  smallTabs: 3,
};

export function HeroScene({ className = "" }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    return mountPhoneScene(host, config, () => setFailed(true));
  }, []);

  if (failed) return null;
  return <div ref={hostRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
