'use client';

import { Star } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { messageOf, send } from '@/lib/client';
import type { Review } from '@/lib/types';

export function ReviewForm({ slug, existing }: { slug: string; existing?: Review }) {
  const router = useRouter();
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [status, setStatus] = useState<{ error?: string; saved?: boolean; busy?: boolean }>({});

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = String(new FormData(event.currentTarget).get('body')).trim();
    if (!rating) return setStatus({ error: 'Choose a star rating first.' });
    setStatus({ busy: true });
    try {
      await send('PUT', `/expeditions/${slug}/reviews/mine`, { rating, body });
      setStatus({ saved: true });
      router.refresh();
    } catch (cause) {
      setStatus({ error: messageOf(cause) });
    }
  }

  return (
    <form onSubmit={save} className="panel grid gap-4 p-6">
      <h3 className="text-lg font-bold">{existing ? 'Update your review' : 'You were there. How was it?'}</h3>
      <fieldset className="flex gap-1">
        <legend className="sr-only">Rating</legend>
        {[1, 2, 3, 4, 5].map((value) => (
          <label key={value} className="cursor-pointer rounded text-primary has-focus-visible:outline-2">
            <input
              type="radio"
              name="rating"
              value={value}
              checked={rating === value}
              onChange={() => setRating(value)}
              className="sr-only"
              aria-label={`${value} out of 5`}
            />
            <Star size={26} fill={value <= rating ? 'currentColor' : 'none'} aria-hidden />
          </label>
        ))}
      </fieldset>
      <textarea
        name="body"
        defaultValue={existing?.body}
        maxLength={1000}
        rows={3}
        aria-label="Your review"
        placeholder="What should the next group know?"
        className="textarea w-full bg-base-100"
      />
      {status.error && (
        <p role="alert" className="text-sm text-error">
          {status.error}
        </p>
      )}
      {status.saved && (
        <p role="status" className="text-sm text-success">
          Review saved.
        </p>
      )}
      <button className="btn btn-primary justify-self-start" disabled={status.busy}>
        Save review
      </button>
    </form>
  );
}
