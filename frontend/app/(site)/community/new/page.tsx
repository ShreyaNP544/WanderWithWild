import type { Metadata } from 'next';
import Link from 'next/link';
import { StoryForm } from '@/components/story-form';
import { api, requireUser } from '@/lib/api';
import type { Booking } from '@/lib/types';

export const metadata: Metadata = { title: 'Share your story' };

export default async function NewStoryPage({ searchParams }: PageProps<'/community/new'>) {
  await requireUser('/community/new');
  const { trip } = await searchParams;
  const bookings = await api<Booking[]>('/bookings');
  // Keyed by id: someone may have done the same trip twice.
  const trips = new Map<string, { id: string; title: string }>();
  for (const { completed, expedition } of bookings) {
    if (completed && expedition) trips.set(expedition.id, { id: expedition.id, title: expedition.title });
  }

  return (
    <div className="mx-auto max-w-2xl pt-10">
      <h1 className="text-4xl font-bold">Share your story</h1>
      {trips.size ? (
        <StoryForm trips={[...trips.values()]} selectedTrip={typeof trip === 'string' ? trip : undefined} />
      ) : (
        <div className="panel mt-8 grid justify-items-start gap-4 p-8">
          <p>Stories come from people who have been. Once you finish a trip with us, you can write about it here.</p>
          <Link href="/explore" className="btn btn-primary">
            Find a trip
          </Link>
        </div>
      )}
    </div>
  );
}
