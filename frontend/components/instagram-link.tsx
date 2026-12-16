type Props = {
  className?: string;
  /** Text beside the icon. Without it, only the icon shows. */
  label?: string;
  href?: string;
};

/** Opens an Instagram page in a new tab: the club's, unless href says otherwise. */
export function InstagramLink({ className, label, href = 'https://www.instagram.com/wanderwithwild/' }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label && label !== 'Instagram' ? `${label} on Instagram` : 'Instagram'} (opens in a new tab)`}
      className={`inline-flex shrink-0 items-center gap-2 ${className ?? ''}`}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" stroke="none" />
      </svg>
      {label}
    </a>
  );
}
