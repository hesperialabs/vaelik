'use client';

import { useState } from 'react';
import {
  ArrowRight, ArrowRightLeft, Braces, Check, CirclePlay, FileText, FolderOpen, History,
  Laptop, Link2, Play, Power, RefreshCw, Server, ShieldCheck, SquareTerminal, Terminal
} from 'lucide-react';
import { type Localized, translate } from '@/lib/site';
import { usePageUrl } from '@/lib/browser';
import { Replay } from './Replay';
import { HostIcon, hosts, Traffic } from './Hosts';

function TerminalPreview({ lang }: Localized) {
  const [server, connect] = useState(0);
  const t = translate(lang);
  const host = hosts[server];
  const systems = [
    ['Ubuntu 24.04 LTS', '42 days, 07:23', '2.81 GiB', '8.00 GiB', 'Linux 6.8.0-51-generic'],
    ['Debian 12', '78 days, 14:05', '8.02 GiB', '16.00 GiB', 'Linux 6.1.0-31-amd64'],
    ['Alpine 3.21', '11 days, 19:02', '1.75 GiB', '4.00 GiB', 'Linux 6.12.11-0-lts'],
  ];
  const [system, uptime, used, total, kernel] = systems[server];
  return (
    <>
      <div className="demo-hosts" role="group" aria-label={t('Elegir host', 'Select host')}>
        {hosts.slice(0,3).map(({name,kind}, i) => (
          <button key={name} onClick={() => connect(i)} aria-pressed={server === i}><HostIcon kind={kind}/>{name}</button>
        ))}
      </div>
      <div className="demo-term" key={host.name}>
        <div className="result">Connected to {host.name} · {host.address}</div>
        <div>{system}</div>
        <div className="cmd-row"><b>ops@{host.name}</b> <em>~</em> $ uname -sr</div>
        <div>{kernel}</div>
        <div className="cmd-row"><b>ops@{host.name}</b> <em>~</em> $ uptime -p</div>
        <div>up {uptime}</div>
        <div className="cmd-row"><b>ops@{host.name}</b> <em>~</em> $ free -h</div>
        <div>Memory: {used} / {total}</div>
        <div className="cmd-row"><b>ops@{host.name}</b> <em>~</em> $ <i className="cursor"/></div>
      </div>
      <p className="demo-hint"><ShieldCheck size={16}/>{t('Conexión SSH cifrada', 'Encrypted SSH connection')} · {host.name}</p>
    </>
  );
}

const sampleFiles = ['app.conf', 'report.csv', 'access.log', 'release.json'];

function FilePreview({ lang }: Localized) {
  const t = translate(lang);
  const [files, setFiles] = useState<string[]>([]);
  return (
    <>
      <div className="demo-files">
        <div>
          <h4><Server size={16}/>prod-eu-01</h4>
          <p>/srv/app</p>
          {sampleFiles.map(file => (
            <button key={file} disabled={files.includes(file)}
              aria-label={t('Copiar ', 'Copy ') + file} onClick={() => setFiles([...files,file])}>
              <FileText size={16}/>{file}{files.includes(file) ? <Check size={16}/> : <ArrowRight size={16}/>}
            </button>
          ))}
        </div>
        <div>
          <h4><Laptop size={16}/>{t('Este equipo', 'Local')}</h4>
          <p>~/Downloads</p>
          {files.map(file => <div key={file} className="sample-file"><FileText size={16}/>{file}<Check size={16}/></div>)}
        </div>
      </div>
      <div className="demo-hint">
        <span role="status">{files.length ? t('Archivos copiados', 'Files copied') + ' · ' + files.length : t('Pulsa un archivo para copiarlo.', 'Select a file to copy it.')}</span>
        <button aria-label={t('Restablecer archivos','Reset files')} onClick={() => setFiles([])}><RefreshCw size={15}/></button>
      </div>
    </>
  );
}

function TunnelPreview({ lang }: Localized) {
  const t = translate(lang);
  const [active, setActive] = useState([true,false,false]);
  const tunnels = [
    ['PostgreSQL', '127.0.0.1:5432', 'db-primary:5432'],
    ['Dashboard', '127.0.0.1:3000', 'metrics:3000'],
    ['Staging', '127.0.0.1:8080', 'staging-01:80'],
  ];
  return (
    <>
      <div className="demo-tunnels">
        {tunnels.map(([name, local, remote], i) => (
          <div key={name}>
            <Link2 size={22}/>
            <div><h4>{name}</h4><code>{local} <ArrowRight size={14}/> {remote}</code></div>
            <button onClick={() => setActive(active.map((value, n) => n === i ? !value : value))}
              aria-pressed={active[i]} aria-label={t('Túnel de ', 'Tunnel to ') + name}>
              <Power size={16}/><span>{active[i] ? t('Activo', 'On') : t('Inactivo', 'Off')}</span>
            </button>
          </div>
        ))}
      </div>
      <p className="demo-hint" role="status">{t('Túneles activos','Active tunnels')} · {active.filter(Boolean).length} / 3</p>
    </>
  );
}

