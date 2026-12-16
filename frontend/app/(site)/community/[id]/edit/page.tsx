import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StoryForm } from '@/components/story-form';
import { api, requireUser } from '@/lib/api';
import type { Story } from '@/lib/types';

export const metadata: Metadata = { title: 'Edit story' };

export default async function EditStoryPage({ params }: PageProps<'/community/[id]/edit'>) {
  const { id } = await params;
  const user = await requireUser(`/community/${id}/edit`);
  const story = await api<Story>(`/stories/${encodeURIComponent(id)}`);
  if (story.author?.username !== user.username) notFound();

  return (
    <div className="mx-auto max-w-2xl pt-10">
      <h1 className="text-4xl font-bold">Edit your story</h1>
      <StoryForm story={story} />
    </div>
  );
}
