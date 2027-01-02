export type Lang = 'es' | 'en';
export type Localized = { lang: Lang };
export type PageProps = { params: Promise<Localized> };

export function translate(lang: Lang) {
  return (es: string, en: string) => lang === 'es' ? es : en;
}

export const pages = {
  home: { es: '', en: '' },
  security: { es: 'seguridad', en: 'security' },
  enterprise: { es: 'enterprise', en: 'enterprise' },
  migration: { es: 'desde-termius', en: 'from-termius' },
  download: { es: 'descargar', en: 'download' },
} as const;

export type Route = keyof typeof pages;
export function url(lang: Lang, page: Route = 'home') {
  const slug = pages[page][lang];
  return '/' + lang + (slug ? '/' + slug : '');
}
export function routeFor(lang: Lang, slug: string) {
  return (Object.keys(pages) as Route[]).find(key => pages[key][lang] === slug);
}

export const repository = 'https://github.com/hesperialabs/vaelik';
export const version = '0.5.0-beta.1';
export const release = repository + '/releases/tag/v' + version;
export const files = repository + '/releases/download/v' + version + '/';
export const docs = repository + '/blob/v' + version + '/docs/';
export const competitor = 'https://termius.com/pricing';
