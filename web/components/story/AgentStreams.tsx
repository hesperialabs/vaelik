import { motion, useTransform } from 'motion/react';
import { Signal } from './Signal';
import type { Scrub } from './timeline';

const streams = [
  'M-8 8 H18 C150 8 120 123 258 123 H310',
  'M-8 160 H310',
  'M-8 312 H18 C150 312 120 197 258 197 H310',
];

// The outer lines meet the console when the queries leave and the logs return.
export function AgentStreams({ progress }: Scrub) {
  const intensity = useTransform(progress, [0, 3.4, 8.25, 10.8, 14.1, 15.8, 18], [.38, .87, .76, .32, .38, .78, .38]);
  return (
    <motion.div className="agent-streams" style={{ opacity: intensity }} aria-hidden="true">
      {['left', 'right'].map((side, direction) => (
        <svg viewBox="0 0 300 320" fill="none" preserveAspectRatio="none" key={side}>
          {streams.map((path, i) => {
            const start = i * .42 + direction * .61;
            return (
              <g key={path}>
                <path d={path} stroke="#77ffea" opacity=".36" vectorEffect="non-scaling-stroke"/>
                <path d={path} stroke="#77dcff" opacity=".21" strokeDasharray="3 6" transform="translate(0 8)" vectorEffect="non-scaling-stroke"/>
                <Signal path={path} progress={progress} from={.7 + start} to={3.83 + start} reverse={!!direction}/>
                <Signal path={path} progress={progress} from={6 + start} to={8.65 + start} color="#71c9ff" reverse={!direction}/>
                <Signal path={path} progress={progress} from={13.45 + start} to={16.1 + start} reverse={!direction}/>
              </g>
            );
          })}
        </svg>
      ))}
    </motion.div>
  );
}
