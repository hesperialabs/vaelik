import { motion, useTransform, easeOut } from 'motion/react';
import { Check, Fingerprint, KeyRound, ShieldCheck } from 'lucide-react';
import { translate } from '@/lib/site';
import { hosts } from '../Hosts';
import { fraction, type Scrub, type StoryProps } from './timeline';

function Strand({ progress, index }: Scrub & { index: number }) {
  const angle = index % 2 ? 1 : -1;
  const height = 48 + Math.floor(index / 2) * 7;
  const y = 90 + angle * 54;
  const d = 'M0 ' + y + ' C85 ' + (90 + angle * height) + ' 103 ' + (90 - angle * height) +
    ' 180 90 S265 ' + (90 - angle * height * .63) + ' 312 90';
  const delay = (index % 2) * .2 + index * .04;
  const line = useTransform(progress, value => fraction(value - delay, 20.48, 22.49));
  const tail = useTransform(progress, value => fraction(value - delay, 21.14, 23.26));
  const length = useTransform(() => line.get() - tail.get());
  return (
    <g stroke={angle === 1 ? '#71ffd8' : '#84bcff'}>
      <path d={d} opacity=".15"/>
      <motion.path d={d} opacity={index < 2 ? .84 : .4} strokeWidth={index < 2 ? 2.6 : 1.2} style={{ pathLength: line }}/>
      <motion.path d={d} strokeLinecap="round" strokeWidth={index < 2 ? 5.5 : 2} style={{ pathLength: length, pathOffset: tail }}/>
    </g>
  );
}

export function Handshake({ progress, lang }: StoryProps) {
  const t = translate(lang);
  const opacity = useTransform(progress, [20.04, 20.74, 24.06, 24.61], [0,1,1,0]);
  const y = useTransform(progress, [20.04, 20.84, 24.06, 24.61], ['15%', '0%', '0%', '-12%'], { ease: easeOut });
  const scale = useTransform(progress, [20.04, 20.82, 24.06, 24.61], [.78,1,1,.88], { ease: easeOut });
  const seal = useTransform(progress, [22.28, 22.77, 23.06], [.68,1.12,1]);
  const lit = useTransform(progress, [22.24, 22.7], [.27,1]);
  const verified = useTransform(progress, [22.85, 23.21], [0,1]);
  const progressBar = useTransform(progress, [20.62, 23.1], [0,1]);
  return (
    <motion.div className="pq-card" style={{ opacity, scale, y }}>
      <div className="pq-title"><KeyRound/>{t('Intercambio híbrido', 'Hybrid key exchange')} <code>{hosts[0].name}</code></div>
      <div className="pq-mix">
        <div className="pq-source">X25519</div>
        <div className="pq-source">ML-KEM-768</div>
        <svg viewBox="0 0 312 180" preserveAspectRatio="none" fill="none">
          {Array.from({ length: 10 }, (_, index) => <Strand progress={progress} key={index} index={index}/>)}
        </svg>
        <motion.div className="pq-shield" style={{ opacity: lit, scale: seal }}><ShieldCheck/></motion.div>
      </div>
      <div className="pq-meter"><motion.i style={{ scaleX: progressBar }}/></div>
      <div className="pq-proof"><Fingerprint/>{t('Huella guardada', 'Saved host fingerprint')}
        <motion.span style={{ opacity: verified }}><Check/>{t('Coincide', 'Match')}</motion.span>
      </div>
    </motion.div>
  );
}
