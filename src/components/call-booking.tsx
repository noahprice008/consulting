import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocalizedPrice } from "@/hooks/use-currency";
import { getAttribution, trackDiscoveryStart, trackLead } from "@/lib/tracking";
import { bookingError, callRequest, callTime, dayKey, slotsOptions, validateBooking } from "@/lib/call-booking";

export function useCallZone() {
  const [zone, setZone] = useState("UTC");
  useEffect(() => { setZone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"); }, []);
  return zone;
}
export function TimePicker({ selected, onSelect, timeZone }: { selected: string; onSelect: (start: string) => void; timeZone: string }) {
  const hydrated = useHydrated();
  const query = useQuery({ ...slotsOptions(), enabled: hydrated });
  const [day, setDay] = useState("");
  const slots = query.data ?? [];
  const days = [...new Set(slots.map((slot) => dayKey(slot, timeZone)))];
  return <div>
    <p className="mb-1 font-semibold">Available over the next 7 days</p>
    <p className="mb-4 text-sm text-muted-foreground">Times shown in {timeZone.replaceAll("_", " ")}.</p>
    {!hydrated || query.isPending ? <p role="status">Loading available times…</p> : query.isError ? <div role="alert"><p>We couldn't load the available times.</p><Button type="button" variant="outline" className="mt-3" onClick={() => void query.refetch()}>Reload times</Button></div> : !slots.length ? <div><p role="status">No free times are available right now. Please check again soon.</p><Button type="button" variant="outline" className="mt-3" onClick={() => void query.refetch()}>Reload times</Button></div> : <>
      <fieldset><legend className="mb-2 font-bold">Choose a day</legend><div className="flex flex-wrap gap-2">{days.map((key) => {
        const start = slots.find((slot) => dayKey(slot, timeZone) === key)!;
        return <Button key={key} type="button" variant={day === key ? "default" : "outline"} aria-pressed={day === key} onClick={() => { setDay(key); onSelect(""); }}>{new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "short", day: "numeric", month: "short" }).format(new Date(start))}</Button>;
      })}</div></fieldset>
      {day && <fieldset className="mt-4"><legend className="mb-2 font-bold">Choose a time</legend><div className="flex flex-wrap gap-2">{slots.filter((slot) => dayKey(slot, timeZone) === day).map((slot) => <Button key={slot} type="button" variant={selected === slot ? "default" : "outline"} aria-pressed={selected === slot} onClick={() => onSelect(slot)}>{new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" }).format(new Date(slot))}</Button>)}</div></fieldset>}
    </>}
    {query.isFetching && !query.isPending && <p role="status" className="mt-2 text-sm">Refreshing times…</p>}
  </div>;
}
const AREAS = ["Admin and paperwork", "Quotes and follow-ups", "Messages and bookings", "Invoicing and payments", "Reports", "Something else"];
export function CallBooking() {
  const zone = useCallZone();
  const { currency } = useLocalizedPrice();
  const [start, setStart] = useState("");
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState("");
  const [fields, setFields] = useState({ name: "", email: "", business: "", website: "" });
  const [areas, setAreas] = useState<string[]>([]);
  const began = useRef(false);
  const slots = useQuery({ ...slotsOptions(), enabled: false });
  const mutation = useMutation({ mutationFn: (body: unknown) => callRequest("book", body) });
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { if (step === 3) panel.current?.focus(); }, [step]);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const invalid = validateBooking(fields.name, fields.email, fields.business, areas, fields.website);
    if (invalid || !start) { setError(invalid || "Choose a day and time."); return; }
    setError("");
    try {
      const data = await mutation.mutateAsync({ start, ...Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim()])), areas, timeZone: zone, currency, attribution: getAttribution() });
      if (data['ok'] === true && typeof data['start'] === "string" && Number.isFinite(Date.parse(data['start']))) { setConfirmed(data['start']); setStep(3); trackLead(); }
      else { setError(bookingError(data['reason'])); if (data['reason'] === "taken") { setStep(1); setStart(""); void slots.refetch(); } }
    } catch { setError("We couldn't confirm your booking. Your answers are still here. Please try again."); }
  }
  return <div ref={panel} tabIndex={-1} className="rounded-2xl border bg-card p-5 text-card-foreground shadow-lg md:p-8">
    {step === 3 ? <div role="status"><h3 className="text-2xl font-extrabold">Your free introductory call is booked.</h3><p className="mt-3 font-bold">{callTime(confirmed, zone)} · {zone.replaceAll("_", " ")}</p><p className="mt-3">Check your email for your video call link.</p></div> : <>
      <p className="mb-4 text-sm font-bold text-primary">Step {step} of 3 · {step === 1 ? "Choose your time" : "Your details"}</p>
      {error && <p role="alert" className="mb-4 rounded-xl border border-destructive/30 p-3 text-destructive">{error}</p>}
      {step === 1 ? <><TimePicker selected={start} timeZone={zone} onSelect={(value) => { setStart(value); if (value && !began.current) { began.current = true; trackDiscoveryStart(); } }} /><Button className="mt-5 w-full" disabled={!start} onClick={() => { setError(""); setStep(2); }}>Continue to your details</Button></> : <form onSubmit={submit} noValidate>
        <p className="mb-4 font-semibold">{callTime(start, zone)} · {zone.replaceAll("_", " ")}</p>
        <div className="grid gap-4 sm:grid-cols-2">{([['name', 'First name'], ['email', 'Email'], ['business', "What's your trade or business?"], ['website', 'Website (optional)']] as const).map(([key, label]) => <div key={key}><label className="text-sm font-bold" htmlFor={`call-${key}`}>{label}</label><Input id={`call-${key}`} type={key === 'email' ? 'email' : key === 'website' ? 'url' : 'text'} autoComplete={key === 'name' ? 'given-name' : key === 'email' ? 'email' : key === 'website' ? 'url' : 'organization'} value={fields[key]} onChange={(event) => setFields({ ...fields, [key]: event.target.value })} className="mt-2 h-12" /></div>)}</div>
        <fieldset className="mt-5"><legend className="font-bold">What eats most of your time?</legend><div className="mt-3 flex flex-wrap gap-2">{AREAS.map((area) => <Button key={area} type="button" variant={areas.includes(area) ? 'default' : 'outline'} aria-pressed={areas.includes(area)} onClick={() => setAreas(areas.includes(area) ? areas.filter((a) => a !== area) : [...areas, area])}>{area}</Button>)}</div></fieldset>
        <Button type="submit" disabled={mutation.isPending} className="mt-5 w-full">{mutation.isPending ? 'Booking your call…' : 'Book My Free Call'}</Button><Button type="button" variant="ghost" className="mt-2" disabled={mutation.isPending} onClick={() => setStep(1)}>Change day or time</Button>
      </form>}
    </>}
  </div>;
}
export function PersonalCallLink() {
  const [email, setEmail] = useState(""); const [error, setError] = useState(""); const [sent, setSent] = useState(false);
  const mutation = useMutation({ mutationFn: (body: unknown) => callRequest("link", body) });
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError("Enter a valid email address."); return; }
    try { const data = await mutation.mutateAsync({ email: email.trim() }); if (data['ok'] !== true) throw new Error(); setSent(true); }
    catch { setError("We couldn't request your link. Please try again."); }
  }
  return sent ? <p role="status" className="mt-5">If that email has had an introductory call with us, your link is on its way.</p> : <form onSubmit={submit} noValidate className="mt-5"><label htmlFor="link-email" className="font-bold">Email</label><div className="mt-2 flex flex-col gap-3 sm:flex-row"><Input id="link-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="h-12" /><Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? 'Requesting your link…' : 'Get your personal link'}</Button></div>{error && <p role="alert" className="mt-3 text-destructive">{error}</p>}</form>;
}
