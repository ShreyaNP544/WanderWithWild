'use client';

import { Menu, Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { send } from '@/lib/client';
import type { CurrentUser } from '@/lib/types';
import { Avatar } from './avatar';
import { InstagramLink } from './instagram-link';
import { Logo } from './logo';

const LINKS = [
  { href: '/explore', label: 'Explore' },
  { href: '/archive', label: 'Archive' },
  { href: '/community', label: 'Community' },
  { href: '/about', label: 'About' },
];

export function SiteHeader({ user }: { user: CurrentUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const menus = useRef<HTMLElement>(null);

  // <details> menus stay open across client-side navigation unless told otherwise.
  useEffect(() => {
    menus.current?.querySelectorAll('details').forEach((menu) => (menu.open = false));
  }, [pathname]);

  async function logOut() {
    await send('POST', '/auth/logout');
    router.push('/');
    router.refresh();
  }

  const links = LINKS.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname.startsWith(href) ? 'page' : undefined}
      className="muted text-sm font-medium transition-colors hover:text-base-content aria-[current]:text-base-content"
    >
      {label}
    </Link>
  ));

  return (
    <header ref={menus} className="shell flex h-20 items-center gap-6">
      <Link href="/" className="shrink-0">
        <Logo />
      </Link>
      <nav aria-label="Main" className="hidden gap-6 md:flex">
        {links}
      </nav>

      <form action="/explore" role="search" className="ml-auto hidden sm:block">
        <label className="input input-sm w-56 bg-base-200 lg:w-64">
          <Search size={14} aria-hidden />
          <input type="search" name="q" placeholder="Find your next trek…" aria-label="Search expeditions" />
        </label>
      </form>
      <InstagramLink className="muted ml-auto p-2 transition-colors hover:text-base-content sm:ml-0" />

      {user ? (
        <details className="dropdown dropdown-end">
          <summary className="flex cursor-pointer list-none rounded-full" aria-label="Your account">
            <Avatar person={user} />
          </summary>
          <ul className="menu dropdown-content panel z-20 mt-2 w-52 shadow-xl">
            <li>
              <Link href="/account">Bookings &amp; profile</Link>
            </li>
            <li>
              <Link href={`/user/${user.username}`}>Public profile</Link>
            </li>
            <li>
              <button type="button" onClick={logOut}>
                Log out
              </button>
            </li>
          </ul>
        </details>
      ) : (
        <Link href="/login" className="btn btn-accent btn-sm">
          Log in
        </Link>
      )}

      <details className="dropdown dropdown-end md:hidden">
        <summary className="btn btn-ghost btn-circle btn-sm list-none" aria-label="Menu">
          <Menu size={20} aria-hidden />
        </summary>
        <nav aria-label="Main" className="dropdown-content panel z-20 mt-2 flex w-60 flex-col gap-4 p-5 shadow-xl">
          <form action="/explore" role="search" className="sm:hidden">
            <input type="search" name="q" placeholder="Find your next trek…" aria-label="Search expeditions" className="input w-full" />
          </form>
          {links}
        </nav>
      </details>
    </header>
  );
}
