import { motion, useTransform, type MotionStyle } from 'motion/react';
import { Activity, FileCode2, GitCompare, History, Server } from 'lucide-react';
import { type Localized, translate } from '@/lib/site';
import { hosts } from '../Hosts';
import { AgentBridge } from './AgentBridge';
import { Signal } from './Signal';
import { Typing } from './Typing';
import { fraction, type Scrub, type StoryProps } from './timeline';

const nodes = [
  { host: hosts[0].name, version: 'v2.8.4', code: 200 },
  { host: 'prod-eu-02', version: 'v2.8.4', code: 200 },
  { host: 'prod-eu-03', version: 'v2.8.3', code: 404 },
];
const samples = Array.from({ length: 9 }, (_, i) => ({ index: i, row: i % nodes.length, column: Math.floor(i / nodes.length) }));
const waveform = 'M0 26 H150 C194 26 204 73 250 73 S306 26 350 26 H450 C494 26 504 73 550 73 S606 26 650 26 H750 C794 26 804 73 850 73 H900';

function Sample({ progress, sample }: Scrub & { sample: typeof samples[number] }) {
  const { row, index, column } = sample;
  const code = nodes[row].code;
  const start = 2.65 + (8 - index) * .19;
  const mix = useTransform(progress, t => {
    const p = fraction(t, start, start + 2.3);
    return p * p * (3 - 2 * p);
  });
  const glow = useTransform(progress, [start, start + 1.2, start + 2.55], [0, 1, 0]);
  // Animate the same nine HTTP responses from chronological order to
  // server order. CSS computes both endpoints in the current plot size.
  return (
    <motion.div className="http-sample" data-code={code} style={{
      '--mix': mix, '--from-x': (index + .5) / 9, '--from-y': code === 404 ? .73 : .26,
      '--to-x': .694 + column * .118, '--to-y': (row + .5) / 3,
    } as MotionStyle}>
      <motion.i style={{ opacity: glow }}/>{code}
    </motion.div>
  );
}

function HostRow({ progress, index }: Scrub & { index: number }) {
  const start = 4.36 + index * .35;
  const reveal = useTransform(progress, [start, start + .72], [0, 1]);
  const x = useTransform(progress, [start, start + .72], ['-4%', '0%']);
  const name = useTransform(progress, [5.45 + index * .23, 5.95 + index * .23], [0, 1]);
  const version = useTransform(progress, [start + 1.92, start + 2.42], [0, 1]);
  const scan = useTransform(progress, [start + .45, start + 2.6], ['0%', '124%']);
  const mark = useTransform(progress, [7.65, 8.67], [0, 1]);
  const { host, version: release, code } = nodes[index];
  return (
    <motion.div className="mcp-host" data-code={code} style={{ x, opacity: reveal }}>
      <motion.i className="mcp-scan" style={{ x: scan }}/>
      {code === 404 && <motion.i className="mcp-warning" style={{ opacity: mark }}/>}
      <motion.div style={{ opacity: name }}><Server size={17}/>{host}</motion.div>
      <motion.span style={{ opacity: version }}>{release}</motion.span>
    </motion.div>
  );
}

function Evidence({ lang }: Localized) {
  const t = translate(lang);
  return (
    <div className="agent-evidence">
      <strong><History size={16}/>{t('Registro local de Vaelik', 'Vaelik local log')} · run_command</strong>
      {nodes.map(({ host, version, code }, i) => (
        <div className="evidence-row" data-code={code} key={host}>
          <time>14:32:0{i + 1}</time><span>{host}</span><span>{version}</span><span>3 × {code}</span>
        </div>
      ))}
      <strong><GitCompare size={16}/>{t('Repositorio local', 'Local repository')} · v2.8.3 → v2.8.4</strong>
      <code>+ GET /v2/search</code>
    </div>
  );
}

