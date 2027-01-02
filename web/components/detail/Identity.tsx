import Image from 'next/image';
import { Server } from 'lucide-react';
import { motion, useTransform } from 'motion/react';
import { translate } from '@/lib/site';
import { hosts } from '../Hosts';
import { type StoryProps } from '../story/timeline';
import { exchangeWeight, heightWeight, verdictWeight } from './timing';

const remembered = 'p8Ks9…vF4';
const received = 'n3Tq7…gCU';

export function Identity({ progress, lang, sameKey, phase }: StoryProps & { sameKey: boolean; phase: string }) {
  const t = translate(lang);
  const nodes = useTransform(progress, exchangeWeight);
  const scale = useTransform(nodes, [0, 1], [0.72, 1]);
  const left = useTransform(progress, (s) => heightWeight(s));
  const right = useTransform(progress, (s) => heightWeight(s, true));
  const verdict = useTransform(progress, verdictWeight);
  const check = useTransform(verdict, [0, 0.85, 1], [0.65, 1.15, 1]);
  const verifying = phase === 'exchange';
  return (
    <>
      <motion.div className="identity-exchange" style={{ opacity: nodes }} aria-hidden={!verifying}>
        <motion.div className="ssh-peer" style={{ scale }}>
          <div>
            <Image src="/brand/emblem.svg" alt="" width={80} height={80} unoptimized />
          </div>
          Vaelik
        </motion.div>
        <motion.div className="ssh-peer" style={{ scale }}>
          <div>
            <Server />
          </div>
          {hosts[0].name}
        </motion.div>
        <span>ML-KEM-768</span>
        <span>X25519</span>
      </motion.div>
      <div className="identity-keys" data-match={sameKey} aria-hidden={verifying}>
        <motion.div className="key-map" style={{ opacity: left }}>
          {t('Huella guardada', 'Saved fingerprint')}
          <code>
            <span>SHA256:</span>
            {remembered}
          </code>
        </motion.div>
        <motion.div className="map-comparison" style={{ opacity: verdict }} aria-hidden="true">
          <motion.span style={{ scale: check }}>{sameKey ? '=' : '≠'}</motion.span>
        </motion.div>
        <motion.div className="key-map received-map" style={{ opacity: right }}>
          {t('Huella recibida', 'Received fingerprint')}
          <code>
            <span>SHA256:</span>
            {sameKey ? remembered : received}
          </code>
        </motion.div>
      </div>
    </>
  );
}
