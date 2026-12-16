'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { messageOf, send } from '@/lib/client';

const RESEND_SECONDS = 60;

type Props = {
  requestId: string;
  /** Resetting a password also asks for the new one. */
  purpose: 'register' | 'reset';
  next: string;
  onRestart: () => void;
};

/** Takes the emailed code, then logs the person in. */
export function CodeForm({ requestId, purpose, next, onRestart }: Props) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(RESEND_SECONDS);
  const resetting = purpose === 'reset';

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const fields = Object.fromEntries(new FormData(event.currentTarget));
      await send('POST', resetting ? '/auth/reset-password' : '/auth/register/verify', { ...fields, requestId });
      router.replace(next);
      router.refresh();
    } catch (cause) {
      setError(messageOf(cause));
      setBusy(false);
    }
  }

  async function resend() {
    setError('');
    setNotice('');
    setWait(RESEND_SECONDS);
    try {
      await send('POST', '/auth/resend-code', { requestId });
      setNotice('A new code is on its way. The old one no longer works.');
    } catch (cause) {
      setError(messageOf(cause));
    }
  }

  return (
    <>
      <form onSubmit={submit} className="mt-7 grid gap-4">
        <label className="grid gap-1.5 text-sm">
          6-digit code
          <input
            name="code"
            required
            autoFocus
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            title="The 6 digits from the email"
            className="input input-lg w-full bg-base-100 text-center text-2xl font-bold tracking-[0.4em] tabular-nums"
          />
        </label>
        {resetting && (
          <label className="grid gap-1.5 text-sm">
            New password
            <input
              name="password"
              type="password"
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              className="input w-full bg-base-100"
            />
            <span className="muted">At least 8 characters</span>
          </label>
        )}
        {error && (
          <p role="alert" className="text-sm text-error">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="text-sm text-success">
            {notice}
          </p>
        )}
        <button className="btn btn-primary mt-2" disabled={busy}>
          {resetting ? 'Set new password' : 'Confirm and continue'}
        </button>
      </form>
      <p className="muted mt-6 text-sm">Nothing after a minute? Check your spam folder.</p>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
        <button type="button" disabled={wait > 0} onClick={resend} className="underline underline-offset-4 disabled:no-underline disabled:opacity-60">
          {wait > 0 ? `Send again in ${wait}s` : 'Send a new code'}
        </button>
        <button type="button" onClick={onRestart} className="underline underline-offset-4">
          Use a different email
        </button>
      </div>
    </>
  );
}
