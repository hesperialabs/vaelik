import { notFound } from 'next/navigation';
import { routeFor, pages } from '@/lib/site';
import { seo } from '@/lib/seo';
import { EnterprisePage } from '@/components/EnterprisePage';
import { DownloadPage } from '@/components/DownloadPage';
import { MigrationPage } from '@/components/MigrationPage';
import { SecurityPage } from '@/components/SecurityPage';
import '../../detail-story.css';
import '../../policy.css';
import '../../launch.css';
import '../../migration.css';

export const dynamicParams = false;
export function generateStaticParams({ params: { lang } }: { params: { lang: string } }) {
  if (lang !== 'es' && lang !== 'en') return [];
  return Object.values(pages).map(p => p[lang]).filter(Boolean).map(slug => ({ slug }));
}

type DetailProps = PageProps<'/[lang]/[slug]'>;
async function resolvePage(params: DetailProps['params']) {
  const { lang, slug } = await params;
  if (lang !== 'es' && lang !== 'en') notFound();
  const route = routeFor(lang, slug);
  if (!route || route === 'home') notFound();
  return { lang, route } as const;
}

export async function generateMetadata({ params }: DetailProps) {
  const { lang, route } = await resolvePage(params);
  return seo(lang, route);
}

export default async function Details({ params }: DetailProps) {
  const { lang, route } = await resolvePage(params);
  switch (route) {
    case 'security': return <SecurityPage lang={lang}/>;
    case 'enterprise': return <EnterprisePage lang={lang}/>;
    case 'download': return <DownloadPage lang={lang}/>;
    case 'migration': return <MigrationPage lang={lang}/>;
    default: notFound();
  }
}
