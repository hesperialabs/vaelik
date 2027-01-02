import { motion, useTransform } from 'motion/react';
import { type Scrub, duration } from './timeline';

// Two planes of light rise at different speeds. Fixed coordinates keep the
// server render and the first client frame identical, including on replay.
function Specks({ near }: { near: boolean }) {
  return Array.from({ length: near ? 48 : 110 }, (_, index) => {
    const x = (index * 673 + (near ? 247 : 0)) % 1200;
    const y = (index * index * 53 + index * 41 + (near ? 96 : 11)) % 1000;
    return <circle key={index} cx={x} cy={y} opacity={.25 + index % 7 * .11} r={near ? 1 + index % 3 * .44 : .84}/>;
  });
}

export function AuroraField({ progress }: Scrub) {
  const lift = useTransform(progress, [0, 3.4, 9.5, 12.5, 14.3, 18, 24.4, duration],
    ['0%', '-8%', '-11%', '-17%', '-21%', '-24%', '-31%', '-36%']);
  const drift = useTransform(progress, [0, duration], ['0%', '-12%']);
  const opacity = useTransform(progress, [0, 3, 8.8, 9.4, 11.8, 14, 16.5, 17.4, 20.8, 22.9, 24.45, duration],
    [.25,.33,.46,1,.59,1,.29,.84,.32,.55,1,.35]);
  const glow = useTransform(progress, [1, 6.8, 9.4, 10.75, 14.08, 15.2, 17.13, 19.1, 22.4, 24.55, duration],
    [0,0,.56,.08,.67,0,.56,0,0,.85,0]);
  return (
    <motion.div aria-hidden="true" className="aurora-field" style={{ opacity }}>
      <motion.i style={{ opacity: glow }}/>
      <svg viewBox="0 0 1200 1000" preserveAspectRatio="xMidYMid slice" fill="#befffb">
        <motion.g style={{ y: drift }}><Specks near={false}/></motion.g>
        <motion.g style={{ y: lift }} className="near-stars"><Specks near/></motion.g>
      </svg>
    </motion.div>
  );
}
