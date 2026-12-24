import { queryOptions } from "@tanstack/react-query";

const BASE = "https://n8n.elevex.digital/webhook/";
export const CALL_URLS = {
  slots: `${BASE}call-slots`, book: `${BASE}call-book`, info: `${BASE}call-info`,
  change: `${BASE}call-change`, link: `${BASE}call-link`,
} as const;

export async function callRequest(key: keyof typeof CALL_URLS, body?: unknown): Promise<Record<string, unknown>> {
  const response = await fetch(CALL_URLS[key], {
    method: body === undefined ? "GET" : "POST",
    ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("We couldn't reach the booking service. Please try again.");
  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("We couldn't confirm the response. Please try again.");
  return data as Record<string, unknown>;
}
export function validSlots(data: Record<string, unknown>): string[] {
  if (!Array.isArray(data['slots'])) throw new Error("We couldn't load the available times. Please try again.");
  return [...new Set(data['slots'].filter((slot): slot is string => typeof slot === "string" && Number.isFinite(Date.parse(slot))))].sort((a, b) => Date.parse(a) - Date.parse(b));
}
export function upcomingSlots(slots: string[], now = Date.now()): string[] {
  const end = now + 7 * 24 * 60 * 60 * 1000;
  return slots.filter((slot) => { const start = Date.parse(slot); return start > now && start <= end; });
}
export const slotsOptions = () => queryOptions({
  queryKey: ["call-slots"], queryFn: async () => upcomingSlots(validSlots(await callRequest("slots"))), retry: false, staleTime: 0,
});
export function dayKey(start: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(start));
}
export function callTime(start: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(start));
}
export function bookingError(reason: unknown): string {
  if (reason === "taken") return "That time was just taken. Please choose another time.";
  if (reason === "has_booking") return "You already have a video call booked. We've emailed you the details.";
  if (reason === "invalid") return "Please check your details and choose an available time.";
  return "We couldn't confirm your request. Please try again.";
}
export function validateBooking(name: string, email: string, business: string, areas: string[], website: string): string {
  if (!name.trim()) return "Enter your first name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Enter a valid email address.";
  if (!business.trim()) return "Enter your trade or business.";
  if (!areas.length) return "Choose what eats most of your time.";
  if (website.trim()) {
    try { const url = new URL(website.trim()); if (!['http:', 'https:'].includes(url.protocol)) return "Enter a website starting with https:// or http://."; }
    catch { return "Enter a website starting with https:// or http://."; }
  }
  return "";
}
