import { type MotionValue } from 'motion/react';
import { type Localized } from '@/lib/site';

export type Scene = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
// All story components sample a clock in seconds, including when scrolling back.
export type Scrub = { progress: MotionValue<number> };
export type StoryProps = Scrub & Localized;

export const duration = 39;
// The last chapter opens at the decision, not after the simulated approval.
export const approval = { start: 28, prompt: 30.5, preview: 32, tap: 34.6, run: 35.8, result: 37 };
export const keyframes = [0, 6.3, 9.8, 12.56, 16.35, 23.4, 27.85, approval.preview];
export const chaptersAt = (t: number): Scene =>
  t < 2.16 ? 0 : t < 6.92 ? 1 : t < 10.7 ? 2 : t < 14.28 ? 3 : t < 20.16 ? 4 :
    t < connectedAt ? 5 : t < approval.start ? 6 : 7;

export type ApprovalPhase = 'idle' | 'request' | 'permission' | 'approved' | 'running' | 'result' | 'denied';
export const approvalAt = (t: number): ApprovalPhase =>
  t < approval.start ? 'idle' : t < approval.prompt ? 'request' : t < approval.tap ? 'permission' :
    t < approval.run ? 'approved' : t < approval.result ? 'running' : 'result';

export const transferStart = 11.3;
export const transferEnd = 13.94;
export const unlocked = 17.08;
export const arrival = 18.72;
export const tapHost = 19.92;
export const connectedAt = 24.35;

export function fraction(value: number, from: number, to: number) {
  return Math.min(1, Math.max(0, (value - from) / (to - from)));
}
