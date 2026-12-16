export type Difficulty = 'moderate' | 'hard' | 'extreme';
export type Category = 'trek' | 'expedition' | 'camping' | 'outdoor';
export type Terrain = 'mountains' | 'forests' | 'coastal';

export type Departure = { id: string; date: string; capacity?: number; seatsLeft?: number };

/** Optional fields stay empty until an admin fills them in. */
export type ExpeditionSummary = {
  id: string;
  slug: string;
  title: string;
  location: string;
  destination: string;
  startsFrom?: string;
  category: Category;
  terrain?: Terrain;
  difficulty?: Difficulty;
  summary: string;
  coverImage: string;
  durationDays: number;
  distanceKm?: number;
  maxAltitudeM?: number;
  tempMinC?: number;
  tempMaxC?: number;
  price?: number;
  featured: boolean;
  ratingAverage: number;
  ratingCount: number;
  seatsBooked: number;
  departures: Departure[];
};

export type Expedition = Omit<ExpeditionSummary, 'seatsBooked'> & {
  description: string;
  highlights: string[];
  itinerary: { time?: string; title: string; description?: string }[];
  packingList: string[];
  gallery: string[];
  extraCharges: { label: string; amount: number }[];
};

export type Author = { username: string; name: string; avatarUrl: string };
export type Profile = Author & { bio: string; joinedAt: string };
export type CurrentUser = Profile & { id: string; email: string };

export type Story = {
  id: string;
  title: string;
  body: string;
  images: string[];
  videos: string[];
  createdAt: string;
  author: Author | null;
  expedition: { slug: string; title: string; location: string } | null;
  likeCount: number;
  likedByMe: boolean;
  commentCount: number;
};

export type Comment = { id: string; body: string; createdAt: string; author: Author | null };

export type Review = { id: string; rating: number; body: string; createdAt: string; author: Author | null };
export type RecentReview = Review & { expedition: { slug: string; title: string } | null };

export type Booking = {
  id: string;
  reference: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'expired';
  startDate: string;
  endDate: string;
  participants: number;
  priceLines: { label: string; perPerson: number }[];
  total: number;
  holdExpiresAt: string;
  completed: boolean;
  expedition: {
    id: string;
    slug: string;
    title: string;
    location: string;
    coverImage: string;
    durationDays: number;
  } | null;
};
