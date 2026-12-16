import type { Category, Difficulty, Terrain } from './types';

const DAY_MS = 86_400_000;

export const rupees = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;
export const metres = (altitude: number) => `${altitude.toLocaleString('en-IN')} m`;

// Departures are stored as midnight UTC, so they must be read back in UTC too.
export const date = (value: string | Date, options: Intl.DateTimeFormatOptions = {}) =>
  new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
    ...options,
  });

/** "12 Oct – 15 Oct 2026" */
export const dateRange = (start: string, days: number) => {
  if (days <= 1) return date(start);
  const end = new Date(+new Date(start) + (days - 1) * DAY_MS);
  const sameYear = new Date(start).getUTCFullYear() === end.getUTCFullYear();
  return `${date(start, sameYear ? { year: undefined } : {})} – ${date(end)}`;
};

export const duration = (days: number) =>
  days === 1 ? '1 Day' : `${days} Days / ${days - 1} ${days === 2 ? 'Night' : 'Nights'}`;

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

export const DIFFICULTIES: Record<Difficulty, string> = { extreme: 'Extreme', hard: 'Hard', moderate: 'Moderate' };
export const CATEGORIES: Record<Category, string> = {
  trek: 'Treks',
  expedition: 'Expeditions',
  camping: 'Camping',
  outdoor: 'Outdoor events',
};
export const TERRAINS: Record<Terrain, string> = { mountains: 'Mountains', coastal: 'Coastal', forests: 'Forests' };

/** Only ever send people back to a page on this site. */
export const safePath = (path: unknown, fallback = '/account') =>
  typeof path === 'string' && /^\/(?![/\\])/.test(path) ? path : fallback;
