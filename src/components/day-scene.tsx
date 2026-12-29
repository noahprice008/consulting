import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

/** The six everyday jobs, most common first. `mess` is how it lands on the desk; `fix` is what a system does with it. */
const JOBS = [
  { name: "Missed calls", mess: "Three missed calls. Who was it?", fix: "Every missed call gets a reply." },
  { name: "Customer messages", mess: "The same question, again.", fix: "Common questions get answered." },
  { name: "Bookings", mess: "Is Tuesday free? Or Friday?", fix: "Confirmed, with reminders sent." },
  { name: "Quotes", mess: "Did they answer that quote?", fix: "Every quote gets a follow-up." },
  { name: "Paperwork", mess: "Type it all in one more time.", fix: "Details are typed only once." },
  { name: "Invoices", mess: "Still not paid. Chase it again.", fix: "Reminders go out on time." },
] as const;

const STEPS = [
  ["The small jobs pile up", "Calls, messages and paperwork fill the day, then the evening."],
  ["Systems take them over", "One by one, the repeat jobs start to run by themselves."],
  ["You get your time back", "We look at how your business works first, then build what fits."],
] as const;

/** Seconds: how long the full desk shows, and how long each job takes to be handled. */
const FULL = 2.4;
const EACH = 0.95;

/**
 * One evening at the same desk as the picture at the top. The jobs are waiting and it is dark; then each one is handled
 * and it gets light. It plays when the scene comes into view and then stays finished. The picture is never covered.
 * Without script, or with less motion, the finished picture shows (styles.css, .day-scene).
 */
export function DayScene({ h2 }: { h2: string }) {
  const root = useRef<HTMLDivElement>(null);
  /** Jobs handled so far; all of them until the scene starts to play. */
  const [done, setDone] = useState<number>(JOBS.length);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-reduce-motion")) return;
    let timers: number[] = [];
    let playing = false;
    const stop = () => { timers.forEach((t) => window.clearTimeout(t)); timers = []; };
    setLive(true);
    setDone(0);
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      if (entry.isIntersecting && entry.intersectionRatio > 0.45 && !playing) {
        playing = true;
        JOBS.forEach((_, i) => timers.push(window.setTimeout(() => setDone(i + 1), (FULL + EACH * i) * 1000)));
      } else if (!entry.isIntersecting) {
        // Out of sight: ready to play again.
        stop();
        playing = false;
        setDone(0);
      }
    }, { threshold: [0, 0.5] });
    watch.observe(el);
    return () => { stop(); watch.disconnect(); };
  }, []);

  const now = done === 0 ? 0 : done < JOBS.length ? 1 : 2;
  return (
    <div className="day-scene" data-live={live || undefined}>
      <div>
        <h2 id="examples-heading" className={h2}>Where does your day go?</h2>
        <ol className="day-steps">
          {STEPS.map(([name, text], i) => <li key={name} className="day-step" data-on={i === now || (now === 2 && "done")}><b>{name}</b><span>{text}</span></li>)}
        </ol>
      </div>
      <div ref={root} className="day-desk">
        <div className="day-picture">
          <img src="/night/desk-day.webp" srcSet="/night/desk-day-small.webp 900w, /night/desk-day.webp 1600w" sizes="(max-width: 1023px) 94vw, 720px" alt="A small office in daylight, with a tidy desk" width={1600} height={900} loading="lazy" decoding="async" />
          <img src="/night/desk-evening.webp" srcSet="/night/desk-evening-small.webp 900w, /night/desk-evening.webp 1600w" sizes="(max-width: 1023px) 94vw, 720px" alt="" width={1600} height={900} loading="lazy" decoding="async" className="day-evening" style={{ opacity: 1 - done / JOBS.length }} />
        </div>
        <ul className="day-jobs" aria-label="Jobs that could run by themselves">
          {JOBS.map((job, i) => (
            <li key={job.name} className="day-job" data-done={i < done}>
              <span className="day-mark" aria-hidden="true"><Check strokeWidth={3.5} /></span>
              <h3>{job.name}</h3>
              <p className="day-mess" aria-hidden="true">{job.mess}</p>
              <p className="day-fix">{job.fix}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
