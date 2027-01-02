import { Database, Server, SquareTerminal } from 'lucide-react';

export const hosts = [
  { name: 'prod-eu-01', address: '10.0.1.12', kind: 'ubuntu' },
  { name: 'db-primary', address: '10.0.1.24', kind: 'db' },
  { name: 'api-gateway', address: '10.0.1.36', kind: 'server' },
  { name: 'staging-01', address: '10.0.2.14', kind: 'ubuntu' },
  { name: 'dev-node', address: '10.0.2.27', kind: 'dev' },
] as const;

type Kind = typeof hosts[number]['kind'];
export function HostIcon({ kind }: { kind: Kind }) {
  const Icon = kind === 'db' ? Database : kind === 'dev' ? SquareTerminal : Server;
  return (
    <span className={'host-icon ' + kind}>
      {kind === 'ubuntu'
        ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.7">
            <circle cx="12" cy="12" r="7.3" strokeDasharray="12.1 3.2" strokeDashoffset="-1.6" transform="rotate(30 12 12)"/>
            {[0,120,240].map(a => <circle key={a} transform={'rotate(' + a + ' 12 12)'} cx="2.8" cy="12" r="2.9" fill="currentColor" stroke="var(--glyph-bg)" strokeWidth="1.3"/>)}
          </svg>
        : <Icon />}
    </span>
  );
}

export function Traffic() {
  return <div className="traffic"><i/><i/><i/></div>;
}
