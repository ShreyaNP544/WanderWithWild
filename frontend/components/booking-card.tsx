'use client';

import { ArrowRight, Minus, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { EnquiryCard } from '@/components/enquiry-card';
import { ApiError, messageOf, send } from '@/lib/client';
import { dateRange, plural, rupees } from '@/lib/format';
import type { Booking, Expedition } from '@/lib/types';

const MAX_GROUP = 10;

type Props = { expedition: Expedition; loggedIn: boolean };
type Dated = { id: string; date: string; seatsLeft: number };

export function BookingCard({ expedition, loggedIn }: Props) {
  const { price } = expedition;
  const departures = expedition.departures.flatMap(({ id, date, seatsLeft }) =>
    seatsLeft == null ? [] : [{ id, date, seatsLeft }],
  );
  if (price == null || !departures.length) return <EnquiryCard expedition={expedition} />;
  return <BookingForm expedition={expedition} loggedIn={loggedIn} price={price} departures={departures} />;
}

function BookingForm({ expedition, loggedIn, price, departures }: Props & { price: number; departures: Dated[] }) {
  const router = useRouter();
  const { extraCharges, durationDays } = expedition;
  const [departureId, setDepartureId] = useState(departures.find((d) => d.seatsLeft > 0)?.id);
  const [wanted, setWanted] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const departure = departures.find((d) => d.id === departureId);
  const limit = Math.min(MAX_GROUP, departure?.seatsLeft ?? 0);
  const people = Math.max(1, Math.min(wanted, limit));
  const lines = [{ label: 'Ticket', amount: price }, ...extraCharges];
  // Shown for convenience; the server works out what is actually charged.
  const total = people * lines.reduce((sum, line) => sum + line.amount, 0);

  async function book() {
    if (!loggedIn) return router.push(`/login?next=${encodeURIComponent(`/trek/${expedition.slug}`)}`);
    setBusy(true);
    setError('');
    try {
      const booking = await send<Booking>('POST', '/bookings', {
        expeditionId: expedition.id,
        departureId,
        participants: people,
      });
      router.push(`/booking/${booking.id}`);
    } catch (cause) {
      setError(messageOf(cause));
      setBusy(false);
      // Someone else took the seats: show what is really left.
      if (cause instanceof ApiError && cause.status === 409) router.refresh();
    }
  }

  return (
    <section aria-label="Book this trip" className="panel grid gap-5 p-6">
      <p>
        <span className="muted block text-sm">Starting from</span>
        <span className="text-3xl font-bold">{rupees(price)}</span> <span className="muted text-sm">/ person</span>
      </p>

      {!departure ? (
        <>
          <p className="muted">Every upcoming date is sold out.</p>
          <Link href="/explore" className="btn btn-accent">
            See other expeditions
          </Link>
        </>
      ) : (
        <>
          <label className="grid gap-2">
            <span className="muted text-sm">Date</span>
            <select
              value={departureId}
              onChange={(event) => setDepartureId(event.target.value)}
              className="select w-full bg-base-100"
            >
              {departures.map((option) => (
                <option key={option.id} value={option.id} disabled={option.seatsLeft === 0}>
                  {dateRange(option.date, durationDays)}
                  {option.seatsLeft === 0 ? ' (sold out)' : ''}
                </option>
              ))}
            </select>
          </label>

          <div className="grid gap-2">
            <span className="muted text-sm" id="group-size">
              Group size
            </span>
            <div
              role="group"
              aria-labelledby="group-size"
              className="flex items-center justify-between rounded-full bg-base-100 p-1"
            >
              <button
                type="button"
                className="btn btn-circle btn-sm"
                aria-label="One fewer"
                disabled={people <= 1}
                onClick={() => setWanted(people - 1)}
              >
                <Minus size={16} aria-hidden />
              </button>
              <output className="font-bold tabular-nums">{people}</output>
              <button
                type="button"
                className="btn btn-circle btn-sm"
                aria-label="One more"
                disabled={people >= limit}
                onClick={() => setWanted(people + 1)}
              >
                <Plus size={16} aria-hidden />
              </button>
            </div>
            <p className={`text-sm ${departure.seatsLeft <= 4 ? 'text-warning' : 'muted'}`}>
              {plural(departure.seatsLeft, 'seat')} left on this date
            </p>
          </div>

          <dl className="grid gap-2 border-t border-base-content/10 pt-4 text-sm">
            {lines.map((line) => (
              <div key={line.label} className="flex justify-between gap-4">
                <dt className="muted">
                  {line.label} × {people}
                </dt>
                <dd className="tabular-nums">{rupees(line.amount * people)}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-4 pt-2 text-lg font-bold">
              <dt>Total</dt>
              <dd className="tabular-nums">{rupees(total)}</dd>
            </div>
          </dl>

          {error && (
            <p role="alert" className="text-sm text-error">
              {error}
            </p>
          )}
          <button type="button" className="btn btn-primary" disabled={busy} onClick={book}>
            {busy ? 'Holding your seats…' : loggedIn ? 'Proceed to payment' : 'Log in to book'}
            <ArrowRight size={16} aria-hidden />
          </button>
        </>
      )}
    </section>
  );
}
