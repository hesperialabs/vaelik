import { fraction } from '../story/timeline';
import {
  blue,
  mint,
  red,
  glow,
  line,
  dot,
  grad,
  smooth,
  fill,
  plate,
  platePath,
  mix,
  type Surface,
  type Paint,
} from './drawing';
import { exchangeWeight, heightWeight, scanner } from './timing';

const { min, max, abs, sin, cos, pow, exp, PI: pi } = Math;
// The two illustrative host key signatures are deterministic reliefs, never calculated from credentials.
function height(x: number, z: number, changed: boolean) {
  const hill = (a: number, b: number, dx: number, dz: number) => exp(-pow((x - a) / dx, 2) - pow((z - b) / dz, 2));
  const rock =
    0.044 * sin(19 * x - 7 * z) +
    0.052 * cos(22 * z + 13 * x) +
    0.029 * sin(57 * x - 13 * z) +
    0.016 * cos(74 * z + 44 * x) +
    0.022 * cos(63 * x - 49 * z);
  const left =
    hill(-0.09, -0.12, 0.235, 0.29) * 0.89 +
    hill(-0.38, 0.12, 0.2, 0.29) * 0.47 +
    hill(0.235, 0.11, 0.27, 0.37) * 0.49 +
    hill(0.42, -0.18, 0.19, 0.23) * 0.18 +
    hill(0.02, 0.47, 0.21, 0.15) * 0.14;
  const right =
    hill(0.17, 0.04, 0.18, 0.33) * 0.96 +
    hill(-0.16, -0.21, 0.21, 0.29) * 0.41 +
    hill(-0.38, -0.02, 0.24, 0.28) * 0.63 +
    hill(-0.19, 0.3, 0.22, 0.22) * 0.32 +
    hill(0.41, -0.1, 0.18, 0.28) * 0.26;
  const raw = changed ? right : left;
  return max(0, min(1.16, raw + (changed ? -1 : 1) * rock * (0.34 + raw))) * smooth(0, 0.28, 1 - abs(x) - abs(z));
}

// Depth and elevation stay independent. Each sample rises from the isometric
// base, with a small delay across the ridge. Once settled, reuse a single
// raster per colour while the scanner and the lights continue to move.
function relief(radius: number, variant: boolean) {
  const n = radius < 95 ? 36 : 48;
  return Array.from({ length: n * 2 + 1 }, (_, j) => {
    const z = (j - n) / n;
    const length = n - abs(j - n);
    return Array.from({ length: 2 * length + 1 }, (_, i) => {
      const x = (i - length) / n;
      return {
        x: x * radius,
        depth: z * radius * 0.375,
        elevation: height(x, z, variant),
        delay: (z - x * (variant ? 1 : -1)) * 0.57,
        y: 0,
      };
    });
  });
}

