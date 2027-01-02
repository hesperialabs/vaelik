import { useEffect, useRef } from 'react';
import { useMotionValueEvent, type MotionValue } from 'motion/react';
import type { Surface } from './drawing';

export type PaintFrame = (fraction: number) => void;
export type Illustration = (surface: Surface) => PaintFrame;

// Measure once per layout, never in the scroll handler. The CSS stage and
// the canvas share a clock and use the same CSS-pixel coordinate space.
export function useIllustration(progress: MotionValue<number>, setup: Illustration) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const paint = useRef<PaintFrame | null>(null);
  useMotionValueEvent(progress, 'change', (n) => paint.current?.(n));

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    let active = true;
    function resize() {
      if (!active || !el || !ctx) return;
      const width = el.clientWidth,
        height = el.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(width * ratio);
      el.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const draw = setup({ ctx, width, height, ratio });
      paint.current = (n) => {
        ctx.clearRect(0, 0, width, height);
        draw(n);
      };
      paint.current(progress.get());
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    document.fonts.ready.then(resize);
    return () => {
      active = false;
      observer.disconnect();
      paint.current = null;
    };
  }, [progress, setup]);
  return canvas;
}
