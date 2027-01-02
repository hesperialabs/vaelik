import { useCallback, useRef } from 'react';
import { motion, useTransform } from 'motion/react';
import Image from 'next/image';
import { ArrowRight, Check, MonitorCheck, MonitorSmartphone, SquareTerminal } from 'lucide-react';
import { translate, url } from '@/lib/site';
import { type Platform, packages } from '@/lib/platforms';
import type { StoryProps } from '../story/timeline';
import { promptBox, promptPath, promptViewBox, smooth, type Surface } from './drawing';
import { keyboardScene } from './keyboardScene';
import { useIllustration } from './useIllustration';

type DesktopPackage = (typeof packages)[keyof typeof packages];
type Device = { system: Platform; pkg?: DesktopPackage };

function Logo() {
  return <Image unoptimized src="/brand/emblem.svg" alt="" width={26} height={26} />;
}

// The two matching patterns illustrate the check using this release's
// published value. A webpage cannot inspect the user's downloaded file.
function Checksum({ lang, progress, pkg }: StoryProps & { pkg: DesktopPackage }) {
  const t = translate(lang);
  const visible = useTransform(progress, (p) => smooth(0.147, 0.25, p) * (1 - smooth(0.475, 0.568, p)));
  // Hold the comparison for a full beat after the last column lights up.
  const sweep = useTransform(progress, (p) => smooth(0.237, 0.39, p));
  const x = useTransform(visible, [0, 1], [34, 0]);
  const scale = useTransform(visible, [0, 1], [0.95, 1]);
  const left = useTransform(sweep, [0, 1], ['0%', '100%']);
  const clipPath = useTransform(sweep, [0, 1], ['inset(0 100% 0 0)', 'inset(0 0% 0 0)']);
  const laser = useTransform(sweep, [0, 0.05, 0.96, 1], [0, 1, 1, 0]);
  const match = useTransform(sweep, [0.94, 1], [0, 1]);
  const { digest } = pkg;
  const pattern = [...digest].map((c, i) => <i key={i} style={{ height: 26 + parseInt(c, 16) * 4.9 + '%' }} />);
  return (
    <motion.div className="key-check" style={{ opacity: visible, x, scale }} aria-hidden="true">
      <div className="key-check-heading">
        <strong>SHA-256</strong>
        <span>{t('Ejemplo', 'Example')}</span>
      </div>
      <div className="key-check-lines">
        {[t('Publicado', 'Published'), t('Archivo local', 'Local file')].map((label) => (
          <div className="check-row" key={label}>
            <span>
              {label}
              <code>
                {digest.slice(0, 6)}…{digest.slice(-6)}
              </code>
            </span>
            <div className="check-wave">
              <div>{pattern}</div>
              <motion.div style={{ clipPath }}>{pattern}</motion.div>
            </div>
          </div>
        ))}
        <motion.i className="check-beam" style={{ left, opacity: laser }} />
      </div>
      <motion.div className="check-confirm" style={{ opacity: match }}>
        <Check size={16} />
        {t('Las sumas coinciden', 'Checksums match')}
      </motion.div>
    </motion.div>
  );
}