export function fingerprintScene({ ctx, width: W, height: H, ratio }: Surface): Paint {
  const side = min(W * 0.217, H * 0.61);
  const base = H * 0.515;
  const meshes = [relief(side, false), relief(side, true)];
  const maps = new Map<string, HTMLCanvasElement>();
  const width = Math.ceil(2.7 * side);

  function terrain(g: CanvasRenderingContext2D, variant: boolean, pending: boolean, rise: number) {
    const r = side,
      h = r * 0.375,
      Y = base,
      peak = min(H * 0.385, r * 0.82);
    const points = meshes[variant ? 1 : 0];
    const energy = sin(pi * rise);
    for (const row of points) {
      for (const p of row) {
        const lift = rise === 1 ? 1 : smooth(0, 1, rise + p.delay * rise * (1 - rise));
        p.y = p.depth - peak * p.elevation * lift;
      }
    }
    const c = pending ? blue : variant ? red : mint,
      fog = pending ? '41,109,221' : variant ? '218,76,39' : '19,193,181';
    glow(g, 0, Y - r * 0.14, 1.28 * r, 0.86 * r, fog, 0.2);
    glow(g, 0, Y + r * 0.19, 1.14 * r, 0.34 * r, c, 0.14);
    plate(g, Y + 6, r * 1.012, h, 3.3, c, 0.41, 'dark', true);
    plate(g, Y + 1.6, r * 1.007, h, 2.2, c, 0.78, 'glass', false);
    plate(g, Y - 2, r, h, 3.7, c, 0.65, 'dark', false);
    g.save();
    g.translate(0, Y - 3);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    for (let j = 1; j <= 5; j++) {
      const rad = 0.95 - 0.132 * j;
      platePath(g, r * rad, h * rad);
      g.strokeStyle = fill(c, 0.16);
      g.lineWidth = 0.45;
      g.stroke();
    }
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let j = 0; j < points.length; j += 3) {
      const row = points[j];
      if (row.length < 2) continue;
      g.beginPath();
      for (const p of row) g.lineTo(p.x, p.y);
      g.lineWidth = 4.5;
      g.strokeStyle = fill(c, 0.024);
      g.stroke();
    }
    g.restore();
    const stroke = grad(g, 0, -peak, 0, h, [
      [0, '#f4fffe'],
      [0.18, fill(c, 1)],
      [0.48, fill(c, 0.98)],
      [0.76, fill(c, 0.74)],
      [0.91, fill(c, 0.44)],
      [1, fill(c, 0.13)],
    ]);
    const face = grad(g, 0, -peak, 0, h, [
      [0, fill(c, 0.7)],
      [0.48, fill(fog, 0.45)],
      [0.99, fill('9,21,30', 0.65)],
    ]);
    for (let j = 1; j < points.length; j++) {
      const row = points[j],
        last = points[j - 1];
      g.beginPath();
      for (const p of row) g.lineTo(p.x, p.y);
      for (let i = last.length - 1; i >= 0; i--) g.lineTo(last[i].x, last[i].y);
      g.closePath();
      g.fillStyle = pending ? 'rgba(10,23,46,.6)' : variant ? 'rgba(40,17,20,.58)' : 'rgba(3,29,33,.61)';
      g.fill();
      g.fillStyle = face;
      g.fill();
      const offset = (last.length - row.length) / 2;
      g.beginPath();
      for (let i = 0; i < row.length; i++) {
        const q = last[i + offset];
        if (!q) continue;
        g.moveTo(row[i].x, row[i].y);
        g.lineTo(q.x, q.y);
      }
      g.lineWidth = 0.52;
      g.strokeStyle = fill(c, 0.55);
      g.stroke();
      g.beginPath();
      for (const p of row) g.lineTo(p.x, p.y);
      g.lineWidth = (j % 5 === 0 ? 1.05 : 0.58) * max(0.74, min(1.1, r / 137));
      g.strokeStyle = stroke;
      g.stroke();
      for (let i = (j % 2) * 2; i < row.length; i += 4) {
        const p = row[i];
        if (j % 3 === 0 && p.elevation > 0.034)
          dot(g, p.x, p.y, p.elevation > 0.54 ? 0.81 : 0.61, fill('224,255,252', 0.65));
        if (energy > 0.03 && j % 9 === 2 && p.elevation > 0.08) {
          const spark = energy * (0.25 + 0.75 * pow(sin(i * 12.71 + 6.43 * j + rise * 4), 2));
          const y = p.y - spark * peak * 0.42;
          line(g, p.x, p.y, p.x, y, fill(c, spark * 0.55), 0.84);
          dot(g, p.x, y, 1.1, fill('237,255,255', spark));
        }
      }
    }
    g.restore();
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 105; i++) {
      const x = 0.82 * sin(i * 127.36214 + 2.01),
        z = 0.75 * cos(i * 43.43 + 2.18);
      if (abs(x) + abs(z) > 0.88) continue;
      const e = height(x, z, variant),
        y = Y + h * z - e * peak * rise - (0.03 + 0.29 * pow(sin(i * 841.1), 2)) * r;
      if (i % 4 === 0) line(g, x * r, y, x * r, y + 0.15 * r, fill(c, 0.14), 0.6);
      dot(g, x * r, y, i % 5 === 1 ? 1 : 0.65, fill(c, 0.34 + 0.45 * pow(cos(i * 2.75), 2)));
    }
    glow(g, variant ? 0.18 * r : -0.105 * r, Y - peak * 0.7 * rise, 0.4 * r, 0.46 * r, c, 0.19);
    if (energy > 0.01) glow(g, 0, Y - peak * 0.42 * rise, r * 0.92, r * 0.25, c, 0.44 * energy);
    g.restore();
  }

  function wave(t: number) {
    const origin = W * 0.14,
      travel = W * 0.72,
      base = H * 0.5 - 4,
      split = 1 - smooth(0.08, 0.31, t);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const sign of [-1, 1]) {
      const c = sign < 0 ? mint : blue;
      const path = (u: number, offset: number) => {
        const edge = pow(max(0, sin(pi * u)), 0.72);
        const a =
          sin(6 * pi * u + offset * 3 - t * 23) * 6 + cos(pi * 4 * u - t * 47) * 4 + sin(2 * pi * u + offset) * 7;
        return base + edge * (sign * mix(1, H * 0.16, split) + a + offset * 10 * sin(pi * u + 8 * t));
      };
      for (let j = -13; j <= 13; j++) {
        const q = j / 13;
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const u = i / 120;
          ctx.lineTo(origin + travel * u, path(u, q));
        }
        ctx.lineWidth = j === 0 ? 1.65 : 0.72;
        ctx.strokeStyle = fill(c, j === 0 ? 0.9 : 0.076 + 0.14 * (1 - abs(q)));
        ctx.stroke();
      }
      const v = sign < 0 ? fraction(t, 0, 0.236) : 1 - fraction(t, 0, 0.228);
      const a = origin + travel * v,
        b = path(v, 0);
      glow(ctx, a, b, W * 0.13, 23, c, 0.4);
      glow(ctx, a, b, 25, 6, c, 0.7);
      dot(ctx, a, b, 2.3, '#edffff');
      for (let j = 1; j < 12; j++) {
        const u = v + j * sign * 0.011;
        if (u > 0 && u < 1) dot(ctx, origin + travel * u, path(u, 0), 1.4 - 0.075 * j, fill(c, 1 - j * 0.07));
      }
    }
    glow(ctx, W * 0.5, base, W * 0.37, H * 0.32, mint, smooth(0.16, 0.27, t) * 0.29);
    ctx.restore();
  }

  function ridge(x: number, changed: boolean, pending: boolean, reveal: number) {
    if (reveal <= 0) return;
    if (reveal < 1) {
      ctx.save();
      ctx.globalAlpha = smooth(0, 0.48, reveal);
      ctx.translate(x, (1 - reveal) * H * 0.04);
      terrain(ctx, changed, pending, reveal);
      ctx.restore();
      return;
    }
    const key = (changed ? 'new' : 'known') + (pending ? '-pending' : '');
    let map = maps.get(key);
    if (!map) {
      map = document.createElement('canvas');
      const d = min(ratio * 1.24, 2);
      map.width = Math.ceil(width * d);
      map.height = Math.ceil(H * d);
      const g = map.getContext('2d');
      if (!g) return;
      g.scale(d, d);
      g.translate(width * 0.5, 0);
      terrain(g, changed, pending, 1);
      maps.set(key, map);
    }
    ctx.drawImage(map, x - width / 2, 0, width, H);
  }

  function reflection(x: number, sign: 1 | -1, c: string, t: number) {
    if (t <= 0 || t >= 1) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const p = t - i * 0.0065;
      if (p < 0) break;
      const u = 2 * smooth(0, 0.86, p) - 1;
      const px = x + sign * u * side;
      const py = base + side * 0.375 * (1 - abs(u)) + 2;
      const light = sin(pi * p) * (1 - i / 26);
      if (!i) {
        glow(ctx, px, py, side * 0.25, side * 0.15, c, 0.55 * light);
        glow(ctx, px, py, side * 0.094, side * 0.053, c, 0.9 * light);
      }
      dot(ctx, px, py, 1.4, fill('224,255,250', light));
    }
    glow(ctx, x, base - side * 0.08, side * 0.88, side * 0.46, c, 0.24 * pow(sin(pi * t), 2));
    ctx.restore();
  }

  function scanBeam(x: number, c: string, alpha: number) {
    const l = H * 0.788;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = 'lighter';
    const beam = grad(ctx, x, 0, x, l, [
      [0, fill(c, 0)],
      [0.21, fill(c, 0.92)],
      [0.66, '#f0ffff'],
      [1, fill(c, 0)],
    ]);
    ctx.fillStyle = beam;
    ctx.fillRect(x - 0.76, 0, 1.52, l);
    glow(ctx, x, H * 0.43, side * 0.1, H * 0.39, c, 0.55);
    glow(ctx, x, H * 0.43, side * 0.28, H * 0.39, c, 0.21);
    for (let i = 0; i < 17; i++) {
      const u = (i * 7.15 + x / 210) % 1;
      dot(
        ctx,
        x - side * 0.17 * u,
        H * (0.37 + 0.19 * sin(i * 12.4 + x * 0.005)),
        1 - u * 0.55,
        fill(c, 0.9 - u * 0.8)
      );
    }
    ctx.restore();
  }

  return (seconds, same) => {
    const left = W * 0.258,
      right = W * 0.742;
    const exchange = exchangeWeight(seconds),
      showLeft = heightWeight(seconds),
      showRight = heightWeight(seconds, true);
    const sweep = seconds < 3 ? 1 : scanner(seconds);
    if (exchange > 0) {
      ctx.save();
      ctx.globalAlpha = exchange;
      wave(0.32 * fraction(seconds, 1.15, 6.72));
      ctx.restore();
    }
    ridge(left, false, false, showLeft);
    if (showRight <= 0) return;
    const blade = right + side * mix(-1.24, 1.24, sweep);
    if (sweep < 1) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(blade, 0, W - blade, H);
      ctx.clip();
      ridge(right, !same, true, showRight);
      ctx.restore();
    }
    if (sweep > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(W * 0.5, 0, max(0, blade - W * 0.5), H);
      ctx.clip();
      ridge(right, !same, false, showRight);
      ctx.restore();
    }
    const response = fraction(seconds, 14.18, 17.68);
    reflection(left, -1, mint, response);
    reflection(right, 1, same ? mint : red, response);
    if (seconds > 9.8 && seconds < 14.5) {
      const alpha = smooth(9.8, 10.6, seconds) * (1 - smooth(13.76, 14.5, seconds));
      scanBeam(left + (blade - right), mint, alpha);
      scanBeam(blade, same ? mint : red, alpha);
    }
  };
}
