import { fraction } from '../story/timeline';
import {
  mint,
  blue,
  silver,
  glow,
  line,
  dot,
  smooth,
  fill,
  plate,
  platePath,
  mix,
  emblem,
  type Context,
  type Paint,
  type Surface,
} from './drawing';
import { shift, detailDuration } from './timing';

const { min, sin, cos, PI: pi } = Math;

// The server glyph follows the same fibre as the update. It emerges from
// the lid and disappears into the badge just as the receipt is stamped.
function packet(ctx: Context, x: number, y: number, size: number, progress: number) {
  const scale = smooth(0, 0.2, progress) * (1 - smooth(0.84, 1, progress));
  if (!scale) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size * scale, size * scale);
  ctx.beginPath();
  ctx.roundRect(-0.5, -0.5, 1, 1, 0.26);
  ctx.fillStyle = '#0a363b';
  ctx.fill();
  ctx.lineWidth = 0.038;
  ctx.strokeStyle = '#68ffda';
  ctx.stroke();
  for (const offset of [-0.255, 0.04]) {
    ctx.beginPath();
    ctx.roundRect(-0.284, offset, 0.568, 0.198, 0.05);
    ctx.lineWidth = 0.045;
    ctx.strokeStyle = '#e5fff9';
    ctx.stroke();
    dot(ctx, -0.17, offset + 0.1, 0.032, '#70fedd');
  }
  ctx.restore();
}

function rotateKey(progress: number) {
  if (progress === 0) return blue;
  if (progress === 1) return mint;
  return [mix(103, 87, progress), mix(193, 246, progress), mix(255, 209, progress)].map(Math.round).join(',');
}

export function handoverScene({ ctx, width: W, height: H }: Surface): Paint {
  const w = min(W * 0.157, H * 0.367),
    cx = W * 0.5,
    cy = H * (H < 280 ? 0.407 : 0.427);
  // The badges follow the same breakpoints as the diagram.
  const start = W * (W < 510 ? 0.278 : W < 720 ? 0.261 : 0.25) - 3;
  const y = H * (W < 510 ? 0.44 : 0.49);
  return (seconds) => {
    const t = seconds / detailDuration;
    const plunge =
      smooth(shift.remove - 0.6, shift.rotate, seconds) *
      (1 - smooth(shift.rotate + 0.25, shift.publish - 0.15, seconds));
    const led = rotateKey(smooth(shift.remove, shift.rotate, seconds)),
      height = w * 0.46,
      offset = w * (0.23 + 0.18 * plunge);
    const openLeft = 1 - smooth(shift.remove - 0.7, shift.remove, seconds),
      openRight = smooth(shift.add - 0.6, shift.add + 0.95, seconds);
    let delivery;
    for (const sign of [-1, 1]) {
      const active = sign < 0 ? openLeft : openRight,
        ink = sign < 0 ? blue : mint;
      const x0 = cx + sign * w * 0.74,
        x1 = sign < 0 ? start : W - start;
      const cable = (p: number, j: number) => {
        const curve = sin(p * pi);
        return (
          mix(cy + w * 0.064, y, p) +
          j * w * 0.071 * (0.35 + curve * 0.65) +
          sin(pi * 2 * p - 11 * t) * curve * active * 1.8
        );
      };
      ctx.save();
      for (let j = -2; j <= 2; j++) {
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const p = i / 48;
          ctx.lineTo(mix(x0, x1, p), cable(p, j));
        }
        ctx.setLineDash(active < 0.1 ? [3, 4] : []);
        ctx.strokeStyle = fill(ink, j === 0 ? 0.24 + active * 0.67 : 0.09 + active * 0.36);
        ctx.lineWidth = j === 0 ? 1.4 : 0.8;
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, x1, y, w * 0.69, w * 0.76, ink, 0.17 * active);
      if (active > 0.05) {
        const flight = sign > 0 && seconds >= shift.publish;
        const movement = flight ? fraction(seconds, shift.publish, shift.deliver) : (0.68 + t * 5.6) % 1;
        const pt = mix(x0, x1, movement),
          py = cable(movement, 0);
        glow(ctx, pt, py, flight ? 30 : 18, flight ? 17 : 8, ink, active * 0.64);
        glow(ctx, pt, py, 8, 4, ink, active * 0.89);
        dot(ctx, pt, py, (flight ? 3 : 1.8) * active, '#f5fffc');
        if (flight) {
          delivery = { x: pt, y: py, movement };
          glow(
            ctx,
            x1,
            py,
            18,
            75,
            mint,
            0.52 *
              smooth(shift.deliver - 0.45, shift.deliver, seconds) *
              (1 - smooth(shift.deliver + 0.16, shift.deliver + 1.4, seconds))
          );
        }
      }
      ctx.restore();
    }
    ctx.save();
    ctx.translate(cx, cy);
    glow(ctx, 0, 0, w * 1.95, w * 1.48, led, 0.2 + 0.21 * plunge);
    glow(ctx, 0, w * 0.56, w * 1.09, w * 0.33, '1,4,9', 0.82);
    plate(ctx, offset * 0.99, w * 1.044, height * 1.04, w * 0.153, led, 0.36, 'dark', true);
    for (let n = 0; n < 3; n++) {
      ctx.save();
      ctx.translate(0, offset * 0.96);
      platePath(ctx, w * (0.88 - n * 0.165), height * (0.88 - n * 0.165));
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = fill(led, 0.39);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 36; j++) {
      const nx = sin(j * 26.36),
        nz = cos(j * 26.36);
      const p = (j * 13.57 + t * 5) % 1;
      const py = nz * height * 0.65 + offset * (0.6 - p * 1.29);
      const px = nx * w * 0.63;
      line(ctx, px, py, px, py + 2 + p * 5, fill(led, 0.13 + 0.5 * plunge), 0.7);
    }
    glow(ctx, 0, offset * 0.82, w * 1.22, w * 0.42, led, 0.37);
    ctx.restore();
    plate(ctx, -w * 0.015, w * 0.978, height * 0.985, w * 0.108, led, 0.98, 'glass', false);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, 0, 0, w * 1.21, w * 0.47, led, 0.36 + 0.27 * plunge);
    ctx.restore();
    plate(ctx, -offset, w, height, w * 0.147, led, 0.56, 'metal', false);
    ctx.save();
    ctx.translate(0, -offset);
    platePath(ctx, w * 0.86, height * 0.86);
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = fill(silver, 0.19);
    ctx.stroke();
    emblem(ctx, 0, -w * 0.014, w * 0.99);
    ctx.restore();
    ctx.restore();
    if (delivery) {
      const size = Math.max(22, min(43, w * 0.38));
      packet(ctx, delivery.x, delivery.y, size, delivery.movement);
    }
  };
}
