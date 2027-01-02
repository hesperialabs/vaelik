import Image from 'next/image';
import { motion, useTransform, easeInOut, easeOut, type MotionStyle } from 'motion/react';
import {
  ArrowLeft, ArrowRight, ArrowRightLeft, BatteryFull, Check, ChevronDown, ChevronRight, CloudCheck,
  CloudSync, Columns2, Ellipsis, EllipsisVertical, Folder, FolderOpen, HardDrive, History,
  KeyRound, MoreHorizontal, PanelLeft, Plus, Search, Settings,
  ShieldCheck, Signal, SquareTerminal, Star, Wifi, X,
} from 'lucide-react';
import { translate } from '@/lib/site';
import { HostIcon, hosts, Traffic } from './Hosts';
import { HostEditor, NewHostAction } from './story/HostEditor';
import { Press, Typing } from './story/Typing';
import { Transfer } from './story/Transfer';
import { BiometricField, BiometricUnlock } from './story/BiometricUnlock';
import { Handshake } from './story/Handshake';
import { AgentRequest, PhoneApproval, type ApprovalProps } from './story/PhoneApproval';
import { arrival, transferEnd, tapHost, connectedAt, type StoryProps } from './story/timeline';

const added = hosts[0];
const initial = [hosts[3], hosts[1], hosts[2]];

function Sidebar({ lang, progress }: StoryProps) {
  const t = translate(lang);
  const saved = useTransform(progress, [8.92, 9.9], [0,1]);
  const height = useTransform(progress, [8.64, 9.54], ['0cqw','4.11cqw']);
  return (
    <div className="app-sidebar">
      <div className="app-sidebar-bar"><Traffic/><PanelLeft/></div>
      <div className="app-search"><Search/>{t('Buscar', 'Search')}<kbd>⌘ K</kbd></div>
      <div className="side-caption">{t('Favoritos', 'Favorites')}<ChevronDown/></div>
      <div className="app-hosts">
        <motion.div className="saved-host" style={{ opacity: saved, height }}>
          <HostIcon kind={added.kind}/>{added.name}<CloudCheck/>
        </motion.div>
        {initial.map(({ name, kind }, i) => (
          <div key={name} className={i === 0 ? 'selected' : ''}>
            <HostIcon kind={kind}/>{name}{i === 0 ? <i className="online"/> : <Star/>}
          </div>
        ))}
      </div>
      <div className="side-caption">{t('Grupos', 'Groups')}<Plus/></div>
      <div className="app-folders">
        <div><ChevronRight/><Folder/>{t('Producción', 'Production')}</div>
        <div><ChevronRight/><Folder/>Staging</div>
      </div>
      <div className="side-tools"><Settings/><KeyRound/><History/><MoreHorizontal/></div>
    </div>
  );
}

function FetchLogo() {
  // The terminal renders the Vaelik mark as rows of phosphor cells.
  return (
    <svg className="fetch-logo" viewBox="0 0 180 184" fill="none">
      <defs>
        <pattern id="phosphor" width="6" height="8" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="5.45" height="6.4" rx=".55" fill="white"/>
        </pattern>
        <linearGradient id="fetch-color" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#7ffada"/><stop offset="1" stopColor="#22b4a7"/>
        </linearGradient>
        <mask id="pixel-mask"><rect width="180" height="184" fill="url(#phosphor)"/></mask>
      </defs>
      <g mask="url(#pixel-mask)" fill="url(#fetch-color)">
        <path d="M18 0 12 80 0 94 31 114 90 183 149 114 180 94 168 80 162 0 118 48 122 88 90 143 58 88 62 48Z"/>
        <path d="M75 40 108 65 75 91 75 71 84 65 75 59Z"/>
      </g>
    </svg>
  );
}

function TerminalPane() {
  return (
    <div className="term-body">
      <div className="term-command"><b>ops@{initial[0].name}</b><span>:</span><em>~</em>$ fastfetch</div>
      <div className="fetch">
        <FetchLogo/>
        <div className="fetch-text">
          <b>ops</b>@<b>{initial[0].name}</b>
          <div>--------------</div>
          <div><b>OS</b> Ubuntu 24.04 LTS x86_64</div>
          <div><b>Host</b> KVM Virtual Machine</div>
          <div><b>Kernel</b> 6.8.0-51-generic</div>
          <div><b>Uptime</b> 42 days, 7 hours</div>
          <div><b>Shell</b> zsh 5.9</div>
          <div><b>CPU</b> AMD EPYC 7B13 (4)</div>
          <div><b>Memory</b> 2.81 GiB / 8.00 GiB</div>
          <div className="spectrum">{['#384355','#fb7479','#60e5b0','#f2c575','#70a7fa','#c29bfa','#70dee6','#dce2ec'].map(color => <i key={color} style={{ background: color }}/>)}</div>
        </div>
      </div>
      <div className="term-command"><b>ops@{initial[0].name}</b><span>:</span><em>~</em>$ <i className="cursor"/></div>
    </div>
  );
}

