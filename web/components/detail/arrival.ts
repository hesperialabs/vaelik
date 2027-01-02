import { useCallback, useEffect, useState } from 'react';
import { animate, useMotionValue, useMotionValueEvent, type MotionValue } from 'motion/react';
import { Cable, Fingerprint, FolderInput, Server, SquareTerminal } from 'lucide-react';
import { type Lang, translate } from '@/lib/site';

export const downloadDuration = 10;
export const migrationDuration = 16;

// A new play replaces any animation in progress, including on the same selection.
export function useArrivalPlayback(duration: number) {
  const progress = useMotionValue(0);
  const replay = useCallback((fromSeconds = 0, rate = 1) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      progress.jump(1);
      return;
    }
    progress.jump(fromSeconds / duration);
    animate(progress, 1, { duration: (duration - fromSeconds) / rate, ease: 'linear' });
  }, [duration, progress]);

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    function preference() {
      if (motion.matches) progress.jump(1);
    }
    motion.addEventListener('change', preference);
    return () => {
      motion.removeEventListener('change', preference);
      progress.stop();
    };
  }, [progress]);

  return { progress, replay };
}

// Read the source value so the caption resets with the selection. Chapter
// timestamps may be fractions (default) or seconds on a longer timeline.
export function usePhaseIndex(progress: MotionValue<number>, chapters: readonly { at: number }[], duration = 1) {
  const [index, setIndex] = useState(0);
  useMotionValueEvent(progress, 'change', (p) => {
    const time = p * duration;
    const next = chapters.reduce((step, item, i) => (time >= item.at ? i : step), 0);
    if (next !== index) setIndex(next);
  });
  return index;
}

export function installSteps(lang: Lang, mobile: boolean) {
  const t = translate(lang);
  if (mobile)
    return [
      {
        id: 'app',
        at: 0,
        text: t('Lleva tus conexiones SSH en el bolsillo.', 'Take your SSH connections with you.'),
      },
      {
        id: 'store',
        at: 0.2,
        text: t(
          'Instala la app de Hesperia Labs y abre tu bóveda.',
          'Install the app by Hesperia Labs and open your vault.'
        ),
      },
      {
        id: 'sync',
        at: 0.46,
        text: t(
          'Autoriza el móvil desde un dispositivo de confianza.',
          'Approve your phone from a trusted device.'
        ),
      },
      {
        id: 'paired',
        at: 0.78,
        text: t('Tu bóveda se sincroniza con el móvil autorizado.', 'Your vault syncs to your approved phone.'),
      },
    ];
  return [
    {
      id: 'package',
      at: 0,
      text: t('Empieza gratis en local, sin crear una cuenta.', 'Start locally for free. No account required.'),
    },
    {
      id: 'digest',
      at: 0.18,
      text: t(
        'Compara la suma de tu archivo con la publicada.',
        'Compare your file’s checksum with the published value.'
      ),
    },
    {
      id: 'key',
      at: 0.554,
      text: t('Instala Vaelik y abre tu primera terminal.', 'Install Vaelik and open your first terminal.'),
    },
    {
      id: 'prompt',
      at: 0.814,
      text: t(
        'Empieza en local o trae tus hosts desde Termius.',
        'Start locally or bring your hosts over from Termius.'
      ),
    },
  ];
}

export const transferSteps = [
  { id: 'source', at: 0, icon: Server },
  { id: 'copy', at: 0.108, icon: Cable },
  { id: 'review', at: 0.407, icon: FolderInput },
  { id: 'verify', at: 0.602, icon: Fingerprint },
  { id: 'connect', at: 0.752, icon: SquareTerminal },
];
