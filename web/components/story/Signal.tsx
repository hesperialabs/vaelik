import { motion, useTransform } from 'motion/react';
import { fraction, type Scrub } from './timeline';

// These diagrams use the same reversible streak, measured along the actual
// curve. The leading and trailing ends enter and leave the path separately.
export function Signal({ progress, from, to, path, reverse, color = '#87ffe7' }: Scrub & {
  from: number; to: number; path: string; reverse?: boolean; color?: string;
}) {
  const head = useTransform(progress, t => fraction(t, from, to));
  const tail = useTransform(progress, t => fraction(t, from + .42, to + .42));
  const length = useTransform(() => head.get() - tail.get());
  const start = useTransform(() => reverse ? 1 - head.get() : tail.get());
  const opacity = useTransform(progress, [from, from + .18, to + .25, to + .42], [0, 1, 1, 0]);
  return <motion.path className="trace-signal" d={path} vectorEffect="non-scaling-stroke"
    strokeWidth="2.4" strokeLinecap="round" stroke={color} style={{ pathLength: length, pathOffset: start, opacity }}/>;
}
