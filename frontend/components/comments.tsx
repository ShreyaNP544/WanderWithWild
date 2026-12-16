'use client';

import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { messageOf, send } from '@/lib/client';
import { date } from '@/lib/format';
import type { Comment } from '@/lib/types';
import { Avatar } from './avatar';

type Props = { storyId: string; initial: Comment[]; username?: string };

export function Comments({ storyId, initial, username }: Props) {
  const [comments, setComments] = useState(initial);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  /** Every comment endpoint answers with the updated list. */
  async function run(request: Promise<Comment[]>) {
    setBusy(true);
    setError('');
    try {
      setComments(await request);
      return true;
    } catch (cause) {
      setError(messageOf(cause));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = String(new FormData(form).get('body')).trim();
    if (body && (await run(send('POST', `/stories/${storyId}/comments`, { body })))) form.reset();
  }

  return (
    <section className="mt-12 border-t border-base-content/10 pt-8">
      <h2 className="text-2xl font-bold">Comments ({comments.length})</h2>
      <ul className="mt-6 grid gap-6">
        {comments.map((comment) => (
          <li key={comment.id} className="flex gap-3">
            <Avatar person={comment.author} />
            <div className="min-w-0 flex-1">
              <p className="text-sm">
                <span className="font-semibold">{comment.author?.name ?? 'Former member'}</span>{' '}
                <span className="muted">{date(comment.createdAt)}</span>
                {comment.author && comment.author.username === username && (
                  <button
                    type="button"
                    disabled={busy}
                    className="muted ml-3 cursor-pointer underline hover:text-error"
                    onClick={() => run(send('DELETE', `/stories/${storyId}/comments/${comment.id}`))}
                  >
                    Delete
                  </button>
                )}
              </p>
              <p className="mt-1 whitespace-pre-line break-words">{comment.body}</p>
            </div>
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="mt-6 text-sm text-error">
          {error}
        </p>
      )}
      {username ? (
        <form onSubmit={add} className="mt-8 grid gap-3">
          <textarea
            name="body"
            required
            maxLength={1000}
            rows={3}
            aria-label="Your comment"
            placeholder="Ask a question or say hello"
            className="textarea w-full bg-base-200"
          />
          <button className="btn btn-primary justify-self-start" disabled={busy}>
            Post comment
          </button>
        </form>
      ) : (
        <p className="muted mt-8">
          <Link
            href={`/login?next=${encodeURIComponent(`/community/${storyId}`)}`}
            className="font-semibold text-base-content underline underline-offset-4"
          >
            Log in
          </Link>{' '}
          to join the conversation.
        </p>
      )}
    </section>
  );
}
