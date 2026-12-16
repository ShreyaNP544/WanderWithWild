import trips from './preview-trips.json';
import type { Expedition } from './types';

/**
 * On Vercel without an API_URL there is no backend yet, so the site shows the
 * club's trips from a saved copy. Accounts, bookings and stories stay off.
 */
export const PREVIEW = !!process.env.VERCEL && !process.env.API_URL;

const all = trips as Expedition[];

function list(query: URLSearchParams) {
  const now = new Date().toISOString();
  const past = query.get('when') === 'past';
  const [from, to, q] = ['from', 'to', 'q'].map((key) => query.get(key)?.trim().toLowerCase() ?? '');
  const matches = (trip: Expedition) =>
    (['category', 'difficulty', 'destination'] as const).every((key) => !query.get(key) || trip[key] === query.get(key)) &&
    [trip.title, trip.location, trip.destination, trip.summary].some((text) => text.toLowerCase().includes(q));

  return all
    .filter(matches)
    .map((trip) => ({
      ...trip,
      seatsBooked: 0,
      departures: trip.departures.filter(
        ({ date }) =>
          (past ? date < now : date > now) && (!from || date.slice(0, 10) >= from) && (!to || date.slice(0, 10) <= to),
      ),
    }))
    .filter((trip) => trip.departures.length > 0)
    .sort((a, b) => a.departures[0].date.localeCompare(b.departures[0].date));
}

/** Answers the same paths as the API. `undefined` means not found. */
export function previewData(path: string): unknown {
  const { pathname, searchParams } = new URL(path, 'http://preview');
  if (pathname === '/expeditions') return list(searchParams);
  if (pathname === '/expeditions/destinations') return [...new Set(all.map((trip) => trip.destination))].sort();
  if (pathname === '/stories') return { items: [], total: 0 };
  if (pathname === '/reviews' || /^\/expeditions\/[^/]+\/reviews$/.test(pathname)) return [];

  const slug = pathname.match(/^\/expeditions\/([^/]+)$/)?.[1];
  const trip = all.find((item) => item.slug === slug);
  if (!trip) return undefined;
  const now = new Date().toISOString();
  return { ...trip, departures: trip.departures.filter(({ date }) => date > now) };
}
