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
/** How far ahead visitors can book. The booking workflow offers the same 10 days. */
export const BOOKING_WINDOW_DAYS = 10;
export function upcomingSlots(slots: string[], now = Date.now()): string[] {
  const end = now + BOOKING_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return slots.filter((slot) => { const start = Date.parse(slot); return start > now && start <= end; });
}
export const slotsOptions = () => queryOptions({
  queryKey: ["call-slots"], queryFn: async () => upcomingSlots(validSlots(await callRequest("slots"))), retry: false, staleTime: 0,
});
/** Calls are only offered at sensible hours where the visitor is: 08:00 up to, but not including, 20:00. */
export const LOCAL_HOURS = { from: 8, to: 20 } as const;
export type DayPart = "Morning" | "Afternoon" | "Evening";
export const DAY_PARTS: readonly DayPart[] = ["Morning", "Afternoon", "Evening"];
const localHour = (start: string, timeZone: string) => Number(dateFormat("en-GB", { timeZone, hour: "2-digit", hourCycle: "h23" }).format(new Date(start)));
export function sensibleSlots(slots: string[], timeZone: string): string[] {
  return slots.filter((slot) => { const hour = localHour(slot, timeZone); return hour >= LOCAL_HOURS.from && hour < LOCAL_HOURS.to; });
}
export function dayPart(start: string, timeZone: string): DayPart {
  const hour = localHour(start, timeZone);
  return hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening";
}
const formatters = new Map<string, Intl.DateTimeFormat>();
/** Building a formatter is slow on phones and there are hundreds of slots, so each one is built once. */
export function dateFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = locale + JSON.stringify(options);
  const known = formatters.get(key);
  if (known) return known;
  const made = new Intl.DateTimeFormat(locale, options);
  formatters.set(key, made);
  return made;
}
export function dayKey(start: string, timeZone: string): string {
  return dateFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(start));
}
export type Clock = { locale: string; hour12: boolean };
export const DEFAULT_CLOCK: Clock = { locale: "en-GB", hour12: false };
/** The visitor's own date order and 12 or 24-hour habit. The page is in English, so other languages use British dates. */
export function clockFor(language: string): Clock {
  const locale = /^en\b/i.test(language) ? language : "en-GB";
  return { locale, hour12: new Intl.DateTimeFormat(language, { hour: "numeric" }).resolvedOptions().hour12 === true };
}
const hourCycle = (clock: Clock) => (clock.hour12 ? "h12" : "h23");
export function slotTime(start: string, timeZone: string, clock: Clock = DEFAULT_CLOCK): string {
  return dateFormat(clock.locale, { timeZone, hour: clock.hour12 ? "numeric" : "2-digit", minute: "2-digit", hourCycle: hourCycle(clock) }).format(new Date(start));
}
export function callTime(start: string, timeZone: string, clock: Clock = DEFAULT_CLOCK): string {
  return dateFormat(clock.locale, { timeZone, weekday: "long", day: "numeric", month: "long", hour: clock.hour12 ? "numeric" : "2-digit", minute: "2-digit", hourCycle: hourCycle(clock) }).format(new Date(start));
}
/** "GMT+2" on that date, so daylight saving is always right. */
export function zoneOffset(start: string, timeZone: string): string {
  return dateFormat("en-US", { timeZone, timeZoneName: "shortOffset" }).formatToParts(new Date(start)).find((part) => part.type === "timeZoneName")?.value.replace(/^GMT\+0$/, "GMT") ?? timeZone;
}
/** Zones offered beside the visitor's own: the places we work with most. */
export const TIME_ZONES: readonly (readonly [zone: string, city: string])[] = [
  ["Europe/London", "London"], ["Europe/Dublin", "Dublin"], ["America/St_Johns", "St John's"], ["America/Halifax", "Halifax"],
  ["America/New_York", "New York"], ["America/Toronto", "Toronto"], ["America/Chicago", "Chicago"], ["America/Winnipeg", "Winnipeg"],
  ["America/Denver", "Denver"], ["America/Edmonton", "Edmonton"], ["America/Phoenix", "Phoenix"], ["America/Los_Angeles", "Los Angeles"],
  ["America/Vancouver", "Vancouver"], ["America/Anchorage", "Anchorage"], ["Pacific/Honolulu", "Honolulu"],
];
export const zoneCity = (timeZone: string) => TIME_ZONES.find(([zone]) => zone === timeZone)?.[1] ?? timeZone.split("/").pop()!.replaceAll("_", " ");
/** "your local time (GMT+2)", or "London time (GMT)" when the visitor picked another zone. */
export function zoneLabel(start: string, timeZone: string, homeZone: string): string {
  return `${timeZone === homeZone ? "your local time" : `${zoneCity(timeZone)} time`} (${zoneOffset(start, timeZone)})`;
}
export function bookingError(reason: unknown): string {
  if (reason === "taken") return "That time was just taken. Please choose another time.";
  if (reason === "has_booking") return "You already have an introductory call booked. We've emailed you the details.";
  if (reason === "invalid") return "Please check your details and choose an available time.";
  return "We couldn't confirm your request. Please try again.";
}
/** Lets people type "example.com". Returns "" when empty and null when it can't be a website. */
export function cleanWebsite(website: string): string | null {
  const typed = website.trim();
  if (!typed) return "";
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(typed) ? typed : `https://${typed}`);
    return ["http:", "https:"].includes(url.protocol) && url.hostname.includes(".") ? url.href : null;
  } catch { return null; }
}
export type BookingErrors = { name?: string; email?: string; website?: string };
/** Only a first name and an email are needed, the same rule the booking workflow applies. */
export function validateBooking(name: string, email: string, website: string): BookingErrors {
  return {
    ...(name.trim() ? {} : { name: "Enter your first name." }),
    ...(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? {} : { email: "Enter a valid email address." }),
    ...(cleanWebsite(website) === null ? { website: "Enter a website like example.com, or leave this empty." } : {}),
  };
}
const stamp = (at: number) => new Date(at).toISOString().replace(/[-:]|\.\d{3}/g, "");
const CALENDAR_TITLE = "ELEVEX introductory call";
const CALENDAR_NOTE = "Your video link is in the confirmation email from ELEVEX.";
/** Opens Google Calendar with the call filled in. */
export function googleCalendarUrl(start: string): string {
  const at = Date.parse(start);
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: CALENDAR_TITLE, dates: `${stamp(at)}/${stamp(at + 15 * 60_000)}`, details: CALENDAR_NOTE })}`;
}
/** A calendar file for Apple, Outlook and phone calendars. */
export function calendarFile(start: string): string {
  const at = Date.parse(start);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ELEVEX//Call//EN", "BEGIN:VEVENT", `UID:${stamp(at)}@elevex.digital`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(at)}`, `DTEND:${stamp(at + 15 * 60_000)}`, `SUMMARY:${CALENDAR_TITLE}`, `DESCRIPTION:${CALENDAR_NOTE}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}
