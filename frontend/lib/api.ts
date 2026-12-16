import 'server-only';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';
import { PREVIEW, previewData } from './preview';
import type { CurrentUser } from './types';

const API_URL = process.env.API_URL ?? 'http://127.0.0.1:4000';

async function request(path: string) {
  const cookie = (await cookies()).toString();
  return fetch(`${API_URL}/api${path}`, { headers: cookie ? { cookie } : {}, cache: 'no-store' });
}

/** Reads from the API as the current visitor. A missing record shows the 404 page. */
export async function api<T>(path: string): Promise<T> {
  if (PREVIEW) {
    await connection(); // Work out which trips are upcoming on each visit, not once at build time.
    return (previewData(path) ?? notFound()) as T;
  }
  const response = await request(path);
  // Malformed ids come back as 400 and deserve the same page as unknown ones.
  if (response.status === 404 || response.status === 400) notFound();
  if (!response.ok) throw new Error(`API ${response.status} for ${path}`);
  return response.json();
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (PREVIEW) return null;
  const response = await request('/auth/me');
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`API ${response.status} for /auth/me`);
  return response.json();
});

/** For pages that only make sense when logged in. */
export async function requireUser(returnTo: string) {
  return (await getCurrentUser()) ?? redirect(`/login?next=${encodeURIComponent(returnTo)}`);
}
