'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, LockKeyhole, RotateCcw, Server } from 'lucide-react';
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useTransform } from 'motion/react';
import { type Localized, translate } from '@/lib/site';
import { platforms } from '@/lib/platforms';
import { hosts } from './Hosts';
import type { Scrub } from './story/timeline';

const spread = 2.02;
const stagger = .32;
const travel = 1.17;
const complete = spread + travel + (platforms.length - 2) * stagger;
const length = complete + .66;
const received = (t: number) => t < .4 ? 0 : 1 + Math.max(0, Math.min(platforms.length - 1, 1 + Math.floor((t - spread - travel) / stagger)));

function Satellite({ progress, source, index, children, label, onSelect }: Scrub & {
  source: number; index: number; children: ReactNode; label: string; onSelect: () => void;
}) {
  const origin = source === index;
  // Send the encrypted update to the vault, then out to the other four devices.
  const order = (index - source + platforms.length) % platforms.length;
  const start = origin ? .49 : spread + (order - 1) * stagger;
  const end = start + travel;
  const arrival = origin ? .4 : end;
  const position = useTransform(progress, [start, end], origin ? ['82%', '24%'] : ['24%', '82%']);
  const trail = useTransform(progress, [start, start + .16, end - .13, end], [0, 1, 1, 0]);
  const pulse = useTransform(progress, [arrival - .38, arrival, arrival + .57], [0, 1, .18]);
  const checked = useTransform(progress, [arrival - .07, arrival + .22], [0, 1]);
  const raise = useTransform(progress, [arrival - .38, arrival, arrival + .52], [1, 1.105, 1]);
  const tick = useTransform(progress, [arrival - .04, arrival + .23, arrival + .42], [.4, 1.13, 1]);
  return (
    <div className={'satellite ' + platforms[index].id} data-origin={origin}>
      <div className="sync-rail" aria-hidden="true">
        <motion.i style={{ opacity: pulse }}/>
        <motion.div className="sync-packet" style={{ left: position, opacity: trail }}/>
      </div>
      <button type="button" title={label} aria-label={label} aria-pressed={origin} onClick={onSelect}>
        <motion.span className="device-tile" style={{ scale: raise }}>
          <motion.i style={{ opacity: pulse }}/>
          {children}
        </motion.span>
        <motion.span aria-hidden="true" className="sync-check" style={{ opacity: checked, scale: tick }}><Check/></motion.span>
      </button>
    </div>
  );
}

function Wave({ progress, start }: Scrub & { start: number }) {
  const scale = useTransform(progress, [start, start + 2.16], [.19, 1.18]);
  const opacity = useTransform(progress, [start, start + .37, start + 1.49, start + 2.16], [0, .75, .24, 0]);
  return <motion.i aria-hidden="true" className="sync-wave" style={{ scale, opacity }}/>;
}

export function VaultOrbit({ lang, icons }: Localized & { icons: ReactNode[] }) {
  const t = translate(lang);
  const orbit = useRef<HTMLDivElement>(null);
  const visible = useInView(orbit, { amount: .62, once: true });
  const [{ source, run }, setRun] = useState({ source: 0, run: 0 });
  const progress = useMotionValue(0);
  const [count, setCount] = useState(0);
  const delivered = useTransform(progress, received);
  useMotionValueEvent(delivered, 'change', setCount);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    function play() {
      progress.stop();
      progress.set(media.matches ? length : 0);
      if (!media.matches && (visible || run)) animate(progress, length, { duration: length, ease: 'linear' });
    }
    play();
    media.addEventListener('change', play);
    return () => {
      progress.stop();
      media.removeEventListener('change', play);
    };
  }, [progress, run, visible]);

  const scale = useTransform(progress, [1.32, 1.68, 2.05, 2.63], [1, .93, 1.13, 1]);
  const glow = useTransform(progress, [0, 1.26, 1.7, 2.23, 3.7, length], [0, .2, 1, .92, .48, .13]);
  const done = count === platforms.length;
  const current = platforms[source].name;
  const action = (index: number) => setRun(prev => ({ source: index, run: prev.run + 1 }));
  return (
    <div className="sync-demo">
      <div className="orbit" ref={orbit} role="group" aria-label={t('Elige el dispositivo de origen', 'Choose a source device')}>
        <div className="orbit-grid"/>
        <Wave progress={progress} start={1.62}/><Wave progress={progress} start={2.12}/>
        <motion.div className="center-node" style={{ scale }}>
          <motion.i style={{ opacity: glow }}/>
          <Image width={82} height={82} src="/brand/emblem.svg" alt="" unoptimized/>
        </motion.div>
        {platforms.map(({ id, name }, index) => (
          <Satellite key={id} index={index} source={source} progress={progress} onSelect={() => action(index)}
            label={t('Sincronizar desde ', 'Sync from ') + name}>{icons[index]}</Satellite>
        ))}
      </div>
      <div className="sync-status" data-complete={done}>
        <span aria-hidden="true">{done ? <LockKeyhole size={15}/> : <Server size={15}/>}{hosts[0].name}</span>
        <span role="status">{done ? t('Sincronizado', 'Synced') : t('Desde ', 'From ')}{!done && current}
          <span className="sr-only">{done && t(' desde ', ' from ') + current}</span></span>
        <span className="sync-count">{count}/{platforms.length}</span>
        <button onClick={() => action(source)} aria-label={t('Repetir sincronización', 'Replay sync')}><RotateCcw size={15}/></button>
      </div>
    </div>
  );
}
