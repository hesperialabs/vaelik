import { motion, useTransform } from 'motion/react';
import { type Scrub, fraction } from './timeline';

type TypingProps = Scrub & {
  value: string;
  from: number;
  to: number;
  until: number;
};

export function Typing({ progress, from, to, until, value }: TypingProps) {
  // Motion writes just the currently visible characters. There is no timer
  // still typing after the visitor pauses or scrolls in reverse.
  const text = useTransform(progress, p => value.slice(0, Math.floor(fraction(p, from, to) * value.length)));
  const opacity = useTransform(progress, [from - .16, from, until - .06, until], [0, 1, 1, 0]);
  return <span className="story-typing"><motion.span>{text}</motion.span><motion.i style={{ opacity }}/></span>;
}

export function Press({ progress, at }: Scrub & { at: number }) {
  const scale = useTransform(progress, [at - .24, at + .44], [.18, 1.45]);
  const opacity = useTransform(progress, [at - .24, at, at + .44], [0, 1, 0]);
  return <motion.i className="press-wave" style={{ scale, opacity }}/>;
}
