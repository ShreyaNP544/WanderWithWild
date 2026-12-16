import { Check, Clock, MapPin, MountainSnow, Star } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { cache } from 'react';
import { BookingCard } from '@/components/booking-card';
import { DifficultyBadge } from '@/components/expedition-card';
import { ReviewForm } from '@/components/review-form';
import { Stars } from '@/components/stars';
import { StoryCard } from '@/components/story-card';
import { Tabs } from '@/components/tabs';
import { api, getCurrentUser } from '@/lib/api';
import { date, duration, metres } from '@/lib/format';
import type { Booking, Expedition, Review, Story } from '@/lib/types';

const getExpedition = cache((slug: string) => api<Expedition>(`/expeditions/${encodeURIComponent(slug)}`));

export async function generateMetadata({ params }: PageProps<'/trek/[slug]'>): Promise<Metadata> {
  const expedition = await getExpedition((await params).slug);
  return { title: expedition.title, description: expedition.summary };
}

export default async function TrekPage({ params }: PageProps<'/trek/[slug]'>) {
  const { slug } = await params;
  const [expedition, reviews, stories, user] = await Promise.all([
    getExpedition(slug),
    api<Review[]>(`/expeditions/${encodeURIComponent(slug)}/reviews`),
    api<{ items: Story[] }>(`/stories?limit=3&expedition=${encodeURIComponent(slug)}`),
    getCurrentUser(),
  ]);
  const bookings = user ? await api<Booking[]>('/bookings') : [];
  const hasCompleted = bookings.some((booking) => booking.completed && booking.expedition?.slug === slug);
  const myReview = user ? reviews.find((review) => review.author?.username === user.username) : undefined;
  const fewSeats = expedition.departures.some(({ seatsLeft }) => seatsLeft && seatsLeft <= 4);
  const photos = expedition.gallery.filter((image) => image !== expedition.coverImage);

  const { startsFrom, distanceKm, maxAltitudeM, tempMinC, tempMaxC } = expedition;
  const facts = [
    ['Leaves from', startsFrom],
    ['Distance', distanceKm != null && `${distanceKm} km`],
    ['Highest point', maxAltitudeM != null && metres(maxAltitudeM)],
    ['Temperature', tempMinC != null && tempMaxC != null && `${tempMinC}° to ${tempMaxC}°C`],
  ].filter((fact): fact is [string, string] => !!fact[1]);

  const overview = (
    <div className="grid gap-8">
      <p className="muted max-w-[65ch] whitespace-pre-line text-[1.05rem] leading-relaxed">{expedition.description}</p>
      {expedition.highlights.length > 0 && (
        <section className="panel p-6">
          <h2 className="text-lg font-bold">Highlights</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {expedition.highlights.map((highlight) => (
              <li key={highlight} className="flex gap-2.5">
                <Check size={18} className="mt-1 shrink-0 text-primary" aria-hidden /> {highlight}
              </li>
            ))}
          </ul>
        </section>
      )}
      {photos.length > 0 && (
        <section aria-label="Photos" className="grid gap-4 sm:grid-cols-2">
          {photos.map((image) => (
            <div key={image} className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image
                src={image}
                alt={`Photo from ${expedition.title}`}
                fill
                sizes="(min-width: 640px) 24rem, 100vw"
                className="object-cover"
              />
            </div>
          ))}
        </section>
      )}
    </div>
  );

  const itinerary = (
    <ol className="grid gap-6">
      {expedition.itinerary.map((day, index) => (
        <li key={index} className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-base-content/8 pb-6 last:border-0">
          <span className="font-semibold text-primary">{day.time ?? `Day ${index + 1}`}</span>
          <div>
            <h3 className="font-bold">{day.title}</h3>
            {day.description && <p className="muted mt-1">{day.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  );

  const packing = (
    <ul className="panel grid gap-x-8 gap-y-4 p-6 sm:grid-cols-2">
      {expedition.packingList.map((item) => (
        <li key={item}>
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" className="checkbox checkbox-sm checkbox-primary mt-0.5 rounded-md" /> {item}
          </label>
        </li>
      ))}
    </ul>
  );

  const reviewList = (
    <div className="grid gap-6">
      {hasCompleted && <ReviewForm slug={slug} existing={myReview} />}
      {reviews.map((review) => (
        <article key={review.id} className="border-b border-base-content/8 pb-6 last:border-0">
          <div className="flex flex-wrap items-center gap-3">
            <Stars rating={review.rating} />
            <span className="font-semibold">{review.author?.name ?? 'Former member'}</span>
            <span className="muted text-sm">{date(review.createdAt)}</span>
          </div>
          {review.body && <p className="muted mt-2 max-w-[65ch]">{review.body}</p>}
        </article>
      ))}
      {!reviews.length && <p className="muted">No reviews yet. People can leave one after finishing the trip.</p>}
    </div>
  );

  return (
    <>
      <section className="relative isolate flex min-h-[28rem] items-end overflow-hidden rounded-3xl p-6 sm:min-h-[34rem] sm:p-10">
        <Image src={expedition.coverImage} alt="" fill priority sizes="76rem" className="-z-20 object-cover" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-base-100 via-black/25 to-transparent" />
        <div className="grid gap-4 text-white">
          <div className="flex flex-wrap gap-2 text-xs font-semibold">
            {expedition.difficulty && <DifficultyBadge difficulty={expedition.difficulty} />}
            {expedition.featured && <span className="rounded-full bg-accent px-2.5 py-1">Featured expedition</span>}
            {fewSeats && <span className="rounded-full bg-black/50 px-2.5 py-1">Limited seats</span>}
          </div>
          <h1 className="text-4xl font-bold sm:text-6xl">{expedition.title}</h1>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-white/90">
            <li className="flex items-center gap-1.5">
              <MapPin size={18} aria-hidden /> {expedition.location}
            </li>
            <li className="flex items-center gap-1.5">
              <Clock size={18} aria-hidden /> {duration(expedition.durationDays)}
            </li>
            {maxAltitudeM != null && (
              <li className="flex items-center gap-1.5">
                <MountainSnow size={18} aria-hidden /> {metres(maxAltitudeM)} max altitude
              </li>
            )}
            {expedition.ratingCount > 0 && (
              <li className="flex items-center gap-1.5">
                <Star size={18} fill="currentColor" aria-hidden /> {expedition.ratingAverage.toFixed(1)} (
                {expedition.ratingCount})
              </li>
            )}
          </ul>
        </div>
      </section>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <aside className="lg:sticky lg:top-6 lg:order-2">
          <BookingCard expedition={expedition} loggedIn={!!user} />
        </aside>
        <div className="min-w-0">
          {facts.length > 0 && (
            <dl className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]">
              {facts.map(([label, value]) => (
                <div key={label} className="panel px-5 py-4">
                  <dt className="muted text-sm">{label}</dt>
                  <dd className="mt-0.5 text-lg font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <Tabs
            items={[
              { label: 'Overview', content: overview },
              ...(expedition.itinerary.length ? [{ label: 'Itinerary', content: itinerary }] : []),
              ...(expedition.packingList.length ? [{ label: 'Packing list', content: packing }] : []),
              { label: `Reviews (${expedition.ratingCount})`, content: reviewList },
            ]}
          />
        </div>
      </div>

      {stories.items.length > 0 && (
        <section className="pt-16">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-2xl font-bold">Stories from this trail</h2>
            <Link href="/community" className="muted text-sm hover:text-base-content">
              All stories
            </Link>
          </div>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {stories.items.map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