function Desktop(props: StoryProps) {
  const t = translate(props.lang);
  return (
    <div className="desktop-window">
      <Sidebar {...props}/>
      <div className="app-main">
        <div className="app-tabs">
          <span className="tab-active"><i className="online"/>{initial[0].name}<X/></span>
          <span><FolderOpen/>SFTP</span>
          <NewHostAction {...props}/>
          <div className="app-tab-tools"><Columns2/><Ellipsis/></div>
        </div>
        <TerminalPane/>
        <div className="app-status">
          <ShieldCheck/> <span>{t('Conexión segura', 'Secure connection')}</span>
          <i/> ML-KEM-768 + X25519 <i/> <Signal/> 23 ms
        </div>
      </div>
      <HostEditor {...props}/>
    </div>
  );
}

function MobileSession({ lang, progress }: StoryProps) {
  const t = translate(lang);
  const x = useTransform(progress, [20.17, 20.95], ['101%', '0%'], { ease: easeInOut });
  const connected = useTransform(progress, [24.2, 24.62], [0,1]);
  const verifying = useTransform(progress, [20.82, 21.27, 23.97, 24.29], [0,1,1,0]);
  const line = useTransform(progress, [20.82, 23.17], [0,1]);
  const verified = useTransform(progress, [22.9, 23.22], [0,1]);
  const status = useTransform(progress, p => p < connectedAt ? t('Conectando…','Connecting…') : t('SSH conectado', 'SSH connected'));
  const result = useTransform(progress, [25.76, 26.04], [0,1]);
  const memory = useTransform(progress, [26.99, 27.38], [0,1]);
  const prompt = useTransform(progress, [27.36, 27.62], [0,1]);
  return (
    <motion.div className="mobile-session" style={{ x }}>
      <div className="mobile-session-title"><ArrowLeft/><motion.i style={{ opacity: connected }} className="online"/>{added.name}<EllipsisVertical/></div>
      <div className="mobile-status"><ShieldCheck/><motion.span>{status}</motion.span></div>
      <motion.div className="mobile-verifying" style={{ opacity: verifying }}>
        <span><KeyRound/></span>
        <code>ML-KEM-768 + X25519</code>
        <div><motion.i style={{ scaleX: line }}/></div>
        <motion.small style={{ opacity: verified }}><Check/>{t('Servidor verificado','Host verified')}</motion.small>
      </motion.div>
      <motion.div className="mobile-term" style={{ opacity: connected }}>
        <div><b>ops@{added.name}</b>:~$ <Typing progress={progress} value="uptime" from={24.77} to={25.64} until={25.76}/></div>
        <motion.div style={{ opacity: result }}>
          <div>09:41:06 up 42 days,<br/>7:23, 2 users</div>
          <div><b>ops@{added.name}</b>:~$ <Typing progress={progress} value="free -h" from={26.11} to={26.96} until={27.12}/></div>
        </motion.div>
        <motion.div style={{ opacity: memory }}>
          <div>&nbsp; &nbsp; &nbsp;total &nbsp;used &nbsp;free<br/>Mem: 8.0Gi 2.8Gi 5.2Gi</div>
          <motion.div style={{ opacity: prompt }}><b>ops@{added.name}</b>:~$ <i/></motion.div>
        </motion.div>
      </motion.div>
      <motion.div className="session-cipher" style={{ opacity: connected }}><ShieldCheck/>ML-KEM-768 + X25519</motion.div>
      <div className="mobile-keys"><span>esc</span><span>tab</span><span>ctrl</span><span>alt</span><ArrowLeft/><ArrowRight/></div>
    </motion.div>
  );
}

