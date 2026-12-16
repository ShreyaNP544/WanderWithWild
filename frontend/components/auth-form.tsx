'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { messageOf, send } from '@/lib/client';
import { AuthPanel } from './auth-panel';
import { CodeForm } from './code-form';

type Mode = 'login' | 'register' | 'forgot';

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
    button: 'Email me a code',
    busy: 'Sending your code…',
  },
  forgot: {
    image: '/images/team-cave.jpg',
    title: 'Forgot your password?',
    intro: 'Enter your email and we’ll send a code to set a new one.',
    button: 'Email me a code',
    busy: 'Sending your code…',
  },
};

export function AuthForm({ mode, next }: { mode: Mode; next: string }) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ requestId: string; email: string }>();
  const registering = mode === 'register';
  const copy = COPY[mode];
  const link = (page: string) => `${page}?next=${encodeURIComponent(next)}`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    try {
      if (mode === 'login') {
        await send('POST', '/auth/login', fields);
        router.replace(next);
        router.refresh();
        return;
      }
      const path = registering ? '/auth/register' : '/auth/forgot-password';
      const { requestId } = await send<{ requestId: string }>('POST', path, fields);
      setSent({ requestId, email: String(fields.email) });
    } catch (cause) {
      setError(messageOf(cause));
    }
    setBusy(false);
  }

  if (sent) {
    return (
      <AuthPanel
        image={copy.image}
        title="Check your email"
        intro={
          <>
            {registering ? 'We sent a code to ' : 'If there is an account for this email, we sent a code to '}
            <strong className="break-all text-base-content">{sent.email}</strong>. It works for 10 minutes.
          </>
        }
      >
        <CodeForm
          requestId={sent.requestId}
          purpose={registering ? 'register' : 'reset'}
          next={next}
          onRestart={() => setSent(undefined)}
        />
      </AuthPanel>
    );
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
        {mode !== 'forgot' && (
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
        )}
        {mode === 'login' && (
          <Link href={link('/forgot-password')} className="justify-self-end text-sm underline underline-offset-4">
            Forgot password?
          </Link>
        )}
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
        {mode === 'login' ? 'New here?' : registering ? 'Already a member?' : 'Remembered it?'}{' '}
        <Link
          href={link(mode === 'login' ? '/register' : '/login')}
          className="font-semibold text-base-content underline underline-offset-4"
        >
          {mode === 'login' ? 'Create an account' : 'Log in'}
        </Link>
      </p>
    </AuthPanel>
  );
}
