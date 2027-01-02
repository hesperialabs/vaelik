import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { type Localized, repository, release, url, translate } from '@/lib/site';

export function Footer({ lang }: Localized) {
  const t = translate(lang);
  const home = url(lang);
  const links = [
    { heading: t('Producto', 'Product'), items: [
      [t('Cliente SSH', 'SSH client'), home + '#product'],
      [t('Sincronización', 'Sync'), home + '#sync'],
      [t('Registros locales', 'Session logs'), home + '#logs'],
      [t('Agentes y MCP', 'Agents and MCP'), home + '#mcp'],
      [t('Descargas', 'Downloads'), url(lang, 'download')],
    ] },
    { heading: 'Vaelik', items: [
      [t('Seguridad', 'Security'), url(lang, 'security')],
      [t('Precios', 'Pricing'), home + '#pricing'],
      ['Enterprise', url(lang, 'enterprise')],
      [t('Migrar desde Termius', 'Move from Termius'), url(lang, 'migration')],
    ] },
    { heading: t('Recursos', 'Resources'), items: [
      ['GitHub', repository],
      [t('Notas de versión', 'Release notes'), release],
      [t('Soporte', 'Support'), repository + '/issues'],
      [t('Informar de un fallo de seguridad', 'Report a security issue'), repository + '/security/policy'],
    ] },
  ];
  return (
    <footer className="site-foot"><div className="wrap">
      <div className="footer-grid">
        <div>
          <a href={home} className="brand"><Image unoptimized width={119} height={29} src="/brand/vaelik.svg" alt="Vaelik" /></a>
          <p>{t('SSH seguro para todos tus dispositivos.', 'Secure SSH on all your devices.')}</p>
        </div>
        {links.map(group => (
          <div key={group.heading}>
            <h2>{group.heading}</h2>
            {group.items.map(([name, href]) => (
              <a key={href} href={href}>{name}{href.startsWith('https:') && <ArrowUpRight size={13} />}</a>
            ))}
          </div>
        ))}
      </div>
      <div className="copyright flex justify-between items-center flex-wrap gap-4">
        <span>© 2027 Hesperia Labs</span>
        <a href={repository + '/blob/main/LICENSE'}>{t('Licencia', 'License')} <ArrowUpRight size={14}/></a>
      </div>
    </div></footer>
  );
}
