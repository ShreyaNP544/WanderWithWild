import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PaymentActions } from '@/components/payment-actions';
import { api, requireUser } from '@/lib/api';
import { dateRange, plural, rupees } from '@/lib/format';
import type { Booking } from '@/lib/types';

export const metadata: Metadata = { title: 'Your booking' };

const HEADINGS: Record<Booking['status'], [string, string]> = {
  pending: ['Review and pay', 'Your seats are held while you finish up.'],
  confirmed: ['You’re going!', 'Your booking is confirmed. Keep the reference handy.'],
  cancelled: ['Booking cancelled', 'Your seats have been released and nothing was charged.'],
  expired: ['This hold ran out', 'The seats went back on sale. You can book again if there is still space.'],
};

export default async function BookingPage({ params }: PageProps<'/booking/[id]'>) {
  const { id } = await params;
  await requireUser(`/booking/${id}`);
  const booking = await api<Booking>(`/bookings/${encodeURIComponent(id)}`);
  const { expedition } = booking;
  const [heading, text] = HEADINGS[booking.status];

  return (
    <div className="mx-auto max-w-2xl pt-8">
      <h1 className="text-4xl font-bold">{heading}</h1>
      <p className="muted mt-2">{text}</p>

      <section className="panel mt-8 overflow-hidden">
        {expedition && (
          <div className="relative aspect-[5/2]">
            <Image src={expedition.coverImage} alt="" fill priority sizes="42rem" className="object-cover" />
          </div>
        )}
        <div className="grid gap-6 p-6 sm:p-8">
          <div>
            <h2 className="text-2xl font-bold">{expedition?.title ?? 'Expedition'}</h2>
            {expedition && (
              <p className="muted mt-1">{dateRange(booking.startDate, expedition.durationDays)}, {expedition.location}</p>
            )}
          </div>
          <dl className="grid gap-2.5 border-t border-base-content/10 pt-5">
            <div className="flex justify-between gap-4">
              <dt className="muted">Reference</dt>
              <dd className="font-semibold">{booking.reference}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="muted">Group</dt>
              <dd>{booking.participants === 1 ? '1 person' : `${booking.participants} people`}</dd>
            </div>
            {booking.priceLines.map((line) => (
              <div key={line.label} className="flex justify-between gap-4">
                <dt className="muted">{line.label} × {booking.participants}</dt>
                <dd className="tabular-nums">{rupees(line.perPerson * booking.participants)}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 pt-2 text-xl font-bold">
              <dt>Total</dt>
              <dd className="tabular-nums">{rupees(booking.total)}</dd>
            </div>
          </dl>
          {booking.status === 'pending' ? (
            <PaymentActions booking={booking} />
          ) : (
            <div className="flex flex-wrap gap-3">
              <Link href="/account" className="btn btn-primary">All bookings</Link>
              {expedition && <Link href={`/trek/${expedition.slug}`} className="btn btn-accent">Trip details</Link>}
            </div>
          )}
        </div>
      </section>
      {booking.status === 'confirmed' && !booking.completed && (
        <p className="muted mt-5 text-sm">
          {plural(booking.participants, 'place')} reserved. After the trip you can review it and share your story.
        </p>
      )}
    </div>
  );
}
