'use client';

import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, ChevronDown, Download, Globe, Headphones, Menu, X,
  CloudSync, SquareTerminal, ArrowRightLeft, History, MonitorDown } from 'lucide-react';
import { type Localized, repository, routeFor, translate, url, release } from '@/lib/site';

type MenuName = 'product' | 'resources' | 'language';

export function Header({ lang }: Localized) {
  const t = translate(lang);
  const path = usePathname();
  const page = routeFor(lang, path.split('/')[2] ?? '') ?? 'home';
  const base = url(lang);
  const header = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<MenuName | null>(null);
  const [mobile, setMobile] = useState(false);

  function close() {
    setOpen(null);
    setMobile(false);
  }

  useEffect(() => {
    const bar = header.current;
    function outside(event: Event) {
      if (event.target instanceof Node && !bar?.contains(event.target)) close();
    }
    function scroll() {
      bar?.classList.toggle('scrolled', window.scrollY > 20);
    }
    // Let an incoming fragment land directly, without playing the entire hero.
    function pageShown() {
      document.documentElement.classList.add('smooth-links');
      scroll();
    }
    scroll();
    if (document.readyState === 'complete') pageShown();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('pointerdown', outside);
    window.addEventListener('focusin', outside);
    window.addEventListener('pageshow', pageShown);
    return () => {
      document.documentElement.classList.remove('smooth-links');
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('pointerdown', outside);
      window.removeEventListener('focusin', outside);
      window.removeEventListener('pageshow', pageShown);
    };
  }, []);

  const groups = {
    product: [
      { icon: SquareTerminal, text: t('Cliente SSH', 'SSH client'), href: base + '#product' },
      { icon: CloudSync, text: t('Sincronización', 'Sync'), href: base + '#sync' },
      { icon: History, text: t('Registros locales', 'Session logs'), href: base + '#logs' },
      { icon: MonitorDown, text: t('Todas las plataformas', 'All platforms'), href: url(lang, 'download') },
    ],
    resources: [
      { icon: ArrowRightLeft, text: t('Migrar desde Termius', 'Move from Termius'), href: url(lang, 'migration') },
      { icon: BookOpen, text: t('Notas de versión', 'Release notes'), href: release },
      { icon: Headphones, text: t('Soporte en GitHub', 'GitHub support'), href: repository + '/issues' },
    ],
  };

  function submenu(key: keyof typeof groups, label: string) {
    return (
      <div className="nav-group">
        <button className="nav-label" type="button" aria-expanded={open === key} aria-controls={'nav-' + key}
          onClick={() => setOpen(open === key ? null : key)}>
          {label}<ChevronDown size={14} />
        </button>
        <div className="dropdown" id={'nav-' + key} hidden={open !== key}>
          {groups[key].map(({ icon: Icon, text, href }) => (
            <a key={href} href={href}><Icon size={17} />{text}{href.startsWith('https:') && <ArrowUpRight size={14} />}</a>
          ))}
        </div>
      </div>
    );
  }
  return (
    <header className="site-head" ref={header} data-open={mobile || open !== null}
      onKeyDown={e => {
        if (e.key !== 'Escape') return;
        if (open) {
          header.current?.querySelector<HTMLButtonElement>('[aria-controls="nav-' + open + '"]')?.focus();
          setOpen(null);
        } else if (mobile) {
          header.current?.querySelector<HTMLButtonElement>('.menu-trigger')?.focus();
          close();
        }
      }}
      onClick={e => { if (e.target instanceof Element && e.target.closest('a')) close(); }}>
      <div className="nav-wrap wrap">
        <a className="brand" href={base} aria-label={t('Inicio de Vaelik', 'Vaelik homepage')}>
          <Image unoptimized src="/brand/vaelik.svg" width={118} height={29} alt="Vaelik" />
        </a>
        <nav className={'nav-center' + (mobile ? ' expanded' : '')} aria-label={t('Principal', 'Main')} id="nav-main">
          {submenu('product', t('Producto', 'Product'))}
          <a className="nav-label" aria-current={page === 'security' ? 'page' : undefined} href={url(lang, 'security')}>{t('Seguridad', 'Security')}</a>
          <a className="nav-label" href={base + '#mcp'}>{t('Agentes', 'Agents')}</a>
          <a className="nav-label" aria-current={page === 'enterprise' ? 'page' : undefined} href={url(lang, 'enterprise')}>Enterprise</a>
          <a className="nav-label" href={base + '#pricing'}>{t('Precios', 'Pricing')}</a>
          {submenu('resources', t('Recursos', 'Resources'))}
        </nav>
        <div className="nav-end">
          <div className="nav-group language">
            <button className="nav-label" aria-expanded={open === 'language'} aria-controls="nav-language"
              aria-label={t('ES · Idioma español', 'EN · English language')} onClick={() => { setMobile(false); setOpen(open === 'language' ? null : 'language'); }}>
              <Globe size={16} />{lang.toUpperCase()}<ChevronDown size={13} />
            </button>
            <div className="dropdown" id="nav-language" hidden={open !== 'language'}>
              {(['es','en'] as const).map(code => (
                <a key={code} lang={code} hrefLang={code} href={url(code, page)} aria-current={lang === code ? 'true' : undefined}
                  onClick={event => { event.currentTarget.hash = location.hash;
                    if (page === 'enterprise') event.currentTarget.search = location.search; }}>
                  {code === 'en' ? 'English' : 'Español'}
                </a>
              ))}
            </div>
          </div>
          <a className="button light small" href={url(lang, 'download')}>{t('Descargar', 'Download')}<Download size={15} /></a>
          <button className="menu-trigger" aria-label={t('Menú', 'Menu')} aria-controls="nav-main" aria-expanded={mobile}
            onClick={() => { setOpen(null); setMobile(!mobile); }}>{mobile ? <X/> : <Menu/>}</button>
        </div>
      </div>
    </header>
  );
}