function Phone(props: StoryProps) {
  const { lang, progress } = props;
  const t = translate(lang);
  const x = useTransform(progress, [20.17, 20.95], ['0%', '-32%']);
  const waiting = useTransform(progress, [9.6, 10.2, transferEnd, arrival], [0,1,1,0]);
  const synced = useTransform(waiting, value => 1 - value);
  const arrive = useTransform(progress, [18.08, arrival], [0, 1], { ease: easeOut });
  const rowScale = useTransform(progress, [18.15, arrival, 19.62, tapHost, 20.22], [.75,1,1,.94,1]);
  const offset = useTransform(progress, [17.9, arrival], ['-33.333%', '0%'], { ease: easeInOut });
  const glow = useTransform(progress, [18.24, arrival, 19.51], [0,1,0]);
  return (
    <div className="phone-shell" aria-hidden="true">
      <i/><i/><i/><i/>
      <div className="phone-screen">
        <div className="phone-status">9:41 <span/><Signal/><Wifi/><BatteryFull/></div>
        <motion.div className="mobile-vault" style={{ x }}>
          <div className="phone-title">
            <Image unoptimized width={24} height={24} src="/brand/emblem.svg" alt=""/>Vaelik
            <motion.span style={{ opacity: synced }}><CloudCheck/></motion.span>
            <motion.span style={{ opacity: waiting }}><CloudSync/></motion.span>
          </div>
          <div className="mobile-hosts-title">Hosts <Plus/></div>
          <div className="phone-search"><Search/>{t('Buscar hosts', 'Search hosts')}</div>
          <div className="phone-folder"><ChevronDown/>{t('Todos los hosts', 'All hosts')}</div>
          <motion.div className="phone-host here" style={{ opacity: arrive, scale: rowScale }}>
            <motion.i className="arrival-light" style={{ opacity: glow }}/>
            <HostIcon kind={added.kind}/>
            <div>{added.name}<small>ops@{added.address}</small></div>
            <ChevronRight/><Press progress={progress} at={tapHost}/>
          </motion.div>
          <motion.div className="phone-list" style={{ y: offset }}>
            {initial.map(({ name, kind, address }) => (
              <div className="phone-host" key={name}>
                <HostIcon kind={kind}/><div>{name}<small>ops@{address}</small></div><ChevronRight/>
              </div>
            ))}
          </motion.div>
          <div className="mobile-tabs"><HardDrive/><SquareTerminal/><ArrowRightLeft/><Settings/></div>
        </motion.div>
        <BiometricUnlock {...props}/>
        <MobileSession {...props}/>
        <div className="home-bar"/>
      </div>
    </div>
  );
}

export function DeviceShowcase(props: ApprovalProps) {
  const { lang, progress } = props;
  const t = translate(lang);
  // Keep both displays still while the encrypted record is between them.
  // CSS supplies the different camera positions for portrait and landscape.
  const closeup = useTransform(progress, [.52, 3.8, 9.9, 11.2], [0,1,1,0], { ease: easeInOut });
  const apart = useTransform(progress, [9.9, 11.2], [0,1], { ease: easeInOut });
  const mobile = useTransform(progress, [14.05, 15.59], [0,1], { ease: easeInOut });
  const focus = useTransform(progress, [14.05, 15.59, 19.84, 21.09], [0,1,1,0], { ease: easeInOut });
  const phoneShade = useTransform(progress, [1.2, 4.04, 9.8, 11.3], ['brightness(1)', 'brightness(.54)', 'brightness(.54)', 'brightness(1)']);
  const desktopShade = useTransform(progress, [14.06, 15.74, 23.9, 24.85, 28, 29], ['brightness(1)', 'brightness(.26)', 'brightness(.26)', 'brightness(.42)', 'brightness(.42)', 'brightness(.23)']);
  const receipt = useTransform(progress, [24.25, 24.84, 27.94, 28.4], [0,1,1,0]);
  const agent = useTransform(progress, [28, 29.1], [0,1], { ease: easeInOut });
  const badge = useTransform(progress, [24.34, 24.78, 25.14], [.35,1.16,1]);
  const y = useTransform(progress, [24.25, 24.89], ['20%','0%'], { ease: easeOut });
  return (
    <motion.div className="device-set" style={{ '--closeup': closeup, '--apart': apart, '--mobile': mobile, '--focus': focus, '--agent': agent } as MotionStyle}>
      <motion.div className="desktop-layer" style={{ filter: desktopShade }} aria-hidden="true">
        <Desktop {...props}/>
      </motion.div>
      <motion.div className="phone-layer" style={{ filter: phoneShade }}>
        <BiometricField progress={progress}/>
        <Phone {...props}/>
        {props.phase !== 'idle' && <PhoneApproval {...props}/>}
      </motion.div>
      <div aria-hidden="true">
        <Transfer {...props}/>
        <Handshake {...props}/>
        <motion.div className="connection-receipt" style={{ opacity: receipt, y }}>
          <motion.span className="connection-check" style={{ scale: badge }}><Check/></motion.span>
          <div>
            <strong>{t('Sesión SSH activa', 'SSH session active')}</strong>
            <code>ops@{added.name}</code>
          </div>
          <div className="connection-keys"><ShieldCheck/>ML-KEM-768 + X25519</div>
        </motion.div>
        {props.phase !== 'idle' && <AgentRequest {...props}/>}
      </div>
    </motion.div>
  );
}
