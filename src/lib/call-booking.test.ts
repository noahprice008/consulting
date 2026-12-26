import { describe, it, expect, vi, afterEach } from "vitest";
import { bookingError, calendarFile, callRequest, callTime, cleanWebsite, clockFor, dayKey, dayPart, googleCalendarUrl, sensibleSlots, slotTime, upcomingSlots, validSlots, validateBooking, zoneLabel } from "./call-booking";
afterEach(() => vi.unstubAllGlobals());
describe('video calls', () => {
  it('shows only future appointments within the next 10 days, including the boundary', () => {
    const now = Date.parse('2026-12-24T18:00:00Z');
    expect(upcomingSlots([
      '2026-12-24T17:59:00Z', '2026-12-24T18:00:00Z',
      '2026-12-25T10:00:00Z', '2027-01-03T18:00:00Z',
      '2027-01-03T18:00:01Z', '2027-01-04T10:00:00Z',
    ], now)).toEqual(['2026-12-25T10:00:00Z', '2027-01-03T18:00:00Z']);
  });
  it('offers only 08:00 to 19:59 in the visitor timezone', () => {
    const slots = ['2027-01-01T06:00:00Z', '2027-01-01T08:00:00Z', '2027-01-01T13:30:00Z', '2027-01-01T14:00:00Z', '2027-01-01T19:30:00Z', '2027-01-01T20:00:00Z', '2027-01-01T21:30:00Z'];
    expect(sensibleSlots(slots, 'Europe/London')).toEqual(slots.slice(1, 5));
    expect(sensibleSlots(slots, 'America/Chicago')).toEqual(slots.slice(3));
  });
  it('sorts times into parts of the visitor day', () => {
    expect(dayPart('2027-01-01T17:59:00Z', 'America/Chicago')).toBe('Morning');
    expect(dayPart('2027-01-01T18:00:00Z', 'America/Chicago')).toBe('Afternoon');
    expect(dayPart('2027-01-01T18:00:00Z', 'Europe/London')).toBe('Evening');
  });
  it('fills in a 15-minute calendar entry', () => {
    expect(googleCalendarUrl('2027-01-01T18:00:00Z')).toContain('dates=20270101T180000Z%2F20270101T181500Z');
    expect(calendarFile('2027-01-01T18:00:00Z')).toContain('DTEND:20270101T181500Z');
  });
  it('keeps UTC slots sorted and unique, ignoring invalid values', () => expect(validSlots({ slots: ['2027-01-01T10:00:00Z', 'bad', '2027-01-01T09:00:00Z', '2027-01-01T10:00:00Z'] })).toEqual(['2027-01-01T09:00:00Z', '2027-01-01T10:00:00Z']));
  it('rejects an invalid slots response instead of showing no availability', () => expect(() => validSlots({})).toThrow());
  it('groups a UTC slot on the visitor-local day', () => expect(dayKey('2027-01-01T01:00:00Z', 'America/New_York')).toBe('2026-12-31'));
  it('shows the same instant in each visitor timezone', () => {
    const start = '2027-01-01T01:00:00Z';
    expect(callTime(start, 'America/New_York')).toBe('Thursday 31 December at 20:00');
    expect(callTime(start, 'Europe/London')).toBe('Friday 1 January at 01:00');
    expect(callTime(start, 'Asia/Tokyo')).toBe('Friday 1 January at 10:00');
  });
  it('uses daylight-saving time for the date of the call', () => {
    expect(callTime('2027-07-01T12:00:00Z', 'Europe/London')).toBe('Thursday 1 July at 13:00');
    expect(callTime('2027-07-01T12:00:00Z', 'America/New_York')).toBe('Thursday 1 July at 08:00');
  });
  it('labels the zone with the offset on the date of the call', () => {
    expect(zoneLabel('2027-01-01T12:00:00Z', 'Europe/London', 'Europe/London')).toBe('your local time (GMT)');
    expect(zoneLabel('2027-07-01T12:00:00Z', 'Europe/London', 'Europe/London')).toBe('your local time (GMT+1)');
    expect(zoneLabel('2027-01-01T12:00:00Z', 'America/New_York', 'Europe/London')).toBe('New York time (GMT-5)');
  });
  it('uses a 12-hour clock for US visitors and a 24-hour clock for UK visitors', () => {
    expect(slotTime('2027-01-01T18:30:00Z', 'America/New_York', clockFor('en-US')).replace(/\s/g, ' ')).toBe('1:30 PM');
    expect(slotTime('2027-01-01T18:30:00Z', 'Europe/London', clockFor('en-GB'))).toBe('18:30');
  });
  it('needs only a first name and an email', () => expect(validateBooking('A', 'a@b.com', '')).toEqual({}));
  it('requires first name and a valid email', () => expect(validateBooking(' ', 'bad', '')).toEqual({ name: 'Enter your first name.', email: 'Enter a valid email address.' }));
  it('accepts a website without https and rejects one that is not a website', () => {
    expect(cleanWebsite('example.com')).toBe('https://example.com/');
    expect(cleanWebsite('javascript:alert(1)')).toBeNull();
    expect(validateBooking('A', 'a@b.com', 'not a site').website).toBeTruthy();
  });
  it('shows existing-booking details without claiming a new booking', () => expect(bookingError('has_booking')).toBe("You already have an introductory call booked. We've emailed you the details."));
  it('surfaces a slot conflict', () => expect(bookingError('taken')).toContain('choose another time'));
  it('does not silently accept HTTP errors', async () => { vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('error', {status: 500}))); await expect(callRequest('book', {})).rejects.toThrow(); });
  it('sends booking JSON once, without automatic retries', async () => { const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true, start: '2027-01-01T10:00:00Z' }))); vi.stubGlobal('fetch', fetcher); await callRequest('book', { name: 'Test' }); expect(fetcher).toHaveBeenCalledTimes(1); expect(fetcher.mock.calls[0]?.[1].body).toBe('{"name":"Test"}'); });
});
