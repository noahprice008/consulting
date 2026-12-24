import { describe, it, expect, vi, afterEach } from "vitest";
import { bookingError, callRequest, callTime, dayKey, upcomingSlots, validSlots, validateBooking } from "./call-booking";
afterEach(() => vi.unstubAllGlobals());
describe('video calls', () => {
  it('shows only future appointments within the next seven days, including the boundary', () => {
    const now = Date.parse('2026-12-24T18:00:00Z');
    expect(upcomingSlots([
      '2026-12-24T17:59:00Z', '2026-12-24T18:00:00Z',
      '2026-12-25T10:00:00Z', '2026-12-31T18:00:00Z',
      '2026-12-31T18:00:01Z', '2027-01-01T10:00:00Z',
    ], now)).toEqual(['2026-12-25T10:00:00Z', '2026-12-31T18:00:00Z']);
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
  it('requires first name', () => expect(validateBooking('', 'a@b.com', 'Plumber', ['Reports'], '')).toBe('Enter your first name.'));
  it('requires email', () => expect(validateBooking('A', 'bad', 'Plumber', ['Reports'], '')).toBe('Enter a valid email address.'));
  it('requires trade or business', () => expect(validateBooking('A', 'a@b.com', '', ['Reports'], '')).toBe('Enter your trade or business.'));
  it('requires a time-eating task', () => expect(validateBooking('A', 'a@b.com', 'Plumber', [], '')).toBe('Choose what eats most of your time.'));
  it('accepts an optional empty website', () => expect(validateBooking('A', 'a@b.com', 'Plumber', ['Reports'], '')).toBe(''));
  it('shows existing-booking details without claiming a new booking', () => expect(bookingError('has_booking')).toBe("You already have a video call booked. We've emailed you the details."));
  it('surfaces a slot conflict', () => expect(bookingError('taken')).toContain('choose another time'));
  it('does not silently accept HTTP errors', async () => { vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('error', {status: 500}))); await expect(callRequest('book', {})).rejects.toThrow(); });
  it('sends booking JSON once, without automatic retries', async () => { const fetcher = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true, start: '2027-01-01T10:00:00Z' }))); vi.stubGlobal('fetch', fetcher); await callRequest('book', { name: 'Test' }); expect(fetcher).toHaveBeenCalledTimes(1); expect(fetcher.mock.calls[0]?.[1].body).toBe('{"name":"Test"}'); });
});
