import { PenLine } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { StoryCard } from '@/components/story-card';
import { api } from '@/lib/api';
import type { Story } from '@/lib/types';

export const metadata: Metadata = { title: 'Community' };

const PAGE_SIZE = 12;

export default async function CommunityPage({ searchParams }: PageProps<'/community'>) {
  const requested = Number((await searchParams).page);
  const page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
  const { items, total } = await api<{ items: Story[]; total: number }>(`/stories?page=${page}&limit=${PAGE_SIZE}`);

  return (
    <>
      <header className="grid items-center gap-8 pt-6 md:grid-cols-[1.1fr_1fr] md:gap-12">
        <div>
          <h1 className="text-4xl font-bold sm:text-6xl">Stories from the trail</h1>
          <p className="muted mt-4 max-w-xl text-lg">
            Written by people who actually went. Find the one that sends you out next.
          </p>
          <Link href="/community/new" className="btn btn-primary mt-7">
            <PenLine size={16} aria-hidden /> Share your story
          </Link>
        </div>
        <div className="relative aspect-[3/2] overflow-hidden rounded-3xl">
          <Image
            src="/images/team-group.jpg"
            alt="A Wander With Wild group posing together in a forest clearing"
            fill
            priority
            sizes="(min-width: 768px) 36rem, 100vw"
            className="object-cover object-[50%_62%]"
          />
        </div>
      </header>
      {items.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      ) : (
        <p className="panel muted mt-10 px-6 py-16 text-center">No stories here yet.</p>
      )}
      <nav aria-label="Pages" className="mt-10 flex justify-between">
        {page > 1 ? (
          <Link href={`/community?page=${page - 1}`} className="btn btn-accent">
            Newer
          </Link>
        ) : (
          <span />
        )}
        {page * PAGE_SIZE < total && (
          <Link href={`/community?page=${page + 1}`} className="btn btn-accent">
            Older
          </Link>
        )}
      </nav>
    </>
  );
}
