import type { Platform } from '@/lib/platforms';
import { emblemPath, mix as lerp, promptBox, promptPath, type Surface } from './drawing';
import { optics, sampling, type Palette, type Point } from './optics';

type Matrix = [number, number, number, number, number, number];

// Quarter circles in key space, shared by every bevel of every key.
const faceSamples: number[][] = [];
for (let corner = 0; corner < 4; corner++) {
  const offset = (corner * Math.PI) / 2;
  for (let n = 0; n <= 5; n++) {
    const a = offset + (Math.PI * n) / 10;
    faceSamples.push([corner === 0 || corner === 3 ? 1 : -1, corner < 2 ? 1 : -1, Math.cos(a), Math.sin(a)]);
  }
}
// Project the V key and its switch into the keyboard. The arrow in the
// emblem travels separately so it can land in the real terminal layout.
export function keyboardScene(
  { ctx, width: W, height: H }: Surface,
  system: Platform,
  arrow: SVGSVGElement | null,
  slot: HTMLElement | null
) {
  const mobile = system === 'ios' || system === 'android';
  const { glow, segment, outer, gradient } = optics(ctx);
  const font = getComputedStyle(ctx.canvas).fontFamily;
  const wolf = new Path2D(emblemPath);
  const marks = new Path2D(promptPath);
  // Keep the SVG at its original scale. WebKit rasterizes the filtered
  // shape before transforming it, including on the closest camera shot.
  const { width, height } = promptBox;

  const target: Matrix = slot
    ? [slot.offsetWidth / width, 0, 0, slot.offsetHeight / height, slot.offsetLeft, slot.offsetTop]
    : [1, 0, 0, 1, W / 2, H / 2];
  let parent = slot?.offsetParent as HTMLElement | null;
  while (parent && parent !== ctx.canvas.parentElement) {
    target[4] += parent.offsetLeft + parent.clientLeft;
    target[5] += parent.offsetTop + parent.clientTop;
    parent = parent.offsetParent as HTMLElement | null;
  }
  return (t: number) => {
    if (mobile && t > 0.39) return;
    const { s, pulses } = sampling(t);
    const toApp = mobile ? s(0.068, 0.322) : 0,
      reveal = mobile ? 0 : pulses(0.103, 0.252, 0.483, 0.599),
      down = pulses(0.591, 0.643, 0.65, 0.716),
      dive = s(0.645, 0.803),
      fade = 1 - s(0.716, 0.815);
    // Give the click immediate feedback, even when replaying the same OS.
    const lift = pulses(0, 0.018, 0.021, 0.087);
    const lens = 1 + 0.075 * s(0, 0.22) + 0.12 * down + 0.035 * lift;
    const baseSize = Math.min(H * 0.46, W * (W < 510 ? 0.273 : 0.198));
    const unit = mobile ? lerp(baseSize, H * 0.212, toApp) : baseSize * lens * (1 + 0.14 * reveal + 3.65 * dive);
    const roll = lerp(-0.254 + 0.058 * s(0, 0.5), 0, Math.max(0.86 * reveal, dive, toApp));
    const tilt = lerp(0.882 - 0.09 * s(0, 0.57), 0.04, Math.max(0.62 * reveal, dive, toApp));
    const cs = Math.cos(roll),
      sn = Math.sin(roll),
      ct = Math.cos(tilt),
      st = Math.sin(tilt);
    const x0 = W / 2 - W * (W < 491 ? 0.29 : W < 631 ? 0.26 : 0.234) * reveal;
    const zTop = 0.47 + 0.31 * reveal + 0.062 * s(0, 0.125) - 0.727 * down + 0.061 * lift;
    const approach = s(0.644, 0.717);
    const y0 =
      H * 0.5 +
      unit *
        lerp(
          st * zTop * (1 - s(0.55, 0.633)) * 0.78,
          ((zTop * st + 0.059 * ct) * (7.7 + 5 * dive)) / (7.7 + 5 * dive - zTop * ct),
          approach
        ) -
      H * 0.103 * toApp;
    const perspective = 7.7 + 5 * dive;
    // Y increases towards the viewer. Apply camera roll, elevation and
    // perspective before laying down each face, from the back row forwards.
    function pt(x: number, y: number, z = 0): Point {
      const u = x * cs - y * sn,
        v = x * sn + y * cs,
        k = (unit * perspective) / (perspective - v * st - z * ct);
      return [x0 + k * u, y0 + k * (v * ct - z * st)];
    }
    function rect(x: number, y: number, z: number, w: number, h: number, r: number) {
      return faceSamples.map(([a, b, c, d]) => pt(x + a * (w / 2 - r) + c * r, y + b * (h / 2 - r) + d * r, z));
    }
    function surface(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      colors: string | Palette,
      stroke: string,
      l = 1,
      r = 0.108
    ) {
      const first = pt(x - w * 0.46, y - h * 0.49, z),
        end = pt(x + w * 0.45, y + h * 0.5, z);
      const fill = Array.isArray(colors) ? gradient(...first, ...end, colors) : colors;
      outer(rect(x, y, z, w, h, r), fill, stroke, l);
    }
    function side(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      z2: number,
      w2: number,
      h2: number,
      palette: Palette,
      r = 0.103
    ) {
      const low = rect(x, y, z2, w2, h2, r),
        top = rect(x, y, z, w, h, r);
      const lo = Math.min(...low.map((p) => p[0])),
        hi = Math.max(...low.map((p) => p[0]));
      const g = gradient(lo, 0, hi, 0, palette);
      const hull = low.concat(top).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      function chain(list: Point[]) {
        const out: Point[] = [];
        for (const p of list) {
          while (out.length >= 2) {
            const a = out[out.length - 2],
              b = out[out.length - 1];
            if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
            out.pop();
          }
          out.push(p);
        }
        out.pop();
        return out;
      }
      outer(chain(hull).concat(chain(hull.reverse())), g, null);
    }
    function plane(x: number, y: number, z: number): Matrix {
      const [u, v] = pt(x, y, z),
        [x1, y1] = pt(x + 0.01, y, z),
        [x2, y2] = pt(x, y + 0.01, z);
      return [(x1 - u) * 100, (y1 - v) * 100, (x2 - u) * 100, (y2 - v) * 100, u, v];
    }
    function regular(x: number, y: number, w: number, key: string) {
      const [u, v] = pt(x, y, 0);
      if (u < -unit * 1.3 || u > W + unit * 1.3 || v < -unit * 1.45 || v > H + unit) return;
      const dist = Math.hypot(x, y),
        near = Math.max(0, 1.95 - dist);
      const ray = pulses(0.606, 0.65, 0.673, 0.772, t - 0.026 * (dist - 1));
      const k = 0.77 * near + ray * 1.4;
      surface(x, y, -0.304, w + 0.085, 1.08, '#020509', '#172735', 0.7);
      side(x, y, -0.03, w - 0.096, 0.904, -0.286, w + 0.008, 1.008, [
        '#263643',
        '#172432',
        [0.2, '#090f17'],
        [0.69, '#101a23'],
        [0.865, '#263644'],
        [0.92, '#111c27'],
        '#0c121c',
      ]);
      surface(
        x,
        y,
        -0.035,
        w - 0.072,
        0.928,
        ['#596a77', '#1c2d3b', '#677887', '#202b38', '#3d5161'],
        '#070d13',
        0.7
      );
      surface(
        x,
        y,
        -0.004,
        w - 0.092,
        0.907,
        ['#374758', '#243546', '#1c2c3c', '#14212f', '#2a3a49'],
        '#5a72857c',
        0.6
      );
      surface(
        x,
        y,
        0.001,
        w - 0.132,
        0.867,
        ['#334454', '#233343', '#172636', '#162434', '#223345'],
        '#101b29aa',
        0.8
      );
      ctx.save();
      ctx.transform(...plane(x, y, 0));
      const grad = ctx.createRadialGradient(-0.19, -0.15, 0.02, -0.19, -0.15, 0.56);
      grad.addColorStop(0, '#070c1670');
      grad.addColorStop(1, '#121a2500');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(-(w - 0.14) / 2, -0.43, w - 0.14, 0.86, 0.1);
      ctx.fill();
      if (key) {
        ctx.scale(0.001, 0.001);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '500 ' + (key.length > 1 ? 153 : 225) + 'px ' + font;
        ctx.fillStyle = '#090e18';
        ctx.fillText(key, 0, 10);
        ctx.fillStyle = '#9aafbc';
        ctx.fillText(key, 0, 0);
      }
      ctx.restore();
      if (k > 0.04) {
        ctx.save();
        outer(rect(x, y, -0.02, w - 0.07, 0.94, 0.11), '#00000001');
        ctx.clip();
        glow(x0, H * 0.55, 1.4 * unit, 0.93 * unit, '#27ffdb50', k);
        ctx.restore();
      }
    }
    const first = system === 'mac' ? '⌘' : system === 'win' ? 'win' : 'alt';
    const board = [
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
      ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
      ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'],
      ['', 'Z', 'X', 'C', '', 'B', 'N', 'M', ',', '.'],
      [
        'fn',
        'ctrl',
        system === 'mac' ? '⌥' : 'alt',
        first,
        '',
        first,
        system === 'mac' ? '⌥' : 'alt',
        '←',
        '↓',
        '→',
      ],
    ];
    const pulse = pulses(0.601, 0.65, 0.691, 0.785) + 0.56 * lift;
    const bg = (1 - 0.93 * reveal) * (1 - s(0.64, 0.75));
    const fore = mobile ? 1 - s(0.223, 0.35) : fade;
    if (bg > 0.001 && (!mobile || t < 0.38)) {
      ctx.save();
      ctx.globalAlpha = bg * (mobile ? 1 - s(0.117, 0.369) : 1);
      glow(x0, y0, W * 0.45, H * 0.63, '#2ed1b950', 0.95);
      const keys: { x: number; y: number; key: string; d: number }[] = [];
      board.forEach((row, j) =>
        row.forEach((key, i) => {
          if (j === 3 && i === 4) return;
          const x = (i - 4) * 1.072 + [0.43, 0.29, 0.48, 0, 0][j],
            y = (j - 3) * 1.072;
          keys.push({ x, y, key, d: x * sn + y * cs });
        })
      );
      keys.sort((a, b) => a.d - b.d);
      keys.forEach((k) => regular(k.x, k.y, 1, k.key));
      const [mx, my] = pt(0, 0, -0.22);
      glow(mx, my, unit * 1.8, unit * 1.23, '#26f8cb61', 0.83 + 0.17 * down);
      if (pulse > 0.01) {
        ctx.save();
        ctx.translate(mx, my);
        ctx.scale(1, 0.72);
        const size = unit * (lift > 0 ? 0.5 + 1.72 * s(0, 0.087) : 0.6 + 2.95 * s(0.621, 0.77));
        const wave = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
        wave.addColorStop(0, '#65ffda04');
        wave.addColorStop(0.68, '#71ffdb1c');
        wave.addColorStop(0.882, '#67ffdab3');
        wave.addColorStop(0.897, '#a9ffe97a');
        wave.addColorStop(1, '#5dfff500');
        ctx.globalAlpha *= pulse * 0.76;
        ctx.fillStyle = wave;
        ctx.fillRect(-size, -size, size * 2, size * 2);
        ctx.restore();
      }
      ctx.restore();
    }
    if (fore > 0.002) {
      ctx.save();
      ctx.globalAlpha = fore;
      const [bx, by] = pt(0, 0, -0.25);
      const clear = (1 - 0.92 * reveal) * (1 - dive);
      ctx.save();
      ctx.globalAlpha *= clear;
      surface(0, 0, -0.28, 1.038, 1.038, ['#0a1d24', '#143d3e', '#52cbb5', '#1c5457'], '#60edda94', 1);
      surface(0, 0, -0.26, 0.882, 0.882, '#09161e', '#48d7bc', 1);
      surface(0, 0, -0.23, 0.735, 0.735, ['#226a69', '#53dac5', '#2a8f8c'], '#c9fff7', 1);
      side(0, 0, -0.05, 0.556, 0.556, -0.226, 0.65, 0.65, ['#95fff5', '#3f968f', '#297c78', '#aefff5', '#246461']);
      surface(0, 0, -0.04, 0.57, 0.57, ['#baffff', '#4ecdb7', '#29a396'], '#dbfffa', 1);
      side(0, 0, 0.14, 0.295, 0.295, -0.02, 0.34, 0.34, ['#55fed3', '#196860', '#a8fff3', '#34b89f'], 0.04);
      glow(bx, by, unit * 0.96, unit * 0.53, '#48ffd383');
      ctx.restore();
      const edge = pt(0, 0.48, zTop - 0.22);
      glow(edge[0], edge[1], unit * 1.05, unit * 0.52, '#4bffd15a', 1 - dive);
      const cap = 1.04;
      side(
        0,
        0,
        zTop - 0.164,
        cap,
        cap,
        zTop - 0.255,
        cap + 0.005,
        cap + 0.005,
        [
          '#0f3e41',
          '#2a9d92',
          [0.24, '#297b79'],
          [0.62, '#42ccba'],
          [0.85, '#a7fff4'],
          [0.94, '#226664'],
          '#7ffdda',
        ],
        0.12
      );
      surface(0, 0, zTop - 0.204, cap + 0.005, cap + 0.005, '#82fbe5', '#85ffec', 1.4, 0.117);
      side(
        0,
        0,
        zTop - 0.023,
        cap - 0.081,
        cap - 0.081,
        zTop - 0.176,
        cap,
        cap,
        [
          '#75a9a6',
          [0.06, '#2b6667'],
          [0.17, '#143e42'],
          [0.48, '#1f5a5d'],
          [0.68, '#306970'],
          [0.838, '#679a9e'],
          [0.88, '#5ba9a9'],
          [0.952, '#153e47'],
          '#4c8686',
        ],
        0.117
      );
      const p = pt(-0.45, 0.515, zTop - 0.18),
        q = pt(0.39, 0.515, zTop - 0.18);
      segment(...p, ...q, '#d1fffdd1', 1.04);
      for (let n = 0; n < 30; n++) {
        const u = -0.413 + n * 0.028;
        segment(...pt(u, 0.516, zTop - 0.165), ...pt(u, 0.49, zTop - 0.065), '#89d9c821', 0.62);
      }
      surface(
        0,
        0,
        zTop - 0.035,
        0.982,
        0.982,
        ['#ebfffe', '#70c7c6', '#2d6c71', '#c6fff2', '#41ac99', '#c9fdf8'],
        '#b1ffec90',
        0.95,
        0.115
      );
      surface(
        0,
        0,
        zTop - 0.014,
        0.954,
        0.954,
        ['#5eb4ab', '#245761', '#134247', '#205661', '#6aa9ac'],
        '#b5fffcb0',
        0.8,
        0.112
      );
      surface(
        0,
        0,
        zTop,
        0.928,
        0.928,
        ['#478886', '#1a4b50', '#0b3039', '#103444', '#245e62'],
        '#062c38',
        1,
        0.105
      );
      const projected = plane(0, 0, zTop + 0.005);
      ctx.save();
      ctx.transform(...projected);
      ctx.beginPath();
      ctx.roundRect(-0.452, -0.452, 0.904, 0.904, 0.098);
      ctx.clip();
      glow(-0.12, -0.17, 0.72, 0.65, '#040f20a8', 0.94);
      const gleam = -0.8 + 2.1 * s(0.02, 0.47);
      ctx.fillStyle = gradient(gleam - 0.34, -0.12, gleam + 0.34, 0.08, ['#eefff900', '#e0fffe16', '#e0fffe00']);
      ctx.fillRect(-0.6, -0.6, 1.2, 1.2);
      ctx.scale(0.00086, 0.00086);
      ctx.translate(-512, -499);
      ctx.save();
      ctx.translate(1, 10);
      ctx.fillStyle = '#081a23';
      ctx.fill(wolf);
      ctx.restore();
      ctx.fillStyle = gradient(165, 150, 712, 852, ['#c2e9e3', '#fbfff8', '#dfefee', '#a8d5ce']);
      ctx.fill(wolf);
      ctx.lineWidth = 2.3;
      ctx.strokeStyle = '#ffffffba';
      ctx.stroke(wolf);
      if (mobile) {
        ctx.fillStyle = '#65ffdb';
        ctx.fill(marks);
      }
      ctx.restore();
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = 1 - 0.85 * reveal;
    ctx.fillStyle = gradient(0, 0, 0, H, [
      '#09141eff',
      [0.21, '#09141e38'],
      [0.49, '#06101a00'],
      [0.74, '#07111b30'],
      '#070e16ff',
    ]);
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = gradient(0, 0, W, 0, [
      '#060c12de',
      [0.2, '#060c123c'],
      [0.5, '#060c1200'],
      [0.8, '#060c1230'],
      '#060c12de',
    ]);
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    if (!arrow) return;
    const m = plane(0, 0, zTop + 0.005),
      dx = (promptBox.x - 512) * 0.00086,
      dy = (promptBox.y - 499) * 0.00086;
    const matrix: Matrix = [
      m[0] * 0.00086,
      m[1] * 0.00086,
      m[2] * 0.00086,
      m[3] * 0.00086,
      m[4] + dx * m[0] + dy * m[2],
      m[5] + dx * m[1] + dy * m[3],
    ];

    const large = Math.min(W * 0.124, H * 0.209, 92);
    const center: Matrix = [large / width, 0, 0, large / width, W / 2 - large * 0.5, H / 2 - large * 0.8];
    const detach = s(0.685, 0.809),
      settle = s(0.784, 0.899);
    const final = matrix.map((v, i) => lerp(lerp(v, center[i], detach), target[i], settle));
    final[5] += Math.sin(Math.PI * settle) * H * 0.063;
    arrow.style.transform = 'matrix(' + final.join(',') + ')';
  };
}
