import Image from 'next/image';
import { VaultCircuit } from './VaultCircuit';
import { ArrowRight, Fingerprint, KeyRound, LockKeyhole, ShieldCheck } from 'lucide-react';
import { type Localized, translate, url } from '@/lib/site';

export function SecuritySection({ lang }: Localized) {
  const t = translate(lang);
  const features = [
    { icon: KeyRound, title: 'ML-KEM-768 + X25519', copy: t(
      'En servidores compatibles, Vaelik combina el intercambio de claves clásico y el poscuántico al iniciar tu sesión SSH.',
      'On compatible servers, Vaelik combines classical and post-quantum key exchange when you start an SSH session.') },
    { icon: LockKeyhole, title: t('Cifrado de extremo a extremo', 'End-to-end encryption'), copy: t(
      'Tus datos se cifran antes de salir del dispositivo. Solo los equipos que autorizas pueden leerlos.',
      'Your data is encrypted before it leaves your device. Only the devices you authorize can read it.') },
    { icon: Fingerprint, title: t('Una bóveda bajo tu control', 'A vault you control'), copy: t(
      'Protege las credenciales locales con tu contraseña maestra y guarda una copia cifrada donde tú elijas.',
      'Protect local credentials with your master password and keep an encrypted backup wherever you choose.') },
  ];
  return (
    <section id="security" className="security-section section-pad">
      <div className="wrap sec-layout">
        <div className="sec-text">
          <div className="tagline"><ShieldCheck size={17}/>{t('Seguridad', 'Security')}</div>
          <h2 className="title">{t('SSH para la era', 'SSH for the')} <span className="ice">{t('poscuántica.', 'post-quantum era.')}</span></h2>
          <div className="layers">
            {features.map(({ icon: Icon, title, copy }) => (
              <div key={title}>
                <Icon size={22}/><div><h3>{title}</h3><p>{copy}</p></div>
              </div>
            ))}
          </div>
          <a className="link" href={url(lang, 'security')}>{t('Explorar la seguridad', 'Explore security')} <ArrowRight size={18}/></a>
        </div>
        <div className="sec-art" aria-hidden="true">
          <div className="tech-grid"/>
          <div className="halo"/>
          <VaultCircuit/>
          <Image src="/vault.webp" width={960} height={960} unoptimized alt=""/>
        </div>
      </div>
    </section>
  );
}
