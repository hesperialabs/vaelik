import { fraction } from '../story/timeline';

export type Context = CanvasRenderingContext2D;
export type Surface = { ctx: Context; width: number; height: number; ratio: number };
export type Paint = (seconds: number, sameKey: boolean) => void;

export const mint = '87,246,209',
  red = '255,127,105',
  blue = '103,193,255',
  silver = '208,235,255';
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function smooth(a: number, b: number, x: number) {
  const f = fraction(x, a, b);
  return f * f * (3 - 2 * f);
}
export const fill = (c: string, a: number) => 'rgba(' + c + ',' + fraction(a, 0, 1) + ')';
export function glow(g: Context, x: number, y: number, rx: number, ry: number, c: string, alpha: number) {
  if (alpha <= 0 || rx < 0.5 || ry < 0.5) return;
  g.save();
  g.translate(x, y);
  g.scale(rx, ry);
  const l = g.createRadialGradient(0, 0, 0, 0, 0, 1);
  l.addColorStop(0, fill(c, alpha));
  l.addColorStop(0.45, fill(c, alpha * 0.41));
  l.addColorStop(1, fill(c, 0));
  g.fillStyle = l;
  g.fillRect(-1, -1, 2, 2);
  g.restore();
}
export function line(g: Context, x: number, y: number, x2: number, y2: number, ink: string, width = 1) {
  g.strokeStyle = ink;
  g.lineWidth = width;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x2, y2);
  g.stroke();
}
export function dot(g: Context, x: number, y: number, s: number, ink: string) {
  g.fillStyle = ink;
  g.beginPath();
  g.arc(x, y, s, 0, 2 * Math.PI);
  g.fill();
}
export function grad(g: Context, x: number, y: number, x2: number, y2: number, colors: [number, string][]) {
  const ink = g.createLinearGradient(x, y, x2, y2);
  colors.forEach(([at, c]) => ink.addColorStop(at, c));
  return ink;
}
export function platePath(g: Context, r: number, h: number) {
  const a = r * 0.108,
    b = h * 0.108;
  g.beginPath();
  g.moveTo(-r + a, -b);
  g.lineTo(-a, -h + b);
  g.quadraticCurveTo(0, -h - b * 0.14, a, -h + b);
  g.lineTo(r - a, -b);
  g.quadraticCurveTo(r + a * 0.09, 0, r - a, b);
  g.lineTo(a, h - b);
  g.quadraticCurveTo(0, h + b * 0.13, -a, h - b);
  g.lineTo(-r + a, b);
  g.quadraticCurveTo(-r - a * 0.09, 0, -r + a, -b);
  g.closePath();
}
// A rounded, extruded diamond. The same machined edge anchors the two diagrams.
export function plate(
  g: Context,
  cy: number,
  r: number,
  h: number,
  d: number,
  c: string,
  lit: number,
  face: 'glass' | 'metal' | 'dark',
  led: boolean
) {
  g.save();
  g.translate(0, cy);
  const edge = grad(g, -r, 0, r, 0, [
    [0, '#344a5b'],
    [0.035, '#526877'],
    [0.085, '#182732'],
    [0.4, '#0a1820'],
    [0.48, '#475c6c'],
    [0.5, '#95a9b2'],
    [0.52, '#314553'],
    [0.57, '#17232c'],
    [0.86, '#07111a'],
    [0.972, '#65818a'],
    [1, '#122435'],
  ]);
  g.save();
  g.translate(0, d);
  platePath(g, r, h);
  g.fillStyle = '#05090d';
  g.fill();
  g.strokeStyle = fill(c, 0.36);
  g.lineWidth = 0.7;
  g.stroke();
  g.restore();
  g.fillStyle =
    face === 'glass'
      ? grad(g, -r, 0, r, 0, [
          [0, fill(c, 0.94)],
          [0.08, fill(c, 0.48)],
          [0.27, fill(c, 0.66)],
          [0.5, '#e0ffff'],
          [0.65, fill(c, 0.6)],
          [0.94, fill(c, 0.37)],
          [1, fill(c, 0.94)],
        ])
      : edge;
  const outer = 0.949 * r;
  g.beginPath();
  g.moveTo(-outer, 0);
  g.lineTo(-outer, d);
  g.lineTo(-r * 0.8, h * 0.18 + d);
  g.lineTo(-r * 0.09, h * 0.91 + d);
  g.quadraticCurveTo(0, h * 1.01 + d, r * 0.09, h * 0.91 + d);
  g.lineTo(r * 0.8, h * 0.18 + d);
  g.lineTo(outer, d);
  g.lineTo(outer, 0);
  g.closePath();
  g.fill();
  if (led) {
    for (const dir of [-1, 1]) {
      for (let k = 0; k < 23; k++) {
        const v = 0.16 + k * 0.029;
        const x = v * r * dir,
          y = (1 - v) * h;
        line(
          g,
          x,
          y + d * 0.29,
          x,
          y + d * 0.74,
          k % 8 === 0 ? fill(c, 0.94) : k % 3 === 1 ? '#4c6172' : '#08131b',
          r / 80
        );
      }
    }
  }
  platePath(g, r, h);
  g.fillStyle =
    face === 'glass'
      ? grad(g, -r, 0, r, h, [
          [0, '#0b3341'],
          [0.47, fill(c, 0.65)],
          [1, '#0c2f39'],
        ])
      : face === 'metal'
        ? grad(g, -r, -h, r, h, [
            [0, '#4a6877'],
            [0.21, '#243642'],
            [0.52, '#0e1a25'],
            [0.73, '#14232c'],
            [1, '#566974'],
          ])
        : grad(g, -r, 0, r, -h, [
            [0, '#11222c'],
            [0.42, '#0a1b25'],
            [1, '#20313c'],
          ]);
  g.fill();
  g.lineWidth = face === 'metal' ? 1.4 : 0.9;
  g.strokeStyle = grad(g, -r, 0, r, 0, [
    [0, fill(silver, 0.67)],
    [0.12, fill(c, lit * 0.45 + 0.11)],
    [0.46, fill(c, lit)],
    [0.5, fill('228,255,253', 0.85)],
    [0.73, fill(c, lit * 0.68 + 0.1)],
    [1, fill(silver, 0.68)],
  ]);
  g.stroke();
  g.restore();
}
// Source paths from public/brand/emblem.svg. The same chevron appears on
// the vault lid, the keycap, and the two interactive terminal prompts.
export const emblemPath =
  'M236 150L212 470L150 520L268 600L512 874L756 600L874 520L812 470L788 150L624 330L636 500L512 716L388 500L400 330Z';
