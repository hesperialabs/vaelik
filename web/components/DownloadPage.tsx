import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { docs, type Localized, release, translate, url, version } from '@/lib/site';
import { platforms } from '@/lib/platforms';
import { PlatformIcon } from './Closing';
import { Install } from './Install';

export function DownloadPage({ lang }: Localized) {
  const t = translate(lang);
  return (
    <>
      <Install
        lang={lang}
        icons={platforms.map(({ id }) => (
          <PlatformIcon key={id} platform={id} />
        ))}
      />
      <div className="wrap install-foot">
        <a href={release}>
          {t('Notas de versión', 'Release notes')} · v{version}
          <ArrowUpRight size={15} />
        </a>
        <a href={docs + 'notas/v0.5.md#pasa-tus-datos'}>
          {t('Migrar desde la versión anterior', 'Migrate from the previous version')}
          <ArrowUpRight size={15} />
        </a>
        <a className="link" href={url(lang, 'migration')}>
          {t('Traer mis hosts desde Termius', 'Bring my hosts from Termius')}
          <ArrowRight size={16} />
        </a>
      </div>
    </>
  );
}
