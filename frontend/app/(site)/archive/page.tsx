import { PenLine } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Avatar } from '@/components/avatar';
import { Stars } from '@/components/stars';
import { api } from '@/lib/api';
import { date, TERRAINS } from '@/lib/format';
import type { ExpeditionSummary, RecentReview } from '@/lib/types';

export const metadata: Metadata = { title: 'The Wild Archive' };

export default async function ArchivePage({ searchParams }: PageProps<'/archive'>) {
  const { terrain } = await searchParams;
  const active = typeof terrain === 'string' && Object.hasOwn(TERRAINS, terrain) ? terrain : undefined;
  const [all, reviews] = await Promise.all([
    api<ExpeditionSummary[]>('/expeditions?when=past'),
    api<RecentReview[]>('/reviews'),
  ]);

  const expeditions = active ? all.filter((expedition) => expedition.terrain === active) : all;
  const terrains = Object.entries(TERRAINS).filter(([value]) => all.some((expedition) => expedition.terrain === value));

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-6 pt-10">
        <div>
          <h1 className="text-4xl font-bold sm:text-6xl">The Wild Archive</h1>
          <p className="muted mt-4 max-w-xl text-lg">
            Every expedition we have walked so far, and what people said when they got home.
          </p>
        </div>
        <Link href="/community/new" className="btn btn-accent">
          <PenLine size={16} aria-hidden /> Share your story
        </Link>
      </header>

      {terrains.length > 0 && (
        <nav aria-label="Filter by terrain" className="mt-8 flex flex-wrap gap-2">
          <Link href="/archive" aria-current={!active} className="chip">
            All expeditions
          </Link>
          {terrains.map(([value, label]) => (
            <Link key={value} href={`/archive?terrain=${value}`} aria-current={active === value} className="chip">
              {label}
            </Link>
          ))}
        </nav>
      )}

      {expeditions.length ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {expeditions.map((expedition, index) => (
            <Link
              key={expedition.id}
              href={`/trek/${expedition.slug}`}
              className="group relative block aspect-[4/5] overflow-hidden rounded-2xl"
            >
              <Image
                src={expedition.coverImage}
                alt=""
                fill
                loading={index < 3 ? 'eager' : 'lazy'}
                sizes="(min-width: 1024px) 34rem, (min-width: 640px) 70vw, 130vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-linear-to-t from-black/85 via-black/10 to-transparent" />
              <span className="absolute inset-x-5 bottom-5 text-white">
                <span className="block text-sm text-white/80">
                  {expedition.destination}, {date(expedition.departures[0].date, { day: undefined })}
                </span>
                <span className="block text-xl font-bold">{expedition.title}</span>
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="panel muted mt-10 px-6 py-16 text-center">No completed expeditions on this terrain yet.</p>
      )}

      {reviews.length > 0 && (
        <section className="pt-16">
          <h2 className="text-2xl font-bold">Explorer reviews</h2>
          <div className="mt-6 flex snap-x gap-5 overflow-x-auto pb-4">
            {reviews.map((review) => (
              <figure key={review.id} className="panel flex w-80 shrink-0 snap-start flex-col gap-4 p-6 sm:w-96">
                <figcaption className="flex items-center gap-3">
                  <Avatar person={review.author} size={42} />
                  <span>
                    <span className="block font-semibold">{review.author?.name ?? 'Former member'}</span>
                    {review.expedition && (
                      <Link href={`/trek/${review.expedition.slug}`} className="muted text-sm hover:text-base-content">
                        {review.expedition.title}
                      </Link>
                    )}
                  </span>
                </figcaption>
                <Stars rating={review.rating} />
                <blockquote className="muted line-clamp-6">{review.body}</blockquote>
              </figure>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