export const promptPath = 'M455.34 329.936L580.42 430L455.34 530.064L455.34 458.349L490.776 430L455.34 401.651Z';
export const promptBox = { x: 455.34, y: 329.936, width: 125.08, height: 200.128 };
export const promptViewBox = Object.values(promptBox).join(' ');

export function emblem(g: Context, x: number, y: number, size: number) {
  const mark = new Path2D(emblemPath);
  const cut = new Path2D(promptPath);
  g.save();
  g.translate(x, y);
  g.scale(size / 1024, (size * 0.72) / 1024);
  g.translate(-512, -512);
  g.fillStyle = grad(g, 160, 200, 798, 750, [
    [0, '#fffef4'],
    [0.53, '#d1e1e8'],
    [1, '#a5b7bd'],
  ]);
  g.fill(mark);
  g.fillStyle = '#4ceacf';
  g.fill(cut);
  g.restore();
}

export function marginMarks({ ctx, width, height }: Surface, t: number) {
  ctx.save();
  const left = Math.max(9, 0.033 * width),
    top = height * 0.091,
    low = height * 0.785;
  for (const x of [left, width - left]) {
    for (let k = 0; k < 19; k++) {
      const y = mix(top, low, k / 18);
      const len = k % 6 === 0 ? 6 : 2;
      line(ctx, x, y, x + (x < width * 0.5 ? len : -len), y, fill(silver, k % 6 === 0 ? 0.44 : 0.16), 0.8);
    }
  }
  for (let i = 0; i < 42; i++) {
    const x = (Math.sin(i * 3551.243) * 0.443 + 0.5) * width,
      y = (Math.cos(i * 61.938) * 0.32 + 0.42) * height;
    dot(ctx, x, y, 0.73, fill(silver, 0.12 + 0.21 * Math.pow(Math.sin(i + 5 * t), 2)));
  }
  ctx.restore();
}
