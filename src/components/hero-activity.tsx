import { useEffect, useState } from "react";
import { PhoneIncoming, MessageSquareText, CalendarCheck, Star, Bot, Receipt, type LucideIcon } from "lucide-react";

type Event = { Icon: LucideIcon; title: string; detail: string; time: string };

/** Illustrative "your business, running on its own" feed — hero artwork. */
const events: Event[] = [
  { Icon: PhoneIncoming, title: "Missed call from Sarah", detail: "Text sent back automatically with a booking link", time: "9:42 pm" },
  { Icon: Bot, title: "AI assistant answered a question", detail: "“Do you cover Leeds?” — yes, and here's how to book", time: "9:44 pm" },
  { Icon: CalendarCheck, title: "New booking: Thursday 10:00", detail: "Added to your calendar and CRM. Reminder scheduled", time: "9:47 pm" },
  { Icon: Receipt, title: "Quote followed up", detail: "Polite nudge sent on day 3. Customer accepted", time: "8:15 am" },
  { Icon: Star, title: "New 5-star review", detail: "Review request sent after the job was marked done", time: "6:30 pm" },
  { Icon: MessageSquareText, title: "Morning summary ready", detail: "3 new leads, 2 bookings, 0 things for you to chase", time: "7:00 am" },
];

export function HeroActivity({ compact = false }: { compact?: boolean } = {}) {
  const [start, setStart] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = window.setInterval(() => setStart((s) => (s + 1) % events.length), 3200);
    return () => window.clearInterval(t);
  }, []);
  const visible = (compact ? [0, 1, 2] : [0, 1, 2, 3]).map((i) => events[(start + i) % events.length]!);

  return (
    <div className={compact ? "absolute inset-x-0 bottom-0 z-10 hidden lg:block" : "relative hidden lg:block"} aria-label="Example of what runs in the background of your business" role="img">
      <div className="absolute -inset-8 rounded-[2.5rem] bg-electric/10 blur-3xl" aria-hidden="true" />
      <div className={`relative rounded-[1.75rem] border border-cloud/15 ${compact ? "bg-navy/90 p-3" : "bg-navy/70 p-5 backdrop-blur-md"} shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)]`}>
        <div className={`flex items-center justify-between px-1 pb-4 ${compact ? "hidden" : ""}`}>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-cloud/50">While you were busy</p>
            <p className="mt-1 text-sm font-extrabold text-cloud">Your business, running itself</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[11px] font-bold text-emerald-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />Live
          </span>
        </div>
        <ul className={compact ? "space-y-2" : "space-y-3"}>
          {visible.map((e, i) => (
            <li
              key={`${e.title}-${start}`}
              className={`flex items-start gap-3 rounded-2xl border border-cloud/10 bg-cloud/[0.04] animate-reveal ${compact ? "p-3" : "p-4"}`}
              style={{ animationDelay: `${i * 90}ms`, opacity: 1 - i * (compact ? 0.08 : 0.16) }}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-electric/15 text-electric">
                <e.Icon className="h-4.5 w-4.5" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="truncate text-sm font-extrabold text-cloud">{e.title}</p>
                  <span className="shrink-0 text-[11px] text-cloud/40">{e.time}</span>
                </div>
                <p className="mt-0.5 text-xs text-cloud/60">{e.detail}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className={`mt-4 px-1 text-xs text-cloud/55 ${compact ? "hidden" : ""}`}>Example activity. Your setup is designed around your business.</p>
      </div>
    </div>
  );
}
