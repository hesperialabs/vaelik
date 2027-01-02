import { useEffect, useRef } from 'react';
import { motion, easeOut, useTransform } from 'motion/react';
import { Check, CircleCheck, CircleSlash, LockKeyhole, RotateCcw, Server, ShieldCheck, SquareTerminal } from 'lucide-react';
import { siModelcontextprotocol } from 'simple-icons';
import { translate } from '@/lib/site';
import { hosts, Traffic } from '../Hosts';
import { Press, Typing } from './Typing';
import { approval, type ApprovalPhase, type Scrub, type StoryProps } from './timeline';

type Decision = 'allow' | 'deny' | 'retry';
export type ApprovalProps = StoryProps & { phase: ApprovalPhase; onDecision: (decision: Decision) => void };

// Both screens describe the same simulated, read-only call.
const target = 'ops@' + hosts[0].name;
const command = 'df -h /';

function Protocol() {
  return <span className="relay-protocol"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={siModelcontextprotocol.path}/></svg>MCP</span>;
}

function ApprovalLink({ progress }: Scrub) {
  const visible = useTransform(progress, [29.4, 29.85, 36.8, 37.6], [0,1,1,.52]);
  const transit = useTransform(progress, [29.6, approval.prompt, approval.tap, approval.run], ['0%', '100%', '100%', '0%']);
  const signal = useTransform(progress, [29.52, 29.72, 30.42, 30.65, 34.5, 34.76, 35.74, 35.96], [0,1,1,0,0,1,1,0]);
  const reply = useTransform(progress, [approval.tap, approval.run], [0,1]);
  return (
    <motion.div className="approval-link" style={{ opacity: visible }}>
      <svg viewBox="0 0 160 72" fill="none" preserveAspectRatio="none">
        <path d="M0 9H28L55 36H105L132 9H160M0 63H28L55 36H105L132 63H160" stroke="currentColor" opacity=".38"/>
        <path d="M0 36H160" stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 4"/>
        <motion.path d="M160 36H0" stroke="#69ffcf" strokeWidth="2" style={{ pathLength: reply }}/>
      </svg>
      <motion.div className="approval-signal" style={{ left: transit, opacity: signal }}/>
    </motion.div>
  );
}

