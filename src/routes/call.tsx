import { useEffect, useState } from "react";
import { createFileRoute, useHydrated } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { TimePicker, useCallZone, useVisitorClock } from "@/components/call-booking";
import { bookingError, callRequest, callTime, zoneLabel } from "@/lib/call-booking";

export const Route = createFileRoute("/call")({
  validateSearch: (search: Record<string, unknown>): { r?: string; k?: string } => ({ ...(typeof search['r'] === 'string' ? { r: search['r'] } : {}), ...(typeof search['k'] === 'string' ? { k: search['k'] } : {}) }),
  head: () => ({ meta: [{ title: "Your introductory call | ELEVEX" }, { name: "description", content: "View, change or cancel your free ELEVEX introductory call." }, { property: "og:title", content: "Your introductory call | ELEVEX" }, { property: "og:description", content: "Manage your free ELEVEX introductory call." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: CallPage,
});
function CallPage() {
  const queryClient = useQueryClient();
  const { r, k } = Route.useSearch(); const home = useCallZone(); const [picked, setPicked] = useState(""); const zone = picked || home; const clock = useVisitorClock(); const hydrated = useHydrated();
  const [moving, setMoving] = useState(false); const [selected, setSelected] = useState(""); const [error, setError] = useState(""); const [done, setDone] = useState("");
  const info = useQuery({ queryKey: ['call-info', r, k], queryFn: () => callRequest('info', { r, k }), enabled: hydrated && Boolean(r && k), retry: false });
  const mutation = useMutation({ mutationFn: (body: unknown) => callRequest('change', body) });
  useEffect(() => { setDone(""); setError(""); setMoving(false); }, [r, k]);
  const start = typeof info.data?.['start'] === 'string' && Number.isFinite(Date.parse(info.data['start'])) ? info.data['start'] : '';
  async function change(action: 'move' | 'cancel') {
    setError('');
    try {
      const data = await mutation.mutateAsync({ r, k, action, ...(action === 'move' ? { start: selected } : {}) });
      if (data['ok'] === true) { setMoving(false); setDone(action === 'cancel' ? 'Your introductory call is cancelled.' : 'Your introductory call time has changed. Check your email for the updated details.'); if (action === 'move') await info.refetch(); }
      else { setError(bookingError(data['reason'])); if (data['reason'] === 'taken') { setSelected(''); await queryClient.invalidateQueries({ queryKey: ['call-slots'] }); } }
    } catch { setError("We couldn't confirm the change. Please try again."); }
  }
  return <><SiteHeader /><main className="mx-auto min-h-[70vh] max-w-2xl px-5 pb-16 pt-28"><h1 className="text-3xl font-extrabold">Your free introductory call</h1>
    {!r || !k ? <p role="alert" className="mt-5">This link isn't valid. Please use the link in your email.</p> : info.isPending ? <p role="status" className="mt-5">Loading your introductory call…</p> : info.isError ? <div role="alert" className="mt-5"><p>We couldn't load your introductory call.</p><Button className="mt-3" onClick={() => void info.refetch()}>Try again</Button></div> : info.data?.['ok'] !== true || !start ? <p role="alert" className="mt-5">This booking link isn't valid any more. Please use your latest email.</p> : <>
      {done && <p role="status" className="mt-5 rounded-xl bg-muted p-4">{done}</p>}
      {done !== 'Your introductory call is cancelled.' && <><p className="mt-5 text-lg font-bold">{callTime(start, zone, clock)} · {zoneLabel(start, zone, home)}</p><p className="mt-2">Check your email for your video call link.</p>
      {error && <p role="alert" className="mt-4 text-destructive">{error}</p>}
      {moving ? <div className="mt-6 rounded-2xl border p-5"><TimePicker selected={selected} onSelect={setSelected} timeZone={zone} homeZone={home} onZoneChange={setPicked} /><Button className="mt-5" disabled={!selected || mutation.isPending} onClick={() => void change('move')}>{mutation.isPending ? 'Changing time…' : 'Confirm new time'}</Button><Button variant="ghost" className="mt-5" disabled={mutation.isPending} onClick={() => setMoving(false)}>Keep current time</Button></div> : <div className="mt-6 flex flex-wrap gap-3"><Button disabled={mutation.isPending} onClick={() => setMoving(true)}>Change time</Button><Button variant="outline" disabled={mutation.isPending} onClick={() => { if (window.confirm('Cancel your introductory call?')) void change('cancel'); }}>{mutation.isPending ? 'Cancelling…' : 'Cancel'}</Button></div>}
      </>}
    </>}
  </main><SiteFooter /></>;
}
