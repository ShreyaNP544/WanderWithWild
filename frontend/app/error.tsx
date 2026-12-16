'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="shell grid min-h-[70dvh] place-content-center gap-5 text-center">
      <h1 className="text-3xl font-bold">We lost the signal</h1>
      <p className="muted">This page couldn’t load. It’s usually temporary.</p>
      <button type="button" className="btn btn-primary justify-self-center" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
