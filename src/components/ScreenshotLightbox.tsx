'use client';

import { useRef } from 'react';
import Image from 'next/image';

interface ScreenshotLightboxProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

/**
 * Thumbnail that opens the full-size image in a native <dialog>, which
 * provides focus trapping, Escape to close, and focus return for free.
 */
export function ScreenshotLightbox({ src, alt, width, height, caption }: ScreenshotLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <figure className="flex flex-col gap-2.5">
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        aria-label={`Enlarge screenshot: ${alt}`}
        className="group relative block w-full max-h-[26rem] sm:max-h-none overflow-hidden rounded-lg border border-graph-500 bg-white
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2
                   focus-visible:ring-offset-graph-900 cursor-zoom-in"
      >
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes="(min-width: 1152px) 1088px, 100vw"
          className="w-full h-auto"
        />
        <span
          aria-hidden="true"
          className="absolute bottom-2 right-2 px-2 py-1 rounded-md bg-graph-900/85 border border-graph-700/60
                     text-xs text-graph-200 opacity-90 group-hover:opacity-100 transition-opacity"
        >
          <span className="touch:hidden">Click to enlarge</span>
          <span className="hidden touch:inline">Tap to enlarge</span>
        </span>
      </button>
      {caption && <figcaption className="text-sm text-graph-400">{caption}</figcaption>}

      <dialog
        ref={dialogRef}
        aria-label={alt}
        onClick={(e) => { if (e.target === dialogRef.current) close(); }}
        className="m-auto max-w-[min(94vw,1400px)] max-h-[92vh] overflow-hidden p-0 rounded-xl border border-graph-700/60
                   bg-graph-900 backdrop:bg-graph-900/80 backdrop:backdrop-blur-sm"
      >
        {/* On phones the image is wider than the screen and pans, so its text is readable */}
        <div className="flex max-h-[92vh] flex-col">
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-graph-600 px-4 py-2">
            <p className="text-sm text-graph-300">{caption}</p>
            <button
              type="button"
              onClick={close}
              className="shrink-0 rounded-lg px-3 py-2 text-[15px] font-medium text-graph-100 hover:text-accent
                         focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Close
            </button>
          </div>
          <div className="min-h-0 overflow-auto overscroll-contain" tabIndex={0} role="region" aria-label="Enlarged screenshot">
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              sizes="94vw"
              className="block h-auto w-[720px] max-w-none sm:w-full"
            />
          </div>
        </div>
      </dialog>
    </figure>
  );
}
