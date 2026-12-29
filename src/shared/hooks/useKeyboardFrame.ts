import { useLayoutEffect, useRef, useState, type RefObject } from 'react';

const COMPACT = '(max-width: 47.99rem), (pointer: coarse) and (max-height: 30rem)';
const MIN_KEYBOARD_PX = 120;
const SHORT_PX = 320;
const SETTLE_MS = [0, 100, 300, 600];

export type KeyboardFrame = { top: number; height: number; short: boolean };

export function useKeyboardFrame(target: RefObject<HTMLElement | null>): KeyboardFrame | null {
  const [frame, setFrame] = useState<KeyboardFrame | null>(null);
  const restY = useRef(0);

  useLayoutEffect(() => {
    const viewport = window.visualViewport;
    const el = target.current;
    if (!viewport || !el) return;

    const compact = window.matchMedia(COMPACT);
    let width = window.innerWidth;
    let full = Math.max(window.innerHeight, viewport.height);
    let open = false;

    const typing = () => {
      const active = document.activeElement;
      return el.contains(active) && !!active?.matches('textarea, input:not([type="checkbox"])');
    };

    const measure = () => {
      if (window.innerWidth !== width) {
        width = window.innerWidth;
        full = window.innerHeight;
      }
      full = Math.max(full, window.innerHeight);
      const zoomed = viewport.scale > 1.01;
      const covered = full - viewport.height > MIN_KEYBOARD_PX;
      const next = compact.matches && !zoomed && covered && typing();

      if (next) {
        const top = Math.max(0, viewport.offsetTop);
        const { height } = viewport;
        setFrame((prev) => (prev?.top === top && prev.height === height ? prev : { top, height, short: height < SHORT_PX }));
      } else if (open) {
        setFrame(null);
        window.scrollTo({ top: restY.current, behavior: 'instant' });
      }
      open = next;
      document.documentElement.toggleAttribute('data-keyboard-open', open);
    };

    const remember = () => {
      if (!open) restY.current = window.scrollY;
    };

    let timers: number[] = [];
    const settle = () => {
      timers.forEach(window.clearTimeout);
      timers = SETTLE_MS.map((ms) => window.setTimeout(measure, ms));
    };
    const changed = () => {
      measure();
      settle();
    };

    el.addEventListener('pointerdown', remember);
    el.addEventListener('focusin', remember);
    el.addEventListener('focusin', changed);
    el.addEventListener('focusout', settle);
    viewport.addEventListener('resize', changed);
    viewport.addEventListener('scroll', measure);
    window.addEventListener('resize', changed);
    window.addEventListener('scroll', measure, { passive: true });
    return () => {
      document.documentElement.removeAttribute('data-keyboard-open');
      el.removeEventListener('pointerdown', remember);
      timers.forEach(window.clearTimeout);
      el.removeEventListener('focusin', remember);
      el.removeEventListener('focusin', changed);
      el.removeEventListener('focusout', settle);
      viewport.removeEventListener('resize', changed);
      viewport.removeEventListener('scroll', measure);
      window.removeEventListener('resize', changed);
      window.removeEventListener('scroll', measure);
    };
  }, [target]);

  return frame;
}
