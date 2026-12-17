'use client';

import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Vector3, type Camera } from 'three';
import { BUILDINGS, type BuildingConfig } from './campus';

export interface BuildingLabelsHandle {
  /** Re-projects every label. Called from the render loop, so it never triggers React. */
  update: (camera: Camera, width: number, height: number, player: Vector3) => void;
}

interface BuildingLabelsProps {
  nearId: string | null;
  hidden: boolean;
  onSelect: (b: BuildingConfig) => void;
}

/** Height of each label's anchor point, just above the roofline */
const ANCHOR_Y: Record<BuildingConfig['variant'], number> = {
  tower: 13.6, gym: 4.1, lab: 9.2, office: 6.3, library: 5.8, workshop: 5.2, portal: 5.6,
};

const EDGE = 8;
/** Space kept clear for the destination bar and the proximity prompt */
const BOTTOM = 56;
const TOP_WITH_PROMPT = 54;

const anchor = new Vector3();

interface Rect { x: number; y: number; w: number; h: number }
const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.w + 4 && b.x < a.x + a.w + 4 && a.y < b.y + b.h + 4 && b.y < a.y + a.h + 4;

/**
 * Screen-space name tags anchored above each building. Constant size, kept
 * inside the canvas, and nudged apart when two would collide. They duplicate the
 * destination bar for pointer users, so they stay out of the tab order.
 */
export const BuildingLabels = forwardRef<BuildingLabelsHandle, BuildingLabelsProps>(
  function BuildingLabels({ nearId, hidden, onSelect }, ref) {
    const nodes = useRef<(HTMLButtonElement | null)[]>([]);
    const nearRef = useRef(nearId);
    nearRef.current = nearId;

    useImperativeHandle(ref, () => ({
      update(camera, width, height, player) {
        const placed: Rect[] = [];
        const order = BUILDINGS.map((b, i) => ({
          b,
          i,
          d: b.id === nearRef.current ? -1 : Math.hypot(b.position[0] - player.x, b.position[2] - player.z),
        })).sort((m, n) => m.d - n.d);

        for (const { b, i } of order) {
          const el = nodes.current[i];
          if (!el) continue;
          anchor.set(b.position[0], ANCHOR_Y[b.variant], b.position[2]).project(camera);
          const onScreen = anchor.z < 1 && Math.abs(anchor.x) < 1.04 && anchor.y > -0.8;
          if (!onScreen) {
            el.style.visibility = 'hidden';
            continue;
          }

          const w = el.offsetWidth;
          const h = el.offsetHeight;
          const top = nearRef.current ? TOP_WITH_PROMPT : EDGE;
          const rect: Rect = {
            x: Math.min(Math.max((anchor.x * 0.5 + 0.5) * width - w / 2, EDGE), width - w - EDGE),
            y: Math.min(Math.max((-anchor.y * 0.5 + 0.5) * height - h - 4, top), height - h - BOTTOM),
            w,
            h,
          };
          let clear = !placed.some((r) => overlaps(rect, r));
          for (const shift of [h + 6, -(h + 6)]) {
            if (clear) break;
            const moved = { ...rect, y: rect.y + shift };
            if (moved.y >= top && moved.y + h <= height - BOTTOM && !placed.some((r) => overlaps(moved, r))) {
              rect.y = moved.y;
              clear = true;
            }
          }
          el.style.visibility = clear ? 'visible' : 'hidden';
          if (!clear) continue;
          placed.push(rect);
          el.style.transform = `translate3d(${Math.round(rect.x)}px, ${Math.round(rect.y)}px, 0)`;
        }
      },
    }));

    return (
      <div className={`absolute inset-0 overflow-hidden pointer-events-none ${hidden ? 'hidden' : ''}`} aria-hidden="true">
        {BUILDINGS.map((b, i) => {
          const near = b.id === nearId;
          const flagship = b.variant === 'tower';
          return (
            <button
              key={b.id}
              ref={(el) => {
                nodes.current[i] = el;
              }}
              type="button"
              tabIndex={-1}
              onClick={() => onSelect(b)}
              style={{ visibility: 'hidden' }}
              className={`absolute left-0 top-0 flex items-center gap-1.5 whitespace-nowrap rounded-md border bg-graph-900/85
                          px-1.5 py-0.5 text-xs font-medium leading-5 text-graph-100 sm:px-2 sm:py-1 sm:text-[13px] pointer-events-auto
                          hover:border-accent ${near ? 'border-accent' : flagship ? 'border-accent/60' : 'border-white/15'}`}
            >
              <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: b.accentColor }} />
              {b.label}
              {near && <span className="font-normal text-graph-300">{b.sublabel}</span>}
            </button>
          );
        })}
      </div>
    );
  },
);
