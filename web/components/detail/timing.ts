// Both illustrations and their captions use the same 18-second timeline.
import { smooth } from './drawing';

export const detailDuration = 18;
export type DetailKind = 'security' | 'enterprise';

export const identity = {
  host: 0,
  exchange: 1.65,
  fingerprints: 6.15,
  compare: 10.4,
  decision: 14.4,
};
export const shift = {
  start: 0,
  add: 4,
  remove: 8,
  rotate: 9.45,
  publish: 12.5,
  deliver: 15.25,
};
export function dutyClock(seconds: number) {
  const offset = Math.floor(seconds) - shift.remove;
  return offset < 0 ? '07:59:' + String(60 + offset) : '08:00:' + String(offset).padStart(2, '0');
}
export const exchangeWeight = (s: number) => smooth(1.08, 2.13, s) * (1 - smooth(5.04, 6.45, s));
export const heightWeight = (s: number, right = false) =>
  1 - smooth(0.35, 1.89, s) + (right ? smooth(6.02, 8.64, s) : smooth(5.12, 7.48, s));
export const scanner = (s: number) => smooth(10.05, 14.2, s);
export const verdictWeight = (s: number) => 1 - smooth(0.52, 1.28, s) + smooth(13.6, 14.63, s);
