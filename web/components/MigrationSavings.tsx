'use client';

import { useRef, useState } from 'react';
import { useInView } from 'motion/react';
import { ArrowRight, ArrowUpRight, TrendingDown } from 'lucide-react';
import { dollars, plans, type Period, prepaidMonths, price } from '@/lib/pricing';
import { type Localized, competitor, translate, url } from '@/lib/site';
import { SeatControl, useSeatCount } from './TeamSize';
import { PeriodSwitch } from './PeriodSwitch';

function Bill({
  lang,
  label,
  unit,
  months,
  count,
  valid,
  ratio,
}: Localized & {
  label: string;
  unit: number;
  months: number;
  count: number;
  valid: boolean;
  ratio: number;
}) {
  const amount = unit * months * count;
  return (
    <div className="bill-row">
      <dt>{label}</dt>
      <dd>{valid ? dollars(amount, lang) : '—'}</dd>
      <dd className="bill-track" aria-hidden="true">
        <i style={{ transform: 'scaleX(' + (valid ? ratio : 0) + ')' }} />
      </dd>
      <dd className="bill-math">
        {valid && (
          <>
            {dollars(unit, lang)} × {count}{' '}
            {count === 1 ? (lang === 'es' ? 'usuario' : 'user') : lang === 'es' ? 'usuarios' : 'users'} × {months}{' '}
            {lang === 'es' ? 'meses' : 'months'}
          </>
        )}
      </dd>
    </div>
  );
}

// Animate only the digits that change. The formatted total is never
// interpolated, including while a visitor is dragging the seat slider.
function SavingDigits({ value }: { value: string }) {
  return (
    <strong className="saving-amount">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">
        {[...value].map((c, i) => (
          <span key={value.length - i + '-' + c}>{c}</span>
        ))}
      </span>
    </strong>
  );
}

export function MigrationSavings({ lang }: Localized) {
  const t = translate(lang);
  const [selected, select] = useState(2);
  const [period, change] = useState<Period>('year');
  const seats = useSeatCount();
  const { count, validCount } = seats;
  const { name, benchmark, month, rate } = plans[selected];
  const annual = period === 'year';
  const months = annual ? prepaidMonths : 12;
  const competitorYearly = rate * 12;
  const vaelikYearly = price(month, period) * (annual ? 1 : 12);
  const totalSaved = (competitorYearly - vaelikYearly) * count;
  const paidShare = competitorYearly ? vaelikYearly / competitorYearly : 0;
  const savedShare = (1 - paidShare).toLocaleString(lang === 'es' ? 'es-ES' : 'en-US', {
    style: 'percent',
    maximumFractionDigits: 1,
  });
  const total = validCount ? dollars(totalSaved, lang) : '—';
  const quote = url(lang, 'enterprise') + `?seats=${count}&period=${period}&quote=custom#calculator`;
  const comparison = useRef<HTMLDivElement>(null);
  const visible = useInView(comparison, { once: true, amount: 0.22 });
  return (
    <>
      <div className="savings-heading">
        <div>
          <div className="tagline">
            <TrendingDown size={17} />
            {t('Ahorro anual', 'Annual savings')}
          </div>
          <h2 className="title" id="savings-title">
            {t('¿Cuánto ', 'How much could you ')}
            <span className="ice">{t('ahorrarías?', 'save?')}</span>
          </h2>
        </div>
        <a className="link" href="#import">
          {t('Ver guía de migración', 'Migration guide')}
          <ArrowRight size={17} />
        </a>
      </div>
      <div
        className="migration-calculator"
        data-plan={name}
        data-view={visible}
        data-paid={validCount && rate > 0}
      >
        <div className="migration-fields">
          <fieldset>
            <legend>{t('Tu plan de Termius', 'Your Termius plan')}</legend>
            <div className="savings-plans">
              {plans.map((plan, i) => (
                <button key={plan.benchmark} aria-pressed={i === selected} onClick={() => select(i)}>
                  {plan.benchmark}
                </button>
              ))}
            </div>
          </fieldset>
          <SeatControl lang={lang} control={seats} />
          <fieldset className="savings-billing">
            <legend>{t('Facturación de Vaelik', 'Vaelik billing')}</legend>
            {rate ? (
              <PeriodSwitch lang={lang} period={period} change={change} />
            ) : (
              <p>{t('Community es gratis.', 'Community is free.')}</p>
            )}
          </fieldset>
        </div>
        <div className="migration-result" ref={comparison}>
          <div className="savings-label">{t('Tu ahorro en 12 meses', 'Your savings over 12 months')}</div>
          <div className="savings-result" role="status" aria-atomic="true">
            <span className="sr-only">{t('Ahorro anual', 'Annual savings')} · </span>
            <SavingDigits value={total} />
            {validCount && <span>USD</span>}
            {validCount && rate > 0 && (
              <span className="savings-percent">
                <TrendingDown size={17} />
                {savedShare}
              </span>
            )}
          </div>
          <dl className="bill-pair" aria-label={t('Coste anual en USD', 'Annual cost in USD')}>
            <Bill
              lang={lang}
              label={'Termius ' + benchmark}
              unit={rate}
              months={12}
              count={count}
              valid={validCount}
              ratio={rate ? 1 : 0}
            />
            <Bill
              lang={lang}
              label={'Vaelik ' + name}
              unit={month}
              months={months}
              count={count}
              valid={validCount}
              ratio={paidShare}
            />
          </dl>
        </div>
      </div>
      <div className="savings-context">
        <p>
          {t(
            'Precios en USD. Termius aplica su tarifa con pago anual. En Vaelik, el pago anticipado incluye dos meses gratis. Las funciones de los planes varían.',
            'Prices in USD. Termius rates assume annual billing. Prepay for Vaelik and get two months free. Plan features vary.'
          )}{' '}
          <a href={competitor}>
            {t('Tarifas de Termius · 1 ene 2027', 'Termius pricing · Jan 1, 2027')}
            <ArrowUpRight size={14} />
          </a>
        </p>
        {validCount && (
          <a className="link" href={quote}>
            {t('Comparar mi oferta Enterprise', 'Compare my Enterprise quote')}
            <ArrowRight size={16} />
          </a>
        )}
      </div>
    </>
  );
}
