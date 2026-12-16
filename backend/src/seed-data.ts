import type { Expedition } from './expeditions/expedition.schema.js';

/** Files in frontend/public/images. The first one is the cover. */
const photos = (...names: string[]) => {
  const gallery = names.map((name) => `/images/${name}.jpg`);
  return { coverImage: gallery[0], gallery };
};

const on = (...days: string[]) => days.map((day) => ({ date: new Date(`${day}T00:00:00Z`) }));

type Trip = Omit<Partial<Expedition>, 'departures'> & { slug: string; departures: { date: Date }[] };

/**
 * The club's trips as announced on instagram.com/wanderwithwild in December 2026.
 * The posts give no prices, seat counts, difficulty or distances, so those stay
 * empty until an admin fills them in.
 */
export const trips: Trip[] = [
  {
    slug: 'domzira-waterfall-cliff-jumping',
    title: 'Domzira Waterfall Trek & Cliff Jumping',
    location: 'Domzira Waterfall',
    destination: 'Domzira',
    startsFrom: 'Mumbai',
    category: 'outdoor',
    summary: 'A night bus from Mumbai, a morning trek to the waterfall, then cliff jumping into the green pool below it.',
    description:
      'Leave Mumbai on Saturday night, reach the base village by sunrise and trek to the Domzira waterfall after breakfast. The rest of the morning is for cliff jumping and swimming with the group.\n\nGroup discounts are available. Ask us when you book.',
    highlights: ['Waterfall trek', 'Cliff jumping', 'Swimming in the natural pool', 'Group discounts'],
    itinerary: [
      { time: '10:30 PM', title: 'Departure from Mumbai' },
      { time: '6:00 AM', title: 'Reach the base village' },
      { time: '6:15 AM', title: 'Breakfast' },
      { time: '7:00 AM', title: 'Start trekking' },
      { time: '7:30 AM', title: 'Almost there' },
      { time: '8:00 AM', title: 'Reach the waterfall' },
      { time: '9:00 AM', title: 'Cliff jumping' },
      { time: '11:00 AM', title: 'Fun time with your gang' },
      { time: '1:00 PM', title: 'Return for lunch' },
      { time: '5:00 PM', title: 'Back to Mumbai' },
    ],
    ...photos(
      'domzira-falls',
      'domzira-pool',
      'domzira-group',
      'domzira-crossing',
      'domzira-friends',
      'domzira-ledge',
      'domzira-path',
      'domzira-tree',
    ),
    durationDays: 2,
    featured: true,
    departures: on('2026-11-28', '2026-12-19', '2026-12-26'),
  },
  {
    slug: 'alang-madan-kulang-range-trek',
    title: 'Alang Madan Kulang (AMK) Range Trek & Camping',
    location: 'Alang Madan Kulang range, Maharashtra',
    destination: 'Alang Madan Kulang',
    startsFrom: 'Kasara / Pune',
    category: 'trek',
    terrain: 'mountains',
    summary: 'A weekend trek with camping in the Alang, Madan and Kulang range.',
    description: 'A weekend on the Alang Madan Kulang range, with camping. Departure is on Friday night.',
    highlights: ['Range trek', 'Camping'],
    ...photos('trip-amk'),
    durationDays: 2,
    featured: true,
    departures: on('2026-12-19'),
  },
  {
    slug: 'gokundi-cliff-jumping-trek-camping',
    title: 'Gokundi Cliff Jumping Trek & Camping',
    location: 'Gokundi',
    destination: 'Gokundi',
    startsFrom: 'Mumbai / Pune',
    category: 'outdoor',
    summary: 'A weekend of trekking, cliff jumping and camping at Gokundi.',
    description:
      'Trek to the rock pools at Gokundi, jump in, and camp with the group. Departure is on Saturday night.\n\nGroup discounts are available. Ask us when you book.',
    highlights: ['Cliff jumping', 'Trek', 'Camping', 'Group discounts'],
    ...photos('trip-gokundi'),
    durationDays: 2,
    departures: on('2026-12-19'),
  },
  {
    slug: 'karjat-riverside-camping',
    title: 'Karjat Riverside Camping',
    location: 'Karjat, Maharashtra',
    destination: 'Karjat',
    startsFrom: 'Shelu',
    category: 'camping',
    summary: 'A weekend in tents by the river at Karjat.',
    description:
      'A weekend camp beside the river at Karjat. Departure is on Saturday afternoon.\n\nGroup discounts are available. Ask us when you book.',
    highlights: ['Riverside camping', 'Group discounts'],
    ...photos('trip-karjat-river'),
    durationDays: 2,
    departures: on('2026-12-19'),
  },
  {
    slug: 'new-year-karjat-riverside-camping',
    title: 'New Year at Karjat Riverside',
    location: 'Karjat, Maharashtra',
    destination: 'Karjat',
    category: 'camping',
    summary: 'See in 2027 by the river, with a bonfire, live music and unlimited dinner.',
    description: 'Spend New Year’s Eve in a riverside tent at Karjat, with a bonfire and a musical night.',
    highlights: [
      'Tents with riverside views',
      'Bonfire and musical night',
      'Live music',
      'Food and unlimited dinner',
      'Swimming pool',
      'Kayaking',
      'Movie screening and games',
    ],
    ...photos('trip-karjat-tents', 'trip-karjat-river'),
    durationDays: 2,
    featured: true,
    departures: on('2026-12-31'),
  },
  {
    slug: 'new-year-pawna-lakeside-camping',
    title: 'New Year at Pawna Lakeside',
    location: 'Pawna Lake, Maharashtra',
    destination: 'Pawna',
    category: 'camping',
    summary: 'Sunset over the lake, then a bonfire, music and a DJ to bring in 2027.',
    description: 'Camp by Pawna Lake for New Year’s Eve, with a bonfire, a musical night and a DJ. Seats are limited.',
    highlights: [
      'Lakeside camping',
      'Sunset and lake views',
      'Bonfire and musical night',
      'DJ and entertainment',
      'Food',
      'Games',
    ],
    ...photos('trip-pawna-tents'),
    durationDays: 2,
    featured: true,
    departures: on('2026-12-31'),
  },
  {
    slug: 'new-year-alibaug-beach-camping',
    title: 'New Year at Alibaug Beach',
    location: 'Alibaug, Maharashtra',
    destination: 'Alibaug',
    category: 'camping',
    terrain: 'coastal',
    summary: 'Take the AC ferry to Alibaug and welcome 2027 on the beach.',
    description: 'A New Year’s Eve beach camp at Alibaug, with a ferry ride, a bonfire, live music and a DJ night.',
    highlights: ['AC ferry', 'Beach camping', 'Food', 'Live music', 'Bonfire', 'DJ night'],
    ...photos('trip-alibaug-lights', 'trip-alibaug-group'),
    durationDays: 2,
    featured: true,
    departures: on('2026-12-31'),
  },
];
