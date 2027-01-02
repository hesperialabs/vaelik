import {
  Cable,
  KeyRound,
  ScanLine,
  Server,
  ShieldCheck,
  ShieldAlert,
  Mountain,
  UsersRound,
  UserPlus,
  CloudCheck,
} from 'lucide-react';
import { type Lang, translate } from '@/lib/site';
import { identity, shift } from './timing';

export function identitySteps(lang: Lang, same: boolean) {
  const t = translate(lang);
  return [
    {
      id: 'host',
      at: identity.host,
      icon: Server,
      title: t('¿Es el servidor que conoces?', 'Is this the server you know?'),
      text: t(
        'Incluso con SSH poscuántico, Vaelik verifica la identidad del servidor antes de iniciar sesión.',
        'Even with post-quantum SSH, Vaelik checks the server’s identity before you sign in.'
      ),
    },
    {
      id: 'exchange',
      at: identity.exchange,
      icon: Cable,
      title: t('Intercambio poscuántico', 'Post-quantum key exchange'),
      text: t(
        'Vaelik y prod-eu-01 combinan ML‑KEM‑768 y X25519 para acordar el secreto de esta sesión.',
        'Vaelik and prod-eu-01 combine ML‑KEM‑768 and X25519 to agree on a session secret.'
      ),
    },
    {
      id: 'fingerprints',
      at: identity.fingerprints,
      icon: Mountain,
      title: t('Una huella por clave', 'A fingerprint for each key'),
      text: t(
        'A la izquierda, la huella que guardaste para prod-eu-01. A la derecha, la que presenta hoy.',
        'On the left is the fingerprint you saved for prod-eu-01. On the right is the one it presents today.'
      ),
    },
    {
      id: 'compare',
      at: identity.compare,
      icon: ScanLine,
      title: t('Verificación de identidad', 'Checking server identity'),
      text: t(
        'Vaelik compara la clave de host recibida con la que marcaste como fiable.',
        'Vaelik checks the server’s host key against the one you trusted.'
      ),
    },
    {
      id: 'decision',
      at: identity.decision,
      icon: same ? ShieldCheck : ShieldAlert,
      title: same ? t('Servidor reconocido', 'Server recognized') : t('Conexión detenida', 'Connection stopped'),
      text: same
        ? t(
            'La huella coincide. Vaelik continúa con la autenticación de tu usuario.',
            'The fingerprints match. Vaelik can now authenticate your account.'
          )
        : t(
            'La clave ha cambiado. Confirma la nueva huella con tu equipo por otro canal antes de conectar.',
            'The key has changed. Verify the new fingerprint with your team through another channel before connecting.'
          ),
    },
  ] as const;
}

export function shiftSteps(lang: Lang, delivered: boolean) {
  const t = translate(lang);
  return [
    {
      id: 'watch',
      at: shift.start,
      icon: UsersRound,
      title: t('Leo está de guardia', 'Leo is on call'),
      text: t(
        'El grupo Guardia recibe los cambios de la bóveda de Producción. En unos segundos, Inés toma el relevo.',
        'The On-call group receives updates to the Production vault. Inés takes over in a few seconds.'
      ),
    },
    {
      id: 'add',
      at: shift.add,
      icon: UserPlus,
      title: t('Inés se incorpora', 'Inés joins the shift'),
      text: t(
        'Marta, la administradora, añade a Inés al grupo. Los dos tienen acceso durante el relevo.',
        'Marta, the admin, adds Inés to the group. Both engineers have access during the handover.'
      ),
    },
    {
      id: 'rotate',
      at: shift.remove,
      icon: KeyRound,
      title: t('La guardia pasa a Inés', 'Inés takes over'),
      text: t(
        'Marta retira a Leo del grupo. Vaelik rota la clave de la bóveda para proteger los próximos cambios.',
        'Marta removes Leo from the group. Vaelik rotates the vault key to protect future updates.'
      ),
    },
    {
      id: 'server',
      at: shift.publish,
      icon: CloudCheck,
      title: t('Un nuevo servidor en Producción', 'A new server in Production'),
      text: delivered
        ? t(
            'Inés recibe prod-eu-04. Leo conserva sus copias anteriores y deja de recibir cambios.',
            'Inés receives prod-eu-04. Leo keeps his existing copies and stops receiving updates.'
          )
        : t(
            'Marta añade prod-eu-04 a la bóveda. Vaelik lo sincroniza con el grupo Guardia.',
            'Marta adds prod-eu-04 to the vault. Vaelik syncs it with the On-call group.'
          ),
    },
  ] as const;
}
