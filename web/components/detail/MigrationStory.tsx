'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useTransform } from 'motion/react';
import {
  AlertCircle,
  ArrowRightLeft,
  Check,
  Download,
  Fingerprint,
  Globe,
  Hash,
  KeyRound,
  LockKeyhole,
  Monitor,
  Server,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { translate, url, type Localized } from '@/lib/site';
import { type ExampleHost, importExamples } from '@/lib/imports';
import { fraction, type Scrub, type StoryProps } from '../story/timeline';
import { type Surface, promptPath, promptViewBox, smooth } from './drawing';
import { migrationDuration, transferSteps, useArrivalPlayback, usePhaseIndex } from './arrival';
import { prismScene } from './prismScene';
import { useIllustration } from './useIllustration';

type HostProps = StoryProps & { host: ExampleHost };

function DestinationName() {
  return (
    <div className="transfer-title">
      <Image src="/brand/emblem.svg" width={27} height={27} alt="" unoptimized />
      Vaelik
    </div>
  );
}

function RecordField({
  icon: Icon,
  value,
  progress,
  row,
  copy,
}: Scrub & { icon: LucideIcon; value: string; row: number; copy: boolean }) {
  const arrival = useTransform(progress, (p) => smooth(0.279, 0.336, p - row * 0.049));
  const before = useTransform(arrival, [0, 1], [1, 0]);
  const highlight = useTransform(progress, (p) => {
    const n = p - row * 0.049;
    return smooth(0.068, 0.105, n) * (1 - smooth(0.134, 0.228, n));
  });
  const x = useTransform(highlight, [0, 1], [0, 3]);
  const offset = useTransform(arrival, [0, 1], [-9, 0]);
  return (
    <li>
      <Icon size={17} />
      <motion.b style={copy ? { opacity: arrival, x: offset } : { x }}>
        {row === 1 ? (
          <>
            {value}
            <span>.example.com</span>
          </>
        ) : (
          value
        )}
      </motion.b>
      {copy ? (
        <motion.i className="transfer-line" style={{ opacity: before }} />
      ) : (
        <motion.i className="transfer-pulse" style={{ opacity: highlight }} />
      )}
    </li>
  );
}

function RecordFields({ host, progress, copy = false }: Scrub & { host: ExampleHost; copy?: boolean }) {
  const content = [host.name, host.domain, host.user, '22'];
  return (
    <ul className="transfer-data">
      {[Server, Globe, UserRound, Hash].map((icon, i) => (
        <RecordField key={i} icon={icon} progress={progress} value={content[i]} row={i} copy={copy} />
      ))}
    </ul>
  );
}

function HostCopy({ lang, host, progress }: HostProps) {
  const t = translate(lang);
  const tilt = useTransform(progress, [0.07, 0.14, 0.57, 0.601], [9, 0, 0, -15]);
  const scale = useTransform(progress, [0.07, 0.14, 0.57, 0.601], [0.975, 1, 1, 0.94]);
  const opacity = useTransform(progress, [0.07, 0.14, 0.57, 0.601], [0.91, 1, 1, 0]);
  const preview = useTransform(progress, (p) => 1 - smooth(0.416, 0.445, p));
  const confirmed = useTransform(preview, [0, 1], [1, 0]);
  const warning = host.name !== 'web-1';
  const Icon = warning ? AlertCircle : Check;
  return (
    <motion.div className="transfer-host transfer-copy" style={{ rotateY: tilt, scale, opacity }}>
      <DestinationName />
      <RecordFields host={host} progress={progress} copy />
      <div className="transfer-state">
        <motion.span style={{ opacity: preview }}>
          <Monitor size={16} />
          {t('Vista previa', 'Preview')}
        </motion.span>
        <motion.span style={{ opacity: confirmed }} data-review={warning}>
          <Icon size={16} />
          {host.review}
        </motion.span>
      </div>
    </motion.div>
  );
}

function SetupStep({ icon: Icon, label, progress, i }: Scrub & { icon: LucideIcon; label: string; i: number }) {
  const visible = useTransform(progress, (p) => smooth(0.59 + i * 0.045, 0.626 + i * 0.045, p));
  const y = useTransform(visible, [0, 1], [8, 0]);
  const opacity = useTransform(visible, [0, 1], [0.15, 1]);
  return (
    <motion.li style={{ opacity, y }}>
      <Icon size={19} />
      <span>{label}</span>
    </motion.li>
  );
}

function HostSetup({ host, lang, progress }: HostProps) {
  const t = translate(lang);
  const opacity = useTransform(progress, [0.597, 0.629, 0.734, 0.775], [0, 1, 1, 0]);
  const tilt = useTransform(progress, [0.597, 0.643], [13, 0]);
  const scale = useTransform(progress, [0.597, 0.643, 0.735, 0.779], [0.93, 1, 1, 0.94]);
  const ready = useTransform(progress, [0.695, 0.722], [0, 1]);
  return (
    <motion.div className="transfer-host transfer-proof" style={{ rotateY: tilt, opacity, scale }}>
      <DestinationName />
      <ul className="transfer-steps">
        <SetupStep progress={progress} i={0} icon={Check} label={host.result} />
        <SetupStep progress={progress} i={1} icon={KeyRound} label={t('Clave local añadida', 'Local key added')} />
        <SetupStep
          progress={progress}
          i={2}
          icon={Fingerprint}
          label={t('Huella confirmada', 'Fingerprint verified')}
        />
      </ul>
      <motion.div className="transfer-state" style={{ opacity: ready }}>
        <span>
          <Check size={16} />
          {t('Listo para SSH', 'Ready for SSH')}
        </span>
      </motion.div>
    </motion.div>
  );
}

function Prompt() {
  return (
    <svg viewBox={promptViewBox} className="host-prompt">
      <path fill="currentColor" d={promptPath} />
    </svg>
  );
}

function Terminal({ host, progress }: Scrub & { host: ExampleHost }) {
  const focus = useTransform(progress, (p) => smooth(0.744, 0.814, p));
  const tilt = useTransform(focus, [0, 1], [-13, 0]);
  const scale = useTransform(focus, [0, 1], [0.73, 1]);
  const cmd = useTransform(progress, (p) => 'hostname'.slice(0, Math.floor(fraction(p, 0.807, 0.903) * 8)));
  const reply = useTransform(progress, (p) => smooth(0.923, 0.937, p));
  const caret = useTransform(reply, [0, 1], [1, 0]);
  const next = useTransform(progress, (p) => smooth(0.939, 0.961, p));
  return (
    <motion.div className="transfer-shell" style={{ opacity: focus, scale, rotateY: tilt }}>
      <div className="transfer-chrome">
        <DestinationName />
        <span>SSH</span>
      </div>
      <div className="transfer-console">
        <div>
          {host.user}@{host.name}
        </div>
        <div>
          <Prompt /> <motion.span className="typed-hostname">{cmd}</motion.span>
          <motion.i className="shell-cursor" style={{ opacity: caret }} />
        </div>
        <motion.div className="host-response" style={{ opacity: reply }}>
          {host.name}
        </motion.div>
        <motion.div style={{ opacity: next }}>
          <Prompt /> <i className="shell-cursor" />
        </motion.div>
      </div>
    </motion.div>
  );
}

function TransferScene({ lang, host, progress }: HostProps) {
  const source = useRef<HTMLDivElement>(null);
  const prepare = useCallback((surface: Surface) => {
    const current = source.current!;
    const ys = Array.from(
      current.querySelectorAll('li'),
      (row) => current.offsetTop + row.offsetTop + row.offsetHeight / 2
    );
    return prismScene(surface, current.offsetLeft + current.offsetWidth, ys);
  }, []);
  const canvas = useIllustration(progress, prepare);
  const t = translate(lang);
  const tilt = useTransform(progress, [0.07, 0.14, 0.73, 0.81], [-6, 0, 0, 5]);
  const scale = useTransform(progress, [0.73, 0.81], [1, 0.906]);
  const opacity = useTransform(progress, [0.73, 0.81], [1, 0.84]);
  return (
    <div className="detail-world transfer-world" aria-hidden="true">
      <canvas ref={canvas} className="detail-canvas" />
      <motion.div ref={source} className="transfer-host transfer-source" style={{ opacity, scale, rotateY: tilt }}>
        <div className="transfer-title">
          <Server size={19} />
          Termius
        </div>
        <RecordFields progress={progress} host={host} />
        <div className="transfer-state">
          <span>
            <LockKeyhole size={16} />
            {t('Original intacto', 'Original intact')}
          </span>
        </div>
      </motion.div>
      <HostCopy host={host} lang={lang} progress={progress} />
      <HostSetup host={host} lang={lang} progress={progress} />
      <Terminal host={host} progress={progress} />
    </div>
  );
}

export function MigrationStory({ lang }: Localized) {
  const t = translate(lang);
  const [selected, select] = useState(0);
  const examples = importExamples(lang);
  const host = examples[selected];
  const { progress, replay } = useArrivalPlayback(migrationDuration);
  const index = usePhaseIndex(progress, transferSteps);
  const chapter = transferSteps[index];
  const replied = useTransform(progress, (p) => p >= 0.928);
  const [connected, setConnected] = useState(false);
  useMotionValueEvent(replied, 'change', setConnected);
  useEffect(replay, [replay]);

  function chooseHost(i: number) {
    replay();
    select(i);
  }

  const warning = chapter.id === 'review' && selected !== 0;
  const CaptionIcon = warning ? AlertCircle : chapter.icon;
  const [title, copy] = [
    [
      t('Importar ', 'Import ') + host.name,
      t('Vaelik lee el perfil de ejemplo en tu equipo.', 'Vaelik reads the sample profile on your device.'),
    ],
    [
      t('Se copia el perfil de ', 'Copying the profile for ') + host.name,
      t('Las contraseñas y frases de paso se quedan fuera.', 'Passwords and passphrases stay out of the import.'),
    ],
    [host.title, host.note],
    [
      t('La clave la añades tú', 'Add your key separately'),
      t(
        'Comprueba la huella del servidor antes de conectar.',
        'Verify the server fingerprint before you connect.'
      ),
    ],
    connected
      ? [
          host.name + t(' responde', ' responds'),
          t('El perfil original sigue intacto en Termius.', 'Your original profile is unchanged in Termius.'),
        ]
      : [
          t('Prueba la conexión', 'Test the connection'),
          t(
            'Ejecuta hostname en la sesión SSH para identificar el servidor.',
            'Run hostname in the SSH session to identify the server.'
          ),
        ],
  ][index];

  return (
    <section
      className="detail-story transfer-story"
      id="migration"
      data-kind="migration"
      aria-labelledby="transfer-title"
    >
      <div className="detail-stage transfer-stage" data-phase={chapter.id} data-host={host.name}>
        <div className="detail-heading">
          <div className="tagline">
            <ArrowRightLeft size={16} />
            {t('Desde Termius', 'From Termius')}
          </div>
          <h1 id="transfer-title">
            {t('Mismo host. ', 'Same host. ')}
            <span className="ice">{t('Nueva terminal.', 'New terminal.')}</span>
          </h1>
        </div>
        <div className="sample-hosts" role="group" aria-label={t('Host de ejemplo', 'Sample host')}>
          {examples.map(({ name }, i) => (
            <button key={name} aria-pressed={selected === i} onClick={() => chooseHost(i)}>
              <Server size={16} />
              {name}
            </button>
          ))}
        </div>
        <TransferScene lang={lang} progress={progress} host={host} />
        <div className="detail-caption" data-warning={warning}>
          <CaptionIcon className="caption-icon" size={23} />
          <div role="status" aria-atomic="true">
            <div key={title}>
              <strong>{title}</strong>
              <p>{copy}</p>
            </div>
          </div>
          <a className="button small detail-action" href={url(lang, 'download')}>
            <Download size={16} />
            {t('Descargar gratis', 'Download free')}
          </a>
        </div>
      </div>
    </section>
  );
}
