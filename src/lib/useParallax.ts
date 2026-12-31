import { useEffect, useState, type RefObject } from 'react';

import { useQuality, watchVisibility } from './performance';

export interface ParallaxState {
  /** Normalized scroll offset centered around 0 when element is centered in viewport (-1 to +1) */
  scroll: number;
  /** Pointer offset relative to element center (-1 to +1) */
  mx: number;
  my: number;
}

/**
 * Lightweight 3D scroll + pointer parallax hook using compositor-friendly transforms.
 * Automatically returns zeroed values when prefers-reduced-motion is enabled.
 */
export function useParallax(ref: RefObject<HTMLElement | null>): ParallaxState {
  const quality=useQuality();
  const [state, setState] = useState<ParallaxState>({ scroll: 0, mx: 0, my: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches || quality!=='full') {setState({scroll:0,mx:0,my:0});return;}

    let mx = 0;
    let my = 0;
    let targetMx = 0;
    let targetMy = 0;
    let scroll = 0;
    let raf = 0;
    let alive = true;
    let visible=false;
    let dirtyScroll=true;

    const computeScroll = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const center = rect.top + rect.height / 2;
      const norm = (center - vh / 2) / (vh * 0.9);
      scroll = Math.max(-1.2, Math.min(1.2, norm));
    };

    const tick = () => {
      raf = 0;
      if (!alive || !visible) return;
      if(dirtyScroll){computeScroll();dirtyScroll=false;}
      mx += (targetMx - mx) * 0.1;
      my += (targetMy - my) * 0.1;
      setState({ scroll, mx, my });
      if (Math.abs(targetMx - mx) > 0.004 || Math.abs(targetMy - my) > 0.004) {
        raf = requestAnimationFrame(tick);
      }
    };

    const schedule = () => {
      if (!raf && alive && visible) raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      dirtyScroll=true;
      schedule();
    };

    const onPointerMove = (e: PointerEvent) => {
      if(!visible)return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetMx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      targetMy = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      schedule();
    };

    const onPointerLeave = () => {
      targetMx = 0;
      targetMy = 0;
      schedule();
    };

    const unwatch=watchVisibility(el,v=>{visible=v;dirtyScroll=true;if(v)schedule();else {cancelAnimationFrame(raf);raf=0;}});

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      alive = false;
      unwatch();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [ref,quality]);

  return state;
}
