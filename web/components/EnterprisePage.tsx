import { ArrowRight, Building2, Headset, UsersRound, Vault } from 'lucide-react';
import { type Localized, translate, url } from '@/lib/site';
import { plans, price, dollars } from '@/lib/pricing';
import { Calculator } from './Calculator';
import { Closing } from './Closing';
import { DetailStory } from './detail/DetailStory';
import { PolicyDemo } from './detail/PolicyDemo';

export function EnterprisePage({ lang }: Localized) {
  const t = translate(lang);
  const monthly = plans[3].month;
  return (
    <>
      <DetailStory lang={lang} kind="enterprise"/>
      <PolicyDemo lang={lang}/>
      <section className="detail-top detail-after enterprise-top">
        <div className="wrap split-detail">
          <div>
            <div className="tagline"><Building2 size={17}/>Vaelik Enterprise</div>
            <h2 className="title">{t('Un precio ', 'One price ')}<span className="ice">{t('por persona.', 'per person.')}</span></h2>
            <p className="intro">{t('Calcula el coste para todo tu equipo. Al pagar el año por adelantado, cada persona recibe doce meses por el precio de diez.', 'See the cost for your whole team. Pay upfront for a year and get twelve months for the price of ten per person.')}</p>
            <p className="enterprise-rate">{dollars(monthly,lang)} {t('al mes o ', 'a month or ')}{dollars(price(monthly,'year'),lang)} {t('al año por usuario.', 'a year per user.')}</p>
            <a className="link" href={url(lang, 'security')}>{t('Revisar la seguridad','Review security')}<ArrowRight size={18}/></a>
          </div>
          <Calculator lang={lang}/>
        </div>
      </section>
      <section className="wrap detail-body">
        <h2 className="title">{t('Accesos que siguen a tu equipo.', 'Access that moves with your team.')}</h2>
        <div className="feature-grid">
          <article><Vault/><h3>{t('Separa las bóvedas','Separate your vaults')}</h3><p>{t('Organiza servidores y credenciales por proyecto o entorno. Cada equipo ve las bóvedas que necesita.', 'Organize servers and credentials by project or environment. Each team sees the vaults it needs.')}</p></article>
          <article><UsersRound/><h3>{t('Gestiona los permisos','Manage permissions')}</h3><p>{t('Asigna accesos por grupo. Define qué proveedores de IA puede usar tu equipo o desactiva el acceso de agentes por MCP.', 'Grant access by group. Choose which AI providers your team can use or turn off MCP agent access.')}</p></article>
          <article><Headset/><h3>{t('Recibe ayuda prioritaria','Get priority support')}</h3><p>{t('Coordina la migración de tus hosts y la incorporación de nuevos usuarios con ayuda del equipo de Vaelik.', 'Get help from the Vaelik team to coordinate host migration and onboard new users.')}</p></article>
        </div>
        <div className="resource-links">
          <a className="link" href={url(lang,'security') + '#agent-security'}>{t('Políticas para agentes y MCP', 'Agent and MCP policies')}<ArrowRight size={17}/></a>
        </div>
      </section>
      <Closing lang={lang}/>
    </>
  );
}
