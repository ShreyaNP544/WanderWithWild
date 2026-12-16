import { Heart, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import type { Story } from '@/lib/types';
import { Avatar } from './avatar';

export function StoryCard({ story }: { story: Story }) {
  return (
    <article className="panel group relative flex flex-col overflow-hidden transition-colors hover:border-secondary/60">
      {story.images[0] && (
        // Members link photos from any host, so these skip the image optimizer.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={story.images[0]}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="aspect-[16/10] w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        {story.expedition && <p className="text-xs font-semibold text-primary">{story.expedition.title}</p>}
        <h3 className="text-lg font-bold">
          <Link href={`/community/${story.id}`} className="after:absolute after:inset-0">
            {story.title}
          </Link>
        </h3>
        <p className="muted line-clamp-3 text-sm">{story.body}</p>
        <div className="muted mt-auto flex items-center gap-2.5 pt-4 text-sm">
          <Avatar person={story.author} size={28} />
          <span className="truncate">{story.author?.name ?? 'Former member'}</span>
          <span className="ml-auto flex items-center gap-1">
            <Heart size={15} aria-hidden /> {story.likeCount} <span className="sr-only">likes</span>
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle size={15} aria-hidden /> {story.commentCount} <span className="sr-only">comments</span>
          </span>
        </div>
      </div>
    </article>
  );
}
