'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { messageOf, send } from '@/lib/client';
import { AuthPanel } from './auth-panel';

type Mode = 'login' | 'register';

const COPY = {
  login: {
    image: '/images/team-cave.jpg',
    title: 'Welcome back',
    intro: 'Log in to see your bookings and stories.',
    button: 'Log in',
    busy: 'Logging in…',
  },
  register: {
    image: '/images/team-waterfall.jpg',
    title: 'Join the community',
    intro: 'Book trips, keep your history, and share your stories.',
    button: 'Create account',
    busy: 'Creating your account…',
  },
};

export function AuthForm({ mode, next }: { mode: Mode; next: string }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const registering = mode === 'register';
  const copy = COPY[mode];
  const link = (page: string) => `${page}?next=${encodeURIComponent(next)}`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await send('POST', `/auth/${mode}`, Object.fromEntries(new FormData(event.currentTarget)));
      router.replace(next);
      router.refresh();
    } catch (cause) {
      setError(messageOf(cause));
      setBusy(false);
    }
  }

  return (
    <AuthPanel image={copy.image} title={copy.title} intro={copy.intro}>
      <form onSubmit={submit} className="mt-7 grid gap-4">
        {registering && (
          <>
            <label className="grid gap-1.5 text-sm">
              Name
              <input name="name" required maxLength={80} autoComplete="name" className="input w-full bg-base-100" />
            </label>
            <label className="grid gap-1.5 text-sm">
              Username
              <input
                name="username"
                required
                pattern="[A-Za-z0-9_]{3,30}"
                title="3–30 letters, numbers or underscores"
                autoComplete="username"
                className="input w-full bg-base-100"
              />
            </label>
          </>
        )}
        <label className="grid gap-1.5 text-sm">
          Email
          <input name="email" type="email" required autoComplete="email" className="input w-full bg-base-100" />
        </label>
        <label className="grid gap-1.5 text-sm">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={registering ? 8 : undefined}
            maxLength={72}
            autoComplete={registering ? 'new-password' : 'current-password'}
            className="input w-full bg-base-100"
          />
          {registering && <span className="muted">At least 8 characters</span>}
        </label>
        {error && (
          <p role="alert" className="text-sm text-error">
            {error}
          </p>
        )}
        <button className="btn btn-primary mt-2" disabled={busy}>
          {busy ? copy.busy : copy.button}
        </button>
      </form>
      <p className="muted mt-6 text-sm">
        {registering ? 'Already a member?' : 'New here?'}{' '}
        <Link
          href={link(registering ? '/login' : '/register')}
          className="font-semibold text-base-content underline underline-offset-4"
        >
          {registering ? 'Log in' : 'Create an account'}
        </Link>
      </p>
    </AuthPanel>
  );
}
