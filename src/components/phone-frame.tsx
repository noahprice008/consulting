import { useEffect, useRef, useState, type ReactNode } from "react";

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

/**
 * Real app screens, scrolling sideways inside a phone. No sound, no video.
 * Moves on its own while on screen, stops while you hover, and not at all for reduced motion.
 */
export function PhoneSlideshow({
  slides,
  label,
  className = "",
  interval = 3200,
  dots = true,
}: {
  slides: Slide[];
  label: string;
  className?: string;
  interval?: number;
  dots?: boolean;
}) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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
    const t = window.setInterval(() => setI((n) => (n + 1) % slides.length), interval);
    return () => window.clearInterval(t);
  }, [paused, inView, slides.length, interval]);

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
        <div
          className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(-${i * 100}%)` }}
        >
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
              className="h-full w-full shrink-0 object-cover object-top"
            />
          ))}
        </div>
      </PhoneFrame>
      {dots && slides.length > 1 && (
        <div className="mt-3 flex">
          {slides.map((s, n) => (
            <button
              key={s.src}
              type="button"
              onClick={() => setI(n)}
              aria-label={`Show screen ${n + 1} of ${slides.length}`}
              aria-current={n === i}
              className="group/dot flex h-8 min-w-8 items-center justify-center px-1 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary"
            >
              <span aria-hidden="true" className={`h-1.5 rounded-full transition-all ${n === i ? "w-6 bg-current opacity-70" : "w-1.5 bg-current opacity-25 group-hover/dot:opacity-45"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
