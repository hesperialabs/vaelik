import Image from 'next/image';
import { motion, useTransform } from 'motion/react';
import { type Scrub } from './timeline';
import { Signal } from './Signal';

export function AgentBridge({ progress }: Scrub) {
  const scale = useTransform(progress, [3, 4.1, 4.8, 8, 8.6, 9.3], [.7, 1.1, 1, 1, 1.09, 1]);
  const glow = useTransform(progress, [3, 4, 6.7, 8.6, 10.1, 15], [.2, 1, .3, 1, .35, .5]);
  const isolate = useTransform(progress, [8, 9.1], [0, 1]);
  return (
    <div className="agent-bridge">
      <svg viewBox="0 0 200 180" fill="none" preserveAspectRatio="none">
        {[30,90,150].map((y, i) => {
          const path = 'M0 90 C116 90 70 ' + y + ' 153 ' + y + ' H200';
          return (
            <g key={y}>
              <path d={path} stroke="#64cfcf" strokeOpacity=".48" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>
              {i === 2 && <motion.path d={path} stroke="#ff8a79" strokeWidth="1.5" vectorEffect="non-scaling-stroke" style={{ opacity: isolate }}/>}
              <Signal path={path} progress={progress} from={3.55 + i * .31} to={5.08 + i * .31}/>
              <Signal path={path} progress={progress} from={6.18 + i * .45} to={7.62 + i * .45} color={i === 2 ? '#ff907c' : '#6fddff'} reverse/>
              {i === 2 && <Signal path={path} progress={progress} from={14.52} to={16.4} color="#ff907c"/>}
            </g>
          );
        })}
      </svg>
      <motion.div className="bridge-node" style={{ scale }}>
        <motion.i style={{ opacity: glow }}/>
        <Image src="/brand/emblem.svg" alt="" unoptimized width={54} height={54}/>
        <span>Vaelik</span>
      </motion.div>
    </div>
  );
}
