'use client';

import { useRef, useState } from 'react';
import { useInView } from 'motion/react';
import { ArrowRight, Building2, Check, CloudSync, Download, Users, SquareTerminal, X } from 'lucide-react';
import { plans, price, dollars, prepaidMonths, type Period } from '@/lib/pricing';
import { translate, url, type Localized } from '@/lib/site';
import { PeriodSwitch } from './PeriodSwitch';

function PaymentSchedule({ lang, period }: Localized & { period: Period }) {
  const t = translate(lang);
  const annual = period === 'year';
  const schedule = useRef<HTMLDivElement>(null);
  const shown = useInView(schedule, { once: true, amount: .65 });
  return (
    <div ref={schedule} className="payment-schedule" data-visible={shown} data-period-view={period}>
      <div key={period} className="month-track" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) =>
          <i key={i} data-included={annual && i >= prepaidMonths} style={{ animationDelay: i * 43 + 'ms' }}/>
        )}
      </div>
      <span>{annual ? t('Un pago anual','One annual payment') : t('12 pagos al año','12 monthly payments')}</span>
    </div>
  );
}

export function Pricing({ lang }: Localized) {
  const t = translate(lang);
  const [period, setPeriod] = useState<Period>('month');
  const [switched, setSwitched] = useState(false);
  const [chosen, choose] = useState<number>(1);
  const dialog = useRef<HTMLDialogElement>(null);
  const captions = [
    { icon: SquareTerminal, desc: t('Todo tu trabajo en local.', 'Your local workspace.'), features: [
      t('SSH, SFTP y túneles', 'SSH, SFTP and tunnels'), t('Hosts y snippets ilimitados', 'Unlimited hosts and snippets'),
      t('Bóveda local cifrada', 'Encrypted local vault'), t('Reproducción de sesiones', 'Session replay'),
    ] },
    { icon: CloudSync, desc: t('Tu bóveda en cada dispositivo.', 'One vault across devices.'), features: [
      t('Todo lo de Community', 'Everything in Community'), t('Sincronización entre dispositivos', 'Cross-device sync'),
      t('Cifrado de extremo a extremo', 'End-to-end encryption'), t('Gestión de dispositivos', 'Device management'),
    ] },
    { icon: Users, desc: t('Acceso para todo tu equipo.', 'Access for your whole team.'), features: [
      t('Todo lo de Sync', 'Everything in Sync'), t('Bóveda compartida', 'Shared team vault'),
      t('Gestión de miembros', 'Team management'), t('Facturación unificada', 'Centralized billing'),
    ] },
    { icon: Building2, desc: t('Control a escala de empresa.', 'Control at company scale.'), features: [
      t('Todo lo de Team', 'Everything in Team'), t('Varias bóvedas de equipo', 'Multiple team vaults'),
      t('Permisos por grupo', 'Group permissions'), t('Soporte prioritario', 'Priority support'),
    ] },
  ];
  const unit = period === 'month' ? t('al mes', 'monthly') : t('al año', 'yearly');
  const annual = period === 'year';
  const selected = plans[chosen];

  function openPlan(index: number) {
    choose(index);
    dialog.current?.showModal();
  }
  return (
    <section id="pricing" className="plans section-pad">
      <div className="wrap">
        <div className="pricing-head">
          <div>
            <div className="tagline">{t('Precios', 'Pricing')}</div>
            <h2 className="title">{t('Empieza ', 'Start ')}<span className="ice">{t('gratis.', 'free.')}</span></h2>
            <p className="intro">{t('Paga solo cuando necesites sincronizar o compartir.', 'Pay only when you need to sync or share.')}</p>
          </div>
          <div className="billing-control">
            <PeriodSwitch lang={lang} period={period} change={value => {
              if (value !== period) { setPeriod(value); setSwitched(true); }
            }}/>
            <PaymentSchedule lang={lang} period={period}/>
          </div>
        </div>
        <div className="plan-grid" data-billing={period} data-switched={switched}>
          {plans.map(({ name, month }, index) => {
            const { icon: Icon, desc, features } = captions[index];
            const total = price(month, period);
            const monthlyYear = month * 12;
            const savings = monthlyYear - total;
            const previous = price(month, annual ? 'month' : 'year');
            return (
              <article key={name} data-plan={name}>
                <h3><Icon size={21}/>{name}</h3>
                <p>{desc}</p>
                <div className="plan-price">
                  <div className="price-digits" key={month ? period : name}>
                    {month > 0 && switched && <i aria-hidden="true" data-previous={dollars(previous, lang)}/>}
                    <strong>{dollars(total, lang)}</strong>
                  </div>
                  {month > 0 && <span>{annual ? t('/año', '/year') : t('/mes', '/mo')}</span>}
                  {annual && month > 0 && <span className="price-reference">
                    <span className="sr-only">{t('Un año con pagos mensuales cuesta ', 'A year of monthly payments costs ')}</span>
                    {dollars(monthlyYear, lang)}
                  </span>}
                </div>
                <p className="plan-note" aria-live="polite" aria-atomic="true">
                  {month === 0 ? t('Sin cuenta ni tarjeta', 'No account or card required') :
                    annual ? <>
                      <span className="sr-only">{dollars(total, lang)} {t('al año por usuario. ', 'a year per user. ')}</span>
                      {dollars(total / 12, lang)}{t('/mes', '/mo')} · <b>{t('Ahorras ', 'Save ')}{dollars(savings, lang)}</b>
                    </> : <>{t('Por usuario · ', 'Per user · ')}{dollars(monthlyYear,lang)}{t(' al año', ' a year')}</>}
                </p>
                {index === 0
                  ? <a className="button secondary" href={url(lang,'download')}>{t('Descargar gratis','Download free')}<Download size={16}/></a>
                  : index === 3
                    ? <a className="button secondary" href={url(lang,'enterprise') + '?period=' + period + '#calculator'}>{t('Calcular precio','Calculate price')}<ArrowRight size={16}/></a>
                    : <button className={index === 1 ? 'button' : 'button secondary'} onClick={() => openPlan(index)}>
                        {index === 1 ? t('Probar 14 días','Try for 14 days') : t('Empezar con Team','Get Team')}<ArrowRight size={16}/>
                      </button>}
                <ul>
                  {features.map(feature => <li key={feature}><Check size={15}/>{feature}</li>)}
                </ul>
              </article>
            );
          })}
        </div>
        <div className="price-foot">
          <p>{t('Precios por usuario en USD. El plan anual se paga por adelantado.', 'Prices in USD per user. Annual plans are paid upfront.')}</p>
          <a className="link" href={url(lang, 'migration') + '#compare'}>{t('Comparar con Termius', 'Compare with Termius')}<ArrowRight size={16}/></a>
        </div>
      </div>
      <dialog className="plan-dialog" ref={dialog} aria-labelledby="plan-heading"
        onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div>
          <button className="dialog-close" aria-label={t('Cerrar', 'Close')} onClick={() => dialog.current?.close()}><X size={20}/></button>
          <span className="tagline">{t('Tu plan', 'Your plan')}</span>
          <h3 id="plan-heading">Vaelik {selected.name}</h3>
          <p className="dialog-amount">{dollars(price(selected.month, period), lang)} USD {unit} {t('por usuario','per user')}</p>
          <p>{chosen === 1
            ? t('Abre Vaelik y elige Sync en los ajustes de tu cuenta. Pruébalo durante 14 días sin tarjeta.', 'Open Vaelik and choose Sync in account settings. Try it for 14 days without a credit card.')
            : t('Abre Vaelik y crea un equipo desde los ajustes de tu cuenta. Invita a tus compañeros y elige qué bóveda compartir.', 'Open Vaelik and create a team in account settings. Invite your teammates and choose a vault to share.')}</p>
          {annual && <>
            <p>{t('Un pago por los 12 meses. Incluye dos meses gratis.', 'One payment for 12 months, including two months free.')}</p>
            <div className="billing-months" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => (
                <span key={i} data-free={i >= prepaidMonths} style={{ animationDelay: (i * 43) + 'ms' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
              ))}
            </div>
          </>}
          <a className="button" href={url(lang,'download')}><Download size={17}/>{t('Descargar Vaelik', 'Download Vaelik')}</a>
        </div>
      </dialog>
    </section>
  );
}
