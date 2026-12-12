'use client';

import Image from 'next/image';
import { PANEL_DATA } from '@/data/panelData';

const PANELS = Object.values(PANEL_DATA);

interface VoxelFallbackProps {
  onSelect: (id: string) => void;
}

/**
 * Static stand-in for the 3-D world when WebGL is unavailable: a still of the
 * campus plus a building directory that opens the same section panels.
 * Fills its (already sized) parent, so swapping it in causes no layout shift.
 */
export function VoxelFallback({ onSelect }: VoxelFallbackProps) {
  return (
    <div data-voxel-fallback className="absolute inset-0 bg-graph-900">
      <Image
        src="/images/voxel-world.jpg"
        alt="Voxel campus with a building for each portfolio section"
        fill
        sizes="(min-width: 1024px) 640px, 100vw"
        className="object-cover"
      />
      <div
        className="absolute inset-x-0 bottom-0 px-3 pb-3 pt-12
                   bg-gradient-to-t from-graph-900/95 via-graph-900/70 to-transparent"
      >
        <nav aria-label="Explore portfolio buildings">
          <ul className="flex flex-wrap gap-1.5">
            {PANELS.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => onSelect(p.id)}
                  className="px-2.5 py-1 rounded-lg bg-graph-900/90 border border-graph-700/60
                             text-[11px] sm:text-xs font-mono text-graph-200
                             hover:text-accent hover:border-accent/50
                             focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60
                             transition-colors duration-150"
                >
                  {p.title}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
