'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useMotionValueEvent, useTransform } from 'motion/react';
import {
  ArrowRight, Cable, ChevronRight, CornerDownRight, FileCode2, LockKeyhole,
  Network, Power, ShieldCheck, SquareTerminal,
} from 'lucide-react';
import { siClaudecode } from 'simple-icons';
import { type Localized, translate, url } from '@/lib/site';
import { Traffic } from './Hosts';
import { AgentStreams } from './story/AgentStreams';
import { Diagnosis } from './story/Diagnosis';
import { StagingTunnel } from './story/StagingTunnel';
import { useArrivalPlayback } from './detail/arrival';

const duration = 18;
const visibleRatio = 0.5;
const arrivalDelayMs = 160;
const chapterAt = (time: number) => time < 3.4 ? 0 : time < 9.7 ? 1 : time < 14.6 ? 2 : 3;

export function AgentDemo({ lang, children }: Localized & { children: ReactNode }) {
  const t = translate(lang);
  const panel = useRef<HTMLDivElement>(null);
  const interacted = useRef(false);
  const { progress, replay } = useArrivalPlayback(duration);
  const time = useTransform(progress, [0, 1], [0, duration]);
  const [tunnel, setTunnel] = useState(false);
  const [closed, setClosed] = useState(false);
  const [proof, setProof] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [connected, setConnected] = useState(false);

  // Smooth anchor jumps to later sections can pass the console for a few
  // frames. Only start after it stays visible. Manual choices are immediate.
  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    let timer: number | undefined;
    const observer = new IntersectionObserver(entries => {
      window.clearTimeout(timer);
      if (entries[entries.length - 1].intersectionRatio < visibleRatio) return;
      timer = window.setTimeout(() => {
        observer.disconnect();
        if (!interacted.current) replay();
      }, arrivalDelayMs);
    }, { threshold: visibleRatio });
    observer.observe(element);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [replay]);

  useMotionValueEvent(progress, 'change', value => {
    const seconds = value * duration;
    const next = chapterAt(seconds);
    if (next !== chapter) setChapter(next);
    if ((seconds >= 6.4) !== connected) setConnected(seconds >= 6.4);
  });
  const light = useTransform(time, [0, 4, 8, 12, 16, duration], ['-22%', '8%', '18%', '-8%', '-3%', '0%']);
  const stages = tunnel ? [
    { id: 'forward',
      lead: t('El panel es privado.', 'The dashboard is private.'),
      text: t('Claude Code pide a Vaelik un túnel a staging-01.', 'Claude Code asks Vaelik for a tunnel to staging-01.') },
    { id: 'tunnel',
      lead: t('Vaelik abre el túnel SSH.', 'Vaelik opens an SSH tunnel.'),
      text: t('El puerto 4317 solo escucha en este equipo.', 'Port 4317 listens only on this device.') },
    { id: 'browser',
      lead: t('El navegador se conecta en local.', 'Your browser connects locally.'),
      text: t('Vaelik reenvía las peticiones a staging-01 por SSH.', 'Vaelik forwards requests to staging-01 over SSH.') },
    { id: 'deployed',
      lead: t('Despliegue completado.', 'Deployment complete.'),
      text: t('Ves el panel en tu portátil y el servicio sigue en la red privada.', 'You can see the dashboard on your laptop. The service stays on the private network.') },
  ] : [
    { id: 'traffic',
      lead: t('Tres fallos en nueve búsquedas.', 'Three failures in nine searches.'),
      text: t('Codex consulta los registros de los tres servidores por SSH.', 'Codex reads the logs on all three servers over SSH.') },
    { id: 'servers',
      lead: t('Misma ruta, tres servidores.', 'One route, three servers.'),
      text: t('Codex agrupa las respuestas por host y comprueba cada versión.', 'Codex groups responses by host and checks each version.') },
    { id: 'diff',
      lead: t('¿Qué cambió en v2.8.4?', 'What changed in v2.8.4?'),
      text: t('Codex compara las dos versiones en tu repositorio local.', 'Codex compares the two releases in your local repository.') },
    { id: 'diagnosis',
      lead: t('Los tres errores vienen de prod-eu-03.', 'All three errors come from prod-eu-03.'),
      text: t('Sigue en v2.8.3. La ruta de búsqueda se añadió en v2.8.4.', 'It’s still on v2.8.3. The search route was added in v2.8.4.') },
  ];
  const stage = closed ? {
    id: 'closed', lead: t('Túnel cerrado.', 'Tunnel closed.'),
    text: t('El panel ya no está disponible en el puerto local 4317.', 'The dashboard is no longer available on local port 4317.'),
  } : stages[chapter];

  function switchDemo(next: boolean) {
    interacted.current = true;
    setProof(false);
    setClosed(false);
    replay();
    setTunnel(next);
  }

  function inspect() {
    interacted.current = true;
    if (!tunnel) {
      progress.jump(1);
      setProof(!proof);
    } else if (closed || !connected) {
      progress.jump(1);
      setClosed(false);
    } else {
      progress.stop();
      setClosed(true);
    }
  }

  const action = tunnel
    ? closed || !connected ? t('Abrir túnel', 'Open tunnel') : t('Cerrar túnel', 'Close tunnel')
    : proof ? t('Ver nodos', 'Show hosts') : t('Ver pruebas', 'Show evidence');

  return (
    <section className="agents" id="mcp" aria-labelledby="agent-title">
      <div className="agent-stage">
        <motion.div className="agent-light" style={{ x: light }}/>
        <div className="agents-copy">
          {children}
          <h2 className="title" id="agent-title" key={String(tunnel)}>
            {tunnel ? t('Abre staging ', 'Open staging ') : t('Pregúntale a ', 'Ask ')}
            <span className="ice">{tunnel ? t('en local.', 'locally.') : t('producción.', 'production.')}</span>
          </h2>
          <p className="intro">
            {t('Tu agente trabaja por SSH. Tus claves se quedan en Vaelik.', 'Your agent works over SSH. Your keys stay in Vaelik.')}
            {' '}<a className="link" href={url(lang, 'security') + '#agent-security'}>{t('Ver permisos', 'View permissions')}<ArrowRight size={15}/></a>
          </p>
        </div>

        <div className="agent-screen">
          <AgentStreams progress={time}/>
          <div className="mcp-switch" role="group" aria-label={t('Elegir demo MCP', 'Choose an MCP demo')}>
            <button aria-pressed={!tunnel} onClick={() => switchDemo(false)}><Network size={16}/>{t('Diagnóstico', 'Troubleshooting')}</button>
            <button aria-pressed={tunnel} onClick={() => switchDemo(true)}><Cable size={16}/>{t('Túnel a staging', 'Staging tunnel')}</button>
          </div>
          <div className="agent-console" ref={panel} data-phase={stage.id}>
            <div className="agent-bar">
              <Traffic/>
              <strong>{tunnel ? <><svg width="19" height="19" viewBox="0 0 24 24" fill="#fa9977" aria-hidden="true"><path d={siClaudecode.path}/></svg>Claude Code</> : <><SquareTerminal size={18}/>Codex</>}</strong>
              <span>{tunnel ? <><LockKeyhole size={15}/>{t('Solo en este equipo', 'This device only')}</> : <><ShieldCheck size={16}/>{t('Consultas preautorizadas', 'Pre-authorized queries')}</>}</span>
            </div>
            <div className="agent-question"><ChevronRight size={19}/><span key={String(tunnel)}>{tunnel
              ? t('Abre el panel privado de despliegues de staging en mi navegador.', 'Open the private staging dashboard in my browser.')
              : t('¿Por qué falla una de cada tres búsquedas tras el despliegue?', 'Why does one in three searches fail after the deploy?')}</span></div>
            {tunnel
              ? <StagingTunnel lang={lang} progress={time} closed={closed} chapter={chapter}/>
              : <Diagnosis lang={lang} progress={time} proof={proof} chapter={chapter}/>}
            <div className="agent-answer">
              <CornerDownRight size={18}/>
              <div role="status" aria-atomic="true"><p key={stage.id}><strong>{stage.lead}</strong> {stage.text}</p></div>
              <button className="mcp-inspect" onClick={inspect}>
                {tunnel ? <Power size={16}/> : proof ? <Network size={16}/> : <FileCode2 size={16}/>}{action}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
