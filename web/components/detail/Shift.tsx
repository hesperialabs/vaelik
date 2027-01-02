import { Clock3, Check, Minus, History, Server, UserMinus, UserPlus, KeyRound } from 'lucide-react';
import { motion, useTransform } from 'motion/react';
import { type Localized, translate } from '@/lib/site';
import { type StoryProps } from '../story/timeline';
import { dutyClock, shift } from './timing';

export function ShiftTime({ progress, lang }: StoryProps) {
  const clock = useTransform(progress, dutyClock);
  return (
    <>
      <Clock3 size={16} />
      <motion.time>{clock}</motion.time>
      <i />
      {translate(lang)('Grupo Guardia', 'On-call group')}
    </>
  );
}

function Badge({
  progress,
  lang,
  incoming,
  active,
  delivered,
}: StoryProps & { incoming: boolean; active: boolean; delivered?: boolean }) {
  const t = translate(lang);
  const handoff = incoming ? shift.add : shift.remove;
  const rotation = useTransform(
    progress,
    [handoff - 1.15, handoff - 0.5, handoff + 0.12, handoff + 1.1],
    incoming ? [0, -10, 3, 0] : [0, -3, 10, 0]
  );
  const movement = useTransform(
    progress,
    [handoff - 0.95, handoff, handoff + 0.95],
    incoming ? [9, -4, 0] : [0, -4, 9]
  );
  const shine = useTransform(progress, [handoff - 0.89, handoff + 0.9], ['-120%', '120%']);
  const arriving = useTransform(progress, [shift.deliver - 0.55, shift.deliver + 1.45], ['-120%', '120%']);
  const delivery = useTransform(
    progress,
    [shift.deliver - 0.18, shift.deliver + 0.23, shift.deliver + 0.65],
    [1, 1.035, 1]
  );
  return (
    <motion.div
      className="duty-card"
      data-person={incoming ? 'ines' : 'leo'}
      data-on={active}
      style={{ rotateY: rotation, y: movement, scale: incoming ? delivery : 1 }}
    >
      <div className="duty-id">
        <b aria-hidden="true">{incoming ? 'IV' : 'LR'}</b>
        <span>SRE</span>
      </div>
      <div className="duty-name">
        {incoming ? 'Inés' : 'Leo'}
        <span>{incoming ? ' Vidal' : ' Ríos'}</span>
      </div>
      <div className="duty-role">
        {active ? <Check /> : <Minus />}
        {active ? t('De guardia', 'On call') : t('Sin turno', 'Off duty')}
      </div>
      {delivered ? (
        <div className="handover-receipt">
          <Server />
          prod-eu-04
        </div>
      ) : (
        <div className="duty-code" />
      )}
      <motion.i aria-hidden="true" style={{ x: shine }} />
      {incoming && <motion.i aria-hidden="true" style={{ x: arriving }} />}
    </motion.div>
  );
}

export function Shift({
  progress,
  lang,
  phase,
  rotated,
  delivered,
}: StoryProps & { phase: string; rotated: boolean; delivered: boolean }) {
  const t = translate(lang);
  const leoOnCall = phase === 'watch' || phase === 'add';
  return (
    <div className="duty-badges">
      <Badge progress={progress} lang={lang} incoming={false} active={leoOnCall} />
      <Badge progress={progress} lang={lang} incoming active={phase !== 'watch'} delivered={delivered} />
      <div className="production-name">
        {t('Producción', 'Production')}
        <span>{phase === 'server' && !delivered ? 'prod-eu-04' : t('Clave v', 'Key v') + (rotated ? '18' : '17')}</span>
      </div>
    </div>
  );
}

export function AuditLog({ lang }: Localized) {
  const t = translate(lang);
  const records = [
    {
      at: shift.add,
      Icon: UserPlus,
      action: t('Marta Gil añade a Inés a Guardia.', 'Marta Gil adds Inés to On-call.'),
    },
    {
      at: shift.remove,
      Icon: UserMinus,
      action: t('Marta Gil retira a Leo del grupo.', 'Marta Gil removes Leo from the group.'),
    },
    { at: shift.rotate, Icon: KeyRound, action: t('La bóveda pasa a la clave v18.', 'The vault rotates to key v18.') },
    { at: shift.publish, Icon: Server, action: t('Marta Gil añade prod-eu-04.', 'Marta Gil adds prod-eu-04.') },
  ];
  return (
    <section className="duty-log" aria-labelledby="log-title">
      <h2 id="log-title">
        <History size={20} />
        {t('Registro de Producción', 'Production audit log')}
      </h2>
      <ol>
        {records.map(({ at, Icon, action }) => (
          <li key={at}>
            <time>{dutyClock(at)}</time>
            <Icon size={17} />
            <span>{action}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
