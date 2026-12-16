import { CalendarDays } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { dateRange, DIFFICULTIES, plural, rupees } from '@/lib/format';
import type { Difficulty, ExpeditionSummary } from '@/lib/types';

const DIFFICULTY_STYLES: Record<Difficulty, string> = {
  extreme: 'bg-error text-error-content',
  hard: 'bg-warning text-warning-content',
  moderate: 'bg-success text-success-content',
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${DIFFICULTY_STYLES[difficulty]}`}>
      {DIFFICULTIES[difficulty]}
    </span>
  );
}

export function ExpeditionCard({ expedition }: { expedition: ExpeditionSummary }) {
  const next = expedition.departures[0];
  const bookable = expedition.price != null && expedition.departures.some(({ seatsLeft }) => seatsLeft);
  return (
    <article className="panel group relative flex flex-col overflow-hidden transition-colors hover:border-secondary/60">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={expedition.coverImage}
          alt=""
          fill
          sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-x-3 top-3 flex justify-between gap-2">
          {expedition.difficulty && <DifficultyBadge difficulty={expedition.difficulty} />}
          {next.seatsLeft != null && (
            <span className="ml-auto rounded-full bg-base-100/85 px-2.5 py-1 text-xs font-semibold">
              {next.seatsLeft > 0 ? `${plural(next.seatsLeft, 'spot')} left` : 'Sold out'}
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
          <CalendarDays size={14} aria-hidden /> {dateRange(next.date, expedition.durationDays)}
          {expedition.startsFrom && <span className="muted ml-auto font-normal">From {expedition.startsFrom}</span>}
        </p>
        <h3 className="text-lg font-bold">
          <Link href={`/trek/${expedition.slug}`} className="after:absolute after:inset-0">
            {expedition.title}
          </Link>
        </h3>
        <p className="muted line-clamp-2 text-sm">{expedition.summary}</p>
        <div className="mt-auto flex items-end justify-between pt-4">
          <p>
            <span className="muted block text-xs">Per person</span>
            <span className="text-lg font-bold">
              {expedition.price == null ? 'Price on request' : rupees(expedition.price)}
            </span>
          </p>
          <span className="btn btn-primary btn-sm" aria-hidden>
            {bookable ? 'Book now' : 'View trip'}
          </span>
        </div>
      </div>
    </article>
  );
}
