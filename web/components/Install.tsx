'use client';

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useMotionValueEvent, useTransform } from 'motion/react';
import { ArrowUpRight, BookOpen, Check, ChevronDown, Copy, Download, X } from 'lucide-react';
import { usePageUrl } from '@/lib/browser';
import { type Localized, files, translate, version } from '@/lib/site';
import { platforms, packages, type Platform } from '@/lib/platforms';
import { downloadDuration, installSteps, useArrivalPlayback, usePhaseIndex } from './detail/arrival';
import { InstallScene } from './detail/InstallScene';

function platformFromBrowser(): Platform {
  if (/Android/.test(navigator.userAgent)) return 'android';
  if (
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1)
  )
    return 'ios';
  if (/Windows/.test(navigator.userAgent)) return 'win';
  if (/Linux/.test(navigator.userAgent)) return 'linux';
  return 'mac';
}

// Show the file information over the illustration without moving the download.
function Guide({
  lang,
  label,
  children,
  primary = false,
}: Localized & { label: string; children: ReactNode; primary?: boolean }) {
  const t = translate(lang);
  const details = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  function close() {
    if (details.current) details.current.open = false;
    summary.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (event.target instanceof Node && details.current && !details.current.contains(event.target))
        details.current.open = false;
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') close();
    }
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);
  return (
    <details className="package-info" ref={details} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary className={primary ? 'button' : undefined} ref={summary}>
        {primary && <BookOpen size={17} />}
        {label}
        <ChevronDown size={15} />
      </summary>
      <div className="package-sheet">
        <button type="button" className="sheet-close" onClick={close} aria-label={t('Cerrar', 'Close')}>
          <X size={17} />
        </button>
        {children}
      </div>
    </details>
  );
}

type Artifact = (typeof packages)[keyof typeof packages];
function PackageDetails({
  lang,
  pkg,
  arm,
  onArm,
}: Localized & { pkg: Artifact; arm: boolean; onArm: (value: boolean) => void }) {
  const t = translate(lang);
  const [copied, setCopied] = useState(false);
  const size = (pkg.bytes / 1000000).toLocaleString(lang === 'es' ? 'es-ES' : 'en-US', {
    maximumFractionDigits: 1,
  });
  const linux = pkg.name === 'Linux';
  const signing =
    pkg.name === 'macOS'
      ? t('Firma ad hoc, sin notarización de Apple.', 'Ad hoc signature. Not notarized by Apple.')
      : t('Sin firma de desarrollador. Comprueba el SHA-256.', 'No developer signature. Check the SHA-256.');
  return (
    <div className="install-card">
      <div className="download-brief">
        <h2>
          {t('Vaelik para ', 'Vaelik for ')}
          {pkg.name}
        </h2>
        <p>
          {!linux && pkg.chip + ' · '}
          {pkg.format} · {size} MB
        </p>
      </div>
      {linux && (
        <div className="arch-switch" role="group" aria-label={t('Arquitectura', 'Architecture')}>
          {['x86_64', 'ARM64'].map((arch, i) => (
            <button
              key={arch}
              onClick={() => {
                onArm(Boolean(i));
                setCopied(false);
              }}
              aria-pressed={arm === Boolean(i)}
            >
              {arch}
            </button>
          ))}
        </div>
      )}
      <a className="button download-action" data-release href={files + pkg.file}>
        <Download size={18} />
        {t('Descargar para ', 'Download for ')}
        {pkg.name}
      </a>
      <div className="download-notices">
        <p className="signing">{signing}</p>
        <Guide lang={lang} label={t('Versión y verificación', 'Version and verification')}>
          <h3>Vaelik v{version}</h3>
          <p className="package-file">{pkg.file}</p>
          <p>
            {t(
              'Calcula el SHA-256 del archivo y compara los 64 caracteres.',
              'Calculate the SHA-256 of the file and compare all 64 characters.'
            )}
          </p>
          <div className="digest">
            <code>{pkg.digest}</code>
            <button
              aria-label={copied ? t('SHA-256 copiado', 'SHA-256 copied') : t('Copiar SHA-256', 'Copy SHA-256')}
              onClick={async (e) => {
                const code = e.currentTarget.previousElementSibling;
                try {
                  await navigator.clipboard.writeText(pkg.digest);
                  setCopied(true);
                } catch {
                  if (code) window.getSelection()?.selectAllChildren(code);
                }
              }}
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </div>
          <a className="link" href={files + 'SHA256SUMS'}>
            SHA256SUMS
            <ArrowUpRight size={15} />
          </a>
        </Guide>
      </div>
    </div>
  );
}

