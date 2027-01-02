import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { translate } from '@/lib/site';
import '../globals.css';

const sans = localFont({
  src: '../../node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2',
  display: 'swap', weight: '400 700', variable: '--font-instrument',
});
const mono = localFont({
  src: '../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
  display: 'swap', weight: '100 800', variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://vaelik.com'),
  icons: { icon: '/brand/mark.svg' },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: '#060b11', colorScheme: 'dark' };
export const dynamicParams = false;
export const generateStaticParams = () => [{ lang: 'es' }, { lang: 'en' }];

export default async function Layout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (lang !== 'en' && lang !== 'es') notFound();
  return (
    <html lang={lang} className={sans.variable + ' ' + mono.variable} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">{translate(lang)('Saltar al contenido', 'Skip to content')}</a>
        <Header lang={lang} />
        <main id="main">{children}</main>
        <Footer lang={lang} />
      </body>
    </html>
  );
}
