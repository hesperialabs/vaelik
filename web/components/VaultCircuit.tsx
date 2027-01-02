'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Signal } from './story/Signal';

const paths = [
  'M-60 178 H2 L22 198 H65 L128 261',
  'M-60 230 H-3 L41 274 H129',
  'M-60 311 H25 L52 284 H138',
  'M-60 353 H14 L71 296 H160',
  'M-60 410 H-4 L36 370 H54 L113 311 H170',
];

export function VaultCircuit() {
  const chip = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: chip, offset: ['start 96%', 'end 4%'] });
  const time = useTransform(scrollYProgress, [0, 1], [0, 10]);
  const glow = useTransform(time, [0, 3.46, 4.92, 5.4, 6.9, 10], [.08, .26, .9, .64, .2, .08]);
  return (
    <div className="vault-traces" ref={chip}>
      <svg viewBox="0 0 560 560" fill="none">
        {[false, true].map(outgoing => (
          <g key={String(outgoing)} transform={outgoing ? 'translate(560 0) scale(-1 1)' : undefined}>
            {paths.map((path, i) => {
              const from = (outgoing ? 4.37 : 1.84) + i * .31;
              return (
                <g key={path}>
                  <path d={path} stroke="#78eaff" strokeOpacity=".26" strokeWidth="1.2"/>
                  <Signal progress={time} from={from} to={from + 2.22} path={path} reverse={outgoing} color={outgoing ? '#6affda' : '#8bd8ff'}/>
                </g>
              );
            })}
          </g>
        ))}
      </svg>
      <motion.i style={{ opacity: glow }}/>
    </div>
  );
}
