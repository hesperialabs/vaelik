'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { useInView } from 'motion/react';
import {
  Ban,
  Cable,
  Check,
  CircleCheck,
  Fingerprint,
  ListChecks,
  Power,
  RotateCcw,
  Server,
  ShieldAlert,
  SquareTerminal,
  X,
} from 'lucide-react';
import { type Localized, translate } from '@/lib/site';

const commands = ['uptime', 'free -h'] as const;
type Command = (typeof commands)[number];
type Policy = 'off' | 'review' | 'scoped';
type Decision = 'approved' | 'denied';
type Outcome = 'blocked' | 'pending' | 'allowed' | Decision;

const output = {
  uptime: '08:00:12  up 17 days, 4:08,  2 users',
  'free -h': 'Mem:  16 GiB total  ·  12 GiB free',
};

function Route({ outcome }: { outcome: Outcome }) {
  const complete = outcome === 'allowed' || outcome === 'approved';
  const Mark = complete ? Check : outcome === 'pending' ? Fingerprint : X;
  return (
    <div className="policy-route" data-complete={complete} aria-hidden="true">
      <div className="route-wire inbound">
        <i />
      </div>
      <div className="route-wire outbound">
        <i />
      </div>
      <div className="route-node">
        <div>
          <SquareTerminal />
        </div>
        Codex
      </div>
      <div className="route-node gateway">
        <div>
          <Image src="/brand/emblem.svg" alt="" width={52} height={52} unoptimized />
          <i>
            <Mark size={16} />
          </i>
        </div>
        Vaelik
      </div>
      <div className="route-node route-server">
        <div>
          <Server />
        </div>
        prod-eu-04
      </div>
    </div>
  );
}

// This is a local simulation. A decision is valid only for the current request.
// Changing the policy or command mounts a fresh request, even when going back.
function Request({ lang, policy, command }: Localized & { policy: Policy; command: Command }) {
  const t = translate(lang);
  const [decision, setDecision] = useState<Decision | null>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const outcome: Outcome =
    policy === 'off' ? 'blocked' : policy === 'scoped' && command === 'uptime' ? 'allowed' : (decision ?? 'pending');
  const success = outcome === 'allowed' || outcome === 'approved';
  const pending = outcome === 'pending';
  const Status = success ? CircleCheck : pending ? ShieldAlert : Ban;
  const title = {
    blocked: t('Solicitud bloqueada', 'Request blocked'),
    pending: t('Inés debe dar permiso', 'Waiting for Inés'),
    approved: t('Inés lo ha permitido una vez', 'Inés approved this request'),
    denied: t('Inés ha rechazado la solicitud', 'Inés denied this request'),
    allowed: t('Permitido por la regla', 'Allowed by the rule'),
  }[outcome];
  const reason =
    outcome === 'blocked'
      ? t(
          'La organización ha desactivado MCP. El servidor no recibe la petición.',
          'MCP is off for this organization. The request never reaches the server.'
        )
      : outcome === 'denied'
        ? t('El comando no se ha ejecutado.', 'The command did not run.')
        : policy === 'scoped'
          ? t('La regla para uptime no cubre free -h.', 'The uptime rule does not cover free -h.')
          : t(`¿Permites ejecutar ${command} en prod-eu-04?`, `Allow Codex to run ${command} on prod-eu-04?`);
  return (
    <div className="policy-request" data-outcome={outcome}>
      <Route key={outcome} outcome={outcome} />
      <div className="policy-result">
        <div role="status" aria-atomic="true">
          <strong>
            <Status size={18} />
            {title}
          </strong>
          <div className="policy-answer">
            <span className="sr-only">Codex · {command} · prod-eu-04. </span>
            {success ? <code>{output[command]}</code> : reason}
          </div>
        </div>
        {(pending || decision) && (
          <div className="policy-decisions">
            <button className="button small" ref={primary} onClick={() => setDecision(pending ? 'approved' : null)}>
              {pending ? (
                <>
                  <Check size={16} />
                  {t('Permitir una vez', 'Allow once')}
                </>
              ) : (
                <>
                  <RotateCcw size={15} />
                  {t('Volver a pedir', 'Request again')}
                </>
              )}
            </button>
            {pending && (
              <button
                className="button small secondary"
                onClick={() => {
                  primary.current?.focus({ preventScroll: true });
                  setDecision('denied');
                }}
              >
                {t('Rechazar', 'Deny')}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function PolicyDemo({ lang }: Localized) {
  const t = translate(lang);
  const [policy, setPolicy] = useState<Policy>('off');
  const [command, setCommand] = useState<Command>('uptime');
  const consoleRef = useRef<HTMLDivElement>(null);
  const visible = useInView(consoleRef, { once: true, amount: 0.35 });
  const options = [
    {
      id: 'off',
      icon: Power,
      name: t('MCP desactivado', 'MCP off'),
      text: t('La organización bloquea el acceso de los agentes.', 'Your organization blocks agent access.'),
    },
    {
      id: 'review',
      icon: Fingerprint,
      name: t('Pedir permiso', 'Ask every time'),
      text: t('Inés revisa cada petición antes de que se ejecute.', 'Inés reviews each request before it runs.'),
    },
    {
      id: 'scoped',
      icon: ListChecks,
      name: t('Permitir uptime', 'Allow uptime'),
      text: t('Solo en prod-eu-04. El resto requiere permiso.', 'Only on prod-eu-04. Everything else needs approval.'),
    },
  ] as const;
  return (
    <section id="agent-policies" className="policy-demo" aria-labelledby="policy-heading">
      <div className="wrap">
        <div className="tagline">
          <Cable size={18} />
          {t('Políticas de agentes y MCP', 'Agent and MCP policies')}
        </div>
        <h2 id="policy-heading" className="title">
          {t('¿Qué puede hacer ', 'What can ')}
          <span className="ice">{t('Codex?', 'Codex do?')}</span>
        </h2>
        <p className="intro">
          {t('Inés quiere comprobar el estado de ', 'Inés wants to check the health of ')}
          <span className="whitespace-nowrap">prod-eu-04.</span>{' '}
          {t('Cambia la política y prueba los dos comandos.', 'Switch policies and try both commands.')}
        </p>
        <div className="policy-console" ref={consoleRef} data-visible={visible}>
          <div className="policy-options" role="group" aria-label={t('Política de acceso', 'Access policy')}>
            <div className="policy-label">{t('Política de acceso', 'Access policy')}</div>
            {options.map(({ id, icon: Icon, name, text }) => (
              <button key={id} data-policy={id} aria-pressed={policy === id} onClick={() => setPolicy(id)}>
                <Icon size={21} />
                <span>
                  <strong>{name}</strong>
                  <span>{text}</span>
                </span>
                <i aria-hidden="true">{policy === id && <Check size={14} />}</i>
              </button>
            ))}
          </div>
          <div className="policy-trace">
            <div className="policy-commands" role="group" aria-label={t('Comando solicitado', 'Requested command')}>
              <div className="policy-label">run_command</div>
              {commands.map((cmd) => (
                <button key={cmd} aria-pressed={command === cmd} onClick={() => setCommand(cmd)}>
                  {cmd}
                </button>
              ))}
            </div>
            <Request key={policy + command} lang={lang} command={command} policy={policy} />
          </div>
        </div>
      </div>
    </section>
  );
}