export function AgentRequest({ lang, progress, phase }: ApprovalProps) {
  const t = translate(lang);
  const opacity = useTransform(progress, [28.2, 28.88], [0, 1]);
  const y = useTransform(progress, [28.2, 29.02], ['11%','0%'], { ease: easeOut });
  const scale = useTransform(progress, [28.2, 29.02], [.88,1], { ease: easeOut });
  const meter = useTransform(progress, [approval.run, approval.result], [0,1]);
  const answer = useTransform(progress, [approval.result, 37.46], [0,1]);
  return (
    <div className="agent-request">
      <ApprovalLink progress={progress}/>
      <motion.div className="relay-window" style={{ opacity, y, scale }}>
        <div className="relay-title"><Traffic/><SquareTerminal/>Codex<Protocol/></div>
        <div className="relay-thread">
          <div className="relay-question">{t(`¿Cuánto espacio queda en ${hosts[0].name}?`, `How much space is left on ${hosts[0].name}?`)}</div>
          <div className="relay-terminal">
            <div><Server/>{target}<span>run_command</span></div>
            <code><b>$</b> <Typing progress={progress} from={28.92} to={29.76} until={29.91} value={command}/></code>
            {phase === 'result' && <motion.pre style={{ opacity: answer }}>{'Filesystem  Size  Used  Avail  Use%\n/dev/vda1    80G   19G    61G   24%'}</motion.pre>}
            <motion.i style={{ scaleX: meter }}/>
          </div>
          <div className="relay-status">
            {phase === 'denied' ? <><CircleSlash/>{t('Solicitud rechazada', 'Request denied')}</> :
              phase === 'result' ? <motion.span style={{ opacity: answer }}><CircleCheck/>{t('Quedan 61 GB libres de 80 GB.', '61 GB of 80 GB is free.')}<code>exit 0</code></motion.span> :
              phase === 'running' ? <><SquareTerminal/>{t('Ejecutando por SSH…', 'Running over SSH…')}</> :
              phase === 'approved' ? <><ShieldCheck/>{t('Permiso concedido', 'Permission granted')}</> :
              <><LockKeyhole/>{t('Esperando tu permiso', 'Waiting for your approval')}</>}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function ApprovalTap({ progress }: Scrub) {
  const touch = approval.tap - .18;
  const opacity = useTransform(progress, [touch - 1, touch - .66, touch, approval.tap], [0, .85, 1, 0]);
  const x = useTransform(progress, [touch - 1, touch - .08], ['64%', '0%'], { ease: easeOut });
  const y = useTransform(progress, [touch - 1, touch - .08], ['190%', '0%'], { ease: easeOut });
  const scale = useTransform(progress, [touch - .35, touch, approval.tap], [1,.72,1]);
  return <>
    <motion.i aria-hidden="true" className="approval-touch" style={{ opacity, x, y, scale }}/>
    <Press at={touch} progress={progress}/>
  </>;
}

export function PhoneApproval({ progress, lang, phase, onDecision }: ApprovalProps) {
  const t = translate(lang);
  const visible = phase !== 'idle' && phase !== 'request';
  const pending = !visible || phase === 'permission';
  const denied = phase === 'denied';
  const done = phase === 'result';
  const focus = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<'permission' | 'response' | null>(null);
  const ping = useTransform(progress, [28.2, 28.68, 30.12, 30.55], [0,1,1,0]);
  const notification = useTransform(progress, [28.2, 28.78, 30.1, 30.54], ['-90%', '0%', '0%', '-90%'], { ease: easeOut });
  const shade = useTransform(progress, [30.23, 30.94], [0,1]);
  const reveal = useTransform(progress, [approval.prompt, 30.88], [0,1]);
  const y = useTransform(progress, [approval.prompt, 31.13], ['12%', '0%'], { ease: easeOut });
  const confirm = useTransform(progress, [approval.tap - .42, approval.tap - .18, approval.tap], [1,.93,1]);
  const flash = useTransform(progress, [34.52, 34.78, 35.36], [0,1,0]);
  const title = denied ? t('Acceso denegado', 'Access denied') : done ? t('Comando completado', 'Command complete') :
    pending ? t('¿Permitir el comando?', 'Allow this command?') : t('Autorizado una vez', 'Approved once');

  useEffect(() => {
    if (!visible || pendingFocus.current !== (pending ? 'permission' : 'response')) return;
    focus.current?.focus({ preventScroll: true });
    pendingFocus.current = null;
  }, [pending, visible]);

  function choose(decision: Decision) {
    pendingFocus.current = decision === 'retry' ? 'permission' : 'response';
    onDecision(decision);
  }

  return (
    <>
      <motion.div className="approval-shade" aria-hidden="true" style={{ opacity: shade }}/>
      <motion.div className="approval-notification" aria-hidden="true" style={{ opacity: ping, y: notification }}>
        <div><SquareTerminal/>Codex<Protocol/></div>
        {t('¿Puedo consultar el espacio libre?', 'May I check free disk space?')}
      </motion.div>
      <motion.div className="phone-approval" role="group" aria-label={t('Permiso en el móvil · Simulación', 'Mobile approval · Simulation')}
        inert={!visible} style={{ opacity: reveal, y }}>
        <motion.i className="approval-flash" aria-hidden="true" style={{ opacity: flash }}/>
        <div className="relay-title"><SquareTerminal/>Codex<Protocol/></div>
        <strong>{title}</strong>
        <div className="approval-call" id="demo-ssh-request">
          <div><Server/>{target}</div>
          <code><b>$</b> {command}</code>
        </div>
        <div className="approval-options">
          {pending ? <>
            <motion.button key="approve" className="approval-allow" ref={focus} aria-describedby="demo-ssh-request"
              style={{ scale: confirm }} onClick={() => choose('allow')}>
              <Check/>{t('Permitir una vez', 'Allow once')}<ApprovalTap progress={progress}/>
            </motion.button>
            <button key="deny" onClick={() => choose('deny')}>{t('Rechazar', 'Deny')}</button>
          </> : <>
            <div className="approval-response" role="status">
              {denied ? <><CircleSlash/>{t('Sin ejecutar', 'Not executed')}</> :
                done ? <><CircleCheck/>{t('61 GB libres de 80 GB', '61 GB of 80 GB free')}</> :
                  <><ShieldCheck/>{phase === 'running' ? t('Ejecutando…', 'Running…') : t('Permiso enviado', 'Approval sent')}</>}
            </div>
            <button key="reset" ref={focus} onClick={() => choose('retry')}><RotateCcw/>{t('Volver a probar', 'Try again')}</button>
          </>}
        </div>
      </motion.div>
    </>
  );
}
