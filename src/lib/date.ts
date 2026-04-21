/**
 * Date utilities — pure functions, no side effects.
 * All timestamps stored in the DB are unix milliseconds (integer).
 * All display formatting defaults to en-AU locale.
 */
import { format, startOfMonth, endOfMonth, differenceInCalendarDays } from 'date-fns';
import { enAU } from 'date-fns/locale';

export function toUnixMs(date: Date): number {
  return date.getTime();
}

export function fromUnixMs(ms: number): Date {
  return new Date(ms);
}

/**
 * "Mon 7 Apr 2025"
 */
export function formatDisplayDate(ms: number): string {
  return format(new Date(ms), 'EEE d MMM yyyy', { locale: enAU });
}

/**
 * "Apr 2025" — used for history list section headers
 */
export function formatMonthYear(ms: number): string {
  return format(new Date(ms), 'MMM yyyy', { locale: enAU });
}

/**
 * Start of the month containing the given timestamp, as unix ms
 */
export function startOfMonthMs(ms: number): number {
  return startOfMonth(new Date(ms)).getTime();
}

/**
 * End of the month containing the given timestamp, as unix ms
 */
export function endOfMonthMs(ms: number): number {
  return endOfMonth(new Date(ms)).getTime();
}

/**
 * Number of calendar days between two timestamps (absolute value)
 */
export function daysBetween(a: number, b: number): number {
  return Math.abs(differenceInCalendarDays(new Date(a), new Date(b)));
}
