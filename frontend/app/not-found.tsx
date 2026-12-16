import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="shell grid min-h-dvh place-content-center gap-5 text-center">
      <p className="font-display text-7xl text-secondary">404</p>
      <h1 className="text-3xl font-bold">This trail doesn’t go anywhere</h1>
      <p className="muted">The page may have moved, or the link is wrong.</p>
      <Link href="/explore" className="btn btn-primary justify-self-center">
        See upcoming expeditions
      </Link>
    </main>
  );
}
