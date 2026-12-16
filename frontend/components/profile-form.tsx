'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { messageOf, send } from '@/lib/client';
import type { CurrentUser } from '@/lib/types';

export function ProfileForm({ user }: { user: CurrentUser }) {
  const router = useRouter();
  const [status, setStatus] = useState<{ error?: string; saved?: boolean; busy?: boolean }>({});

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus({ busy: true });
    try {
      await send('PATCH', '/users/me', Object.fromEntries(new FormData(event.currentTarget)));
      setStatus({ saved: true });
      router.refresh();
    } catch (cause) {
      setStatus({ error: messageOf(cause) });
    }
  }

  return (
    <form onSubmit={save} className="panel grid gap-4 p-6">
      <h2 className="text-lg font-bold">Profile</h2>
      <p className="muted text-sm">{user.email}</p>
      <label className="grid gap-1.5 text-sm">
        Name
        <input name="name" required maxLength={80} defaultValue={user.name} className="input w-full bg-base-100" />
      </label>
      <label className="grid gap-1.5 text-sm">
        About you
        <textarea name="bio" maxLength={500} rows={4} defaultValue={user.bio} className="textarea w-full bg-base-100" />
      </label>
      <label className="grid gap-1.5 text-sm">
        Photo link
        <input name="avatarUrl" type="url" placeholder="https://…" defaultValue={user.avatarUrl} className="input w-full bg-base-100" />
      </label>
      {status.error && <p role="alert" className="text-sm text-error">{status.error}</p>}
      {status.saved && <p role="status" className="text-sm text-success">Profile saved.</p>}
      <button className="btn btn-accent" disabled={status.busy}>Save profile</button>
    </form>
  );
}
