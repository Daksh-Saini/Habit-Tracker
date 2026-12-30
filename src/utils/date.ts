import { format, parseISO, addDays, startOfWeek, subDays } from 'date-fns';
import type { TimeOfDay } from '../types';

export function toDateKey(date: Date = new Date()): string {
  return format(date, 'yyyy-MM-dd');
}

export function fromDateKey(key: string): Date {
  return parseISO(key);
}

export function getGreetingForPeriod(period: TimeOfDay): string {
  switch (period) {
    case 'dawn':
      return 'Good morning';
    case 'morning':
      return 'Good morning';
    case 'afternoon':
      return 'Good afternoon';
    case 'night':
      return 'Good night';
  }
}

/**
 * Matches user prompt hours:
 * - Morning: 5 AM–11:59 AM
 * - Afternoon: 12 PM–4:59 PM
 * - Evening: 5 PM–8:59 PM
 * - Night: 9 PM–4:59 AM
 */
export function getLocalTimeGreeting(hour: number = new Date().getHours()): {
  greeting: string;
  period: TimeOfDay;
} {
  if (hour >= 5 && hour < 12) return { greeting: 'Good morning', period: hour < 7 ? 'dawn' : 'morning' };
  if (hour >= 12 && hour < 17) return { greeting: 'Good afternoon', period: 'afternoon' };
  if (hour >= 17 && hour < 21) return { greeting: 'Good evening', period: 'afternoon' };
  return { greeting: 'Good night', period: 'night' };
}

export function getDisplayGreeting(
  override: 'auto' | TimeOfDay,
  hour: number = new Date().getHours()
): { greeting: string; period: TimeOfDay } {
  if (override === 'auto') {
    return getLocalTimeGreeting(hour);
  }
  switch (override) {
    case 'dawn':
      return { greeting: 'Good morning', period: 'dawn' };
    case 'morning':
      return { greeting: 'Good morning', period: 'morning' };
    case 'afternoon':
      return { greeting: 'Good afternoon', period: 'afternoon' };
    case 'night':
      return { greeting: 'Good night', period: 'night' };
  }
}

export function formatTimeDisplay(hhmm: string, timeFormat: '12h' | '24h' = '12h'): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (timeFormat === '24h') {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  const suffix = h >= 12 ? 'pm' : 'am';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${hour12} ${suffix}` : `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function getWeekDates(anchorDate: Date, weekStart: 'monday' | 'sunday'): Date[] {
  const start = startOfWeek(anchorDate, { weekStartsOn: weekStart === 'monday' ? 1 : 0 });
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function getLastNDates(n: number, endingAt: Date = new Date()): string[] {
  return Array.from({ length: n }, (_, i) => toDateKey(subDays(endingAt, n - 1 - i)));
}

export function formatReadableDate(dateKey: string): string {
  return format(fromDateKey(dateKey), 'EEEE d MMMM');
}

export function formatShortDate(dateKey: string): string {
  return format(fromDateKey(dateKey), 'd MMM');
}

export function formatMonthYear(dateKey: string): string {
  return format(fromDateKey(dateKey), 'MMM yyyy');
}
