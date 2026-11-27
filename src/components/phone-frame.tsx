import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * A realistic phone: dark bezel, side buttons, a small camera pill, a soft highlight.
 * Size it by giving it a width (e.g. `w-[15rem]`); the screen keeps a modern phone shape.
 */
export function PhoneFrame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative mx-auto ${className}`}>
      {/* side buttons */}
      <span aria-hidden="true" className="absolute -left-[3px] top-[16%] h-[5%] w-[3px] rounded-l bg-[#2a2f3a]" />
      <span aria-hidden="true" className="absolute -left-[3px] top-[25%] h-[9%] w-[3px] rounded-l bg-[#2a2f3a]" />
      <span aria-hidden="true" className="absolute -right-[3px] top-[24%] h-[13%] w-[3px] rounded-r bg-[#2a2f3a]" />
      <div className="relative rounded-[2.3rem] bg-gradient-to-b from-[#2b303b] via-[#12151c] to-[#232833] p-[7px] shadow-[0_28px_60px_-20px_rgba(0,0,0,0.65),0_0_0_1px_rgba(255,255,255,0.07)_inset]">
        <div className="relative aspect-[9/19] overflow-hidden rounded-[1.8rem] bg-black">
          <div className="absolute inset-x-0 bottom-0 top-[18px] overflow-hidden rounded-b-[1.8rem]">{children}</div>
          <span aria-hidden="true" className="absolute left-1/2 top-[6px] z-10 h-[5px] w-[28%] -translate-x-1/2 rounded-full bg-black/85" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 rounded-[1.8rem] bg-gradient-to-br from-white/[0.10] via-transparent to-transparent" />
        </div>
      </div>
    </div>
  );
}

export type Slide = { src: string; alt: string };

/** How a phone's screens change: sideways, upward, a soft cross-fade, or alternating. */
export type SlideAxis = "x" | "y" | "fade" | "mix";

/**
 * Where each screen sits: 0 is on screen, -1 has just left, 1 is waiting off screen.
 * Only the arriving and leaving screens animate; the rest are parked with no transition,
 * so a slideshow always moves forward instead of rewinding when it loops.
 */
function slideStyle(slot: -1 | 0 | 1, axis: Exclude<SlideAxis, "mix">): CSSProperties {
  if (axis === "fade") {
    return {
      transform: slot === 0 ? "scale(1)" : `scale(${slot < 0 ? 0.985 : 1.04})`,
      opacity: slot === 0 ? 1 : 0,
      zIndex: slot === 0 ? 1 : 0,
      transition: slot === 1 ? "none" : undefined,
    };
  }
  const d = `${slot * 100}%`;
  return {
    transform: axis === "y" ? `translate3d(0, ${d}, 0)` : `translate3d(${d}, 0, 0)`,
    opacity: 1,
    zIndex: slot === 0 ? 1 : 0,
    transition: slot === 1 ? "none" : undefined,
  };
}

/**
 * Real app screens changing inside a phone. No sound, no video.
 * Each phone keeps its own pace and direction, with a little give either side of that pace:
 * fixed intervals eventually fall into step with each other on a page full of phones.
 * Moves on its own while on screen, stops while you hover, and not at all for reduced motion.
 */
export function PhoneSlideshow({
  slides,
  label,
  className = "",
  interval = 3200,
  startDelay = 1200,
  axis = "x",
  dots = true,
}: {
  slides: Slide[];
  label: string;
  className?: string;
  interval?: number;
  /** Time until this phone's first change, so no two phones start together. */
  startDelay?: number;
  axis?: SlideAxis;
  dots?: boolean;
}) {
  const [i, setI] = useState(0);
  const [leaving, setLeaving] = useState(-1);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const axisNow: Exclude<SlideAxis, "mix"> = axis === "mix" ? (step % 2 ? "y" : "x") : axis;

  const show = (next: number) =>
    setI((cur) => {
      if (next === cur) return cur;
      setLeaving(cur);
      setStep((s) => s + 1);
      return next;
    });

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !inView || slides.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const after = (ms: number) => {
      timer = window.setTimeout(() => {
        setI((cur) => {
          setLeaving(cur);
          setStep((s) => s + 1);
          return (cur + 1) % slides.length;
        });
        after(interval + (Math.random() * 900 - 450));
      }, ms);
    };
    after(startDelay);
    return () => window.clearTimeout(timer);
  }, [paused, inView, slides.length, interval, startDelay]);

  return (
    <div
      ref={ref}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="flex flex-col items-center"
    >
      <PhoneFrame className={className}>
        <div className="relative h-full">
          {slides.map((s, n) => (
            <img
              key={s.src}
              src={s.src}
              alt={s.alt}
              width={476}
              height={952}
              loading={n === 0 ? "eager" : "lazy"}
              aria-hidden={n !== i}
              draggable={false}
              style={slideStyle(n === i ? 0 : n === leaving ? -1 : 1, axisNow)}
              className="absolute inset-0 h-full w-full object-cover object-top transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [backface-visibility:hidden] motion-reduce:transition-none"
            />
          ))}
        </div>
      </PhoneFrame>
      {dots && slides.length > 1 && (
        <div className="mt-1 flex">
          {slides.map((s, n) => (
            <button
              key={s.src}
              type="button"
              onClick={() => show(n)}
              aria-label={`Show screen ${n + 1} of ${slides.length}`}
              aria-current={n === i}
              className="group/dot flex h-11 min-w-11 items-center justify-center px-1 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary"
            >
              <span aria-hidden="true" className={`h-1.5 rounded-full transition-all ${n === i ? "w-6 bg-current opacity-70" : "w-1.5 bg-current opacity-25 group-hover/dot:opacity-45"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
