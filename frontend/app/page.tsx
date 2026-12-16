import { Landing } from '@/components/landing/landing';
import { api, getCurrentUser } from '@/lib/api';
import type { ExpeditionSummary, RecentReview } from '@/lib/types';

export default async function HomePage() {
  const [trips, reviews, user] = await Promise.all([
    api<ExpeditionSummary[]>('/expeditions'),
    api<RecentReview[]>('/reviews'),
    getCurrentUser(),
  ]);
  return <Landing trips={trips} reviews={reviews} loggedIn={!!user} />;
}
