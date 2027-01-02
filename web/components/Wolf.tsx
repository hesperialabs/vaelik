'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { useInView } from 'motion/react';
import { translate, type Localized } from '@/lib/site';

const sheet = '/brand/wolf-leap.webp';

export function Wolf({ lang }: Localized) {
  const t = translate(lang);
  const button = useRef<HTMLButtonElement>(null);
  const near = useInView(button, { once: true, margin: '520px 0px' });
  const visible = useInView(button, { once: true, amount: 0.75 });
  const [ready, setReady] = useState<'waiting' | 'ready' | 'still'>('waiting');
  const [take, replay] = useState(0);
  const [finished, setFinished] = useState(-1);
  const awake = take % 2 === 1;

  // Keep the sprite out of the initial page load. Only start after both
  // poses decode so a slow network cannot leave the landing frame blank.
  useEffect(() => {
    if (!near) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let active = true;
    const load = async () => {
      if (media.matches) {
        setReady('still');
        return;
      }
      try {
        const atlas = new window.Image();
        atlas.src = sheet;
        const portrait = button.current?.querySelector<HTMLImageElement>('img.wolf-portrait');
        await Promise.all([atlas.decode(), portrait?.decode()]);
        if (active && !media.matches) setReady('ready');
      } catch {
        if (active) setReady('still');
      }
    };
    load();
    media.addEventListener('change', load);
    return () => {
      active = false;
      media.removeEventListener('change', load);
    };
  }, [near]);

  const state =
    ready === 'still' || take === finished ? 'landed' : ready === 'ready' && visible ? 'leaping' : 'waiting';
  const label = t('Saludar al lobo de Vaelik', 'Say hi to the Vaelik wolf');
  return (
    <div className="wolf-seat">
      <button
        ref={button}
        type="button"
        className="wolf"
        aria-label={label}
        title={label}
        data-motion={state}
        aria-pressed={awake}
        onClick={() => replay((n) => n + 1)}
      >
        <span
          key={take}
          className="wolf-travel"
          aria-hidden="true"
          onAnimationEnd={(event) => {
            if (event.animationName === 'wolf-settle') setFinished(take);
          }}
        >
          <span className="wolf-shadow" />
          <span className="wolf-actor">
            <Image className="wolf-emblem" src="/brand/emblem.svg" alt="" width={160} height={160} unoptimized />
            <Image className="wolf-portrait" src="/brand/wolf.webp" alt="" width={1199} height={1312} unoptimized />
            {state === 'leaping' && <span className="wolf-frames" style={{ backgroundImage: 'url(' + sheet + ')' }} />}
            <span className="wolf-flash" />
          </span>
          <i className="wolf-settle" />
        </span>
      </button>
      <span role="status">
        {awake && state === 'landed' && <span className="wolf-hello">{t('¡Aquí estoy!', 'I’m here!')}</span>}
      </span>
    </div>
  );
}
