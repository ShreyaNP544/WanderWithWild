import type { Metadata } from 'next';
import { Avatar } from '@/components/avatar';
import { StoryCard } from '@/components/story-card';
import { api } from '@/lib/api';
import { date } from '@/lib/format';
import type { Profile, Story } from '@/lib/types';

export async function generateMetadata({ params }: PageProps<'/user/[username]'>): Promise<Metadata> {
  return { title: `@${(await params).username}` };
}

export default async function UserPage({ params }: PageProps<'/user/[username]'>) {
  const username = encodeURIComponent((await params).username);
  const [profile, stories] = await Promise.all([
    api<Profile>(`/users/${username}`),
    api<{ items: Story[] }>(`/stories?limit=50&author=${username}`),
  ]);
  return (
    <>
      <header className="flex flex-wrap items-center gap-6 pt-10">
        <Avatar person={profile} size={96} />
        <div>
          <h1 className="text-4xl font-bold">{profile.name}</h1>
          <p className="muted mt-1">
            @{profile.username}, joined {date(profile.joinedAt, { day: undefined, month: 'long' })}
          </p>
        </div>
      </header>
      {profile.bio && <p className="mt-6 max-w-[65ch] whitespace-pre-line text-lg">{profile.bio}</p>}
      <h2 className="mt-14 text-2xl font-bold">Stories</h2>
      {stories.items.length ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {stories.items.map((story) => <StoryCard key={story.id} story={story} />)}
        </div>
      ) : (
        <p className="muted mt-3">No stories shared yet.</p>
      )}
    </>
  );
}
