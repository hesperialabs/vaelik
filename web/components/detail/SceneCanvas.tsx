import { useEffect, useRef } from 'react';
import { useMotionValueEvent } from 'motion/react';
import type { Scrub } from '../story/timeline';
import { marginMarks, type Paint } from './drawing';
import { fingerprintScene } from './fingerprintScene';
import { handoverScene } from './handoverScene';
import { detailDuration, type DetailKind } from './timing';

// The canvas only decorates the scene. Labels, decisions, fingerprints and
// audit records are real text, available even without a graphics context.
export function SceneCanvas({ progress, kind, sameKey }: Scrub & { kind: DetailKind; sameKey: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const draw = useRef<Paint | null>(null);
  const match = useRef(sameKey);
  useMotionValueEvent(progress, 'change', (seconds) => draw.current?.(seconds, match.current));

  useEffect(() => {
    match.current = sameKey;
    draw.current?.(progress.get(), sameKey);
  }, [sameKey, progress]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!ctx || !el) return;
    const resize = () => {
      const width = el.clientWidth,
        height = el.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(width * ratio);
      el.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const surface = { ctx, width, height, ratio };
      const paint = kind === 'security' ? fingerprintScene(surface) : handoverScene(surface);
      draw.current = (seconds, same) => {
        ctx.clearRect(0, 0, width, height);
        ctx.lineCap = 'round';
        marginMarks(surface, seconds / detailDuration);
        paint(seconds, same);
      };
      draw.current(progress.get(), match.current);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => {
      observer.disconnect();
      draw.current = null;
    };
  }, [progress, kind]);
  return <canvas className="detail-canvas" ref={canvas} aria-hidden="true" />;
}
