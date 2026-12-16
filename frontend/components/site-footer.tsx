import Link from 'next/link';
import { InstagramLink } from './instagram-link';
import { Logo } from './logo';

export function SiteFooter() {
  return (
    <footer className="border-t border-base-content/8">
      <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-8 text-sm">
        <Logo className="h-10 w-auto" />
        <nav aria-label="Footer" className="muted flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/explore" className="hover:text-base-content">Explore</Link>
          <Link href="/archive" className="hover:text-base-content">Archive</Link>
          <Link href="/community" className="hover:text-base-content">Community</Link>
          <Link href="/about" className="hover:text-base-content">About</Link>
          <InstagramLink label="Instagram" className="hover:text-base-content" />
        </nav>
        <p className="muted text-xs">© {new Date().getFullYear()} Wander With Wild. All rights reserved.</p>
      </div>
    </footer>
  );
}
