import { type Period } from '@/lib/pricing';
import { type Lang, translate } from '@/lib/site';

export function PeriodSwitch({ lang, period, change }: { lang: Lang, period: Period, change: (value: Period) => void }) {
  const t = translate(lang);
  return (
    <div className="period-switch" data-selected={period} role="group" aria-label={t('Periodo de facturación','Billing period')}>
      <button type="button" data-period="month" aria-pressed={period === 'month'} onClick={() => change('month')}>
        {t('Mensual', 'Monthly')}
      </button>
      <button type="button" data-period="year" aria-pressed={period === 'year'} onClick={() => change('year')}>
        {t('Anual', 'Annual')}<span>{t('2 meses gratis', '2 months free')}</span>
      </button>
    </div>
  );
}
