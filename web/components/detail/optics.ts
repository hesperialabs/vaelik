import { line, smooth, type Context } from './drawing';
import { fraction } from '../story/timeline';

export type Point = [number, number];
export type Palette = (string | [number, string])[];
export const clamp = (n: number) => fraction(n, 0, 1);

export function sampling(t: number) {
  const s = (a: number, b: number, v = t) => smooth(a, b, v);
  const pulses = (a: number, b: number, c: number, d: number, v = t) => s(a, b, v) * (1 - s(c, d, v));
  return { s, pulses };
}

export function optics(ctx: Context) {
  function gradient(x1: number, y1: number, x2: number, y2: number, stops: Palette) {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    stops.forEach((color, i) => {
      if (Array.isArray(color)) g.addColorStop(color[0], color[1]);
      else g.addColorStop(i / (stops.length - 1), color);
    });
    return g;
  }
  function glow(x: number, y: number, rx: number, ry: number, tint: string, opacity = 1) {
    if (opacity < 0.002 || rx <= 0 || ry <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    ctx.globalAlpha *= clamp(opacity);
    const paint = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    paint.addColorStop(0, tint);
    paint.addColorStop(1, tint.slice(0, 7) + '00');
    ctx.fillStyle = paint;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  function outer(points: Point[], fill: string | CanvasGradient | null, border?: string | null, w = 1) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = w;
      ctx.stroke();
    }
  }
  return { gradient, glow, segment: line.bind(null, ctx), outer };
}
