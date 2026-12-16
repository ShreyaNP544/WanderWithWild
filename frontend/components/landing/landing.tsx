'use client';

// Adapted from overstory-studio-landing by Kedhareswer Naidu (MIT), https://kedhar.pages.dev

import Image from 'next/image';
import Link from 'next/link';
import { type CSSProperties, Fragment, useEffect, useRef, useState } from 'react';
import { DifficultyBadge } from '@/components/expedition-card';
import { InstagramLink } from '@/components/instagram-link';
import { Logo } from '@/components/logo';
import { MountainMark } from '@/components/mountain-mark';
import { dateRange, duration, metres, plural, rupees } from '@/lib/format';
import type { Category, ExpeditionSummary, RecentReview } from '@/lib/types';
import './landing.css';
import { InstagramPosts } from './instagram-posts';
import { Arrow, GrowingTree, Magnet, Split } from './parts';
import { Quotes } from './quotes';
import { useStoryboard } from './use-storyboard';

const LINKS = [
  { href: '/explore', label: 'Explore' },
  { href: '/archive', label: 'Archive' },
  { href: '/community', label: 'Community' },
  { href: '/about', label: 'About' },
];

const MANIFESTO =
  'We go outside together. Small groups, real trails, and leaders who know the way. You come for the mountain, you leave with friends, and the story you bring home sends someone else out next.';

const WAYS_OUT: { category: Category; title: string; text: string; image: string }[] = [
  {
    category: 'trek',
    title: 'Treks',
    text: 'Weekend walks in the Sahyadris, from forest paths to steep hill forts.',
    image: '/images/team-lookout.jpg',
  },
  {
    category: 'expedition',
    title: 'Expeditions',
    text: 'Harder climbs with ropes and a summit, for people ready to go further than a trail.',
    image: '/images/team-fort.jpg',
  },
  {
    category: 'camping',
    title: 'Camping trips',
    text: 'A night in tents by a river, a lake or the sea, with a bonfire and very little to carry.',
    image: '/images/trip-karjat-tents.jpg',
  },
  {
    category: 'outdoor',
    title: 'Outdoor events',
    text: 'Waterfalls, natural pools and cliff jumping.',
    image: '/images/trip-gokundi.jpg',
  },
];

const MOMENTS: { image: string; alt: string; wide?: boolean }[] = [
  { image: 'team-group', alt: 'A large group of trekkers posing together in a forest clearing', wide: true },
  { image: 'team-cave', alt: 'A trekker resting at a rock opening above a hazy ridge' },
  { image: 'team-ledge', alt: 'A trekker sitting on a ledge above a forested valley' },
  { image: 'team-waterfall', alt: 'Someone with arms spread wide in front of a tall waterfall' },
  { image: 'team-swim', alt: 'Friends in orange life jackets waving from green water', wide: true },
  { image: 'team-flowers', alt: 'A trekker among yellow wildflowers, looking out over the plains' },
  { image: 'team-handstand', alt: 'A handstand against a purple and orange sunset' },
  { image: 'team-waterfall-red', alt: 'Someone in red reaching up beside a waterfall' },
  { image: 'team-harness', alt: 'Eight trekkers in climbing harnesses beside a rock-cut pool', wide: true },
  { image: 'team-stairs', alt: 'Trekkers climbing rock-cut stairs between two sheer cliffs' },
  { image: 'hand-mist', alt: 'A hand reaching towards mountains half hidden in mist' },
  { image: 'team-summit', alt: 'A group resting on a grassy summit under big white clouds', wide: true },
  { image: 'trip-alibaug-group', alt: 'A group of friends posing together in Alibaug', wide: true },
  { image: 'trekker-grass', alt: 'A trekker with a backpack standing in tall golden grass' },
  { image: 'team-stairs-selfie', alt: 'A selfie with friends sitting on steep rock steps above a green valley' },
];

const STEPS = [
  {
    name: 'Seed',
    title: 'Find your trail',
    text: 'Browse by date and destination. Every trip shows when it leaves and what is planned.',
  },
  {
    name: 'Sapling',
    title: 'Book your place',
    text: 'Pick a date and tell us how many of you are coming. You know the full price before you commit.',
  },
  {
    name: 'Branch',
    title: 'Go together',
    text: 'Meet your group at the starting point and set off together.',
  },
  {
    name: 'Canopy',
    title: 'Tell the story',
    text: 'Back home, review the trip and share your photos. Someone out there is waiting to be convinced.',
  },
];

