'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { competitor, type Localized, translate } from '@/lib/site';
import { usePageUrl } from '@/lib/browser';
import { dollars, plans, type Period, price, prepaidMonths } from '@/lib/pricing';
import { SeatControl, useSeatCount } from './TeamSize';
import { PeriodSwitch } from './PeriodSwitch';

const enterprise = plans[3];
export function Calculator({ lang }: Localized) {
  const t = translate(lang);
  const page = usePageUrl();
  const [selection, change] = useState<Period | null>(null);
  const period = selection ?? (page?.searchParams.get('period') === 'month' ? 'month' : 'year');
  const initialSeats = Number(page?.searchParams.get('seats'));
  const control = useSeatCount(initialSeats);
  const { count, validCount } = control;
  const [quote, setQuote] = useState('');
  const [customChoice, setCustom] = useState<boolean | null>(null);
  const custom = customChoice ?? page?.searchParams.get('quote') === 'custom';
  const annualBenchmark = custom ? Number(quote.replace(',', '.')) : count * enterprise.rate * 12;
  const validQuote = !custom || (/^\d{1,10}([.,]\d{1,2})?$/.test(quote) && annualBenchmark > 0);
  const valid = validCount && validQuote;
  const annual = period === 'year';
  // Use the lower of the list price and half of a comparable annual quote.
  const standard = price(enterprise.month, period, count);
  const compared = (annualBenchmark / 24) * (annual ? prepaidMonths : 1);
  const cents = Math.floor(Math.min(standard, compared) * 100 + 1e-6);
  const total = cents / 100;
  const yearly = total * (annual ? 1 : 12);
  const saving = annualBenchmark - yearly;
  const unit = annual ? t('al año', 'per year') : t('al mes', 'per month');
  const money = (x: number) => (valid ? dollars(x, lang) : '—');
  const breakdown = valid
    ? count +
      (count === 1 ? t(' usuario · ', ' user · ') : t(' usuarios · ', ' users · ')) +
      money(total / count) +
      ' ' +
      unit +
      t(' por usuario', ' per user')
    : '—';
  const comparison = custom ? t('Tu oferta anual', 'Your annual quote') : 'Termius Business';
  const report = [
    'Vaelik Enterprise · USD',
    breakdown,
    money(total) + ' USD ' + unit,
    t('Coste anual de Vaelik', 'Vaelik annual cost') + '   ' + money(yearly),
    comparison + '   ' + money(annualBenchmark),
    t('Ahorro anual', 'Annual savings') + '   ' + money(saving),
    annual ? t('Pago anual anticipado. Dos meses gratis.', 'Annual prepayment. Two months free.') : '',
    custom
      ? t('Estimación sujeta a la validación de tu oferta.', 'Estimate subject to validation of your quote.')
      : competitor,
  ]
    .filter(Boolean)
    .join('\n');

  // The exported HTML has default prices until React reads the URL and attaches the controls.
  return (
    <section className="panel calculator" id="calculator" aria-labelledby="calc-head" inert={page === null}>
      <h2 id="calc-head">{t('Calcula el precio', 'Calculate your price')}</h2>
      <SeatControl lang={lang} control={control} />
      <PeriodSwitch lang={lang} period={period} change={change} />
      <label className="quote-switch">
        <input type="checkbox" checked={custom} onChange={(e) => setCustom(e.target.checked)} />
        {t('Tengo una oferta de Termius Enterprise', 'I have a Termius Enterprise quote')}
      </label>
      {custom && (
        <div className="quote-field">
          <label htmlFor="quote">
            {t('Total anual para todo el equipo en USD', 'Annual total for your entire team in USD')}
          </label>
          <input
            id="quote"
            inputMode="decimal"
            placeholder="9000"
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            aria-invalid={!validQuote}
          />
          {!validQuote && (
            <p role="alert">{t('Introduce un importe positivo en USD.', 'Enter a positive amount in USD.')}</p>
          )}
          <p>
            {t(
              'Comparamos nuestra tarifa con el 50 % de tu oferta y aplicamos la menor. El pago anual añade dos meses gratis. Estimación sujeta a validación.',
              'We take the lower of our list price and 50% of your quote, then add two months free for annual prepayment. Subject to validation.'
            )}
          </p>
        </div>
      )}
      <div className="calc-result" aria-live="polite">
        <div>
          <strong key={period}>{money(total)}</strong> USD {unit}
        </div>
        <p>{breakdown}</p>
        <dl>
          <div>
            <dt>{t('Vaelik al año', 'Vaelik per year')}</dt>
            <dd>{money(yearly)}</dd>
          </div>
          <div>
            <dt>{comparison}</dt>
            <dd>{money(annualBenchmark)}</dd>
          </div>
          <div>
            <dt>{t('Ahorro anual', 'Annual savings')}</dt>
            <dd>{money(saving)}</dd>
          </div>
        </dl>
        {valid && (
          <div aria-hidden="true" className="savings-bar">
            <i style={{ transform: 'scaleX(' + yearly / annualBenchmark + ')' }} />
          </div>
        )}
      </div>
      {valid ? (
        <a
          className="button"
          href={'data:text/plain;charset=utf-8,' + encodeURIComponent(report)}
          download="Vaelik-Enterprise.txt"
        >
          <Download size={16} />
          {t('Descargar presupuesto', 'Download estimate')}
        </a>
      ) : (
        <button disabled className="button">
          {t('Descargar presupuesto', 'Download estimate')}
        </button>
      )}
      {!custom && (
        <p className="calc-ref">
          {t('Referencia anual con ', 'Annual reference at ')}
          <a href={competitor}>Termius Business</a> · {dollars(enterprise.rate, lang)}{' '}
          {t('al mes por usuario.', 'per user per month.')}
        </p>
      )}
    </section>
  );
}
