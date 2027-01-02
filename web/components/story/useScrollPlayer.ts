import { useCallback, useEffect, useRef, useState } from 'react';
import { animate, useMotionValue, useMotionValueEvent, useScroll, type AnimationPlaybackControls } from 'motion/react';

type PlayerOptions = {
  duration: number;
  compactAt?: number;
  compactQuery?: string;
};

// The page is the transport. Both playback and chapter buttons move the
// document, so taking over with a wheel or finger never snaps back in time.
// With reduced motion the same clock is sampled at stills, without pinning.
export function useScrollPlayer({ duration, compactAt = 0, compactQuery = '(max-height: 519px)' }: PlayerOptions) {
  const section = useRef<HTMLElement>(null);
  const playback = useRef<AnimationPlaybackControls | null>(null);
  const manual = useRef(false);
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const time = useMotionValue(0);
  const [playing, setPlaying] = useState(false);
  const [compact, setCompact] = useState(false);
  const [finished, setFinished] = useState(false);

  useMotionValueEvent(scrollYProgress, 'change', value => {
    if (!manual.current) time.set(value * duration);
  });
  useMotionValueEvent(time, 'change', value => {
    const end = duration - .08;
    if (((time.getPrevious() ?? 0) >= end) !== (value >= end)) setFinished(value >= end);
  });

  const stop = useCallback(() => {
    playback.current?.stop();
    playback.current = null;
    setPlaying(false);
  }, []);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce), ' + compactQuery);
    function mode() {
      manual.current = media.matches;
      setCompact(media.matches);
      time.set(media.matches ? compactAt : scrollYProgress.get() * duration);
    }
    function changed() { stop(); mode(); }
    function interrupt() { if (playback.current) stop(); }
    function leavePlayer(e: Event) {
      if (e.target instanceof Element && !e.target.closest('.story-player')) interrupt();
    }
    let width = window.innerWidth;
    function onResize() {
      if (width !== window.innerWidth) interrupt();
      width = window.innerWidth;
    }
    function onKey(e: KeyboardEvent) {
      if (['Escape','ArrowUp','ArrowDown','PageDown','PageUp','Home','End','Tab'].includes(e.key)) interrupt();
    }
    mode();
    media.addEventListener('change', changed);
    window.addEventListener('wheel', interrupt, { passive: true });
    window.addEventListener('touchmove', interrupt, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    window.addEventListener('pointerdown', leavePlayer);
    document.addEventListener('visibilitychange', interrupt);
    return () => {
      playback.current?.stop();
      media.removeEventListener('change', changed);
      window.removeEventListener('wheel', interrupt);
      window.removeEventListener('touchmove', interrupt);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerdown', leavePlayer);
      document.removeEventListener('visibilitychange', interrupt);
    };
  }, [compactAt, compactQuery, duration, scrollYProgress, stop, time]);

  function seek(seconds: number) {
    stop();
    const el = section.current;
    if (!el) return;
    time.set(seconds);
    if (manual.current) return;
    const top = window.scrollY + el.getBoundingClientRect().top;
    window.scrollTo({ top: top + seconds / duration * (el.offsetHeight - window.innerHeight), behavior: 'instant' });
  }

  function play(from = finished ? 0 : time.get(), rate = 1) {
    const el = section.current;
    if (!el || manual.current) return;
    playback.current?.stop();
    const top = window.scrollY + el.getBoundingClientRect().top;
    const travel = el.offsetHeight - window.innerHeight;
    const startURL = window.location.href;
    setPlaying(true);
    playback.current = animate(from, duration, {
      duration: (duration - from) / rate,
      ease: 'linear',
      onUpdate: value => {
        // A last frame before hashchange fires can cancel native fragment navigation.
        if (window.location.href !== startURL) return stop();
        window.scrollTo({ top: top + value / duration * travel, behavior: 'instant' });
      },
      onComplete: stop,
    });
  }

  return { section, time, playing, compact, finished, play, stop, seek };
}