const padded = (value: number) => String(value).padStart(2, '0');

type Props = { trips: ExpeditionSummary[]; reviews: RecentReview[]; loggedIn: boolean };

export function Landing({ trips, reviews, loggedIn }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [still, setStill] = useState(false);
  const [menu, setMenu] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [openWay, setOpenWay] = useState(-1);
  const [hoveredWay, setHoveredWay] = useState(0);
  const { onHeroReady } = useStoryboard(root, setCardIndex);

  // Featured trips lead the track, then the soonest departures.
  const showcased = [...trips].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 5);
  const openSeats = trips.flatMap((trip) => trip.departures).reduce((sum, d) => sum + (d.seatsLeft ?? 0), 0);
  const highest = Math.max(0, ...trips.map((trip) => trip.maxAltitudeM ?? 0));
  const stats = [
    { value: trips.length, label: 'adventures coming up' },
    { value: new Set(trips.map((trip) => trip.destination)).size, label: 'destinations to choose from' },
    { value: trips.flatMap((trip) => trip.departures).length, label: 'departures to pick from' },
    { value: openSeats, label: 'seats waiting for someone' },
    { value: highest, suffix: ' m', label: 'highest point on our trips' },
  ]
    .filter(({ value }) => value > 0)
    .slice(0, 4);
  const account = loggedIn ? { href: '/account', label: 'Your trips' } : { href: '/register', label: 'Join us' };
  const menuLinks = [...LINKS, ...(loggedIn ? [] : [{ href: '/login', label: 'Log in' }]), account];

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setStill(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // The nav turns solid once you leave the top, and hides while you scroll down.
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      root.current?.toggleAttribute('data-solid', y > 40);
      if (Math.abs(y - last) > 4) root.current?.toggleAttribute('data-navhide', y > last && y > 400);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const style = {
    '--ovs-h': '100svh',
    '--ovs-accent': '#3d6a12',
    '--ovs-soft': '#c4dc52',
    '--ovs-stats': stats.length,
  } as CSSProperties;

  return (
    <div
      ref={root}
      className="ovs-root"
      data-scheme="dark"
      data-photo
      data-menu={menu ? '' : undefined}
      style={style}
    >
      <header className="ovs-nav">
        <div className="ovs-nav-in">
          <Link className="ovs-brand" href="/">
            <Logo />
          </Link>
          <nav className="ovs-links" aria-label="Main">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="ovs-nav-end">
            <InstagramLink className="ovs-insta" />
            {!loggedIn && (
              <Link href="/login" className="ovs-login">
                Log in
              </Link>
            )}
            <Magnet className="ovs-btn ovs-btn-dark ovs-nav-cta" href={account.href}>
              <span>{account.label}</span>
              <Arrow />
            </Magnet>
            <button
              type="button"
              className="ovs-burger"
              aria-expanded={menu}
              aria-controls="landing-menu"
              aria-label="Menu"
              onClick={() => setMenu(!menu)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>
      <nav
        id="landing-menu"
        className="ovs-sheet"
        aria-label="Menu"
        hidden={!menu}
        onKeyDown={(event) => event.key === 'Escape' && setMenu(false)}
      >
        {menuLinks.map((link, index) => (
          <Link key={link.href} href={link.href} style={{ '--i': index } as CSSProperties}>
            {link.label}
          </Link>
        ))}
      </nav>

      <main>
        <section className="ovs-hero" data-hero aria-label="Introduction">
          <div className="ovs-stage">
            <div className="ovs-canopy ovs-banner" aria-hidden="true">
              <div className="ovs-layer" data-layer>
                <div className="ovs-zoom" data-zoom>
                  <Image
                    src="/images/moonrise-peak.jpg"
                    alt=""
                    fill
                    priority
                    sizes="(min-aspect-ratio: 3/2) 106vw, 160vh"
                    onLoad={onHeroReady}
                    onError={onHeroReady}
                  />
                </div>
              </div>
            </div>
            <div className="ovs-copy">
              <h1 className="ovs-h1">
                <span className="ovs-line">
                  <span>Unleash the</span>
                </span>{' '}
                <span className="ovs-line">
                  <span>explorer within!</span>
                </span>
              </h1>
              <p className="ovs-trusted">Treks, expeditions and camps with people who love the same things.</p>
              <div className="ovs-hero-actions">
                <Magnet className="ovs-btn ovs-btn-dark ovs-btn-xl" href="/explore">
                  <span>Find your next trek</span>
                  <Arrow />
                </Magnet>
              </div>
            </div>
            <a className="ovs-cue" href="#about">
              <span className="ovs-cue-line" />
              Scroll to explore
            </a>
            <div className="ovs-veil" aria-hidden="true">
              <p className="ovs-above">Above the clouds</p>
            </div>
          </div>
        </section>

        <section id="about" className="ovs-sec ovs-manifesto" aria-label="About">
          <div className="ovs-wrap">
            <p className="ovs-man" data-manifesto>
              {MANIFESTO.split(' ').map((word, index) => (
                <Fragment key={index}>
                  <span data-mw>{word}</span>{' '}
                </Fragment>
              ))}
            </p>
            <dl className="ovs-stats">
              {stats.map(({ value, suffix = '', label }) => (
                <div key={label} className="ovs-stat" data-rv>
                  <span className="ovs-stat-rule" />
                  <dd data-count={value} data-suf={suffix}>
                    {value.toLocaleString('en-IN') + suffix}
                  </dd>
                  <dt>{label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {showcased.length > 0 && (
          <section className="ovs-work" data-work aria-label="Upcoming expeditions">
            <div className="ovs-work-stage" data-workstage>
              <div className="ovs-wrap ovs-work-head">
                <Split text="Where we’re heading next." className="ovs-h2" />
                <div className="ovs-work-meter" aria-hidden="true">
                  <span className="ovs-work-count">
                    {padded(cardIndex + 1)} / {padded(showcased.length + 1)}
                  </span>
                  <span className="ovs-work-track">
                    <i data-bar />
                  </span>
                </div>
              </div>
              <div className="ovs-track" data-track>
                {showcased.map((trip) => (
                  <article key={trip.id} className="ovs-card" data-card>
                    <Link href={`/trek/${trip.slug}`} className="ovs-card-link">
                      <div className="ovs-card-art">
                        <div className="ovs-card-photo" data-mock>
                          <Image src={trip.coverImage} alt="" fill sizes="(min-width: 820px) 60rem, 130vw" />
                        </div>
                        {trip.difficulty && (
                          <span className="ovs-card-badge">
                            <DifficultyBadge difficulty={trip.difficulty} />
                          </span>
                        )}
                      </div>
                      <div className="ovs-card-meta">
                        <p className="ovs-card-client">
                          {dateRange(trip.departures[0].date, trip.durationDays)}
                          <span>{trip.location}</span>
                        </p>
                        <h3 className="ovs-card-title">{trip.title}</h3>
                        <p className="ovs-card-metric">
                          {trip.price == null ? (
                            <span>Price on request</span>
                          ) : (
                            <>
                              <b>{rupees(trip.price)}</b>
                              <span>
                                per person
                                {trip.departures[0].seatsLeft != null &&
                                  `, ${plural(trip.departures[0].seatsLeft, 'seat')} left`}
                              </span>
                            </>
                          )}
                        </p>
                        <p className="ovs-card-facts">
                          {[
                            duration(trip.durationDays),
                            trip.startsFrom && `from ${trip.startsFrom}`,
                            trip.distanceKm != null && `${trip.distanceKm} km`,
                            trip.maxAltitudeM != null && `up to ${metres(trip.maxAltitudeM)}`,
                          ]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      </div>
                    </Link>
                  </article>
                ))}
                <article className="ovs-card ovs-card-next" data-card>
                  <Link href="/explore" className="ovs-card-link">
                    <MountainMark className="ovs-svg ovs-brandmark" />
                    <span className="ovs-card-next-t">Your adventure, next</span>
                    <span className="ovs-btn ovs-btn-dark">
                      See every trip <Arrow />
                    </span>
                  </Link>
                </article>
              </div>
            </div>
          </section>
        )}

        <section className="ovs-sec ovs-services" aria-label="Ways to get outside">
          <div className="ovs-wrap">
            <div className="ovs-head">
              <Split text="Four ways to get outside." className="ovs-h2" />
            </div>
            <div className="ovs-svc-list">
              <div className="ovs-svc-prev" aria-hidden="true">
                {WAYS_OUT.map((way, index) => (
                  <div key={way.category} className="ovs-way-art" data-on={index === hoveredWay ? '' : undefined}>
                    <Image src={way.image} alt="" fill sizes="20rem" />
                  </div>
                ))}
              </div>
              {WAYS_OUT.map((way, index) => {
                const open = openWay === index;
                const count = trips.filter((trip) => trip.category === way.category).length;
                return (
                  <div
                    key={way.category}
                    className="ovs-svc-row"
                    data-open={open ? '' : undefined}
                    onPointerEnter={() => setHoveredWay(index)}
                  >
                    <h3 className="ovs-svc-h">
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={`way-${index}`}
                        onClick={() => setOpenWay(open ? -1 : index)}
                      >
                        <span className="ovs-svc-t">{way.title}</span>
                        <span className="ovs-svc-time">{count ? `${count} open now` : 'None open right now'}</span>
                        <span className="ovs-plus" aria-hidden="true" />
                      </button>
                    </h3>
                    <div id={`way-${index}`} className="ovs-fold" inert={!open}>
                      <div>
                        <div className="ovs-svc-body">
                          <p>{way.text}</p>
                          <Link href={`/explore?category=${way.category}#upcoming`} className="ovs-btn ovs-btn-line">
                            Browse {way.title.toLowerCase()} <Arrow />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="ovs-sec ovs-moments" aria-label="Photos from our trips">
          <div className="ovs-wrap">
            <div className="ovs-head">
              <Split text="The people you’ll walk with." className="ovs-h2" />
            </div>
            <div className="ovs-moments-grid">
              {MOMENTS.map(({ image, alt, wide }) => (
                <div key={image} className="ovs-moment" data-wide={wide ? '' : undefined} data-rv>
                  <Image
                    src={`/images/${image}.jpg`}
                    alt={alt}
                    fill
                    sizes={wide ? '(min-width: 820px) 37rem, 100vw' : '(min-width: 820px) 18rem, 50vw'}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="ovs-sec ovs-moments" aria-label="From our Instagram">
          <div className="ovs-wrap">
            <div className="ovs-head">
              <Split text="Fresh from Instagram." className="ovs-h2" />
            </div>
            <InstagramPosts />
          </div>
        </section>

        <section className="ovs-sec ovs-process" data-process aria-label="How it works">
          <div className="ovs-wrap">
            <Split text="Every adventure grows into a story." className="ovs-h2 ovs-h2-wide" />
            <div className="ovs-proc-grid">
              <div className="ovs-tree-col">
                <div className="ovs-tree-stick">
                  <GrowingTree seed={7} />
                </div>
              </div>
              <ol className="ovs-steps">
                {STEPS.map((step, index) => (
                  <li key={step.name} className="ovs-step">
                    <p className="ovs-step-k">
                      <span>{index + 1}</span>
                      <b>{step.name}</b>
                    </p>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {reviews.length > 0 && <Quotes reviews={reviews} photo="/images/hand-mist.jpg" still={still} />}

        <section className="ovs-fin" data-fin aria-label="Get started">
          <div className="ovs-fin-stage">
            <div className="ovs-window">
              <div className="ovs-canopy ovs-dusk" aria-hidden="true">
                <div className="ovs-layer">
                  <div className="ovs-zoom" data-zoom>
                    <Image src="/images/canopy-dusk.jpg" alt="" fill sizes="(min-aspect-ratio: 3/2) 106vw, 160vh" />
                    <Image src="/images/canopy-dusk-tall.jpg" alt="" fill sizes="106vw" data-tall />
                  </div>
                </div>
              </div>
              <div className="ovs-fin-copy">
                <h2 className="ovs-fin-h">Come and look up with us.</h2>
                <p>Pick a trail, bring a friend, or come alone and make some.</p>
                <div className="ovs-fin-actions">
                  <Magnet className="ovs-btn ovs-btn-dark ovs-btn-xl" href="/explore">
                    <span>Explore expeditions</span>
                    <Arrow />
                  </Magnet>
                  <Link className="ovs-btn ovs-btn-glass ovs-btn-xl" href="/community">
                    Read the stories
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="ovs-foot">
        <nav className="ovs-wrap ovs-foot-nav" aria-label="Footer">
          {[...LINKS, account].map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
          <InstagramLink label="Instagram" />
        </nav>
        <div className="ovs-wordmark" data-wordmark aria-hidden="true">
          <span />
        </div>
        <div className="ovs-wrap ovs-foot-bottom">
          <span>© {new Date().getFullYear()} Wander With Wild. All rights reserved.</span>
          <button
            type="button"
            className="ovs-top"
            onClick={() => window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' })}
          >
            Back to the top
          </button>
        </div>
      </footer>
    </div>
  );
}
