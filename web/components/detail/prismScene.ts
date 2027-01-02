import { mix as lerp, type Surface } from './drawing';
import { clamp, optics, sampling, type Point } from './optics';

export function prismScene({ ctx, width: W, height: H }: Surface, left: number, ys: number[]) {
  const { glow, segment, gradient, outer } = optics(ctx);
  const right = W - left;
  return (t: number) => {
    const { s, pulses } = sampling(t);
    function prism(x: number, y: number, r: number, h: number, strength: number) {
      const a: Point = [x - r * 0.81, y - h * 0.79],
        b: Point = [x + r * 0.43, y - h],
        c: Point = [x + r * 0.85, y - h * 0.82],
        d: Point = [x + r * 0.68, y + h * 0.77],
        e: Point = [x - r * 0.6, y + h],
        f: Point = [x - r * 0.97, y + h * 0.82];
      ctx.save();
      glow(x, y, r * 3.5, h * 1.3, '#47d9ed37');
      glow(x + r * 0.28, y, r * 1.55, h * 1.01, '#3ffae84f');
      const glass = gradient(x - r, y - h * 0.26, x + r, y + h * 0.2, [
        '#5e9fb093',
        '#5386bc5e',
        '#1a538177',
        '#91d6f26e',
        '#3188b56c',
        '#a9fbf69c',
      ]);
      outer([a, b, c, d, e, f], glass, '#98dafe9e', 1);
      outer(
        [a, b, c, [x - r * 0.3, y - h * 0.63]],
        gradient(...a, ...c, ['#c6f4ffac', '#42849fae', '#cdffff93']),
        '#c5f6ff94',
        0.82
      );
      outer(
        [f, e, d, [x + 0.2 * r, y + 0.63 * h]],
        gradient(...f, ...d, ['#597bb5a7', '#8bfafbcf', '#245782a7']),
        '#b9ecf9b0',
        0.9
      );
      outer(
        [a, [x - r * 0.3, y - h * 0.63], e, f],
        gradient(x - r, 0, x, 0, ['#25497e8f', '#a5e2ff41', '#1955765e']),
        '#95d7ff9c',
        0.8
      );
      outer(
        [[x - r * 0.3, y - h * 0.63], c, d, e],
        gradient(x - r * 0.3, y - h, x + r * 0.9, y + h, [
          '#3786b566',
          '#121f4b3d',
          '#52dbed8e',
          '#87ffff12',
          '#90fff345',
        ]),
        '#a4efffb5',
        0.85
      );
      const inside = [a, b, c, d, e, f];
      ctx.save();
      outer(inside, '#afbfff02');
      ctx.clip();
      for (let j = 0; j < 40; j++) {
        const k = j / 40,
          xx = x - r * 0.82 + k * r * 1.74;
        segment(xx, y - h, xx - r * 0.2, y + h, j % 5 === 0 ? '#aff7ff45' : '#afdfff1c', 0.6);
      }
      const lightPos = lerp(-1.38, 1.28, s(0.092, 0.63));
      ctx.fillStyle = gradient(
        x - r * 0.9,
        y + h * lightPos - h * 0.2,
        x + r * 0.52,
        y + h * lightPos + h * 0.12,
        ['#e1ffff00', '#ebffff65', '#7afaff19', '#ffffff00']
      );
      ctx.fillRect(x - r, y - h, r * 2, h * 2);
      ctx.restore();
      segment(...a, ...f, '#b3dfff', 1.1);
      segment(...c, ...d, '#a8fff0', 1.34);
      segment(...a, ...b, '#eefaff', 1.2);
      segment(...d, ...e, '#cefffd', 1.14);
      const beam = strength * 0.93;
      glow(x + 0.32 * r, y, r * 0.51, h * 0.98, '#bbfff9bb', 0.18 + beam * 0.35);
      glow(...b, 18, 9, '#a8ffffc4', 0.64);
      glow(...e, 14, 8, '#5dfff6ad', 0.82);
      ctx.restore();
    }
    // Four independent paths start at the actual row centres. Only light
    // crosses the prism. The destination values are accessible DOM text.
    const finalZoom = s(0.73, 0.81);
    const center = lerp(W * 0.5, W * 0.406, finalZoom),
      mid = H * 0.5;
    const start = left - 7,
      finish = right + 7;
    const r = Math.max(12, Math.min(47, (right - left) * 0.136)) * (1 - 0.38 * finalZoom),
      h = H * 0.414;
    const energy = pulses(0.118, 0.234, 0.49, 0.635);
    const alpha = 1 - finalZoom * 0.79;
    ctx.save();
    ctx.globalAlpha *= alpha;
    const maxDist = Math.max(12, Math.min(center - start, finish - center));
    const bend = (x: number) => Math.exp(-((x - center) * (x - center)) / (0.29 * maxDist * maxDist));
    const spread = Math.max(20, ys[3] - ys[0]);
    glow(center, mid, W * 0.47, H * 0.6, '#23516b5e', 1);
    const lattice = 17;
    for (let i = -7; i <= 7; i++) {
      const dx = i * lattice;
      for (let j = -8; j <= 8; j++) {
        ctx.fillStyle = '#8ebacd33';
        ctx.fillRect(center + dx, mid + j * lattice, 1, 1);
      }
    }
    for (let i = 0; i < 34; i++) {
      const u = i / 33,
        yy = mid + (u - 0.5) * spread * 2.24;
      const kink = Math.sin(u * Math.PI * 5 + t * 6) * 7;
      ctx.beginPath();
      ctx.moveTo(start, yy);
      ctx.bezierCurveTo(
        start + (center - start) * 0.53,
        yy,
        center - (center - start) * 0.52,
        mid + (u - 0.5) * spread * 1.36 + kink,
        center,
        mid + (u - 0.5) * spread * 1.38
      );
      ctx.bezierCurveTo(
        center + (finish - center) * 0.49,
        mid + (u - 0.5) * spread * 1.42 - kink,
        finish - (finish - center) * 0.31,
        yy,
        finish,
        yy
      );
      ctx.strokeStyle = i % 7 ? '#7fb5e413' : '#a0fff236';
      ctx.lineWidth = 0.65;
      ctx.stroke();
    }
    const beams: {
      route: number;
      bright: number;
      x1: number;
      yAt: (x: number, f: number) => number;
      bendY: number;
    }[] = [];
    ys.forEach((yy, j) => {
      const route = clamp((t - 0.098 - j * 0.049) / 0.226);
      const bright = pulses(0.088, 0.131, 0.313, 0.376, t - j * 0.049);
      const x1 = lerp(start, finish, route);
      const yAt = (x: number, f: number) =>
        yy +
        (mid - yy) * bend(x) * 0.43 +
        f * Math.cos((x - center) * 0.026 + j + 0.7 + t * 8) * (0.7 + 0.3 * bend(x));
      const g = gradient(start, 0, finish, 0, ['#9ecaff81', '#80b9ffbd', '#cbf5ff', '#68ffe0', '#8bf4d693']);
      for (let k = -4; k <= 4; k++) {
        const z = k * 1.85;
        ctx.beginPath();
        ctx.moveTo(start, yAt(start, z));
        for (let x = start; x < finish + 3; x += 2.5) ctx.lineTo(x, yAt(x, z));
        ctx.save();
        ctx.globalAlpha *= (k === 0 ? 0.66 : 0.115) * (0.76 + bright * 0.55);
        ctx.strokeStyle = g;
        ctx.lineWidth = k === 0 ? 1.05 : 0.86;
        ctx.stroke();
        ctx.restore();
      }
      const bendY = yAt(center, 0);
      glow(center, bendY, r * 1.4, 9, '#65f7ff9a', 0.47 + 0.53 * bright);
      beams.push({ route, bright, x1, yAt, bendY });
    });
    prism(center, mid, r, h, energy);
    beams.forEach(({ route, bright, x1, yAt, bendY }, j) => {
      const light = route > 0 && route < 1 ? bright : 0.13;
      const x =
        route === 0
          ? start + (center - start) * (0.25 + ((j * 173 + 43) % 83) * 0.007)
          : route === 1
            ? center + (finish - center) * (0.14 + (0.69 * ((j * 17 + 18) % 43)) / 44)
            : x1;
      const y = yAt(x, 0),
        tail = Math.min(x - start, 48);
      if (tail > 1) {
        ctx.save();
        ctx.globalAlpha *= 0.46 + 0.54 * light;
        const g = gradient(x - tail, 0, x, 0, ['#b5fff800', x > center ? '#85fff5' : '#c2deff']);
        ctx.beginPath();
        ctx.moveTo(x - tail, yAt(x - tail, 0));
        for (let z = x - tail; z <= x; z++) ctx.lineTo(z, yAt(z, 0));
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.42;
        ctx.stroke();
        ctx.restore();
      }
      glow(x, y, 19 + light * 12, 8 + light * 3, x > center ? '#68ffd4d5' : '#8fc8ffe5', 0.32 + 0.68 * light);
      glow(x, y, 7, 3, '#e2ffff', 0.84);
      segment(x - 3, y, x + 2, y, '#eeffff', 1.9);
      const flash = Math.max(0, 1 - Math.abs(x - center) / r);
      if (flash > 0.01 && bright > 0.01) {
        glow(center, bendY, 90, 2.3, '#ecffff', flash * 0.95);
        glow(center, bendY, 20, 21, '#bcffffb3', flash);
      }
      if (bright > 0.1) {
        for (let k = 0; k < 10; k++) {
          const px = x - ((k * 41 + t * 157) % 36);
          if (px < start) continue;
          ctx.fillStyle = k % 2 ? '#c3fffa' : '#9dbff8';
          ctx.fillRect(px, yAt(px, 0) + Math.sin(k * 18 + j * 2) * 8 + 0.39, 1.8, 1.5);
        }
      }
    });
    ctx.restore();
  };
}
