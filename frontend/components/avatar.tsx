import type { Author } from '@/lib/types';

/** Profile pictures can live on any host, so they skip the image optimizer. */
export function Avatar({ person, size = 36 }: { person: Author | null; size?: number }) {
  const initials = (person?.name ?? '?')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  return (
    <span
      className="grid shrink-0 place-items-center overflow-hidden rounded-full bg-secondary font-semibold text-secondary-content"
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {person?.avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={person.avatarUrl} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
      ) : (
        <span aria-hidden>{initials}</span>
      )}
    </span>
  );
}
