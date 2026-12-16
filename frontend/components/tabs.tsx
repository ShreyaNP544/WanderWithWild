'use client';

import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react';

export function Tabs({ items }: { items: { label: string; content: ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const id = useId();
  const list = useRef<HTMLDivElement>(null);

  function onKeyDown(event: KeyboardEvent) {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    const next = (active + step + items.length) % items.length;
    setActive(next);
    (list.current?.children[next] as HTMLElement).focus();
  }

  return (
    <div className="mt-8">
      <div
        ref={list}
        role="tablist"
        aria-label="Trip details"
        onKeyDown={onKeyDown}
        className="flex gap-7 overflow-x-auto border-b border-base-content/10"
      >
        {items.map(({ label }, index) => (
          <button
            key={index}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-panel-${index}`}
            aria-selected={index === active}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            className="muted cursor-pointer whitespace-nowrap border-b-2 border-transparent pb-3 font-medium hover:text-base-content aria-selected:border-secondary aria-selected:text-base-content"
          >
            {label}
          </button>
        ))}
      </div>
      {items.map(({ content }, index) => (
        <div
          key={index}
          role="tabpanel"
          id={`${id}-panel-${index}`}
          aria-labelledby={`${id}-tab-${index}`}
          hidden={index !== active}
          className="pt-7"
        >
          {content}
        </div>
      ))}
    </div>
  );
}
