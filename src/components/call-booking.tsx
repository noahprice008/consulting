import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useHydrated } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarCheck, CalendarPlus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocalizedPrice } from "@/hooks/use-currency";
import { mainLink } from "@/lib/site-links";
import { getAttribution, trackDiscoveryStart, trackFunnel, trackLead } from "@/lib/tracking";
import {
  BOOKING_WINDOW_DAYS, DAY_PARTS, DEFAULT_CLOCK, TIME_ZONES, bookingError, calendarFile, callRequest, callTime, cleanWebsite, clockFor, dayKey, dayPart,
  dateFormat, googleCalendarUrl, sensibleSlots, slotTime, slotsOptions, validateBooking, zoneCity, zoneLabel, type BookingErrors, type Clock, type DayPart,
} from "@/lib/call-booking";

const ZoneSelect = lazy(() => import("@/components/zone-select"));

export function useCallZone() {
  const [zone, setZone] = useState("UTC");
  useEffect(() => { setZone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"); }, []);
  return zone;
}

export function useVisitorClock() {
  const [clock, setClock] = useState<Clock>(DEFAULT_CLOCK);
  useEffect(() => { setClock(clockFor(navigator.language || "en-GB")); }, []);
  return clock;
}

/** One option in a set where only one can be chosen. A real radio button, so arrow keys and screen readers work. */
function Choice({ name, checked, onChoose, quiet = false, children }: { name: string; checked: boolean; onChoose: () => void; quiet?: boolean; children: ReactNode }) {
  return (
    <label className={`relative flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-xl border px-1 py-1.5 text-center text-sm font-semibold leading-tight transition-colors hover:border-primary ${quiet ? "bg-muted has-checked:border-primary has-checked:bg-primary/10 has-checked:text-primary" : "bg-background has-checked:border-cta has-checked:bg-cta has-checked:text-cta-foreground"} has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--focus-ink)`}>
      <input type="radio" name={name} checked={checked} onChange={onChoose} className="absolute inset-0 size-full cursor-pointer opacity-0" />
      {children}
    </label>
  );
}

export function TimePicker({ selected, onSelect, timeZone, homeZone, onZoneChange, onDayChosen }: {
  selected: string;
  onSelect: (start: string) => void;
  timeZone: string;
  homeZone: string;
  onZoneChange: (zone: string) => void;
  onDayChosen?: () => void;
}) {
  const hydrated = useHydrated();
  const clock = useVisitorClock();
  const query = useQuery({ ...slotsOptions(), enabled: hydrated });
  const [day, setDay] = useState("");
  const [part, setPart] = useState<DayPart | "">("");
  const byDay = useMemo(() => {
    const grouped = new Map<string, string[]>();
    for (const slot of sensibleSlots(query.data ?? [], timeZone)) {
      const key = dayKey(slot, timeZone);
      grouped.set(key, [...(grouped.get(key) ?? []), slot]);
    }
    return new Map([...grouped].slice(0, BOOKING_WINDOW_DAYS));
  }, [query.data, timeZone]);
  const days = [...byDay.keys()];
  const wanted = day || (selected ? dayKey(selected, timeZone) : "");
  const current = days.includes(wanted) ? wanted : (days[0] ?? "");
  const dayTimes = byDay.get(current) ?? [];
  const parts = DAY_PARTS.filter((name) => dayTimes.some((slot) => dayPart(slot, timeZone) === name));
  const wantedPart = part || (selected ? dayPart(selected, timeZone) : "");
  const currentPart = parts.find((name) => name === wantedPart) ?? parts[0];
  const times = dayTimes.filter((slot) => dayPart(slot, timeZone) === currentPart);
  const gone = Boolean(selected && query.data && !query.data.includes(selected));

  // A time that was taken while the page was open can't stay chosen.
  useEffect(() => { if (gone) onSelect(""); }, [gone, onSelect]);

  const zones = TIME_ZONES.some(([zone]) => zone === homeZone) ? TIME_ZONES : [[homeZone, zoneCity(homeZone)] as const, ...TIME_ZONES];
  const reload = <Button type="button" variant="outline" className="mt-3" onClick={() => void query.refetch()}>Reload times</Button>;

  if (!hydrated || query.isPending) return <p role="status" className="min-h-80 py-6">Loading available times…</p>;
  if (query.isError) return <div role="alert"><p>We couldn't load the available times. Please check your connection and try again.</p>{reload}</div>;
  if (!times[0]) return <div><p role="status">No free times are available in the next {BOOKING_WINDOW_DAYS} days. Please check again soon.</p>{reload}</div>;

  return (
    <div>
      <fieldset>
        <legend className="font-bold">Choose a day</legend>
        <div className="mt-2 grid grid-cols-5 gap-1.5 sm:gap-2">
          {[...byDay].map(([key, [first = ""]]) => {
            const date = new Date(first);
            const show = (options: Intl.DateTimeFormatOptions) => dateFormat(clock.locale, { timeZone, ...options }).format(date);
            return (
              <Choice key={key} name="call-day" checked={current === key} onChoose={() => { setDay(key); onSelect(""); onDayChosen?.(); }}>
                <span className="text-[0.8125rem] font-medium">{show({ weekday: "short" })}</span>
                <span className="whitespace-nowrap text-[0.8125rem] tracking-tight sm:text-sm">{show({ day: "numeric", month: "short" })}</span>
              </Choice>
            );
          })}
        </div>
      </fieldset>
      <fieldset className="mt-5">
        <legend className="font-bold">Choose a time</legend>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className="text-sm text-muted-foreground">Times shown in {zoneLabel(selected || times[0], timeZone, homeZone)}</p>
          <Suspense fallback={<span className="h-11" />}>
            <ZoneSelect value={timeZone} zones={zones} onChange={(zone) => { setDay(""); onZoneChange(zone); }} />
          </Suspense>
        </div>
        <div role="radiogroup" aria-label="Part of the day" className="mt-2 grid auto-cols-fr grid-flow-col gap-2">
          {parts.map((name) => (
            <Choice key={name} name="call-part" quiet checked={currentPart === name} onChoose={() => { setPart(name); onSelect(""); }}>{name}</Choice>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 min-[360px]:grid-cols-4">
          {times.map((slot) => (
            <Choice key={slot} name="call-time" checked={selected === slot} onChoose={() => onSelect(slot)}>{slotTime(slot, timeZone, clock)}</Choice>
          ))}
        </div>
      </fieldset>
      <p role="status" className="sr-only">{query.isFetching ? "Refreshing times…" : `${times.length} times available in the ${(currentPart ?? "").toLowerCase()}.`}</p>
    </div>
  );
}

const AREAS = ["Admin and paperwork", "Quotes and follow-ups", "Messages and bookings", "Invoicing and payments", "Reports", "Something else"];

export function CallBooking() {
  const home = useCallZone();
  const clock = useVisitorClock();
  const { currency } = useLocalizedPrice();
  const queryClient = useQueryClient();
  const [picked, setPicked] = useState("");
  const zone = picked || home;
  const [start, setStart] = useState("");
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState<BookingErrors>({});
  const [confirmed, setConfirmed] = useState("");
  const [fields, setFields] = useState({ name: "", email: "", business: "", website: "" });
  const [areas, setAreas] = useState<string[]>([]);
  const [more, setMore] = useState(false);
  const counted = useRef(new Set<string>());
  const sending = useRef(false);
  const mutation = useMutation({ mutationFn: (body: unknown) => callRequest("book", body) });
  const panel = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);

  /** Funnel steps count once per visit to the page, however often someone changes their mind. */
  function once(event: Parameters<typeof trackFunnel>[0]) {
    if (counted.current.has(event)) return;
    counted.current.add(event);
    trackFunnel(event);
    if (event === "booking_time_selected") trackDiscoveryStart();
  }

  function goTo(next: number) {
    setStep(next);
    requestAnimationFrame(() => {
      panel.current?.focus({ preventScroll: true });
      panel.current?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (sending.current) return;
    const problems = validateBooking(fields.name, fields.email, fields.website);
    setInvalid(problems);
    const firstProblem = (["name", "email", "website"] as const).find((key) => problems[key]);
    if (firstProblem) {
      if (firstProblem === "website") setMore(true);
      requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>(`#call-${firstProblem}`)?.focus());
      return;
    }
    if (!start) { setError("Choose a day and time."); goTo(1); return; }
    setError("");
    sending.current = true;
    try {
      const data = await mutation.mutateAsync({
        start, name: fields.name.trim(), email: fields.email.trim(), business: fields.business.trim(), website: cleanWebsite(fields.website) ?? "",
        areas, timeZone: zone, currency, attribution: getAttribution(),
      });
      if (data['ok'] === true && typeof data['start'] === "string" && Number.isFinite(Date.parse(data['start']))) {
        setConfirmed(data['start']);
        trackLead();
        trackFunnel("booking_completed");
        goTo(3);
        return;
      }
      const reason = data['reason'];
      setError(bookingError(reason));
      trackFunnel("booking_error", { reason: reason === "taken" || reason === "has_booking" || reason === "invalid" ? reason : "unknown" });
      if (reason === "taken") {
        setStart("");
        void queryClient.resetQueries({ queryKey: ["call-slots"] });
        goTo(1);
      }
    } catch {
      setError("We couldn't confirm your booking. Your answers are still here, so please try again. If it did go through, we'll tell you and won't book you twice.");
      trackFunnel("booking_error", { reason: "connection" });
    } finally {
      sending.current = false;
    }
  }

  function field(key: keyof typeof fields, label: string, props: React.ComponentProps<typeof Input>) {
    const problem = key === "business" ? undefined : invalid[key];
    return (
      <div>
        <label className="text-sm font-bold" htmlFor={`call-${key}`}>{label}</label>
        <Input
          id={`call-${key}`}
          value={fields[key]}
          onChange={(event) => { setFields({ ...fields, [key]: event.target.value }); if (problem) setInvalid({ ...invalid, [key]: "" }); }}
          aria-invalid={Boolean(problem)}
          aria-describedby={problem ? `call-${key}-error` : undefined}
          className="mt-2 h-12 text-base"
          {...props}
        />
        {problem && <p id={`call-${key}-error`} className="mt-2 text-sm font-semibold text-destructive">{problem}</p>}
      </div>
    );
  }

  function downloadCalendar() {
    const url = URL.createObjectURL(new Blob([calendarFile(confirmed)], { type: "text/calendar" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "elevex-introductory-call.ics";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const when = (at: string) => `${callTime(at, zone, clock)} · ${zoneLabel(at, zone, home)}`;

  return (
    <div ref={panel} tabIndex={-1} className="scroll-mt-24 rounded-2xl border bg-card p-4 text-card-foreground shadow-lg outline-none sm:p-6">
      {step === 3 ? (
        <div role="status">
          <span className="flex size-11 items-center justify-center rounded-full bg-cta text-cta-foreground"><Check className="size-6" strokeWidth={2.5} aria-hidden="true" /></span>
          <h3 className="mt-4 text-2xl font-extrabold">Your introductory call is booked.</h3>
          <p className="mt-3 text-lg font-bold">{when(confirmed)}</p>
          <p className="mt-3">Check <span className="font-bold">{fields.email.trim()}</span> for an email from ELEVEX with your video link. Use the same email to change the time or cancel.</p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <Button asChild variant="outline" className="h-12"><a href={googleCalendarUrl(confirmed)} target="_blank" rel="noopener noreferrer"><CalendarPlus aria-hidden="true" />Add to Google Calendar</a></Button>
            <Button type="button" variant="outline" className="h-12" onClick={downloadCalendar}><CalendarPlus aria-hidden="true" />Apple or Outlook calendar</Button>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">There's nothing to prepare and nothing to pay. Can't find the email? Check your spam or promotions folder.</p>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm font-bold text-primary">Step {step} of 2 · {step === 1 ? "Pick a day and time" : "Your details"}</p>
          {error && <p role="alert" className="mb-4 rounded-xl border border-destructive/30 p-3 text-sm font-semibold text-destructive">{error}</p>}
          {step === 1 ? (
            <>
              <TimePicker
                selected={start}
                timeZone={zone}
                homeZone={home}
                onZoneChange={setPicked}
                onDayChosen={() => once("booking_date_selected")}
                onSelect={(value) => { setStart(value); if (value) { setError(""); once("booking_time_selected"); } }}
              />
              <p aria-live="polite" className={`mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 py-2 text-center text-[0.9375rem] font-semibold ${start ? "bg-primary/10 text-foreground" : "bg-muted text-foreground/75"}`}>
                {start ? <><CalendarCheck className="size-5 shrink-0 text-primary" aria-hidden="true" />{callTime(start, zone, clock)}</> : "Tap a time that suits you"}
              </p>
              <Button size="lg" className="mt-3 w-full" disabled={!start} onClick={() => { setError(""); once("booking_details_started"); goTo(2); }}>Continue</Button>
            </>
          ) : (
            <form ref={form} onSubmit={submit} noValidate>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl bg-muted px-4 py-2">
                <p className="flex min-w-0 items-center gap-2 text-sm font-semibold"><CalendarCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />{when(start)}</p>
                <button type="button" disabled={mutation.isPending} onClick={() => { setError(""); goTo(1); }} className="min-h-11 cursor-pointer text-sm font-semibold text-primary underline underline-offset-4">Change time</button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {field("name", "First name", { autoComplete: "given-name", required: true })}
                {field("email", "Email", { type: "email", autoComplete: "email", required: true })}
              </div>
              <p className="mt-2 text-sm text-muted-foreground">That's all we need. The rest is optional.</p>
              <details open={more} onToggle={(event) => setMore(event.currentTarget.open)} className="mt-3 rounded-xl border px-4">
                <summary className="flex min-h-12 cursor-pointer items-center text-sm font-bold">Tell us a little about your business (optional)</summary>
                <div className="pb-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {field("business", "Trade or business (optional)", { autoComplete: "organization" })}
                    {field("website", "Website (optional)", { inputMode: "url", autoComplete: "url", placeholder: "example.com" })}
                  </div>
                  <fieldset className="mt-4">
                    <legend className="text-sm font-bold">What takes up most of your time? (optional)</legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {AREAS.map((area) => <Button key={area} type="button" className="h-11" variant={areas.includes(area) ? "default" : "outline"} aria-pressed={areas.includes(area)} onClick={() => setAreas(areas.includes(area) ? areas.filter((a) => a !== area) : [...areas, area])}>{area}</Button>)}
                    </div>
                  </fieldset>
                </div>
              </details>
              <Button type="submit" size="lg" disabled={mutation.isPending} className="mt-5 w-full">{mutation.isPending ? "Booking your call…" : "Book My Free Call"}</Button>
              <p className="mt-3 text-center text-sm text-muted-foreground">Free · No obligation · We use your details to arrange your call. <a href={mainLink("/privacy", "booking")} className="underline underline-offset-4">Privacy Policy</a></p>
            </form>
          )}
        </>
      )}
    </div>
  );
}

export function PersonalCallLink() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const mutation = useMutation({ mutationFn: (body: unknown) => callRequest("link", body) });

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError("Enter a valid email address."); return; }
    try {
      const data = await mutation.mutateAsync({ email: email.trim() });
      if (data['ok'] !== true) throw new Error();
      setSent(true);
    } catch {
      setError("We couldn't send your request. Please try again.");
    }
  }

  if (sent) return <p role="status" className="mt-3">If that email address has had an introductory call with us, your link is on its way.</p>;
  return (
    <form onSubmit={submit} noValidate className="mt-3">
      <label htmlFor="link-email" className="text-sm font-bold">Email</label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <Input id="link-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? "link-error" : undefined} className="h-12 text-base" />
        <Button type="submit" variant="outline" className="h-12" disabled={mutation.isPending}>{mutation.isPending ? "Sending your request…" : "Email Me My Options"}</Button>
      </div>
      {error && <p id="link-error" role="alert" className="mt-3 text-sm font-semibold text-destructive">{error}</p>}
    </form>
  );
}