function SnippetPreview({ lang }: Localized) {
  const t = translate(lang);
  const [chosen, setChosen] = useState([true,true,false]);
  const [ran, setRan] = useState(false);
  const count = chosen.filter(Boolean).length;
  return (
    <>
      <div className="demo-snippet">
        <code><Terminal size={17}/>df -h /</code>
        {hosts.slice(0,3).map(({name,kind}, i) => (
          <label key={name}>
            <input type="checkbox" checked={chosen[i]} onChange={() => {
              setChosen(chosen.map((v, n) => n === i ? !v : v)); setRan(false);
            }}/>
            <HostIcon kind={kind}/>{name}
            {ran && chosen[i] && <span>{['38%','56%','24%'][i]} {t('usado', 'used')}</span>}
          </label>
        ))}
      </div>
      <div className="demo-hint">
        <span role="status">{ran ? t('Completado', 'Completed') : t('Hosts seleccionados', 'Hosts selected')} · {count}</span>
        <button className="run-demo" disabled={!count} onClick={() => setRan(!ran)}>
          {ran ? <RefreshCw size={14}/> : <Play size={13} fill="currentColor"/>}
          {ran ? t('Reiniciar', 'Reset') : t('Ejecutar', 'Run')}
        </button>
      </div>
    </>
  );
}

export function Workspace({ lang }: Localized) {
  const t = translate(lang);
  const page = usePageUrl();
  const demos = [
    { key: 'logs', name: t('Registros', 'Logs'), icon: History, panel: Replay,
      title: t('Vuelve al error exacto.', 'Jump to the exact error.'),
      copy: t('Ayer tu servidor devolvió un 502. Busca la respuesta y reproduce la sesión para ver qué proceso ocupaba el puerto.', 'Your server returned a 502 yesterday. Find the response and replay the session to see which process was using the port.'),
      note: t('La grabación es local y opcional.', 'Recording is local and optional.') },
    { key: 'terminal', name: 'Terminal', icon: SquareTerminal, panel: TerminalPreview,
      title: t('Cambia de host en un clic.', 'Switch hosts in a click.'),
      copy: t('Comprueba el sistema, la memoria y el tiempo de actividad de cada servidor. Cada pestaña conserva su sesión.', 'Check the operating system, memory and uptime of each server. Each tab keeps its own session.'),
      note: t('Elige una pestaña del terminal.', 'Choose a terminal tab.') },
    { key: 'sftp', name: 'SFTP', icon: FolderOpen, panel: FilePreview,
      title: t('Tus archivos, lado a lado.', 'Your files, side by side.'),
      copy: t('Explora las carpetas remotas y locales en dos paneles. Copia un archivo del servidor a tu equipo por SFTP.', 'Browse remote and local folders side by side. Copy a file from your server to your computer using SFTP.'),
      note: t('Selecciona uno o varios archivos.', 'Select one or more files.') },
    { key: 'tunnels', name: t('Túneles', 'Tunnels'), icon: ArrowRightLeft, panel: TunnelPreview,
      title: t('Abre un puerto cuando haga falta.', 'Open a port when you need it.'),
      copy: t('Guarda los reenvíos de puertos que usas a diario y actívalos desde Vaelik cuando quieras acceder a tus servicios.', 'Save your daily port forwards and switch them on from Vaelik whenever you need access to your services.'),
      note: t('Enciende o apaga un túnel.', 'Turn a tunnel on or off.') },
    { key: 'snippets', name: 'Snippets', icon: Braces, panel: SnippetPreview,
      title: t('Un comando. Varios hosts.', 'One command. Multiple hosts.'),
      copy: t('Guarda tus comandos habituales como snippets. Selecciona varios servidores y comprueba el uso de disco en todos a la vez.', 'Save frequent commands as snippets. Select multiple servers and check disk usage across all of them at once.'),
      note: t('Elige hosts y pulsa Ejecutar.', 'Choose hosts and press Run.') },
  ];
  const demo = demos.find(d => d.key === page?.hash.slice(1)) ?? demos[0];
  const Demo = demo.panel;
  return (
    <section id="product" className="workspace section-pad">
      <div className="wrap">
        <div className="tagline"><CirclePlay size={17}/>{t('Prueba Vaelik', 'Try Vaelik')}</div>
        <h2 className="title">{t('Tu espacio de trabajo SSH.', 'Your SSH workspace.')}</h2>
        <div className="playground">
          <nav className="workspace-nav" aria-label={t('Funciones del cliente','Client features')}>
            {demos.map(({ key, icon: Icon, name }) => <a key={key} href={'#' + key} aria-current={demo.key === key ? 'true' : undefined}><Icon size={18}/>{name}</a>)}
          </nav>
          {demos.map(({key}) => <span aria-hidden="true" className="tour-anchor" id={key} key={key}/>)}
          <div className="work-grid">
            <div className="work-copy" key={demo.key}>
              <h3>{demo.title}</h3>
              <p>{demo.copy}</p>
              <span>{demo.note}</span>
            </div>
            <div className="demo-window">
              <div className="demo-bar"><Traffic/><span>{demo.name}</span><span>{t('Simulación', 'Simulation')}</span></div>
              <Demo lang={lang}/>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
