'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { BUILDINGS } from './campus';

interface BuildingDirectoryProps {
  onSelect: (id: string) => void;
}

const FADE = '1.75rem';

/**
 * One row of every destination along the bottom of the scene, opening the same
 * panels as the buildings. This is the keyboard and touch route to each one, and
 * the navigation for the static fallback. When the row is wider than the scene it
 * scrolls sideways, and a soft fade on the clipped edge shows there is more.
 */
export function BuildingDirectory({ onSelect }: BuildingDirectoryProps) {
  const scroller = useRef<HTMLElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const start = el.scrollLeft > 2;
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure]);

  const mask =
    edges.start || edges.end
      ? `linear-gradient(to right, ${edges.start ? `transparent, black ${FADE}` : 'black'}, ${
          edges.end ? `black calc(100% - ${FADE}), transparent` : 'black'
        })`
      : undefined;

  return (
    <div
      className="absolute inset-x-0 bottom-0 z-10 pt-10 pointer-events-none
                 bg-gradient-to-t from-graph-900/90 via-graph-900/50 to-transparent"
    >
      <nav
        ref={scroller}
        aria-label="Explore portfolio buildings"
        onScroll={measure}
        className="pointer-events-auto overflow-x-auto no-scrollbar"
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      >
        <ul className="mx-auto flex w-max px-1.5 pb-2 pt-1 xl:gap-1">
          {BUILDINGS.map((b) => (
            <li key={b.id}>
              <button
                type="button"
                onClick={() => onSelect(b.id)}
                className="rounded-md px-2 py-2 xl:px-2.5 text-[13px] font-medium leading-4 text-graph-200
                           transition-colors duration-150 hover:bg-white/10 hover:text-graph-100 touch:py-2.5
                           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
              >
                {b.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