function CodeDiff({ progress }: Scrub) {
  const opacity = useTransform(progress, [9.73, 10.36, 14.03, 14.58], [0, 1, 1, 0]);
  const scale = useTransform(progress, [9.74, 10.55, 14, 14.58], [.88, 1, 1, .94]);
  const y = useTransform(progress, [9.74, 10.55, 14, 14.58], ['18%', '0%', '0%', '-14%']);
  const mark = useTransform(progress, [10.83, 11.44], [0, 1]);
  return (
    <motion.div className="code-diff" style={{ opacity, scale, y }}>
      <div><FileCode2 size={17}/>routes.ts <span>v2.8.3 → <b>v2.8.4</b></span></div>
      <code>{"  api.get('/v2/health', health)"}</code>
      <motion.code style={{ opacity: mark }}>+ <Typing progress={progress} value="api.get('/v2/search', search)" from={11.1} to={12.56} until={13.27}/></motion.code>
      <code>{"  api.get('/v2/users', users)"}</code>
    </motion.div>
  );
}

export function Diagnosis({ lang, progress, proof, chapter }: StoryProps & { proof: boolean; chapter: number }) {
  const t = translate(lang);
  const wave = useTransform(progress, [2.52, 3.83], [1, 0]);
  const table = useTransform(progress, [3.15, 4.35], [0, 1]);
  const focus = useTransform(progress, [9.3, 10.32, 14.03, 14.68], [1, .14, .14, 1]);
  const scale = useTransform(progress, [0, 2.42, 5.7, 9.3, 10.32, 14.03, 14.68, 16.5], [1, 1.027, 1, 1, .956, .956, 1.022, 1]);
  const labels = [
    t('GET /v2/search devuelve seis respuestas 200 y tres 404.', 'GET /v2/search returns six 200s and three 404s.'),
    t('Vaelik consulta prod-eu-01, prod-eu-02 y prod-eu-03.', 'Vaelik queries prod-eu-01, prod-eu-02 and prod-eu-03.'),
    t('En v2.8.4 aparece GET /v2/search en routes.ts.', 'Version 2.8.4 adds GET /v2/search in routes.ts.'),
    t('prod-eu-01 y prod-eu-02 responden con 200. Los tres 404 proceden de prod-eu-03.', 'prod-eu-01 and prod-eu-02 return 200. All three 404s come from prod-eu-03.'),
  ];
  return (
    <div className="mcp-arena">
      {proof ? <Evidence lang={lang}/> : (
        <div className="diagnosis" role="img" aria-label={labels[chapter]}>
          <motion.div className="mcp-graph" style={{ opacity: focus, scale }}>
            <motion.div className="mcp-chart-title" style={{ opacity: wave }}>
              <strong><Activity size={17}/>GET /v2/search</strong><span>{t('9 peticiones', '9 requests')}</span>
            </motion.div>
            <motion.div className="mcp-columns" style={{ opacity: table }}>
              <span>{t('Servidor', 'Server')}</span><span>{t('Versión', 'Version')}</span><span>GET /v2/search</span>
            </motion.div>
            <div className="mcp-plot">
              <motion.div className="mcp-wave" style={{ opacity: wave }}>
                <svg viewBox="0 0 900 100" preserveAspectRatio="none" fill="none">
                  <path d={waveform} vectorEffect="non-scaling-stroke" stroke="#64ddd7" strokeWidth="1.5" strokeOpacity=".7"/>
                  <Signal progress={progress} from={0} to={2.72} path={waveform}/>
                </svg>
              </motion.div>
              <motion.div className="mcp-rows" style={{ opacity: table }}>
                <AgentBridge progress={progress}/>
                {nodes.map(({ host }, i) => <HostRow key={host} index={i} progress={progress}/>)}
              </motion.div>
              {samples.map(sample => <Sample key={sample.index} sample={sample} progress={progress}/>)}
            </div>
          </motion.div>
          <CodeDiff progress={progress}/>
        </div>
      )}
    </div>
  );
}
