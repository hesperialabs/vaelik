'use client';

import { useState } from 'react';
import { importExamples } from '@/lib/imports';
import { AlertCircle, ArrowRight, Check, Folder, Server } from 'lucide-react';
import { translate, type Localized, url } from '@/lib/site';

export function ImportDemo({ lang }: Localized) {
  const t = translate(lang);
  const [ids, setIds] = useState(['web-1']);
  const [review, setReview] = useState(false);
  const inventory = importExamples(lang);
  return (
    <div className="panel import-panel">
      <h2>
        {review ? t('Resumen de importación', 'Import summary') : t('Elige varios hosts', 'Choose multiple hosts')}
      </h2>
      <p>
        {t('Hosts de ejemplo. Todo ocurre en tu navegador.', 'Sample hosts. Everything stays in your browser.')}
      </p>
      <div className="import-list">
        <div>
          <Folder size={16} /> Termius{' '}
          <span>
            {ids.length} / {inventory.length}
          </span>
        </div>
        {inventory.map(({ name, user, domain, item }) =>
          review && !ids.includes(name) ? null : (
            <label key={name}>
              {review ? (
                <Check size={16} />
              ) : (
                <input
                  type="checkbox"
                  name="host"
                  checked={ids.includes(name)}
                  onChange={(e) => setIds(e.target.checked ? [...ids, name] : ids.filter((host) => host !== name))}
                />
              )}
              <Server size={17} />
              <span>
                {name}
                <small>
                  {user}@{domain}.example.com
                </small>
              </span>
              <em>{item}</em>
            </label>
          )
        )}
      </div>
      <div className="import-notes" aria-live="polite">
        {ids.includes('lab-mosh') && (
          <p>
            <AlertCircle size={16} />
            {t(
              'lab-mosh se conecta por SSH. Activa Mosh de nuevo en Vaelik.',
              'lab-mosh connects over SSH. Re-enable Mosh in Vaelik.'
            )}
          </p>
        )}
        {ids.includes('bastion') && (
          <p>
            <AlertCircle size={16} />
            {t('Vuelve a configurar la cadena de saltos de bastion.', 'Recreate the jump chain for bastion.')}
          </p>
        )}
        {!ids.length && <p>{t('Selecciona al menos un host.', 'Select at least one host.')}</p>}
        {ids.length > 0 && (
          <p>
            <Check size={16} />
            {t('El origen permanece intacto.', 'Original data stays unchanged.')}
          </p>
        )}
      </div>
      {review ? (
        <div className="import-actions">
          <button onClick={() => setReview(false)}>{t('Editar selección', 'Edit selection')}</button>
          <a className="button small" href={url(lang, 'download')}>
            {t('Obtener Vaelik', 'Get Vaelik')}
            <ArrowRight size={15} />
          </a>
        </div>
      ) : (
        <button className="button" disabled={!ids.length} onClick={() => setReview(true)}>
          {t('Revisar selección', 'Review selection')}
          <ArrowRight size={17} />
        </button>
      )}
    </div>
  );
}
