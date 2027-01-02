'use client';

import { useEffect, useState } from 'react';
import { motion, useMotionValueEvent, useTransform } from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  Building2,
  History,
  Server,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { type Localized, translate } from '@/lib/site';
import { dollars, plans, price } from '@/lib/pricing';
import { hosts } from '../Hosts';
import { useArrivalPlayback, usePhaseIndex } from './arrival';
import { type DetailKind, detailDuration, shift } from './timing';
import { identitySteps, shiftSteps } from './chapters';
import { Identity } from './Identity';
import { Shift, ShiftTime, AuditLog } from './Shift';
import { SceneCanvas } from './SceneCanvas';

function PriceLink({ lang }: Localized) {
  const t = translate(lang);
  const monthly = plans[3].month;
  return (
    <div className="detail-price">
      <span>
        {dollars(monthly, lang)}
        {t('/mes o ', '/mo or ')}
        {dollars(price(monthly, 'year'), lang)}
        {t('/año por usuario', '/yr per user')}
      </span>
      <a className="link" href="#calculator">
        {t('Calcular precio', 'Calculate price')}
        <ArrowDown size={15} />
      </a>
    </div>
  );
}

export function DetailStory({ lang, kind }: Localized & { kind: DetailKind }) {
  const t = translate(lang);
  const security = kind === 'security';
  const { progress, replay } = useArrivalPlayback(detailDuration);
  const time = useTransform(progress, [0, 1], [0, detailDuration]);
  const [same, setSame] = useState(false);
  const [audit, setAudit] = useState(false);
  const [rotated, setRotated] = useState(false);
  const [delivered, setDelivered] = useState(false);
  const chapters = security ? identitySteps(lang, same) : shiftSteps(lang, delivered);
  const chapter = chapters[usePhaseIndex(progress, chapters, detailDuration)];
  const height = useTransform(time, [0, 5, 10, 14, detailDuration], ['0%', '-5%', '-2%', '-4%', '0%']);
  const light = useTransform(
    time,
    [0, 4, 9, 14, detailDuration],
    security ? [0.64, 0.92, 0.73, 0.49, 0.58] : [0.55, 0.65, 0.98, 0.63, 0.74]
  );
  useMotionValueEvent(progress, 'change', (value) => {
    if (security) return;
    const seconds = value * detailDuration;
    if (!rotated && seconds >= shift.rotate) setRotated(true);
    if (!delivered && seconds >= shift.deliver) setDelivered(true);
  });
  useEffect(replay, [replay]);

  useEffect(() => {
    if (!audit) return;
    function onEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') setAudit(false);
    }
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, [audit]);

  function inspect() {
    if (security) {
      setSame(!same);
      // Compare the other key immediately, skipping the initial exchange.
      replay(9.6, 2.6);
    } else {
      if (!audit) progress.jump(1);
      setAudit(!audit);
    }
  }
  const warning = security && !same && chapter.id === 'decision';
  const title = audit ? t('El relevo queda registrado', 'Handover recorded') : chapter.title;
  const description = audit
    ? t('Consulta quién hizo cada cambio y a qué hora.', 'See who made each change and when.')
    : chapter.text;
  const action = security
    ? same
      ? t('Simular cambio', 'Simulate change')
      : t('Simular coincidencia', 'Simulate a match')
    : audit
      ? t('Volver al relevo', 'Back to handover')
      : t('Ver registro', 'View audit log');
  const Icon = warning ? ShieldAlert : audit ? History : chapter.icon;
  const Action = security ? ArrowLeftRight : audit ? ArrowLeft : History;

  return (
    <section
      className="detail-story"
      id={security ? 'identity' : 'handover'}
      data-kind={kind}
      aria-labelledby="detail-heading"
    >
      <div
        className="detail-stage illustration-stage"
        data-phase={audit ? 'audit' : chapter.id}
        data-delivered={security ? undefined : delivered}
      >
        <motion.div className="detail-glow" aria-hidden="true" style={{ y: height, opacity: light }} />
        <div className="detail-heading">
          <div className="tagline">
            {security ? (
              <>
                <ShieldCheck size={17} />
                {t('Seguridad SSH', 'SSH security')}
              </>
            ) : (
              <>
                <Building2 size={17} />
                Vaelik Enterprise
              </>
            )}
          </div>
          <h1 id="detail-heading">
            {security ? t('Misma IP. ', 'Same IP. ') : t('Cambio de ', 'Shift ')}
            <span className="ice">
              {security
                ? same
                  ? t('Misma huella.', 'Same fingerprint.')
                  : t('Otra huella.', 'New fingerprint.')
                : t('guardia.', 'handover.')}
            </span>
          </h1>
          {!security && <PriceLink lang={lang} />}
        </div>
        <div className="detail-diagram">
          <div className="detail-meta">
            {security ? (
              <>
                <Server size={16} />
                {hosts[0].name}
                <i />
                {hosts[0].address}:22
              </>
            ) : (
              <ShiftTime progress={time} lang={lang} />
            )}
          </div>
          <div className="detail-world">
            <SceneCanvas progress={time} kind={kind} sameKey={same} />
            {security ? (
              <Identity lang={lang} progress={time} sameKey={same} phase={chapter.id} />
            ) : audit ? (
              <AuditLog lang={lang} />
            ) : (
              <Shift lang={lang} progress={time} rotated={rotated} phase={chapter.id} delivered={delivered} />
            )}
          </div>
        </div>
        <div className="detail-caption" data-warning={warning}>
          <Icon className="caption-icon" size={23} />
          <div role="status" aria-atomic="true">
            <div key={audit ? 'audit' : chapter.id}>
              <strong>{title}</strong>
              <p>{description}</p>
            </div>
          </div>
          <button className="button secondary small detail-action" onClick={inspect}>
            <Action size={16} />
            {action}
          </button>
        </div>
      </div>
    </section>
  );
}