function StoreGuide({ lang, system }: Localized & { system: 'ios' | 'android' }) {
  const t = translate(lang);
  const apple = system === 'ios';
  const store = apple ? 'App Store' : 'Google Play';
  const listing = apple ? process.env.NEXT_PUBLIC_IOS_URL : process.env.NEXT_PUBLIC_ANDROID_URL;
  const guide = (
    <Guide lang={lang} label={t('Guía de instalación', 'Installation guide')} primary={!listing}>
      <h3>{t('Instala Vaelik', 'Install Vaelik')}</h3>
      <ol>
        <li>{t('Busca Vaelik de Hesperia Labs en ', 'Find Vaelik by Hesperia Labs on the ') + store + '.'}</li>
        <li>{t('Instala la aplicación y abre tu bóveda.', 'Install the app and open your vault.')}</li>
        <li>
          {t(
            'En Sync, autoriza tu móvil desde un dispositivo de confianza.',
            'In Sync, authorize your phone from a trusted device.'
          )}
        </li>
      </ol>
    </Guide>
  );
  return (
    <div className="install-card store-card">
      <div className="download-brief">
        <h2>
          Vaelik {t('para', 'for')} {apple ? 'iOS' : 'Android'}
        </h2>
        <p>{store} · Hesperia Labs</p>
      </div>
      {listing ? (
        <a href={listing} className="button download-action">
          {t('Abrir ', 'Open ')}
          {store}
          <ArrowUpRight size={16} />
        </a>
      ) : (
        guide
      )}
      <div className="download-notices">
        {listing ? guide : <p>{t('Configura tu móvil en tres pasos.', 'Set up your phone in three steps.')}</p>}
      </div>
    </div>
  );
}

export function Install({ lang, icons }: Localized & { icons: ReactNode[] }) {
  const page = usePageUrl();
  const hash = page?.hash.slice(1);
  // The server's macOS placeholder must never start a film before detection.
  const platform = page ? platforms.find((item) => item.id === hash)?.id ?? platformFromBrowser() : null;
  const os = platform ?? 'mac';
  const [arm, setArm] = useState(false);
  const mobile = os === 'ios' || os === 'android';
  const pkg = mobile ? undefined : packages[os === 'linux' && arm ? 'arm' : os];
  const t = translate(lang);
  const { progress, replay } = useArrivalPlayback(downloadDuration);
  const chapters = installSteps(lang, mobile);
  const current = chapters[usePhaseIndex(progress, chapters)];
  const arrived = useTransform(progress, (p) => p >= 0.91);
  const [active, setActive] = useState(false);
  useMotionValueEvent(arrived, 'change', setActive);

  useEffect(() => {
    if (platform) replay();
  }, [platform, replay]);

  // Selecting the active platform again doesn't change the URL selection.
  function replayPlatform(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    replay();
  }

  return (
    <section
      className="detail-story launch-story"
      id="download-story"
      data-kind="download"
      aria-labelledby="launch-heading"
    >
      <div className="detail-stage launch-stage" data-phase={current.id} data-platform={os}>
        <div className="detail-heading">
          <h1 id="launch-heading">
            {t('Descarga ', 'Download ')}
            <span className="ice">Vaelik.</span>
          </h1>
          <p className="launch-text" role="status" aria-atomic="true">
            <span key={current.id}>{current.text}</span>
          </p>
        </div>
        <nav className="install-platforms" aria-label={t('Sistema operativo', 'Operating system')}>
          {platforms.map(({ id, name }, i) => (
            <a
              key={id}
              href={'#' + id}
              aria-current={os === id ? 'true' : undefined}
              onClick={os === id ? replayPlatform : undefined}
            >
              {icons[i]}
              <span>{name}</span>
            </a>
          ))}
        </nav>
        <InstallScene progress={progress} lang={lang} system={os} pkg={pkg} active={active} />
        <div className="install-pane" aria-live="polite">
          {mobile ? (
            <StoreGuide lang={lang} system={os} key={os} />
          ) : (
            pkg && <PackageDetails key={os} lang={lang} pkg={pkg} arm={arm} onArm={setArm} />
          )}
        </div>
      </div>
    </section>
  );
}
