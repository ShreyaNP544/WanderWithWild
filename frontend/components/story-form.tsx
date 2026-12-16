'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { messageOf, send } from '@/lib/client';
import type { Story } from '@/lib/types';

/** Pass `story` to edit it, or `trips` to write a new one about one of them. */
type Props = { story: Story } | { trips: { id: string; title: string }[]; selectedTrip?: string };

const toLines = (value: FormDataEntryValue | null) =>
  String(value ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

export function StoryForm(props: Props) {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const story = 'story' in props ? props.story : undefined;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const content = {
      title: String(form.get('title')).trim(),
      body: String(form.get('body')).trim(),
      images: toLines(form.get('images')),
      videos: toLines(form.get('videos')),
    };
    setBusy(true);
    setError('');
    try {
      const saved = story
        ? await send<Story>('PUT', `/stories/${story.id}`, content)
        : await send<Story>('POST', '/stories', { ...content, expeditionId: form.get('expeditionId') });
      router.push(`/community/${saved.id}`);
      router.refresh();
    } catch (cause) {
      setError(messageOf(cause));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="mt-8 grid gap-5">
      {'trips' in props && (
        <label className="grid gap-1.5 text-sm">
          Which trip?
          <select name="expeditionId" required defaultValue={props.selectedTrip} className="select w-full bg-base-200">
            {props.trips.map((trip) => (
              <option key={trip.id} value={trip.id}>
                {trip.title}
              </option>
            ))}
          </select>
        </label>
      )}
      <label className="grid gap-1.5 text-sm">
        Title
        <input
          name="title"
          required
          minLength={3}
          maxLength={120}
          defaultValue={story?.title}
          className="input w-full bg-base-200"
        />
      </label>
      <label className="grid gap-1.5 text-sm">
        Your story
        <textarea
          name="body"
          required
          minLength={20}
          maxLength={10000}
          rows={12}
          defaultValue={story?.body}
          className="textarea w-full bg-base-200 text-base"
        />
      </label>
      <label className="grid gap-1.5 text-sm">
        Photo links
        <span className="muted">One per line, up to 12. The first becomes the cover.</span>
        <textarea
          name="images"
          rows={3}
          placeholder="https://…"
          defaultValue={story?.images.join('\n')}
          className="textarea w-full bg-base-200"
        />
      </label>
      <label className="grid gap-1.5 text-sm">
        Video links
        <span className="muted">One per line, up to 4. YouTube links play on the page.</span>
        <textarea
          name="videos"
          rows={2}
          placeholder="https://…"
          defaultValue={story?.videos.join('\n')}
          className="textarea w-full bg-base-200"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      )}
      <button className="btn btn-primary justify-self-start" disabled={busy}>
        {story ? 'Save changes' : 'Publish story'}
      </button>
    </form>
  );
}
