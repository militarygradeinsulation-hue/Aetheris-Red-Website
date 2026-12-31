import React, { useEffect, useRef, useState } from 'react';

import { useQuality } from '../lib/performance';

interface CrosshairConfig {
  color?: string;
  lockedColor?: string;
  radius?: number;
  scanSpeed?: number;
  pointerAnim?: boolean;
  pointerSpeedMult?: number;
  clickAnim?: boolean;
  clickSqueeze?: number;
}

const isInteractiveAt = (cx: number, cy: number): boolean => {
  if (typeof document === 'undefined' || !document.elementsFromPoint) return false;
  return document
    .elementsFromPoint(cx, cy)
    .some(
      (el) =>
        ['BUTTON', 'INPUT', 'A', 'LABEL', 'SELECT', 'TEXTAREA'].includes(el.tagName) ||
        el.getAttribute('role') === 'button' ||
        el.classList.contains('btn')
    );
};

/**
 * Full-viewport forensic crosshair scope cursor with rotating sweep wedge,
 * corner L-brackets, click squeeze, and crimson target-lock when hovering interactive targets.
 * Automatically disables itself on touch/coarse-pointer devices and under reduced motion.
 */
export const CrosshairScopeCursor: React.FC<{ config?: CrosshairConfig }> = ({ config }) => {
  const quality=useQuality();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const configRef = useRef<CrosshairConfig | undefined>(config);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setEnabled(quality==='full' && finePointer.matches && !reduced.matches);
    sync();
    finePointer.addEventListener('change', sync);
    reduced.addEventListener('change', sync);
    return () => {
      finePointer.removeEventListener('change', sync);
      reduced.removeEventListener('change', sync);
    };
  }, [quality]);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    document.documentElement.classList.add('ae-custom-cursor');

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let visible = false;
    let scan = 0;
    let scaleT = 1;
    let scaleC = 1;
    let raf = 0;
    let squeezeTimer: number | undefined;

    const size=128;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(size * dpr);
      canvas.height = Math.floor(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
      visible = true;
      if(!raf && !document.hidden)raf=requestAnimationFrame(draw);
    };
    const onLeave = () => {
      visible = false;
    };
    const onDown = () => {
      const cfg = configRef.current || {};
      if (cfg.clickAnim !== false) {
        scaleT = cfg.clickSqueeze ?? 0.72;
        if (squeezeTimer) window.clearTimeout(squeezeTimer);
        squeezeTimer = window.setTimeout(() => {
          scaleT = 1;
        }, 180);
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('mousedown', onDown);

    const draw = () => {
      raf=0;
      if(document.hidden)return;
      const {
        color = '#f6efe4',
        lockedColor = '#e81911',
        radius = 28,
        scanSpeed = 0.045,
        pointerAnim = true,
        pointerSpeedMult = 2.2,
      } = configRef.current || {};

      ctx.clearRect(0, 0, size, size);

      if (visible) {
        const isPointer = pointerAnim && isInteractiveAt(mx, my);
        scan += scanSpeed * (isPointer ? pointerSpeedMult : 1.0);
        scaleC += (scaleT - scaleC) * 0.22;

        const s = scaleC;
        const r = (isPointer ? radius * 1.12 : radius) * s;
        const tick = 10 * s;
        const col = isPointer ? lockedColor : color;

        ctx.save();
        canvas.style.transform=`translate3d(${mx-size/2}px,${my-size/2}px,0)`;
        ctx.translate(size/2,size/2);
        ctx.strokeStyle = col;
        ctx.shadowColor = col;
        ctx.shadowBlur = isPointer ? 14 : 8;
        ctx.lineWidth = isPointer ? 1.6 : 1.25;

        // Main outer ring
        ctx.globalAlpha = isPointer ? 0.96 : 0.78;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();

        // Cardinal crosshair ticks
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].forEach(([dx, dy]) => {
          ctx.beginPath();
          ctx.moveTo(dx * (r + 2), dy * (r + 2));
          ctx.lineTo(dx * (r + tick), dy * (r + tick));
          ctx.stroke();
        });

        // Center lock dot
        ctx.fillStyle = isPointer ? lockedColor : '#ff3a2e';
        ctx.beginPath();
        ctx.arc(0, 0, isPointer ? 3 : 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Rotating radar sweep wedge
        ctx.globalAlpha = isPointer ? 0.34 : 0.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, Math.max(4, r - 4), scan, scan + Math.PI * 0.38);
        ctx.closePath();
        ctx.fillStyle = col;
        ctx.fill();

        // Outer corner L-brackets
        ctx.globalAlpha = isPointer ? 0.98 : 0.65;
        [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ].forEach(([sx, sy]) => {
          const bx = sx * (r + 12);
          const by = sy * (r + 12);
          const bs = 9 * s;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + sx * bs, by);
          ctx.moveTo(bx, by);
          ctx.lineTo(bx, by + sy * bs);
          ctx.stroke();
        });

        ctx.restore();
      }

      if(visible)raf=requestAnimationFrame(draw);
    };
    const pause=()=>{cancelAnimationFrame(raf);raf=0;visible=false;ctx.clearRect(0,0,size,size);};
    document.addEventListener('visibilitychange',pause);

    return () => {
      document.documentElement.classList.remove('ae-custom-cursor');
      document.removeEventListener('visibilitychange',pause);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('mousedown', onDown);
      if (squeezeTimer) window.clearTimeout(squeezeTimer);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[70]"
    />
  );
};
