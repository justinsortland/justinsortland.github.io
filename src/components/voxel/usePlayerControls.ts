'use client';

import { useEffect, useRef, type RefObject } from 'react';

export interface KeyState {
  w: boolean;
  a: boolean;
  s: boolean;
  d: boolean;
  ArrowUp: boolean;
  ArrowLeft: boolean;
  ArrowDown: boolean;
  ArrowRight: boolean;
}

const KEY_MAP: Record<string, keyof KeyState> = {
  w: 'w', W: 'w',
  a: 'a', A: 'a',
  s: 's', S: 's',
  d: 'd', D: 'd',
  ArrowUp: 'ArrowUp',
  ArrowLeft: 'ArrowLeft',
  ArrowDown: 'ArrowDown',
  ArrowRight: 'ArrowRight',
};

const IDLE: KeyState = {
  w: false, a: false, s: false, d: false,
  ArrowUp: false, ArrowLeft: false, ArrowDown: false, ArrowRight: false,
};

/**
 * Returns a stable ref whose .current reflects which movement keys are held.
 * Safe to read from useFrame without causing re-renders. `onInput` runs on each
 * accepted key press so an on-demand renderer can wake up. Keys are ignored
 * while the canvas is scrolled out of view, so arrows keep scrolling the page.
 */
export function usePlayerControls(canvas: RefObject<HTMLCanvasElement>, onInput: () => void) {
  const keys = useRef<KeyState>({ ...IDLE });
  const onInputRef = useRef(onInput);
  onInputRef.current = onInput;

  useEffect(() => {
    const isVisible = () => {
      const r = canvas.current?.getBoundingClientRect();
      return !!r && r.bottom > 0 && r.top < window.innerHeight;
    };

    const onDown = (ev: KeyboardEvent) => {
      // Leave browser shortcuts such as Cmd+S and Ctrl+D alone
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      // Don't hijack keys when the user is typing in an input
      const tag = (ev.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const mapped = KEY_MAP[ev.key];
      if (!mapped || !isVisible()) return;
      keys.current[mapped] = true;
      onInputRef.current();

      // Prevent arrow keys from scrolling the page during play
      if (ev.key.startsWith('Arrow')) ev.preventDefault();
    };

    const onUp = (ev: KeyboardEvent) => {
      const mapped = KEY_MAP[ev.key];
      if (mapped) keys.current[mapped] = false;
    };

    // A key released while another window has focus never fires keyup here
    const release = () => {
      keys.current = { ...IDLE };
    };

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', release);
    };
  }, [canvas]);

  return keys;
}
