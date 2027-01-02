'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Search, SkipBack, RotateCcw } from 'lucide-react';
import { type Localized, translate } from '@/lib/site';

const duration = 16;
const events = [
  { at: 0, command: 'curl -I app.test' },
  { at: 2, output: 'HTTP/1.1 502 Bad Gateway', tone: 'error' },
  { at: 2, output: 'Server: nginx' },
  { at: 4, command: 'systemctl is-active api' },
  { at: 5, output: 'failed', tone: 'error' },
  { at: 8, command: 'journalctl -u api -n 2' },
  { at: 9, output: '02:14:08 api[913]: EADDRINUSE' },
  { at: 10, output: '02:14:09 api[913]: port 8080 in use', tone: 'warning' },
  { at: 12, command: 'fuser -v 8080/tcp' },
  { at: 13, output: '           USER  PID ACCESS COMMAND' },
  { at: 14, output: '8080/tcp:  ops   427 F....  api-old', tone: 'result' },
];
const stamp = (s: number) => '0:' + String(Math.floor(s)).padStart(2, '0');

export function Replay({ lang }: Localized) {
  const t = translate(lang);
  const [time, setTime] = useState(10);
  const [speed, setSpeed] = useState(1);
  const [requested, run] = useState(false);
  const running = requested && time < duration;
  const [match, setMatch] = useState(false);
  const term = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setTime(previous => Math.min(duration, previous + 0.25 * speed)), 250);
    function hide() { if (document.hidden) run(false); }
    document.addEventListener('visibilitychange', hide);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [running, speed]);

  useEffect(() => {
    if (term.current) term.current.scrollTop = term.current.scrollHeight;

  }, [time]);

  function seek(at: number, highlight = false) {
    run(false);
    setTime(at);
    setMatch(highlight);
  }
  const playLabel = running ? t('Pausar', 'Pause') : time >= duration ? t('Repetir', 'Replay') : t('Reproducir', 'Play');
  const hint = match ? t('Una coincidencia en 0:02.', 'One match at 0:02.') :
    time >= 14 ? t('api-old ocupaba el puerto 8080.', 'api-old was using port 8080.') :
    running ? t('Reproduciendo la sesión.', 'Playing back the session.') : t('Busca el error o pulsa reproducir.', 'Find the error or press play.');
  return (
    <div className="replay">
      <div className="replay-head">
        <span>web-01 <small>· {t('Ayer', 'Yesterday')} 02:14</small></span>
        <button className="finder" onClick={() => seek(2, true)}><Search size={15}/>{t('Buscar 502', 'Find 502')}</button>
      </div>
      <div className="demo-term" ref={term}>
        {events.map((row, i) => row.at > time ? null : row.command ? (
          <div key={i} className="cmd-row"><b>ops@web-01</b> <em>~</em> $ {row.command}</div>
        ) : (
          <div key={i} className={row.tone}>{match && i === 1 ? <mark>{row.output}</mark> : row.output}</div>
        ))}
      </div>
      <div className="replay-controls">
        <button aria-label={t('Volver al inicio', 'Rewind')} onClick={() => seek(0)}><SkipBack size={15}/></button>
        <button aria-label={playLabel} className="replay-play" onClick={() => {
          if (time === duration) setTime(0);
          setMatch(false);
          run(!running);
        }}>
          {running ? <Pause size={17} fill="currentColor"/> : time === duration ? <RotateCcw size={17}/> : <Play size={16} fill="currentColor"/>}
        </button>
        <span>{stamp(time)}</span>
        <input type="range" aria-label={t('Posición de la sesión','Session position')} min={0} max={duration} step={.25}
          value={time} aria-valuetext={stamp(time)} onChange={e => seek(e.target.valueAsNumber)}/>
        <span>0:16</span>
        <button onClick={() => setSpeed(speed === 4 ? 1 : speed * 2)}
          aria-label={t('Cambiar velocidad, ahora ', 'Change speed, now ') + speed + '×'}>{speed}×</button>
      </div>
      <p className="demo-hint" role="status">{hint}</p>
    </div>
  );
}
