import type { Lang } from './site';

export const plans = [
  { name: 'Community', month: 0, benchmark: 'Starter', rate: 0 },
  { name: 'Sync', month: 5, benchmark: 'Pro', rate: 10 },
  { name: 'Team', month: 10, benchmark: 'Team', rate: 20 },
  { name: 'Enterprise', month: 15, benchmark: 'Business', rate: 30 },
] as const;

export type Period = 'month' | 'year';
export const prepaidMonths = 10;

export function price(month: number, period: Period, seats = 1) {
  return month * (period === 'year' ? prepaidMonths : 1) * seats;
}
export function dollars(n: number, lang: Lang) {
  return '$' + n.toLocaleString(lang === 'es' ? 'es-ES' : 'en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2, useGrouping: 'always' });
}
