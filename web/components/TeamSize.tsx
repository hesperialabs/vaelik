import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { type Localized, translate } from '@/lib/site';

type Props = Localized & { value: number; onChange: (size: number) => void; id?: string; max?: number };

export function TeamSize({ lang, value, onChange, id, max = 250 }: Props) {
  const t = translate(lang);
  const fill = (100 * (value - 1)) / (max - 1);
  return (
    <input
      className="team-size"
      id={id}
      type="range"
      min={1}
      max={max}
      value={value}
      aria-label={t('Tamaño del equipo', 'Team size')}
      aria-valuetext={value + (value === 1 ? t(' usuario', ' user') : t(' usuarios', ' users'))}
      style={{ backgroundSize: fill + '% 5px, 100% 5px' }}
      onChange={(e) => onChange(e.target.valueAsNumber)}
    />
  );
}

const maxSeats = 10000;

// Keep the slider precise for small teams. Set the scale on direct entry
// and keep it fixed while the visitor compares sizes with the slider.
function sliderLimit(count: number) {
  return [250, 500, 1000, 2500, 5000].find((limit) => count < limit) ?? maxSeats;
}

export function useSeatCount(initialSeats = 25) {
  const [editedSeats, setSeats] = useState<{ value: string; limit: number } | null>(null);
  const seats =
    editedSeats?.value ??
    (Number.isInteger(initialSeats) && initialSeats >= 1 && initialSeats <= maxSeats
      ? String(initialSeats)
      : '25');

  const count = Number(seats);
  const limit = editedSeats?.limit ?? sliderLimit(count);
  const validCount = Number.isInteger(count) && count > 0 && count <= maxSeats;

  function enterSeats(value: string) {
    setSeats({ value, limit: sliderLimit(Number(value)) });
  }

  function adjust(delta: number) {
    enterSeats(String(Math.min(maxSeats, Math.max(1, (Number.isFinite(count) ? Math.trunc(count) : 0) + delta))));
  }

  return { seats, setSeats, enterSeats, adjust, validCount, count, limit };
}
export function SeatControl({ lang, control }: Localized & { control: ReturnType<typeof useSeatCount> }) {
  const t = translate(lang);
  const { seats, setSeats, enterSeats, adjust, validCount, count, limit } = control;
  return (
    <>
      <div className="counter-row">
        <label htmlFor="seats">{t('Usuarios', 'Users')}</label>
        <div>
          <button onClick={() => adjust(-1)} aria-label={t('Quitar usuario', 'Remove user')} disabled={count <= 1}>
            <Minus size={16} />
          </button>
          <input
            id="seats"
            type="number"
            min="1"
            max={maxSeats}
            required
            step="1"
            inputMode="numeric"
            value={seats}
            aria-invalid={!validCount}
            aria-describedby={validCount ? undefined : 'seats-error'}
            onChange={(e) => enterSeats(e.target.value)}
          />
          <button
            onClick={() => adjust(1)}
            aria-label={t('Añadir usuario', 'Add user')}
            disabled={count >= maxSeats}
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
      <TeamSize
        lang={lang}
        value={validCount ? count : 1}
        max={limit}
        onChange={(size) => setSeats({ value: String(size), limit })}
      />
      {!validCount && (
        <p id="seats-error" role="alert">
          {t('Introduce entre 1 y 10.000 usuarios.', 'Enter between 1 and 10,000 users.')}
        </p>
      )}
    </>
  );
}
