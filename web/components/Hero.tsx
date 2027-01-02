'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useMotionValueEvent, useTransform } from 'motion/react';
import { ArrowDown, ArrowUp, Bot, Download, Fingerprint, LockKeyhole, Monitor, Pause, Play, RefreshCw, RotateCcw, ShieldCheck, Smartphone } from 'lucide-react';
import { AuroraField } from './story/AuroraField';
import { DeviceShowcase } from './Devices';
import { approval, approvalAt, chaptersAt, duration, keyframes, type ApprovalPhase, type Scene } from './story/timeline';
import { useScrollPlayer } from './story/useScrollPlayer';
import { hosts } from './Hosts';
import { type Localized, translate, url } from '@/lib/site';

export function Hero({ lang }: Localized) {
  const t = translate(lang);
  const chapters = [
    { icon: Monitor, name: t('Añade', 'Add'), title: t('Añade un servidor.', 'Add a server on desktop.'), description: t('En el escritorio, guarda el host con tu identidad SSH.', 'Name your host, enter the address and choose your SSH identity.') },
    { icon: LockKeyhole, name: t('Cifra', 'Encrypt'), title: t('Se cifra en tu equipo.', 'Encrypted on your device.'), description: t('Vaelik cifra los datos del servidor antes de sincronizarlos.', 'Vaelik encrypts the host details before they leave your device.') },
    { icon: RefreshCw, name: t('Sincroniza', 'Sync'), title: t('Del escritorio al móvil.', 'From desktop to phone.'), description: t('Tu móvil recibe los datos cifrados del servidor que acabas de añadir.', 'Your phone receives an encrypted copy of your new host details.') },
    { icon: Fingerprint, name: t('Desbloquea', 'Unlock'), title: t('Tu huella abre la bóveda.', 'Unlock with your fingerprint.'), description: t('Desbloquea Vaelik en el móvil y toca el nuevo servidor.', 'Unlock Vaelik on your phone and tap your new host.') },
    { icon: ShieldCheck, name: t('Verifica', 'Verify'), title: t('SSH poscuántico.', 'Post-quantum SSH.'), description: t('Vaelik negocia el intercambio híbrido con este servidor compatible.', 'Vaelik negotiates hybrid key exchange with this compatible server.') },
    { icon: Smartphone, name: t('Conecta', 'Connect'), title: t('Ya estás dentro.', 'You’re in.'), description: t('Abre la terminal en el móvil sin volver a configurar el servidor.', 'Use the terminal on your phone without setting up the host again.') },
    { icon: Bot, name: t('Agente', 'Agent'), title: t('Codex pide permiso.', 'Codex asks for permission.'), description: t(`Quiere consultar el espacio libre en ${hosts[0].name}.`, `It wants to check free disk space on ${hosts[0].name}.`) },
  ];
  const { section, time, playing, compact, finished, play, stop, seek } = useScrollPlayer({ duration });
  const [blocked, setBlocked] = useState(false);
  const [phase, setPhase] = useState<ApprovalPhase>('idle');
  // A rejection freezes just the illustrated command. The page can still
  // scroll normally through the remaining time in either direction.
  const progress = useTransform(time, value => blocked ? Math.min(value, approval.preview) : value);
  const stage = useTransform(progress, approvalAt);
  useMotionValueEvent(stage, 'change', setPhase);
  const status = blocked && phase === 'permission' ? 'denied' : phase;
  const playerButton = useRef<HTMLButtonElement>(null);
  const introButton = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const [scene, setScene] = useState<Scene>(0);
  const step = useTransform(progress, chaptersAt);
  useMotionValueEvent(step, 'change', setScene);

  useEffect(() => {
    if (!playing && !compact) moveFocus.current = false;
    if (scene === 1 && moveFocus.current) {
      playerButton.current?.focus({ preventScroll: true });
      moveFocus.current = false;
    }
  }, [scene, playing, compact]);

  const introOpacity = useTransform(progress, [.56, 2.18], [1, 0]);
  const introY = useTransform(progress, [0, 2.7], ['0%', '-73%']);
  const lift = useTransform(progress, [.1, 3.24], ['0%', '-100%']);
  const sceneOpacity = useTransform(progress, [1.94, 3.18], [0, 1]);
  const landscapeY = useTransform(progress, [0, 6, 15, 20, 28, 34, duration], ['0%', '-12%', '-17%', '-21%', '-19%', '-22%', '-16%']);
  const landscapeOpacity = useTransform(progress, [0, 5.6, 12.4, 16, 21, 24.6, 28, 30, 35, duration], [1, .44, .64, .46, .39, .71, .47, .34, .42, .76]);
  const elapsed = useTransform(progress, [0, duration], [0, 1]);
  const timer = useTransform(progress, t => '0:' + String(Math.floor(t + .004)).padStart(2,'0'));

  function select(frame: number) {
    if (frame === 0 || frame === chapters.length) setBlocked(false);
    seek(keyframes[frame]);
    if (compact) section.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    if (frame === 0) requestAnimationFrame(() => introButton.current?.focus({ preventScroll: true }));
  }
  function toggle() {
    if (playing) { stop(); return; }
    if (status === 'denied') { select(chapters.length); return; }
    if (scene === 0 || finished) moveFocus.current = true;
    if (compact && status === 'permission') seek(duration);
    else if (compact) select(scene === chapters.length ? 1 : scene + 1);
    else play();
  }

  function respond(decision: 'allow' | 'deny' | 'retry') {
    setBlocked(decision === 'deny');
    if (decision !== 'allow') seek(approval.preview);
    else if (compact) seek(duration);
    else {
      const from = approval.tap - .2;
      seek(from);
      play(from);
    }
  }

  const active = scene !== 0;
  const captions = {
    permission: { title: t('Decide desde el móvil.', 'Decide on your phone.'), description: t('Revisa el comando y el servidor antes de dar permiso.', 'Check the command and host before granting access.') },
    approved: { title: t('Solo esta vez.', 'Just this once.'), description: t('Vaelik autoriza un único comando en este servidor.', 'Vaelik allows one command on this host.') },
    result: { title: t('Tú sigues al mando.', 'You’re still in command.'), description: t('Codex recibe el resultado. Tus claves siguen en Vaelik.', 'Codex gets the result. Your keys stay in Vaelik.') },
    denied: { title: t('Solicitud rechazada.', 'Request denied.'), description: t(`No se ejecutó ningún comando en ${hosts[0].name}.`, `No command ran on ${hosts[0].name}.`) },
  };
  const captionKey = status === 'running' ? 'approved' : status;
  const chapter = captionKey === 'idle' || captionKey === 'request' ? chapters[Math.max(0, scene - 1)] : captions[captionKey];
  const buttonName = playing ? t('Pausar demo', 'Pause demo') : status === 'denied' ? t('Repetir solicitud', 'Replay request') :
    finished ? t('Repetir demo', 'Replay demo') : compact && status === 'permission' ? t('Ver aprobación de ejemplo', 'Show example approval') :
    compact ? t('Siguiente paso', 'Next step') : t('Reproducir demo', 'Play demo');
  return (
    <section ref={section} id="top" className="story" aria-label={t('Vaelik en escritorio y móvil', 'Vaelik on desktop and mobile')}>
      <div className="story-frame" data-frame={scene} data-approval={status}>
        <motion.div className="landscape" style={{ y: landscapeY, opacity: landscapeOpacity }}>
          <Image src="/aurora.webp" fill unoptimized alt="" preload fetchPriority="high" />
        </motion.div>
        <AuroraField progress={progress}/>
        <motion.div className="hero-intro" style={{ opacity: introOpacity, y: introY }}>
          <h1>
            {t('SSH para la era de los agentes.', 'SSH for the age of AI agents.')}
            {' '}<span className="ice">{t('Tú sigues al mando.', 'You’re still in command.')}</span>
          </h1>
          <p>
            <span>
              {t('Conéctate por ', 'Connect with ')}<strong>{t('SSH poscuántico', 'post-quantum SSH')}</strong>
              {t(' desde el ordenador o el móvil.', ' from your computer or phone.')}
            </span>
            {' '}<span>
              Vaelik <strong>{t('sincroniza tus servidores y claves', 'syncs your hosts and keys')}</strong>
              {t(' con cifrado de extremo a extremo.', ' with end-to-end encryption.')}
            </span>
            {' '}<span>{t('Con MCP, tú decides qué comandos puede ejecutar cada agente.', 'With MCP, you decide which commands each agent can run.')}</span>
          </p>
          <div className="hero-actions" inert={active}>
            <a className="button" href={url(lang,'download')}><Download size={18}/>{t('Descargar gratis', 'Download free')}</a>
            <button className="button secondary" ref={introButton} onClick={toggle}>
              {playing ? <><Pause size={16} fill="currentColor"/>{t('Pausar', 'Pause')}</> :
                <><Play size={16} fill="currentColor"/>{t('Ver demo', 'Watch demo')}</>}
              {!compact && <span className="demo-duration" aria-hidden="true">0:{duration}</span>}
            </button>
          </div>
        </motion.div>
        <motion.div className="scene-caption" style={{ opacity: sceneOpacity }} aria-hidden={!active} aria-live="polite" aria-atomic="true">
          <div key={chapter.title}><h2>{chapter.title}</h2><p>{chapter.description}</p></div>
        </motion.div>
        <motion.div className="device-offset" style={{ y: lift }}>
          <DeviceShowcase lang={lang} progress={progress} phase={status} onDecision={respond}/>
        </motion.div>
        <motion.div className="scene-controls" style={{ opacity: sceneOpacity }} inert={!active}>
          <div className="story-player hero-player">
            <span className="tour-meter" aria-hidden="true"><motion.i style={{ scaleX: elapsed }}/></span>
            <button ref={playerButton} aria-label={buttonName} title={buttonName} className="media-control" onClick={toggle}>
              {playing ? <Pause size={17} fill="currentColor"/> : finished || status === 'denied' ? <RotateCcw size={17}/> : <Play size={16} fill="currentColor"/>}
            </button>
            {!compact && <motion.span className="story-time" aria-hidden="true">{timer}</motion.span>}
            {chapters.map(({ name, icon: Icon }, i) => (
              <button className="chapter" key={name} aria-label={name} title={name} aria-pressed={scene === i + 1} onClick={() => select(i + 1)}>
                <Icon size={16}/><span>{name}</span>
              </button>
            ))}
            <button className="media-control home-scene" aria-label={t('Volver a portada', 'Back to top')} onClick={() => select(0)}><ArrowUp size={16}/></button>
          </div>
          <a href="#security" className="next-section" onClick={stop}>{t('Seguridad', 'Security')} <ArrowDown size={15}/></a>
        </motion.div>
      </div>
    </section>
  );
}
