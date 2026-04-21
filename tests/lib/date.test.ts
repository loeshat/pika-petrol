import { describe, it, expect } from 'vitest';
import {
  toUnixMs,
  fromUnixMs,
  formatDisplayDate,
  formatMonthYear,
  startOfMonthMs,
  endOfMonthMs,
  daysBetween,
} from '@/lib/date';

describe('toUnixMs / fromUnixMs', () => {
  it('round-trips a Date through unix ms', () => {
    const original = new Date('2026-04-11T08:30:00Z');
    expect(fromUnixMs(toUnixMs(original))).toEqual(original);
  });

  it('toUnixMs returns the same value as Date.getTime()', () => {
    const d = new Date('2025-01-01T00:00:00Z');
    expect(toUnixMs(d)).toBe(d.getTime());
  });

  it('fromUnixMs reconstructs a specific known timestamp', () => {
    // 2025-04-11 00:00:00 UTC
    const ms = 1744329600000;
    const d = fromUnixMs(ms);
    expect(d.getUTCFullYear()).toBe(2025);
    expect(d.getUTCMonth()).toBe(3); // April (0-indexed)
    expect(d.getUTCDate()).toBe(11);
  });
});

describe('formatDisplayDate', () => {
  it('formats a known date as "Mon 7 Apr 2025"', () => {
    // 2025-04-07 is a Monday
    const ms = new Date('2025-04-07T12:00:00+10:00').getTime();
    expect(formatDisplayDate(ms)).toBe('Mon 7 Apr 2025');
  });

  it('formats a single-digit day without zero-padding', () => {
    const ms = new Date('2026-01-03T12:00:00+11:00').getTime();
    expect(formatDisplayDate(ms)).toBe('Sat 3 Jan 2026');
  });

  it('handles a leap year date (29 Feb 2028)', () => {
    const ms = new Date('2028-02-29T12:00:00+11:00').getTime();
    expect(formatDisplayDate(ms)).toMatch(/29 Feb 2028/);
  });

  it('handles a DST-boundary date (first Sunday in October, AEDT clocks forward)', () => {
    // 2025-10-05 is the first Sunday of October in NSW (DST transition day)
    const ms = new Date('2025-10-05T12:00:00+11:00').getTime();
    expect(formatDisplayDate(ms)).toMatch(/5 Oct 2025/);
  });
});

describe('formatMonthYear', () => {
  it('formats as "Apr 2025"', () => {
    const ms = new Date('2025-04-15T00:00:00Z').getTime();
    expect(formatMonthYear(ms)).toBe('Apr 2025');
  });

  it('formats leap year February as "Feb 2028"', () => {
    const ms = new Date('2028-02-01T00:00:00Z').getTime();
    expect(formatMonthYear(ms)).toBe('Feb 2028');
  });

  it('formats December correctly', () => {
    const ms = new Date('2025-12-25T00:00:00Z').getTime();
    expect(formatMonthYear(ms)).toBe('Dec 2025');
  });
});

describe('startOfMonthMs / endOfMonthMs', () => {
  it('start of April 2025 is Apr 1', () => {
    // Use local noon to avoid timezone edge cases with startOfMonth (date-fns uses local time)
    const ms = new Date(2025, 3, 15, 12, 0, 0).getTime();
    const start = fromUnixMs(startOfMonthMs(ms));
    expect(start.getDate()).toBe(1);
    expect(start.getMonth()).toBe(3); // April (0-indexed)
    expect(start.getFullYear()).toBe(2025);
  });

  it('end of February 2028 (leap year) is Feb 29', () => {
    const ms = new Date(2028, 1, 14, 12, 0, 0).getTime();
    const end = fromUnixMs(endOfMonthMs(ms));
    expect(end.getDate()).toBe(29);
    expect(end.getMonth()).toBe(1); // February (0-indexed)
    expect(end.getFullYear()).toBe(2028);
  });

  it('end of February 2025 (non-leap) is Feb 28', () => {
    const ms = new Date(2025, 1, 14, 12, 0, 0).getTime();
    const end = fromUnixMs(endOfMonthMs(ms));
    expect(end.getDate()).toBe(28);
  });

  it('startOfMonthMs is always <= the input ms', () => {
    const ms = new Date('2025-07-20T15:30:00Z').getTime();
    expect(startOfMonthMs(ms)).toBeLessThanOrEqual(ms);
  });

  it('endOfMonthMs is always >= the input ms', () => {
    const ms = new Date('2025-07-20T15:30:00Z').getTime();
    expect(endOfMonthMs(ms)).toBeGreaterThanOrEqual(ms);
  });
});

describe('daysBetween', () => {
  it('returns 0 for the same timestamp', () => {
    const ms = new Date('2025-04-11T08:00:00Z').getTime();
    expect(daysBetween(ms, ms)).toBe(0);
  });

  it('returns 1 for consecutive days', () => {
    const a = new Date('2025-04-10T00:00:00Z').getTime();
    const b = new Date('2025-04-11T00:00:00Z').getTime();
    expect(daysBetween(a, b)).toBe(1);
  });

  it('is symmetric (absolute value)', () => {
    const a = new Date('2025-04-01T00:00:00Z').getTime();
    const b = new Date('2025-04-15T00:00:00Z').getTime();
    expect(daysBetween(a, b)).toBe(daysBetween(b, a));
  });

  it('returns 14 for a two-week range', () => {
    const a = new Date('2025-04-01T00:00:00Z').getTime();
    const b = new Date('2025-04-15T00:00:00Z').getTime();
    expect(daysBetween(a, b)).toBe(14);
  });

  it('handles DST transition correctly (Sydney clocks spring forward)', () => {
    // Before and after clocks go forward: still 1 calendar day difference
    const before = new Date('2025-10-04T23:00:00+10:00').getTime();
    const after = new Date('2025-10-05T23:00:00+11:00').getTime();
    expect(daysBetween(before, after)).toBe(1);
  });
});
