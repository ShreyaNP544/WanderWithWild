import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ProfileForm } from '@/components/profile-form';
import { StoryCard } from '@/components/story-card';
import { api, requireUser } from '@/lib/api';
import { dateRange, rupees } from '@/lib/format';
import type { Booking, Story } from '@/lib/types';

export const metadata: Metadata = { title: 'Your account' };

const STATUS_STYLES: Record<Booking['status'], string> = {
  pending: 'text-warning',
  confirmed: 'text-success',
  cancelled: 'muted',
  expired: 'muted',
};
const STATUS_LABELS: Record<Booking['status'], string> = {
  pending: 'Awaiting payment',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  expired: 'Hold expired',
};

function BookingRow({ booking }: { booking: Booking }) {
  const { expedition } = booking;
  return (
    <li className="panel flex flex-wrap items-center gap-5 p-4">
      {expedition && (
        <div className="relative size-20 shrink-0 overflow-hidden rounded-xl">
          <Image src={expedition.coverImage} alt="" fill sizes="5rem" className="object-cover" />
        </div>
      )}
      <div className="min-w-48 flex-1">
        <h3 className="font-bold">
          <Link href={`/booking/${booking.id}`} className="hover:text-primary">{expedition?.title ?? booking.reference}</Link>
        </h3>
        {expedition && <p className="muted text-sm">{dateRange(booking.startDate, expedition.durationDays)}</p>}
        <p className="muted text-sm">
          {booking.participants === 1 ? '1 person' : `${booking.participants} people`}, {rupees(booking.total)}
        </p>
      </div>
      {booking.completed && expedition ? (
        <div className="flex gap-2">
          <Link href={`/community/new?trip=${expedition.id}`} className="btn btn-primary btn-sm">Share story</Link>
          <Link href={`/trek/${expedition.slug}`} className="btn btn-accent btn-sm">Review trip</Link>
        </div>
      ) : (
        <span className={`text-sm font-semibold ${STATUS_STYLES[booking.status]}`}>{STATUS_LABELS[booking.status]}</span>
      )}
    </li>
  );
}

function BookingList({ title, bookings, empty }: { title: string; bookings: Booking[]; empty: string }) {
  return (
    <section>
      <h2 className="text-2xl font-bold">{title}</h2>
      {bookings.length ? (
        <ul className="mt-5 grid gap-4">
          {bookings.map((booking) => <BookingRow key={booking.id} booking={booking} />)}
        </ul>
      ) : (
        <p className="muted mt-3">{empty}</p>
      )}
    </section>
  );
}

export default async function AccountPage() {
  const user = await requireUser('/account');
  const [bookings, stories] = await Promise.all([
    api<Booking[]>('/bookings'),
    api<{ items: Story[] }>(`/stories?limit=50&author=${user.username}`),
  ]);
  const adventures = bookings.filter((booking) => booking.completed);
  const active = bookings.filter((booking) => !booking.completed && ['pending', 'confirmed'].includes(booking.status)).reverse();
  const closed = bookings.filter((booking) => ['cancelled', 'expired'].includes(booking.status));

  return (
    <>
      <h1 className="pt-8 text-4xl font-bold">Hello, {user.name}</h1>
      <div className="mt-10 grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-14">
          <BookingList title="Upcoming" bookings={active} empty="Nothing booked yet. Your next trip will show up here." />
          <BookingList title="Your adventures" bookings={adventures} empty="Trips you finish are collected here." />
          {closed.length > 0 && <BookingList title="Cancelled and expired" bookings={closed} empty="" />}
          <section>
            <h2 className="text-2xl font-bold">Your stories</h2>
            {stories.items.length ? (
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {stories.items.map((story) => <StoryCard key={story.id} story={story} />)}
              </div>
            ) : (
              <p className="muted mt-3">Once you finish a trip, you can tell everyone about it.</p>
            )}
          </section>
        </div>
        <ProfileForm user={user} />
      </div>
    </>
  );
}
