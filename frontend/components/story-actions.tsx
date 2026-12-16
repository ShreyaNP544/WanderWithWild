'use client';

import { Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { messageOf, send } from '@/lib/client';
import type { Story } from '@/lib/types';

type Likes = Pick<Story, 'likeCount' | 'likedByMe'>;

export function LikeButton({ story, loggedIn }: { story: Story; loggedIn: boolean }) {
  const router = useRouter();
  const [{ likeCount, likedByMe }, setLikes] = useState<Likes>(story);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function toggle() {
    if (!loggedIn) return router.push(`/login?next=${encodeURIComponent(`/community/${story.id}`)}`);
    setBusy(true);
    setError('');
    try {
      setLikes(await send<Likes>(likedByMe ? 'DELETE' : 'PUT', `/stories/${story.id}/like`));
    } catch (cause) {
      setError(messageOf(cause));
    }
    setBusy(false);
  }

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        aria-pressed={likedByMe}
        aria-label={`Like, ${likeCount} so far`}
        disabled={busy}
        onClick={toggle}
        className="btn btn-accent"
      >
        <Heart size={18} fill={likedByMe ? 'currentColor' : 'none'} className={likedByMe ? 'text-error' : ''} aria-hidden />
        {likeCount}
      </button>
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function DeleteStoryButton({ id }: { id: string }) {
  const router = useRouter();

  async function remove() {
    if (!confirm('Delete this story and its comments? This can’t be undone.')) return;
    try {
      await send('DELETE', `/stories/${id}`);
      router.replace('/account');
      router.refresh();
    } catch (cause) {
      alert(messageOf(cause));
    }
  }

  return (
    <button type="button" className="btn btn-ghost btn-sm text-error" onClick={remove}>
      Delete
    </button>
  );
}