function PhoneSetup({ lang, progress, system }: StoryProps & Device) {
  const t = translate(lang);
  const arrival = useTransform(progress, (p) => smooth(0.19, 0.34, p));
  const scale = useTransform(arrival, [0, 1], [0.74, 1]);
  const linking = useTransform(progress, (p) => smooth(0.428, 0.584, p) * (1 - smooth(0.82, 0.943, p)));
  const x = useTransform(linking, [0, 1], ['0cqw', '-22cqw']);
  const angle = useTransform(progress, [0.19, 0.36, 0.46, 0.56, 0.82, 0.96], [26, 0, 0, -10, -10, 0]);
  const store = useTransform(progress, [0.375, 0.423], [1, 0]);
  const sync = useTransform(progress, [0.38, 0.43, 0.716, 0.767], [0, 1, 1, 0]);
  const approved = useTransform(progress, [0.714, 0.768], [0, 1]);
  const trustX = useTransform(linking, [0, 1], [30, 0]);
  const transmit = useTransform(progress, [0.562, 0.74], ['100%', '-100%']);
  const before = useTransform(approved, [0, 1], [1, 0]);
  const complete = useTransform(progress, (p) => smooth(0.784, 0.893, p));
  return (
    <div className="setup-scene" aria-hidden="true">
      <motion.div className="setup-lines" style={{ opacity: linking }}>
        <motion.i style={{ x: transmit }} />
      </motion.div>
      <motion.div className="setup-phone" style={{ opacity: arrival, scale, x, rotateY: angle }}>
        <div className="setup-glass">
          <div className="setup-logo">
            <Logo />
          </div>
          <strong>Vaelik</strong>
          <span className="setup-state">
            <motion.span style={{ opacity: store }}>{system === 'ios' ? 'App Store' : 'Google Play'}</motion.span>
            <motion.span style={{ opacity: sync }}>Sync</motion.span>
            <motion.span style={{ opacity: approved }}>
              <Check size={14} />
              {t('Autorizado', 'Approved')}
            </motion.span>
          </span>
          <motion.div className="setup-success" style={{ opacity: complete }}>
            {t('Bóveda sincronizada', 'Vault synced')}
          </motion.div>
        </div>
      </motion.div>
      <motion.div className="setup-trust" style={{ opacity: linking, x: trustX }}>
        <div className="setup-state">
          <motion.span style={{ opacity: before }}>
            <MonitorSmartphone />
          </motion.span>
          <motion.span style={{ opacity: approved }}>
            <MonitorCheck />
          </motion.span>
        </div>
        <strong>{t('Dispositivo de confianza', 'Trusted device')}</strong>
        <div className="setup-state">
          <motion.span style={{ opacity: before }}>{t('Autorizar móvil', 'Approve phone')}</motion.span>
          <motion.span style={{ opacity: approved }}>{t('Autorizado', 'Approved')}</motion.span>
        </div>
      </motion.div>
    </div>
  );
}

export function InstallScene({ lang, system, progress, pkg, active }: StoryProps & Device & { active: boolean }) {
  const t = translate(lang);
  const arrow = useRef<SVGSVGElement>(null);
  const slot = useRef<HTMLSpanElement>(null);
  const prepare = useCallback(
    (surface: Surface) => keyboardScene(surface, system, arrow.current, slot.current),
    [system]
  );
  const canvas = useIllustration(progress, prepare);
  const open = useTransform(progress, (p) => smooth(0.764, 0.855, p));
  const scale = useTransform(open, [0, 1], [0.845, 1]);
  const prompt = useTransform(progress, (p) => smooth(0.813, 0.883, p));
  const tools = useTransform(progress, (p) => smooth(0.879, 0.932, p));
  return (
    <div className="detail-world launch-world" data-os={system}>
      <canvas className="detail-canvas keyboard-canvas" ref={canvas} aria-hidden="true" />
      {pkg ? (
        <>
          <Checksum lang={lang} progress={progress} pkg={pkg} />
          <svg
            className="flying-prompt"
            width={promptBox.width}
            height={promptBox.height}
            viewBox={promptViewBox}
            preserveAspectRatio="none"
            ref={arrow}
            aria-hidden="true"
          >
            <path fill="currentColor" d={promptPath} />
          </svg>
          <motion.div className="first-shell" inert={!active} style={{ opacity: open, scale }}>
            <div className="shell-chrome" aria-hidden="true">
              <i />
              <i />
              <i />
              <span>
                <Logo /> Vaelik
              </span>
            </div>
            <div className="shell-first-line" aria-hidden="true">
              <motion.span style={{ opacity: tools }}>
                <SquareTerminal size={18} />
                {pkg.name} · {t('Sesión local', 'Local session')}
              </motion.span>
              <motion.div style={{ opacity: prompt }}>
                <span>local</span>
                <b>~</b>
                <span className="prompt-slot" ref={slot} />
                <motion.i className="shell-cursor" style={{ opacity: tools }} />
              </motion.div>
            </div>
            <motion.div className="shell-actions" style={{ opacity: tools }}>
              <span>{t('Terminal local', 'Local terminal')}</span>
              <a className="link" href={url(lang, 'migration')}>
                {t('Importar desde Termius', 'Import from Termius')}
                <ArrowRight size={16} />
              </a>
            </motion.div>
          </motion.div>
        </>
      ) : (
        <PhoneSetup lang={lang} progress={progress} system={system} />
      )}
    </div>
  );
}
