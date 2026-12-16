const YOUTUBE =
  /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/;

/** YouTube links are embedded, video files play in place, anything else stays a link. */
export function StoryVideo({ url }: { url: string }) {
  const youtubeId = url.match(YOUTUBE)?.[1];
  if (youtubeId) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
        title="Story video"
        loading="lazy"
        allow="fullscreen; picture-in-picture"
        className="aspect-video w-full rounded-2xl"
      />
    );
  }
  if (/\.(mp4|webm|mov)(\?|$)/i.test(url)) {
    return <video src={url} controls preload="metadata" className="w-full rounded-2xl" />;
  }
  return (
    <a href={url} target="_blank" rel="noopener noreferrer nofollow" className="break-all underline underline-offset-4">
      Watch the video: {url}
    </a>
  );
}
