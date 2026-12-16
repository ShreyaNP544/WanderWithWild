'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { messageOf, send } from '@/lib/client';
import { rupees } from '@/lib/format';
import type { Booking } from '@/lib/types';

export function PaymentActions({ booking }: { booking: Booking }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState<number>();

  useEffect(() => {
    const tick = () => setSecondsLeft(Math.max(0, Math.ceil((+new Date(booking.holdExpiresAt) - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [booking.holdExpiresAt]);

  async function act(action: 'pay' | 'cancel') {
    setBusy(true);
    setError('');
    try {
      await send('POST', `/bookings/${booking.id}/${action}`);
    } catch (cause) {
      setError(messageOf(cause));
    }
    setBusy(false);
    router.refresh();
  }

  const expired = secondsLeft === 0;
  return (
    <div className="grid gap-4">
      <p className="rounded-2xl border border-secondary/50 px-5 py-4 text-sm">
        <strong>Test payment.</strong> No payment provider is connected yet, so nothing is charged.
      </p>
      {secondsLeft !== undefined && (
        <p className="muted text-sm tabular-nums">
          {expired
            ? 'The hold on these seats has run out.'
            : `Seats held for ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`}
        </p>
      )}
      {error && <p role="alert" className="text-sm text-error">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn btn-primary" disabled={busy || expired} onClick={() => act('pay')}>
          Pay {rupees(booking.total)}
        </button>
        <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => act('cancel')}>
          Cancel booking
        </button>
      </div>
    </div>
  );
}
