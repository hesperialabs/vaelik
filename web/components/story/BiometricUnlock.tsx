import Image from 'next/image';
import { motion, useTransform, easeOut } from 'motion/react';
import { translate } from '@/lib/site';
import { fraction, transferEnd, unlocked, type Scrub, type StoryProps } from './timeline';

// The fingerprint is a fixed illustration. The sweep uncovers the same paths
// in a second colour, leaving a complete print when the reader confirms.
const ridges = [
  'M29 28C41 16 60 17 72 28',
  'M17 56C17 39 32 25 50 25C68 25 83 39 83 57',
  'M15 70C24 63 19 53 27 42C32 35 40 31 50 31C64 31 76 42 76 56C76 64 78 70 81 72',
  'M22 75C33 65 26 55 33 46C38 39 45 37 50 37C61 37 70 45 70 56C70 70 73 74 77 78',
  'M28 79C33 72 36 66 36 57C36 49 42 43 50 43C58 43 64 49 64 57C64 70 66 77 70 82',
  'M34 83C41 75 42 63 42 57C42 52 46 49 50 49C54 49 58 52 58 57C58 68 59 79 63 85',
  'M41 85C47 76 48 64 48 57Q50 53 52 57C52 72 53 78 56 87',
  'M48 87L50 80',
].join(' ');

export function BiometricField({ progress }: Scrub) {
  const opacity = useTransform(progress, [transferEnd, 15.5, 16.8, 17.16, 19.6, 21.2], [0,.69,.69,1,.4,0]);
  const rotate = useTransform(progress, [transferEnd, 21.2], [-35, 42]);
  const scale = useTransform(progress, [transferEnd, 15.8, 16.97, 17.63, 21.2], [.5, .94, .92, 1, 1.15], { ease: easeOut });
  const pulse = useTransform(progress, [16.85, 17.2, 18.4], [0,1,0]);
  const spread = useTransform(progress, [16.85, 18.4], [.16,1.06], { ease: easeOut });
  return (
    <motion.div className="biometric-field" style={{ opacity }}>
      <motion.i style={{ opacity: pulse, scale: spread }}/>
      <motion.svg viewBox="0 0 640 640" fill="none" stroke="currentColor" style={{ rotate, scale }}>
        <circle cx="320" cy="320" r="204" opacity=".32"/>
        <circle cx="320" cy="320" r="216" opacity=".48" strokeDasharray="1 6.54" strokeWidth="5"/>
        <circle cx="320" cy="320" r="255" opacity=".32" strokeDasharray="238 18 23 62"/>
        <circle cx="320" cy="320" r="259" opacity=".7" strokeDasharray="1 55 3 26"/>
        <circle cx="320" cy="320" r="300" opacity=".18"/>
        {Array.from({ length: 50 }, (_, index) => (
          <g key={index} transform={'rotate(' + (index * 137.5) + ' 320 320)'} opacity={.27 + .17 * (index % 5)}>
            <circle cx="320" cy={index % 3 === 0 ? 65 : 20 + (index * 23) % 150} r={index % 6 ? 1 : 2.7} fill="currentColor"/>
          </g>
        ))}
      </motion.svg>
    </motion.div>
  );
}

export function BiometricUnlock({ progress, lang }: StoryProps) {
  const t = translate(lang);
  const opacity = useTransform(progress, [13.85, 13.94, 18.43, 18.5], [0,1,1,0]);
  const radius = useTransform(progress, [transferEnd, 14.68, 17.93, 18.43], [0,105,105,0], { ease: easeOut });
  const reveal = useTransform(radius, value => 'circle(' + value + '% at 18% 45%)');
  const scan = useTransform(progress, value => fraction(value, 15.08, unlocked));
  const clipPath = useTransform(scan, v => 'inset(0 0 ' + (1 - v) * 100 + '% 0)');
  const top = useTransform(scan, v => v * 100 + '%');
  const line = useTransform(progress, [15.08, 15.39, 16.74, unlocked], [0,1,1,0]);
  const ring = useTransform(progress, [14.45, unlocked], [0,1]);
  const print = useTransform(progress, [16.96, 17.27], [1,0]);
  const check = useTransform(progress, [17.09, 17.51], [0,1], { ease: easeOut });
  const label = useTransform(progress, p => p < unlocked ? t('Desbloquear bóveda', 'Unlock vault') : t('Bóveda abierta', 'Vault unlocked'));
  return (
    <motion.div className="bio-screen" style={{ opacity, clipPath: reveal }}>
      <div className="bio-brand"><Image src="/brand/emblem.svg" alt="" width={30} height={30} unoptimized/>Vaelik</div>
      <div className="bio-reader">
        <svg className="bio-orbit" viewBox="0 0 110 110" fill="none" stroke="currentColor">
          <circle cx="55" cy="55" r="49" opacity=".18"/>
          <circle cx="55" cy="55" r="54" opacity=".45" strokeDasharray="1 3.24" strokeWidth="2"/>
          <motion.circle cx="55" cy="55" r="49" strokeWidth="2" strokeLinecap="round" style={{ pathLength: ring }}/>
          <motion.path d="m32 54 16 16 30-31" strokeLinecap="round" strokeLinejoin="round" strokeWidth="6" style={{ pathLength: check }}/>
        </svg>
        <motion.div className="bio-print" style={{ opacity: print }}>
          <svg viewBox="0 0 100 100"><path d={ridges} opacity=".25"/></svg>
          <motion.svg className="read-print" viewBox="0 0 100 100" style={{ clipPath }}><path d={ridges}/></motion.svg>
          <motion.i style={{ top, opacity: line }}/>
        </motion.div>
      </div>
      <motion.strong>{label}</motion.strong>
      <div className="bio-fallback">{t('Usar contraseña', 'Use password')}</div>
    </motion.div>
  );
}
