import { VaultOrbit } from './VaultOrbit';
import { ArrowRight, Building2, CloudSync, Download, Smartphone } from 'lucide-react';
import { siAndroid, siApple, siLinux } from 'simple-icons';
import { type Localized, translate, url } from '@/lib/site';
import { platforms, type Platform } from '@/lib/platforms';
import { SeatPreview } from './SeatPreview';
import { Wolf } from './Wolf';

export function PlatformIcon({ platform }: { platform: Platform }) {
  if (platform === 'ios') return <Smartphone size={24}/>;
  const vector = platform === 'mac' ? siApple.path : platform === 'android' ? siAndroid.path :
    platform === 'linux' ? siLinux.path : 'M1 1h10.5v10.5H1zM12.5 1H23v10.5H12.5zM1 12.5h10.5V23H1zM12.5 12.5H23V23H12.5z';
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={vector}/></svg>;
}

export function SyncSection({ lang }: Localized) {
  const t = translate(lang);
  return (
    <section id="sync" className="sync-section section-pad">
      <div className="wrap sync-layout">
        <VaultOrbit lang={lang} icons={platforms.map(({ id }) => <PlatformIcon key={id} platform={id}/>)}/>
        <div className="sync-copy">
          <div className="tagline"><CloudSync size={18}/>{t('Sincronización', 'Sync')}</div>
          <h2 className="title">{t('Una bóveda.', 'One vault.')}<br/>{t('Cinco plataformas.', 'Five platforms.')}</h2>
          <p className="intro">{t('Añade un servidor en el portátil y conéctate desde el móvil. Vaelik mantiene al día tus hosts, identidades y snippets en los dispositivos que autorizas.', 'Add a server on your laptop and connect on your phone. Vaelik keeps hosts, identities and snippets up to date on the devices you authorize.')}</p>
          <div className="platform-list">
            {platforms.map(({ name, id }) => (
              <a key={id} href={url(lang, 'download') + '#' + id}>
                <PlatformIcon platform={id}/>{name}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function EnterpriseStrip({ lang }: Localized) {
  const t = translate(lang);
  return (
    <section className="enterprise-strip wrap" id="enterprise">
      <div>
        <div className="tagline"><Building2 size={16}/>Vaelik Enterprise</div>
        <h2>{t('Decide quién accede a cada servidor.', 'Decide who can access each server.')}</h2>
        <p>{t('Separa entornos por bóveda, asigna permisos por equipo y gestiona los accesos desde un solo lugar.', 'Separate environments by vault, assign team permissions and manage access in one place.')}</p>
        <a className="link" href={url(lang, 'enterprise')}>{t('Explorar Enterprise', 'Explore Enterprise')}<ArrowRight size={18}/></a>
      </div>
      <SeatPreview lang={lang}/>
    </section>
  );
}

export function Closing({ lang }: Localized) {
  const t = translate(lang);
  return (
    <section className="closing" id="download-vaelik" aria-labelledby="closing-title">
      <div className="wrap">
        <h2 className="title" id="closing-title">{t('Tu próxima ', 'Your next ')}<span className="ice">{t('conexión.', 'connection.')}</span></h2>
        <p className="intro">{t('Empieza con Vaelik en local, gratis y sin cuenta.', 'Get started with Vaelik locally. Free, no account required.')}</p>
        <div className="closing-action">
          <a className="button" href={url(lang, 'download')}><Download size={18}/>{t('Descargar Vaelik', 'Download Vaelik')}</a>
          <Wolf lang={lang}/>
        </div>
      </div>
    </section>
  );
}
