import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ExpeditionCard } from '@/components/expedition-card';
import { api, getCurrentUser } from '@/lib/api';
import { CATEGORIES, DIFFICULTIES } from '@/lib/format';
import type { ExpeditionSummary } from '@/lib/types';

export const metadata: Metadata = { title: 'Explore' };

const FILTERS = ['q', 'difficulty', 'category', 'destination', 'from', 'to', 'sort'] as const;
type Filters = Partial<Record<(typeof FILTERS)[number], string>>;

const field = 'grid gap-1.5';

export default async function ExplorePage({ searchParams }: PageProps<'/explore'>) {
  const params = await searchParams;
  const filters: Filters = {};
  for (const key of FILTERS) {
    const value = params[key];
    if (typeof value === 'string' && value) filters[key] = value;
  }
  const narrowed = Object.keys(filters).some((key) => key !== 'sort');
  const levelHref = (difficulty?: string) => {
    const query = new URLSearchParams(filters);
    if (difficulty) query.set('difficulty', difficulty);
    else query.delete('difficulty');
    return `/explore?${query}#upcoming`;
  };

  const [expeditions, destinations, trending, user] = await Promise.all([
    api<ExpeditionSummary[]>(`/expeditions?${new URLSearchParams(filters)}`),
    api<string[]>('/expeditions/destinations'),
    narrowed ? [] : api<ExpeditionSummary[]>('/expeditions?sort=popular&limit=3'),
    getCurrentUser(),
  ]);

  // Nothing to filter by until trips have been graded.
  const graded = !!filters.difficulty || expeditions.some((expedition) => expedition.difficulty);
  const filling = trending.filter((expedition) => expedition.seatsBooked > 0);

  return (
    <>
      <section className="relative isolate flex min-h-96 items-center overflow-hidden rounded-3xl p-8 sm:min-h-[26rem] sm:p-12">
        <Image
          src="/images/hand-clouds.jpg"
          alt=""
          fill
          priority
          sizes="76rem"
          className="-z-20 -scale-x-100 object-cover object-[50%_78%]"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/75 via-black/35 to-transparent" />
        <div className="grid max-w-xl gap-5">
          <h1 className="text-4xl font-bold text-white sm:text-6xl sm:leading-[1.05]">
            Adventure awaits in the great wild
          </h1>
          <p className="max-w-md text-white/85 sm:text-lg">
            Join small groups for treks, expeditions and camps in places worth the walk.
          </p>
          <Link href="#upcoming" className="btn btn-primary justify-self-start">
            See upcoming treks
          </Link>
        </div>
      </section>

      <section id="upcoming" className="scroll-mt-6 pt-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-bold">{filters.q ? `Results for “${filters.q}”` : 'Upcoming expeditions'}</h2>
          {graded && (
            <nav aria-label="Filter by difficulty" className="flex flex-wrap gap-2">
              <Link href={levelHref()} scroll={false} aria-current={!filters.difficulty} className="chip">
                All levels
              </Link>
              {Object.entries(DIFFICULTIES).map(([value, label]) => (
                <Link
                  key={value}
                  href={levelHref(value)}
                  scroll={false}
                  aria-current={filters.difficulty === value}
                  className="chip"
                >
                  {label}
                </Link>
              ))}
            </nav>
          )}
        </div>

        {/* Keyed so the uncontrolled fields follow the URL when filters are cleared. */}
        <form
          key={JSON.stringify(filters)}
          action="/explore#upcoming"
          className="mt-6 grid grid-cols-2 items-end gap-3 text-sm md:grid-cols-3 lg:grid-cols-6"
        >
          {filters.q && <input type="hidden" name="q" value={filters.q} />}
          {filters.difficulty && <input type="hidden" name="difficulty" value={filters.difficulty} />}
          <label className={field}>
            <span className="muted">Type</span>
            <select name="category" defaultValue={filters.category ?? ''} className="select w-full bg-base-200">
              <option value="">Any</option>
              {Object.entries(CATEGORIES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className={field}>
            <span className="muted">Destination</span>
            <select name="destination" defaultValue={filters.destination ?? ''} className="select w-full bg-base-200">
              <option value="">Anywhere</option>
              {destinations.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label className={field}>
            <span className="muted">Leaving from</span>
            <input type="date" name="from" defaultValue={filters.from} className="input w-full bg-base-200" />
          </label>
          <label className={field}>
            <span className="muted">Leaving by</span>
            <input type="date" name="to" defaultValue={filters.to} className="input w-full bg-base-200" />
          </label>
          <label className={field}>
            <span className="muted">Sort by</span>
            <select name="sort" defaultValue={filters.sort ?? 'date'} className="select w-full bg-base-200">
              <option value="date">Soonest</option>
              <option value="popular">Most booked</option>
              <option value="price">Lowest price</option>
            </select>
          </label>
          <button className="btn btn-accent">Apply filters</button>
        </form>

        {expeditions.length ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {expeditions.map((expedition) => (
              <ExpeditionCard key={expedition.id} expedition={expedition} />
            ))}
          </div>
        ) : (
          <div className="panel mt-8 grid justify-items-center gap-4 px-6 py-16 text-center">
            <p className="text-lg font-semibold">No upcoming trips match</p>
            <p className="muted">Try a wider date range or another destination.</p>
            <Link href="/explore#upcoming" className="btn btn-accent">
              Clear filters
            </Link>
          </div>
        )}
      </section>

      {filling.length > 0 && (
        <section className="pt-16">
          <h2 className="text-2xl font-bold">Filling up fastest</h2>
          <ol className="panel mt-6 divide-y divide-base-content/8">
            {filling.map((expedition, index) => (
              <li key={expedition.id}>
                <Link
                  href={`/trek/${expedition.slug}`}
                  className="flex items-center gap-5 px-6 py-5 hover:text-primary"
                >
                  <span className="font-display text-2xl text-secondary">{index + 1}</span>
                  <span className="font-semibold">{expedition.title}</span>
                  <span className="muted ml-auto text-sm">{expedition.seatsBooked} places booked</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="panel mt-16 flex flex-wrap items-center justify-between gap-6 p-8">
        <div>
          <h2 className="text-xl font-bold">Been out there already?</h2>
          <p className="muted mt-1">Read what others brought back, and add your own story after your trip.</p>
        </div>
        <Link href={user ? '/community' : '/register'} className="btn btn-accent">
          {user ? 'Read stories' : 'Join the community'}
        </Link>
      </section>
    </>
  );
}
