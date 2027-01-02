import { ArrowUpRight, Database, Fingerprint, History, LockKeyhole, ShieldCheck, Unplug } from 'lucide-react';
import { type Localized, translate, repository, docs, url } from '@/lib/site';
import { AgentSecurity } from './AgentSection';
import { Exchange } from './Exchange';
import { Closing } from './Closing';
import { DetailStory } from './detail/DetailStory';

export function SecurityPage({ lang }: Localized) {
  const t = translate(lang);
  const layers = [
    { icon: LockKeyhole, title: t('Bóveda local', 'Local vault'), body: t(
      'Activa el cifrado para proteger las credenciales que guardas en el dispositivo. Vaelik usa XChaCha20-Poly1305 para cifrar cada elemento de la bóveda.',
      'Enable encryption to protect credentials saved on this device. Vaelik encrypts each vault item with XChaCha20-Poly1305.') },
    { icon: Fingerprint, title: t('Claves en hardware','Hardware keys'), body: t(
      'Usa llaves FIDO2 para autenticarte por SSH. El material privado permanece en la llave física, incluso al sincronizar la referencia a tu identidad.',
      'Authenticate to SSH servers with FIDO2 security keys. Private key material stays on the hardware, even when you sync your identity reference.') },
    { icon: Unplug, title: t('Dispositivos autorizados', 'Authorized devices'), body: t(
      'La bóveda se cifra en tus dispositivos antes de sincronizarse. Puedes retirar el acceso a un equipo. Las copias que ya se descargaron permanecen en él.',
      'Your devices encrypt vault data before sync. You can revoke a device’s access. Copies already downloaded to that device remain there.') },
    { icon: Database, title: t('Copias portables', 'Portable backups'), body: t(
      'Exporta una copia de tu bóveda cifrada y restáurala en una bóveda vacía. Las grabaciones y las claves externas se gestionan por separado.',
      'Export an encrypted vault backup and restore it to an empty vault. Recordings and external keys are managed separately.') },
    { icon: History, title: t('Sesiones privadas', 'Private sessions'), body: t(
      'La grabación es opcional y local. Una terminal puede mostrar secretos. Revisa la salida antes de exportar el registro y borra los que ya no necesites.',
      'Recording is optional and local. Terminals can display secrets. Review output before exporting a log and delete recordings you no longer need.') },
    { icon: ShieldCheck, title: t('Huella del servidor', 'Server fingerprint'), body: t(
      'Antes de confiar en un host nuevo, compara su huella con una fuente independiente. Si cambia, Vaelik te avisa para que puedas verificarla.',
      'Before trusting a new host, compare its fingerprint with an independent source. Vaelik warns you when a known host key changes.') },
  ];
  return (
    <>
      <DetailStory lang={lang} kind="security"/>
      <section className="detail-top detail-after security-top" id="exchange">
        <div className="wrap split-detail">
          <div>
            <div className="tagline"><ShieldCheck size={17}/>{t('Intercambio de claves', 'Key exchange')}</div>
            <h2 className="title">{t('¿Qué ha negociado ', 'What did ')}<span className="ice">{t('tu cliente SSH?', 'SSH negotiate?')}</span></h2>
            <p className="intro">{t('Vaelik negocia un intercambio de claves híbrido con servidores compatibles. Comprueba qué se ha acordado al iniciar cada conexión SSH.', 'Vaelik negotiates hybrid key exchange with compatible servers. Inspect the result each time you start an SSH connection.')}</p>
            <div className="detail-actions">
              <a className="button" href={url(lang,'download')}>{t('Descargar gratis', 'Download free')}</a>
              <a className="link" href={docs + 'spikes/S2-ssh.md#5-matriz-de-interoperabilidad'}>{t('Pruebas SSH', 'SSH tests')}<ArrowUpRight size={17}/></a>
            </div>
          </div>
          <Exchange lang={lang}/>
        </div>
      </section>
      <section className="wrap detail-body">
        <h2 className="title">{t('Qué protege Vaelik.', 'What Vaelik protects.')}</h2>
        <p className="intro">{t('El intercambio de claves SSH establece el secreto de la sesión. El cifrado de tu bóveda y la sincronización protegen tus datos por separado.', 'SSH key exchange establishes the session secret. Vault encryption and sync protect stored data separately.')}</p>
        <div className="feature-grid">
          {layers.map(({icon: Icon, title, body}) => <article key={title}><Icon size={24}/><h3>{title}</h3><p>{body}</p></article>)}
        </div>
        <div className="resource-links">
          <a className="link" href="https://www.openssh.org/pq.html">{t('OpenSSH poscuántico', 'Post-quantum OpenSSH')}<ArrowUpRight size={16}/></a>
          <a className="link" href={repository + '/security/policy'}>{t('Reportar un fallo en privado', 'Report a vulnerability privately')}<ArrowUpRight size={16}/></a>
        </div>
      </section>
      <AgentSecurity lang={lang}/>
      <Closing lang={lang}/>
    </>
  );
}
