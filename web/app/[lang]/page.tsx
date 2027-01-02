import { SecuritySection } from '@/components/SecuritySection';
import { EnterpriseStrip, SyncSection, Closing } from '@/components/Closing';
import { Pricing } from '@/components/Pricing';
import { Workspace } from '@/components/Workspace';
import { AgentSection } from '@/components/AgentSection';
import { Hero } from '@/components/Hero';
import { type PageProps } from '@/lib/site';
import { seo } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps) {
  return seo((await params).lang, 'home');
}

export default async function Home({ params }: PageProps) {
  const { lang } = await params;
  return (
    <>
      <Hero lang={lang} />
      <SecuritySection lang={lang} />
      <AgentSection lang={lang} />
      <Workspace lang={lang} />
      <SyncSection lang={lang} />
      <EnterpriseStrip lang={lang} />
      <Pricing lang={lang} />
      <Closing lang={lang} />
    </>
  );
}
