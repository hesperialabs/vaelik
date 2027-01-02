import { motion, useTransform } from 'motion/react';
import { Cable, Check, GitBranch, Laptop, LockKeyhole, PanelsTopLeft, Server, Unplug } from 'lucide-react';
import { translate } from '@/lib/site';
import { hosts } from '../Hosts';
import { Signal } from './Signal';
import { type Scrub, type StoryProps } from './timeline';
import { Typing } from './Typing';

const loopback = '127.0.0.1:4317';
const destination = hosts[3].name + ':3000';

function Wire({ progress, lane }: Scrub & { lane: number }) {
  const path = 'M0 50 H38 C90 50 86 ' + lane + ' 139 ' + lane + ' H461 C514 ' + lane + ' 510 50 562 50 H600';
  const start = lane === 50 ? 3 : 3.68;
  const length = useTransform(progress, [start, start + 2.67], [0, 1]);
  return (
    <>
      <path d={path} stroke="#36495e" strokeDasharray="4 5" vectorEffect="non-scaling-stroke"/>
      <motion.path d={path} stroke="#52ccca" strokeWidth="1.5" vectorEffect="non-scaling-stroke" style={{ pathLength: length }}/>
      {[3, 8.62, 12.24, 14.47].map((at, i) => {
        const from = at + (lane - 12) * .009;
        return <Signal key={at} path={path} progress={progress} reverse={i % 2 === 1} color={i % 2 ? '#7bcaff' : '#69fedd'} from={from} to={from + 2.36}/>;
      })}
    </>
  );
}

function PipelineStep({ progress, name, index }: Scrub & { name: string; index: number }) {
  const end = 11.94 + index * 1.25;
  const done = useTransform(progress, [end - .33, end], [0, 1]);
  const scale = useTransform(progress, [end - .33, end, end + .32], [.6, 1.14, 1]);
  const line = useTransform(progress, [end, end + 1.15], [0, 1]);
  return (
    <div className="pipeline-step">
      <div><motion.span style={{ opacity: done, scale }}><Check size={13}/></motion.span></div>
      {name}
      {index < 2 && <i><motion.b style={{ scaleX: line }}/></i>}
    </div>
  );
}

export function StagingTunnel({ lang, progress, chapter, closed }: StoryProps & { chapter: number; closed: boolean }) {
  const t = translate(lang);
  const rise = useTransform(progress, [2.93, 6.72], ['45%', '0%']);
  const secure = useTransform(progress, [3.64, 4.91, 5.42, 8.5], [.64, 1.1, 1, 1]);
  const seal = useTransform(progress, [3.56, 4.35], [0, 1]);
  const request = useTransform(progress, [3.2, 4.4], [1, 0]);
  const browser = useTransform(progress, [5.24, 6.81], [0, 1]);
  const lift = useTransform(progress, [5.24, 6.81], ['40%', '0%']);
  const scale = useTransform(progress, [5.24, 6.81], [.87, 1]);
  const load = useTransform(progress, [9.1, 11.18], [0, 1]);
  const visible = useTransform(progress, [10.3, 11.04], [0, 1]);
  const success = useTransform(progress, [14.65, 15.35], [0, 1]);
  const labels = [
    t('Solicitud de túnel privado.', 'Private tunnel request.'),
    loopback + ' → SSH → ' + destination,
    t('El panel se abre en ', 'The dashboard opens at ') + loopback,
    t('API de búsqueda v2.8.4 desplegada en staging.', 'Search API v2.8.4 deployed to staging.'),
  ];
  return (
    <div className="mcp-arena" role="img" aria-label={closed ? t('Desconectado', 'Disconnected') : labels[chapter]}>
      {closed ? (
        <div className="tunnel-off"><Unplug size={28}/>{loopback}<code>ERR_CONNECTION_REFUSED</code></div>
      ) : (
        <div className="mcp-tunnel">
          <motion.div className="mcp-ports" style={{ y: rise }}>
            <div><Laptop/>{loopback}</div>
            <div className="mcp-wire">
              <svg viewBox="0 0 600 100" preserveAspectRatio="none" fill="none">
                {[12, 50, 88].map(lane => <Wire key={lane} progress={progress} lane={lane}/>)}
              </svg>
              <motion.span style={{ opacity: seal, scale: secure }}><LockKeyhole size={15}/>SSH</motion.span>
            </div>
            <div><Server/>{destination}</div>
          </motion.div>
          <motion.div className="mcp-forward" style={{ opacity: request }}><Cable size={16}/>start_forward <Typing progress={progress} value={destination} from={.36} to={2.43} until={2.95}/></motion.div>
          <motion.div className="tunnel-browser" style={{ y: lift, scale, opacity: browser }}>
            <header><PanelsTopLeft size={16}/><Typing progress={progress} from={6.78} to={8.64} until={9.47} value={loopback}/><b>staging</b></header>
            <motion.i style={{ scaleX: load }}/>
            <motion.div className="tunnel-page" style={{ opacity: visible }}>
              <div><GitBranch size={17}/>{t('API de búsqueda', 'Search API')} · v2.8.4
                <motion.span style={{ opacity: success }}><Check size={14}/>{t('Activo', 'Live')}</motion.span>
              </div>
              <div className="pipeline">
                {[t('Compilación', 'Build'), t('Pruebas', 'Test'), t('Despliegue', 'Deploy')].map((name, i) =>
                  <PipelineStep key={name} progress={progress} index={i} name={name}/>)}
              </div>
            </motion.div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
