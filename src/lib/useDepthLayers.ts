import { useEffect, type RefObject } from 'react';

/** Smooth multi-plane mouse parallax, matching the deployed Studio interaction.
 * Use direct compositor transforms, rather than rerendering all sections on each pointer move.
 */
import { useQuality } from './performance';

export function useDepthLayers(ref: RefObject<HTMLElement | null>) {
  const quality=useQuality();
  useEffect(() => {
    const host = ref.current;
    if (quality!=='full' || !host || !matchMedia('(hover: hover) and (pointer: fine)').matches ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layers = Array.from(host.querySelectorAll<HTMLElement | SVGElement>('[data-depth-layer]'));
    const original = layers.map(el => [el.style.transform, el.style.transition, el.style.willChange] as const);
    const transform = (el: HTMLElement | SVGElement, x=0, y=0, z=0, rotation=0) =>
      `perspective(2300px) translateZ(${z.toFixed(2)}px) rotateY(${rotation.toFixed(2)}deg) translateX(${x.toFixed(2)}px) translateY(${y.toFixed(2)}px) scale(${Number(el.dataset.scale || 1)}) ${el.dataset.baseTransform || ''}`;
    for (const el of layers) {
      el.style.transition = 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.willChange = 'transform';
      el.style.transform = transform(el);
    }
    let raf = 0, lastX = 0, lastY = 0;
    const move = (e: PointerEvent) => {
      lastX=e.clientX; lastY=e.clientY;
      if (raf) return;
      raf=requestAnimationFrame(() => {
        raf=0;
        const w=innerWidth || 1, h=innerHeight || 1, dx=lastX-w/2, dy=lastY-h/2;
        for (const el of layers) {
          const r=el.getBoundingClientRect(), cx=r.left+r.width/2;
          const displacement=(lastX-cx)*(cx<w/2?1:-1)*.1;
          el.style.transform=transform(el,-dx*Number(el.dataset.speedX||.03),
            dy*Number(el.dataset.speedY||.025),displacement*Number(el.dataset.speedZ||.12),
            dx/(w/2)*20*Number(el.dataset.rotation||.05));
        }
      });
    };
    const reset=()=>{cancelAnimationFrame(raf);raf=0;layers.forEach(el=>el.style.transform=transform(el));};
    host.addEventListener('pointermove',move,{passive:true});
    host.addEventListener('pointerleave',reset,{passive:true});
    return()=>{cancelAnimationFrame(raf);host.removeEventListener('pointermove',move);host.removeEventListener('pointerleave',reset);layers.forEach((el,i)=>{[el.style.transform,el.style.transition,el.style.willChange]=original[i];});};
  },[ref,quality]);
}
