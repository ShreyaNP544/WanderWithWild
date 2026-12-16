import type { Metadata } from 'next';
import Link from 'next/link';
import { cache } from 'react';
import { Avatar } from '@/components/avatar';
import { Comments } from '@/components/comments';
import { DeleteStoryButton, LikeButton } from '@/components/story-actions';
import { StoryVideo } from '@/components/story-video';
import { api, getCurrentUser } from '@/lib/api';
import { date } from '@/lib/format';
import type { Comment, Story } from '@/lib/types';

const getStory = cache((id: string) => api<Story>(`/stories/${encodeURIComponent(id)}`));

export async function generateMetadata({ params }: PageProps<'/community/[id]'>): Promise<Metadata> {
  return { title: (await getStory((await params).id)).title };
}

export default async function StoryPage({ params }: PageProps<'/community/[id]'>) {
  const { id } = await params;
  const [story, comments, user] = await Promise.all([
    getStory(id),
    api<Comment[]>(`/stories/${encodeURIComponent(id)}/comments`),
    getCurrentUser(),
  ]);
  const { author, expedition } = story;
  const isAuthor = !!user && user.username === author?.username;

  return (
    <article className="mx-auto max-w-3xl pt-10">
      {expedition && (
        <Link href={`/trek/${expedition.slug}`} className="font-semibold text-primary hover:underline">
          {expedition.title}
        </Link>
      )}
      <h1 className="mt-3 text-4xl font-bold sm:text-5xl">{story.title}</h1>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Avatar person={author} size={44} />
        <div>
          {author ? (
            <Link href={`/user/${author.username}`} className="font-semibold hover:text-primary">
              {author.name}
            </Link>
          ) : (
            <span className="font-semibold">Former member</span>
          )}
          <p className="muted text-sm">{date(story.createdAt)}</p>
        </div>
        {isAuthor && (
          <div className="ml-auto flex gap-2">
            <Link href={`/community/${id}/edit`} className="btn btn-accent btn-sm">
              Edit
            </Link>
            <DeleteStoryButton id={id} />
          </div>
        )}
      </div>

      <p className="mt-8 whitespace-pre-line break-words text-lg leading-relaxed">{story.body}</p>

      <div className="mt-8 grid gap-5">
        {story.images.map((image, index) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={index}
            src={image}
            alt={`Photo ${index + 1} from ${story.title}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="w-full rounded-2xl"
          />
        ))}
        {story.videos.map((video, index) => (
          <StoryVideo key={index} url={video} />
        ))}
      </div>

      <div className="mt-8">
        <LikeButton story={story} loggedIn={!!user} />
      </div>
      <Comments storyId={id} initial={comments} username={user?.username} />
    </article>
  );
}
