'use client';

import { useState } from 'react';
import { TeamSize } from './TeamSize';
import { ArrowUpRight } from 'lucide-react';
import { type Localized, translate, url } from '@/lib/site';
import { dollars, plans, price } from '@/lib/pricing';

export function SeatPreview({ lang }: Localized) {
  const t = translate(lang);
  const [seats, setSeats] = useState(25);
  const { month } = plans[3];
  const total = price(month, 'year', seats);
  const saved = price(month, 'month', seats) * 12 - total;
  return (
    <div className="seat-preview">
      <label htmlFor="team-size">
        <span><b>{seats}</b> {seats === 1 ? t('usuario', 'user') : t('usuarios', 'users')}</span>
        <span>{t('Pago anual', 'Paid annually')}</span>
      </label>
      <TeamSize id="team-size" lang={lang} value={seats} onChange={setSeats}/>
      <div aria-live="polite" aria-atomic="true">
        <strong>{dollars(total, lang)} <small>USD</small></strong>
        <div className="seat-saving">{t('Ahorras ', 'Save ')}{dollars(saved, lang)} {t('frente al pago mensual.', 'over monthly billing.')}</div>
      </div>
      <a className="button secondary small" href={url(lang, 'enterprise') + '?seats=' + seats + '&period=year#calculator'}>
        {t('Ver presupuesto', 'View estimate')}<ArrowUpRight size={16}/>
      </a>
    </div>
  );
}
