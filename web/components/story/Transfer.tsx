import { motion, useTransform, easeOut } from 'motion/react';
import { Check, LockKeyhole } from 'lucide-react';
import { translate } from '@/lib/site';
import { type StoryProps, type Scrub, fraction, transferEnd, transferStart } from './timeline';

// Equally spaced control points make t match horizontal distance. The lock
// and the individual light trails follow the same Bézier in either direction.
const rays = [[-95, 85], [-118, 92], [-69, 78], [-135, 128], [-50, 51], [-103, 124], [-70, 105]];
function arc(a: number, b: number) {
  return 'M0 0 C146.667 ' + a + ' 293.333 ' + b + ' 440 0';
}

function LightTrail({ progress, index }: Scrub & { index: number }) {
  const [a,b] = rays[index];
  const offset = (index % 3) * 0.12 + (index % 2) * 0.08;
  const d = arc(a,b);
  const line = useTransform(progress, p => fraction(p, transferStart - 0.66 + offset, transferEnd - 0.2 + offset));
  const tail = useTransform(progress, p => fraction(p, transferStart + 0.1 + offset, transferEnd + 0.32 + offset));
  const length = useTransform(() => Math.max(0, line.get() - tail.get()));
  return (
    <>
      <motion.path d={d} stroke={index % 2 ? '#6af7ef' : '#8fffe6'} strokeWidth={index === 0 ? 2 : 1.25}
        opacity={index === 0 ? .8 : .36} style={{ pathLength: line }}/>
      <motion.path d={d} stroke={index % 2 ? '#81d9ff' : '#abffe3'} strokeLinecap="round" strokeWidth={index === 0 ? 4 : 1.8}
        style={{ pathLength: length, pathOffset: tail }}/>
    </>
  );
}

// A handful of short, offset streaks follow the tangent of the moving
// packet. They are drawn as one SVG layer, even on a small phone.
function Wake({ progress }: Scrub) {
  const angle = useTransform(progress, value => {
    const t = fraction(value, transferStart, transferEnd);
    const [a,b] = rays[0];
    const slope = 3 * (a * (1-t) * (1-3*t) + b * t * (2-3*t)) / 440;
    return Math.atan(slope) * 180 / Math.PI;
  });
  const opacity = useTransform(progress, [11.45, 11.93, 13.58, 14.06], [0,1,1,0]);
  const scaleX = useTransform(progress, [11.4, 12.45, 13.84], [.25,1,.7]);
  return (
    <motion.svg className="packet-wake" viewBox="0 0 200 120" style={{ rotate: angle, scaleX, opacity }}>
      {Array.from({ length: 26 }, (_, i) => {
        const x = 8 + (i * 47) % 156;
        const distance = (i % 3 === 0 ? 1 : -1) * (15 + (i * 13) % 41);
        return <line key={i} x1={x} y1={60 + distance} x2={x + 2 + (i * 7) % 21} y2={60 + distance * .95}
          stroke={i % 2 ? '#a1fff3' : '#90ccff'} strokeWidth={1.3 + i % 3} strokeLinecap="round" opacity={.25 + (i % 5) * .16}/>;
      })}
    </motion.svg>
  );
}

export function Transfer({ progress, lang }: StoryProps) {
  const t = translate(lang);
  const opacity = useTransform(progress, [10.62, 11.38, 14.17, 14.65], [0, 1, 1, 0]);
  const travel = useTransform(progress, p => fraction(p, transferStart, transferEnd));
  const left = useTransform(travel, v => v * 100 + '%');
  const top = useTransform(travel, v => {
    const [a,b] = rays[0];
    return (3 * (1 - v) * v * ((1 - v) * a + v * b)) / 120 * 100 + '%';
  });
  const scale = useTransform(progress, [transferStart - 0.32, 12.04, 13.02, transferEnd + 0.24], [.1, 1, 1, .05]);
  const visible = useTransform(progress, [transferStart - 0.32, transferStart, transferEnd - 0.16, transferEnd + 0.1], [0,1,1,0]);
  const ripple = useTransform(progress, [13.57, 13.96, 14.6], [0,1,0]);
  const impact = useTransform(progress, [13.57, 14.64], [.16,1.28], { ease: easeOut });
  const received = useTransform(progress, [transferEnd - .45, transferEnd + .15], [0,1]);
  const rise = useTransform(progress, [transferEnd - .45, transferEnd + .15], ['24%', '0%']);
  return (
    <motion.div style={{ opacity }} className="transfer">
      <svg viewBox="0 0 440 120" fill="none" preserveAspectRatio="none">
        {rays.map((_,i) => <LightTrail progress={progress} key={i} index={i}/>)}
      </svg>
      <motion.div className="path-head" style={{ left, top }}><Wake progress={progress}/></motion.div>
      <motion.i className="packet-impact" style={{ scale: impact, opacity: ripple }}/>
      <motion.div className="cipher-packet" style={{ left, top, scale, opacity: visible }}><LockKeyhole/></motion.div>
      <motion.div className="sync-receipt" style={{ opacity: received, y: rise }}>
        <Check/>{t('Sincronizado', 'Synced')}
      </motion.div>
    </motion.div>
  );
}
