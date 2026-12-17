'use client';

import Image from 'next/image';
import { BuildingDirectory } from './BuildingDirectory';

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
      <BuildingDirectory onSelect={onSelect} />
    </div>
  );
}
