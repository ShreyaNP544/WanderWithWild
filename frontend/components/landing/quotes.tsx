'use client';

// Adapted from overstory-studio-landing by Kedhareswer Naidu (MIT), https://kedhar.pages.dev

import { gsap } from 'gsap';
import { Fragment, useRef, useState } from 'react';
import { Avatar } from '@/components/avatar';
import type { RecentReview } from '@/lib/types';
import { Arrow, useIso } from './parts';

const MAX_WORDS = 45;

const excerpt = (text: string) => {
  const words = text.split(/\s+/);
  return words.length > MAX_WORDS ? [...words.slice(0, MAX_WORDS), '…'] : words;
};

export function Quotes({ reviews, photo, still }: { reviews: RecentReview[]; photo: string; still: boolean }) {
  const section = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const review = reviews[index];
  const step = (by: number) => setIndex((index + by + reviews.length) % reviews.length);

  useIso(() => {
    if (still || !section.current) return;
    const tween = gsap.fromTo(
      section.current.querySelectorAll('[data-qw]'),
      { yPercent: 110, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 1, stagger: 0.02, ease: 'expo.out' },
    );
    return () => {
      tween.kill();
    };
  }, [index, still]);

  return (
    <section
      ref={section}
      className="ovs-shade"
      aria-label="What explorers say"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="ovs-shade-photo" aria-hidden="true" style={{ backgroundImage: `url(${photo})` }} />
      <div className="ovs-dapple" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="ovs-wrap ovs-quote-wrap">
        <figure className="ovs-quote">
          <blockquote>
            <p>
              {excerpt(review.body).map((word, wordIndex) => (
                <Fragment key={`${review.id}-${wordIndex}`}>
                  <span className="ovs-w">
                    <span data-qw>{word}</span>
                  </span>{' '}
                </Fragment>
              ))}
            </p>
          </blockquote>
          <figcaption>
            <Avatar person={review.author} size={52} />
            <span>
              <b>{review.author?.name ?? 'Former member'}</b>
              <span>{review.expedition?.title}</span>
            </span>
          </figcaption>
        </figure>
        {reviews.length > 1 && (
          <div className="ovs-quote-nav">
            <button type="button" className="ovs-round ovs-round-back" aria-label="Previous review" onClick={() => step(-1)}>
              <Arrow />
            </button>
            <div className="ovs-dots">
              {reviews.map((item, itemIndex) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Review ${itemIndex + 1} of ${reviews.length}`}
                  aria-current={itemIndex === index ? 'true' : undefined}
                  onClick={() => setIndex(itemIndex)}
                >
                  {itemIndex === index && <i data-paused={paused ? '' : undefined} onAnimationEnd={() => step(1)} />}
                </button>
              ))}
            </div>
            <button type="button" className="ovs-round" aria-label="Next review" onClick={() => step(1)}>
              <Arrow />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
