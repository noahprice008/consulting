import { useEffect, useRef, useState } from "react";
import { mountXScene } from "@/lib/x-scene";

/** The closing call to action's 3D moment: the ELEVEX mark as a toy. Engine in `x-scene.ts`. */
export function CtaScene({ className = "" }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    return mountXScene(host, () => setFailed(true));
  }, []);

  if (failed) return null;
  return <div ref={hostRef} aria-hidden="true" className={`touch-none select-none ${className}`} />;
}
