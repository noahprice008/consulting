import { useEffect, useRef } from "react";

/** The six everyday jobs, most common first. `mess` is how it lands on the desk; `fix` is what a system does with it. */
const JOBS = [
  { time: "8:40", name: "Missed calls", mess: "Three missed calls. Who was it?", fix: "Every missed call gets a reply." },
  { time: "10:15", name: "Customer messages", mess: "The same question, again.", fix: "Common questions get answered." },
  { time: "12:30", name: "Bookings", mess: "Is Tuesday free? Or Wednesday?", fix: "Confirmed, with reminders sent." },
  { time: "15:20", name: "Quotes", mess: "Did they ever answer that quote?", fix: "Every quote gets a follow-up." },
  { time: "18:05", name: "Paperwork", mess: "Type it all in one more time.", fix: "Details are typed only once." },
  { time: "20:30", name: "Invoices", mess: "Still not paid. Chase it again.", fix: "Reminders go out on time." },
] as const;

const STEPS = [
  ["The small jobs pile up", "Calls, messages and paperwork fill the day, then the evening."],
  ["Systems take them over", "One by one, the repeat jobs start to run by themselves."],
  ["You get your time back", "We look at how your business works first, then build what fits."],
] as const;

/** Where a job lies while it is still a mess: sideways, down (percent of its own size) and its turn in degrees. */
const MESSY = [[3, 12, -6], [4, -10, 5], [-3, 12, 4], [2, -6, -4], [-4, 6, 6], [-2, -12, -5]] as const;

const part = (p: number, from: number, long: number) => {
  const k = Math.min(1, Math.max(0, (p - from) / long));
  return k * k * (3 - 2 * k);
};

/**
 * One working day at the same desk as the picture at the top. The scene stands still while the page scrolls past it:
 * jobs land one by one and it gets dark, then each is taken over and it is day again.
 * Without script, or with less motion, the finished picture shows and nothing stands still (styles.css, .day-scene).
 */
export function DayScene({ h2 }: { h2: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("a11y-reduce-motion")) return;
    const stage = el.querySelector<HTMLElement>(".day-stage");
    const evening = el.querySelector<HTMLElement>(".day-evening");
    const jobs = [...el.querySelectorAll<HTMLElement>(".day-job")];
    const steps = [...el.querySelectorAll<HTMLElement>(".day-step")];
    if (!stage || !evening) return;
    let raf = 0;
    let last = -1;
    const draw = () => {
      raf = 0;
      const road = el.offsetHeight - stage.offsetHeight;
      const p = road < 80 ? 1 : Math.min(1, Math.max(0, -el.getBoundingClientRect().top / road));
      if (p === last) return;
      last = p;
      jobs.forEach((job, i) => {
        const lands = i === 0 ? 1 : part(p, 0.02 + 0.065 * (i - 1), 0.08);
        const done = part(p, 0.5 + 0.06 * i, 0.09);
        const [x, y, turn] = MESSY[i] ?? [0, 0, 0];
        job.style.opacity = String(lands);
        job.style.transform = `translate(${x * (1 - done)}%, ${y * (1 - done) - 60 * (1 - lands)}%) rotate(${turn * (1 - done)}deg)`;
        job.dataset["done"] = String(done > 0.5);
      });
      evening.style.opacity = String(part(p, 0.12, 0.28) * (1 - part(p, 0.62, 0.26)));
      const now = p < 0.47 ? 0 : p < 0.88 ? 1 : 2;
      steps.forEach((step, i) => { step.dataset["on"] = String(i === now); });
    };
    const ask = () => { raf ||= requestAnimationFrame(draw); };
    el.dataset["live"] = "true";
    draw();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  return (
    <div ref={root} className="day-scene">
      <div className="day-stage">
        <div>
          <h2 id="examples-heading" className={h2}>Where does your day go?</h2>
          <ol className="day-steps">
            {STEPS.map(([name, text]) => <li key={name} className="day-step"><b>{name}</b><span>{text}</span></li>)}
          </ol>
        </div>
        <div className="day-desk">
          <picture>
            <source media="(max-width: 699px)" srcSet="/night/desk-day-phone.webp" />
            <img src="/night/desk-day.webp" alt="A small office in daylight, with a tidy desk" width={1600} height={900} loading="lazy" decoding="async" />
          </picture>
          <picture aria-hidden="true">
            <source media="(max-width: 699px)" srcSet="/night/desk-evening-phone.webp" />
            <img src="/night/desk-evening.webp" alt="" width={1600} height={900} loading="lazy" decoding="async" className="day-evening" />
          </picture>
          <ul className="day-jobs" aria-label="Jobs that could run by themselves">
            {JOBS.map((job) => (
              <li key={job.name} className="day-job" data-done="true">
                <h3>{job.name}</h3>
                <p className="day-mess" aria-hidden="true"><i>{job.time}</i>{job.mess}</p>
                <p className="day-fix">{job.fix}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
