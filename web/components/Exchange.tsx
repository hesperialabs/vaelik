'use client';

import { useState } from 'react';
import { Check, LockKeyhole, Server, ShieldCheck } from 'lucide-react';
import { type Localized, translate } from '@/lib/site';

const servers = [
  { host: 'prod-eu-01', version: 'OpenSSH 10.0', hybrid: true },
  { host: 'db-primary', version: 'OpenSSH 9.2', hybrid: false },
  { host: 'edge-01', version: 'Dropbear 2025.88', hybrid: true },
];

export function Exchange({ lang }: Localized) {
  const t = translate(lang);
  const [active, setActive] = useState(0);
  const server = servers[active];
  return (
    <div className="exchange panel">
      <h2>{t('Detalles de la conexión', 'Connection details')}</h2>
      <p>{t('Elige un servidor de ejemplo.', 'Select a sample server.')}</p>
      <div className="server-pick" role="group" aria-label={t('Servidor de ejemplo','Sample server')}>
        {servers.map(({ host, version }, i) => (
          <button key={host} onClick={() => setActive(i)} aria-pressed={i === active}>
            <Server size={17}/><span>{host}<small>{version}</small></span>{i === active && <Check size={17}/>}
          </button>
        ))}
      </div>
      <div className="exchange-result" data-hybrid={server.hybrid} aria-live="polite">
        <div className="flex items-center gap-2">
          {server.hybrid ? <ShieldCheck size={19}/> : <LockKeyhole size={19}/>}
          {server.hybrid ? t('Intercambio poscuántico', 'Post-quantum key exchange') : t('Intercambio clásico', 'Classical key exchange')}
        </div>
        <code>{server.hybrid ? 'mlkem768x25519-sha256' : 'curve25519-sha256'}</code>
        <p>{server.hybrid ? t('La sesión combina ML-KEM-768 y X25519.', 'This session combines ML-KEM-768 and X25519.') :
          t('La sesión está cifrada. Este servidor ha negociado X25519 sin el componente poscuántico.', 'This session is encrypted. The server negotiated X25519 without a post-quantum component.')}</p>
      </div>
    </div>
  );
}
