import React, { useEffect, useRef, useState } from 'react';
import { createDissolveEngine, type DissolveController } from '../lib/aeDissolve';
import { useParallax } from '../lib/useParallax';
import { AetherisMark, AetherisSeal, ArrowRightIcon } from './Icons';
import type { ModalType } from './InteractiveModals';
import { AetherisRadar } from './AetherisRadar';
import { MindPrintBrain3D, type ProjectedBrainNode } from './MindPrintBrain3D';

export const BUSINESS_INFO = {
  domain: 'https://businessforensics.tech',
  phoneDisplay: '(317) 376-2110',
  phoneHref: 'tel:+13173762110',
  email: 'aetheris.technology@outlook.com',
  emailHref: 'mailto:aetheris.technology@outlook.com',
  linkedin: 'https://www.linkedin.com/in/thejosephtoney',
  youtube: 'https://www.youtube.com/@Aetheris.Technology',
  location: 'Noblesville, Indiana',
  founder: 'Joseph Toney',
};

/* =========================================================================
   1. MINDPRINT FULL-BLEED DISSOLVE SECTION
   ========================================================================= */
export const MindPrintSection: React.FC<{ onOpenModal: (m: ModalType) => void }> = ({
  onOpenModal,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const wordRef = useRef<HTMLCanvasElement>(null);
  const marksRef = useRef<HTMLCanvasElement>(null);

  const scrollProgressRef = useRef(0);
  const scanIndexRef = useRef(0);
  const lineRefs = useRef<Array<SVGPathElement | null>>([]);
  const dotRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const [activeNode, setActiveNode] = useState<'Remembers' | 'Decides' | 'Reacts'>('Decides');
  const [scanIndex, setScanIndex] = useState(0);
  const [phase, setPhase] = useState<0 | 1 | 2>(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [hudHidden, setHudHidden] = useState(false);

  const scanNodes: Array<{
    code: string;
    key: 'Remembers' | 'Decides' | 'Reacts';
    label: string;
    status: string;
    labelX: number;
    labelY: number;
    align: 'left' | 'right';
  }> = [
    {
      code: 'MEM-00',
      key: 'Remembers',
      label: 'First word online',
      status: 'INDEXED',
      labelX: 43,
      labelY: 16,
      align: 'left',
    },
    {
      code: 'REM-01',
      key: 'Remembers',
      label: 'Written accounts',
      status: 'READING',
      labelX: 41,
      labelY: 42,
      align: 'left',
    },
    {
      code: 'DEC-04',
      key: 'Decides',
      label: 'Operating equation',
      status: 'LOCKED',
      labelX: 85,
      labelY: 16,
      align: 'right',
    },
    {
      code: 'EMO-07',
      key: 'Reacts',
      label: 'Emotion from photos',
      status: 'MAPPED',
      labelX: 87,
      labelY: 34,
      align: 'right',
    },
    {
      code: 'LIK-09',
      key: 'Reacts',
      label: 'Likes & dislikes',
      status: 'VERIFIED',
      labelX: 86,
      labelY: 54,
      align: 'right',
    },
    {
      code: 'CLN-12',
      key: 'Decides',
      label: 'Clone profile ready',
      status: 'ACTIVE',
      labelX: 73,
      labelY: 64,
      align: 'right',
    },
  ];

  // Keep refs synced for Three.js loop without re-mounting WebGL
  useEffect(() => {
    scanIndexRef.current = scanIndex;
  }, [scanIndex]);

  // Scroll-linked choreography: 0.0-0.34 forward, 0.34-0.68 turn left, 0.68-1.0 X-ray
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const total = Math.max(1, rect.height - window.innerHeight);
      const raw = Math.max(0, Math.min(1, -rect.top / total));
      scrollProgressRef.current = raw;
      setScrollPct(Math.round(raw * 100));
      setPhase(raw < 0.34 ? 0 : raw < 0.68 ? 1 : 2);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Dissolve crimson 8-bit flame field
  useEffect(() => {
    if (!hostRef.current || !fieldRef.current) return;
    const fx = createDissolveEngine({
      host: hostRef.current,
      field: fieldRef.current,
      word: wordRef.current,
      marks: marksRef.current,
      text: 'MINDPRINT',
      color: '#ab0b09',
      dark: '#140101',
      start: 0.66,
      span: 0.14,
      pixel: 5,
      wordWidth: 0.72,
      wordY: 0.74,
      rest: [0.195, 0.66],
      restLabel: 'D6',
      showWordmarks: false,
      showBeam: true,
      intro: false,
    });
    return () => fx.destroy();
  }, []);

  // Sequential live reading node sweep
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const id = window.setInterval(() => {
      setScanIndex((prev) => (prev + 1) % 6);
    }, 1600);
    return () => window.clearInterval(id);
  }, []);

  // Direct DOM projection updater (60fps, zero React re-renders!)
  const handleProject = (projected: ProjectedBrainNode[], xray: number) => {
    const isXray = xray > 0.42;
    projected.forEach((pt, idx) => {
      const node = scanNodes[idx];
      const line = lineRefs.current[idx];
      const dot = dotRefs.current[idx];
      const isActive = idx === scanIndexRef.current;

      if (dot) {
        dot.style.left = `${pt.x.toFixed(2)}%`;
        dot.style.top = `${pt.y.toFixed(2)}%`;
        dot.style.opacity = pt.visible ? '1' : '0';
        dot.style.borderColor = isActive ? (isXray ? '#7ef0ff' : '#ff3a2e') : 'rgba(246,239,228,0.5)';
      }

      if (line && node) {
        if (!pt.visible) {
          line.setAttribute('opacity', '0');
          return;
        }
        const bendX = node.align === 'left' ? Math.max(pt.x - 5, node.labelX + 2) : Math.min(pt.x + 5, node.labelX - 2);
        const d = `M ${pt.x.toFixed(2)} ${pt.y.toFixed(2)} L ${bendX.toFixed(2)} ${node.labelY} L ${node.labelX} ${node.labelY}`;
        line.setAttribute('d', d);
        line.setAttribute('stroke', isActive ? (isXray ? '#7ef0ff' : '#ff3a2e') : '#f6efe4');
        line.setAttribute('opacity', isActive ? '0.96' : '0.35');
        line.setAttribute('stroke-width', isActive ? '1.6' : '0.9');
        line.setAttribute('stroke-dasharray', isActive ? 'none' : '3 4');
      }
    });
  };

  const jumpToPhase = (target: 0 | 1 | 2) => {
    const val = target === 0 ? 0.25 : target === 1 ? 0.62 : 0.96;
    const track = trackRef.current;
    if (track) {
      const top = track.getBoundingClientRect().top + window.scrollY;
      const total = Math.max(1, track.offsetHeight - window.innerHeight);
      window.scrollTo({ top: top + total * val, behavior: 'smooth' });
    }
  };

  const currentScanNode = scanNodes[scanIndex];
  const isXrayPhase = phase === 2;
  const phaseLabel =
    phase === 0 ? '01 / FORWARD' : phase === 1 ? '02 / LEFT TURN' : '03 / X-RAY SCAN';

  return (
    <section
      id="mindprint"
      ref={trackRef}
      className="relative w-full h-[210vh] md:h-[250vh] bg-[#060606] text-[#f6efe4] border-t border-[#f6efe4]/15"
    >
      {/* Sticky full-viewport WebGL 3D stage */}
      <div
        ref={hostRef}
        className="sticky top-[62px] w-full h-[calc(100svh-62px)] min-h-[560px] max-h-[960px] overflow-hidden bg-[#060606] select-none"
      >
        {/* Subtle radial backlight shifting cool cyan in X-ray mode */}
        <div
          className="pointer-events-none absolute inset-0 transition-all duration-500"
          style={{
            background: isXrayPhase
              ? 'radial-gradient(circle at 60% 42%, rgba(44,178,200,0.28) 0%, rgba(12,14,18,0.92) 48%, #060606 78%)'
              : 'radial-gradient(circle at 60% 42%, rgba(92,86,82,0.44) 0%, rgba(16,12,12,0.92) 46%, #060606 78%)',
          }}
        />

        {/* Slowly rotating orbital dotted arcs */}
        <svg
          viewBox="0 0 1440 820"
          className="pointer-events-none absolute inset-0 w-full h-full hidden sm:block"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <g className="ae-orbit-slow">
            <circle
              cx="885"
              cy="300"
              r="380"
              stroke={isXrayPhase ? '#7ef0ff' : '#f6efe4'}
              strokeWidth="1.2"
              strokeDasharray="1.8 7.2"
              opacity={isXrayPhase ? 0.65 : 0.4}
            />
            <circle
              cx="885"
              cy="300"
              r="320"
              stroke="#e81911"
              strokeWidth="1"
              strokeDasharray="2 10"
              opacity="0.34"
            />
          </g>
        </svg>

        {/* Dissolve crimson 8-bit flame field */}
        <canvas
          ref={fieldRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{ imageRendering: 'pixelated' }}
        />

        {/* GENUINE 3D THREE.JS WEBGL BRAIN (isolated mount container, unobstructed center) */}
        <div className="absolute inset-0 md:left-[18%] lg:left-[22%] z-20 pointer-events-none">
          <MindPrintBrain3D
            scrollProgressRef={scrollProgressRef}
            scanIndexRef={scanIndexRef}
            onProject={handleProject}
          />
        </div>

        {/* Pixel MINDPRINT wordmark */}
        <canvas
          ref={wordRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30"
        />

        {/* Live reticle and beam */}
        <canvas
          ref={marksRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30"
        />

        {/* Desktop 3D-locked SVG pointer leader lines */}
        <svg
          viewBox="0 0 100 100"
          className="pointer-events-none absolute inset-0 md:left-[18%] lg:left-[22%] w-full md:w-[82%] lg:w-[78%] h-full z-30 hidden md:block"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {scanNodes.map((n, idx) => (
            <path
              key={n.code}
              ref={(el) => {
                lineRefs.current[idx] = el;
              }}
              stroke="#f6efe4"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              fill="none"
              opacity="0.35"
            />
          ))}
        </svg>

        {/* Desktop 3D-locked target rings + interactive telemetry tags (solid translucent rgba, no backdrop-filter over WebGL) */}
        <div className="hidden md:block absolute inset-0 md:left-[18%] lg:left-[22%] w-full md:w-[82%] lg:w-[78%] z-40 pointer-events-none">
          {scanNodes.map((n, idx) => {
            const isActive = scanIndex === idx;
            return (
              <React.Fragment key={n.code}>
                <span
                  ref={(el) => {
                    dotRefs.current[idx] = el;
                  }}
                  className="absolute w-4 h-4 rounded-full border pointer-events-none"
                  style={{ transform: 'translate(-50%, -50%)' }}
                />

                <button
                  type="button"
                  onClick={() => {
                    setScanIndex(idx);
                    setActiveNode(n.key);
                  }}
                  style={{
                    left: `${n.labelX}%`,
                    top: `${n.labelY}%`,
                    transform: n.align === 'left' ? 'translate(-100%, -50%)' : 'translate(0, -50%)',
                    backgroundColor: isActive ? 'rgba(22, 6, 6, 0.92)' : 'rgba(10, 9, 9, 0.78)',
                  }}
                  className={`pointer-events-auto absolute px-2.5 py-1.5 text-left border transition-colors ${
                    isActive
                      ? isXrayPhase
                        ? 'border-[#7ef0ff]'
                        : 'border-[#e81911]'
                      : 'opacity-72 hover:opacity-100 border-[#f6efe4]/22'
                  }`}
                >
                  <div className="flex items-center gap-2 font-tactical text-[10px] tracking-[0.14em] uppercase whitespace-nowrap">
                    <span className={isActive ? (isXrayPhase ? 'text-[#7ef0ff]' : 'text-[#ff3a2e]') : 'text-[#cfc7ba]'}>
                      {n.code}
                    </span>
                    <span className="text-[#f6efe4]/35">|</span>
                    <span className="text-[#f6efe4]/80">{isActive ? 'READING' : n.status}</span>
                  </div>
                  <div className="font-sans text-[11.5px] font-medium text-[#f6efe4] whitespace-nowrap mt-0.5">
                    {n.label}
                  </div>
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {/* Corner brackets */}
        <div className="pointer-events-none absolute inset-3 sm:inset-7 z-30">
          <div className="absolute top-0 left-0 w-5 h-5 sm:w-7 sm:h-7 border-t-[1.5px] border-l-[1.5px] border-[#f6efe4]/80" />
          <div className="absolute top-0 right-0 w-5 h-5 sm:w-7 sm:h-7 border-t-[1.5px] border-r-[1.5px] border-[#f6efe4]/80" />
          <div className="absolute bottom-0 left-0 w-5 h-5 sm:w-7 sm:h-7 border-b-[1.5px] border-l-[1.5px] border-[#f6efe4]/80" />
          <div className="absolute bottom-0 right-0 w-5 h-5 sm:w-7 sm:h-7 border-b-[1.5px] border-r-[1.5px] border-[#f6efe4]/80" />
        </div>

        {/* Top-left compact title & copy block (solid translucent obsidian, zero backdrop-filter over WebGL) */}
        <div className="relative z-40 px-5 sm:px-10 lg:px-14 pt-6 sm:pt-10 max-w-[430px] pointer-events-none">
          <div className="flex items-center justify-between gap-3 mb-3 sm:mb-5">
            <div className="flex items-center gap-2.5">
              <AetherisMark className="w-6 h-4 sm:w-7 sm:h-5" />
              <span className="font-brand font-bold text-sm sm:text-base tracking-[0.14em] text-[#f6efe4]">
                MINDPRINT 3D
              </span>
            </div>
            <div className="px-2.5 py-1 border border-[#f6efe4]/24 bg-[#0b0a0a]/88 font-tactical text-[10px] tracking-[0.14em] uppercase whitespace-nowrap">
              <span className={isXrayPhase ? 'text-[#7ef0ff]' : 'text-[#ff5b52]'}>{phaseLabel}</span>
            </div>
          </div>

          <h2
            className="font-display font-bold text-[#f6efe4] leading-[1.0] tracking-[-0.02em]"
            style={{ fontSize: 'clamp(1.85rem, 3.8vw, 3.35rem)' }}
          >
            Know how they
            <br />
            think <span className="text-[#e81911]">first.</span>
          </h2>

          <p className="mt-2.5 text-[13px] sm:text-[15px] text-[#e8e0d4] leading-snug">
            Every word written by or about them since day one. Every emotion and preference read from pictures. One operating equation: <span className="text-[#f6efe4] font-semibold">the closest thing to a clone.</span>
          </p>

          <div className="mt-3 pl-3 border-l-2 border-[#e81911] space-y-1">
            <p className="font-brand font-semibold text-[12px] sm:text-[13.5px] leading-snug text-[#f6efe4]">
              What if you could hire the right person the first and last time? What if you could know what your client thinks and needs without talking to them?
            </p>
            <p className="font-tactical text-[10.5px] sm:text-[11.5px] tracking-[0.16em] uppercase text-[#ff3a2e]">
              It&apos;s possible.
            </p>
          </div>

          {/* Mobile active reading node readout (static indicator) */}
          <div className="md:hidden mt-3 inline-flex items-center gap-2 px-2.5 py-1 border border-[#f6efe4]/22 bg-[#0b0a0a]/90 font-tactical text-[10px] tracking-[0.12em] uppercase">
            <span className="text-[#ff5b52]">{currentScanNode.code}</span>
            <span className="text-[#f6efe4]">{currentScanNode.label}</span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 pointer-events-auto">
            <button
              type="button"
              onClick={() => onOpenModal({ kind: 'mindprint', section: activeNode })}
              className="inline-flex items-center gap-3 px-5 py-2.5 bg-[#c8120d] hover:bg-[#e51911] text-white font-brand font-semibold text-xs sm:text-sm uppercase tracking-[0.08em] rounded-[2px] border border-[#ff6b61]/35 transition-colors"
            >
              Start a MindPrint
              <ArrowRightIcon className="w-4 h-3" />
            </button>
          </div>
        </div>

        {/* Unified Collapsible Bottom Control Dock (scroll phase switcher + capability strip) */}
        <div
          className={`absolute bottom-3 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[min(960px,94vw)] transition-transform duration-300 ${
            hudHidden ? 'translate-y-[calc(100%-28px)]' : 'translate-y-0'
          }`}
        >
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setHudHidden((v) => !v)}
              className="px-3.5 py-1 bg-[#0b0a0a]/92 border border-b-0 border-[#f6efe4]/24 font-tactical text-[10px] uppercase tracking-[0.16em] text-[#cfc7ba] hover:text-white transition-colors"
            >
              {hudHidden ? 'Show Controls' : 'Hide Controls'}
            </button>
          </div>
          <div className="bg-[#120707]/92 border border-[#f6efe4]/26 px-4 py-2.5 sm:px-5 sm:py-3 flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5">
                {(['Forward', 'Left', 'X-Ray'] as const).map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => jumpToPhase(idx as 0 | 1 | 2)}
                    className={`px-2.5 py-1 font-tactical text-[10px] sm:text-[11px] uppercase tracking-[0.12em] border transition-colors ${
                      phase === idx
                        ? idx === 2
                          ? 'border-[#7ef0ff] text-[#7ef0ff] bg-[#0a2328]/80'
                          : 'border-[#e81911] text-white bg-[#c8120d]/45'
                        : 'border-[#f6efe4]/20 text-[#cfc7ba] hover:text-white'
                    }`}
                  >
                    0{idx + 1} {label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 font-tactical text-[10px] tracking-[0.12em] text-[#cfc7ba] uppercase">
                <span>Scan</span>
                <div className="w-20 sm:w-28 h-[3px] bg-[#f6efe4]/18 overflow-hidden">
                  <div
                    className="h-full transition-all duration-100"
                    style={{
                      width: `${scrollPct}%`,
                      backgroundColor: isXrayPhase ? '#7ef0ff' : '#e81911',
                    }}
                  />
                </div>
                <span className="tabular-nums text-[#f6efe4]">{scrollPct}%</span>
              </div>
            </div>
            <div className="hidden sm:grid grid-cols-4 gap-3 pt-2 border-t border-[#f6efe4]/16 text-[12px] font-sans text-[#e8e0d4]">
              <span className="text-left">Every word from day one</span>
              <span className="text-center">Emotion &amp; taste from photos</span>
              <span className="text-center">Complete operating equation</span>
              <span className="text-right">Closest thing to a clone</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* =========================================================================
   2. TWO-MINUTE LEAK SCAN FULL-BLEED SPLIT SECTION
   ========================================================================= */
const LEAK_PINS = [
  {
    id: 'C2',
    at: 0.24,
    left: '14%',
    top: '16%',
    what: 'Staff emails on a public page',
    why: 'A competitor can contact your team.',
  },
  {
    id: 'H3',
    at: 0.42,
    left: '68%',
    top: '21%',
    what: 'Old subdomain still open',
    why: 'It shows a page you forgot.',
  },
  {
    id: 'E4',
    at: 0.56,
    left: '38%',
    top: '36%',
    what: 'Price file open to search',
    why: 'Buyers and competitors can read it.',
  },
  {
    id: 'J5',
    at: 0.72,
    left: '85%',
    top: '47%',
    what: 'Quote form sends to nobody',
    why: 'Each request is a lost lead.',
  },
  {
    id: 'B6',
    at: 0.88,
    left: '9%',
    top: '62%',
    what: 'Ad tag counts each lead twice',
    why: 'Your ad reports are wrong.',
  },
];

export const LeakScanSection: React.FC = () => {
  const hostRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const wordRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<DissolveController | null>(null);
  const rafRef = useRef<number>(0);
  const leakPx = useParallax(hostRef);

  const [p, setP] = useState(1);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!hostRef.current || !fieldRef.current) return;
    const fx = createDissolveEngine({
      host: hostRef.current,
      field: fieldRef.current,
      word: wordRef.current,
      text: 'LEAKS',
      color: '#ab0b09',
      dark: '#140101',
      start: 0.72,
      span: 0.13,
      pixel: 5,
      wordWidth: 0.52,
      wordX: 0.03,
      wordY: 0.82,
      showWordmarks: false,
      showReticle: false,
      showBeam: false,
      intro: false,
    });
    fxRef.current = fx;
    return () => {
      cancelAnimationFrame(rafRef.current);
      fx.destroy();
    };
  }, []);

  const runScan = () => {
    if (busy || !fxRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fxRef.current.setProgress(0.72);
      setP(1);
      return;
    }
    const t0 = performance.now();
    setBusy(true);
    setP(0);
    const tick = () => {
      const next = Math.min(1, (performance.now() - t0) / 5500);
      fxRef.current?.setProgress(-0.2 + 0.92 * next);
      setP(next);
      if (next < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setBusy(false);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const secs = Math.round(p * 112);
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;

  return (
    <section
      id="leaks"
      className="relative w-full grid grid-cols-1 lg:grid-cols-12 bg-[#060606] text-[#f6efe4] border-t border-[#f6efe4]/15"
    >
      {/* Left night skyline interactive dissolve viewport */}
      <div
        ref={hostRef}
        className="relative lg:col-span-8 h-[460px] sm:h-[580px] lg:h-[820px] overflow-hidden bg-black cursor-crosshair select-none"
      >
        <img
          src="/assets/aetheris/two_minute_leak_scan_0.webp"
          alt="Monochrome city buildings at night representing operational leak points"
          className="absolute inset-0 w-full h-full object-cover scale-[1.08]"
          style={{
            transform: `translate3d(${leakPx.mx * -14}px, ${leakPx.scroll * -28 + leakPx.my * -10}px, 0) scale(1.08)`,
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/30" />

        {/* Dissolve field & LEAKS wordmark */}
        <canvas
          ref={fieldRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{ imageRendering: 'pixelated' }}
        />
        <canvas
          ref={wordRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
        />

        {/* Top-left brand mark */}
        <div className="relative z-30 flex items-center gap-3 px-6 sm:px-9 pt-6 sm:pt-8">
          <AetherisMark className="w-7 h-5" />
          <span className="font-display font-bold text-lg tracking-[0.14em] text-[#f6efe4]">
            AETHERIS
          </span>
        </div>

        {/* Red corner-bracket target pins */}
        {LEAK_PINS.map((pin) => {
          const on = p >= pin.at;
          return (
            <div
              key={pin.id}
              className="pointer-events-none absolute z-30 transition-opacity duration-300"
              style={{ left: pin.left, top: pin.top, opacity: on ? 1 : 0 }}
            >
              <div className="relative w-12 h-12 sm:w-16 sm:h-16">
                <span className="absolute top-0 left-0 w-3 h-3 border-t-[2.5px] border-l-[2.5px] border-[#ff3a2e]" />
                <span className="absolute top-0 right-0 w-3 h-3 border-t-[2.5px] border-r-[2.5px] border-[#ff3a2e]" />
                <span className="absolute bottom-0 left-0 w-3 h-3 border-b-[2.5px] border-l-[2.5px] border-[#ff3a2e]" />
                <span className="absolute bottom-0 right-0 w-3 h-3 border-b-[2.5px] border-r-[2.5px] border-[#ff3a2e]" />
                <span className="absolute -top-3 -right-5 px-2 py-0.5 bg-[#060606] border border-[#f6efe4]/80 font-mono text-[11px] font-semibold text-[#f6efe4]">
                  {pin.id}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Right dark findings panel */}
      <div className="lg:col-span-4 bg-[#060606] p-7 sm:p-10 lg:p-11 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-[#f6efe4]/14">
        <div>
          <h2 className="font-display font-bold text-3xl sm:text-[40px] leading-[1.06] tracking-[-0.02em]">
            See what your
            <br />
            systems <span className="text-[#e81911]">hide.</span>
          </h2>
          <p className="mt-4 text-sm text-[#cfc7ba] leading-relaxed">
            The Golden Report for Leaks shows how your entire system is actually operating, with details Google and agencies are afraid to show or tell you.
          </p>

          <div className="mt-7 flex items-baseline justify-between font-mono text-sm">
            <span className="text-[#f6efe4]">{busy ? 'Scan in progress' : 'Scan complete'}</span>
            <span className="font-semibold tabular-nums text-[#f6efe4]">{clock}</span>
          </div>
          <div className="mt-2.5 h-2.5 bg-[#4a0605] overflow-hidden">
            <div
              className="h-full bg-[#e81911] transition-all duration-75"
              style={{ width: `${Math.round(p * 100)}%` }}
            />
          </div>

          <ol className="mt-6 divide-y divide-[#f6efe4]/22 border-t border-b border-[#f6efe4]/22">
            {LEAK_PINS.map((pin) => {
              const on = p >= pin.at;
              return (
                <li
                  key={pin.id}
                  className="grid grid-cols-[44px_1fr] gap-x-3 py-4 transition-opacity duration-300"
                  style={{ opacity: on ? 1 : 0.2 }}
                >
                  <span className="font-mono font-semibold text-sm text-[#ff5b52] tabular-nums">
                    {pin.id}
                  </span>
                  <div>
                    <div className="font-semibold text-[16px] leading-snug text-[#f6efe4]">
                      {pin.what}
                    </div>
                    <div className="text-sm text-[#cfc7ba] mt-0.5 leading-snug">{pin.why}</div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-8">
          <button
            type="button"
            onClick={runScan}
            disabled={busy}
            className="w-full py-3.5 bg-[#c8120d] hover:bg-[#e51911] disabled:opacity-65 text-white font-semibold text-base rounded-[3px] transition-colors"
          >
            {busy ? 'Scanning...' : 'Run the scan'}
          </button>
          <p className="mt-3 text-xs text-[#cfc7ba]">
            Sample findings. Not a real company.
          </p>
        </div>
      </div>
    </section>
  );
};

/* =========================================================================
   3. AETHERIS COMMAND SIGN-IN FULL-BLEED DISSOLVE SECTION
   ========================================================================= */
export const CommandSection: React.FC = () => {
  const hostRef = useRef<HTMLElement>(null);
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const wordRef = useRef<HTMLCanvasElement>(null);
  const marksRef = useRef<HTMLCanvasElement>(null);
  const cmdPx = useParallax(hostRef);

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [glitchKey, setGlitchKey] = useState(0);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    let hasTriggered = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          if (!hasTriggered) {
            hasTriggered = true;
            setGlitchKey((k) => k + 1);
          }
        } else {
          hasTriggered = false;
        }
      },
      { threshold: 0.28 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!hostRef.current || !fieldRef.current) return;
    const fx = createDissolveEngine({
      host: hostRef.current,
      field: fieldRef.current,
      word: wordRef.current,
      marks: marksRef.current,
      text: 'COMMAND',
      color: '#ab0b09',
      dark: '#140101',
      start: 0.65,
      span: 0.14,
      pixel: 5,
      wordWidth: 0.82,
      wordY: 0.72,
      rest: [0.79, 0.355],
      restLabel: 'M4',
      showWordmarks: false,
      showBeam: true,
      intro: false,
    });
    return () => fx.destroy();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid work email address.');
      return;
    }
    setError('');
    setSent(true);
  };

  return (
    <section
      id="command"
      ref={hostRef}
      className="relative w-full h-[640px] sm:h-[720px] lg:h-[820px] overflow-hidden bg-[#060606] text-[#f6efe4] border-t border-[#f6efe4]/15 cursor-crosshair select-none"
    >
      <img
        src="/assets/aetheris/aetheris_command_sign_in_0.webp"
        alt="Dark server corridor representing Aetheris Command unified monitoring"
        className="absolute inset-0 w-full h-full object-cover object-center scale-[1.08]"
        style={{
          transform: `translate3d(${cmdPx.mx * -18}px, ${cmdPx.scroll * -32 + cmdPx.my * -10}px, 0) scale(1.08)`,
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(6,6,6,0.95) 0%, rgba(6,6,6,0.82) 32%, rgba(6,6,6,0.18) 65%, rgba(6,6,6,0.45) 100%)',
        }}
      />

      {/* Dissolve field + COMMAND pixel wordmark + reticle */}
      <canvas
        ref={fieldRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{ imageRendering: 'pixelated' }}
      />
      <canvas
        ref={wordRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
      />
      <canvas
        ref={marksRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30"
      />

      {/* Corner brackets */}
      <div className="pointer-events-none absolute inset-4 sm:inset-7 z-30">
        <div className="absolute top-0 left-0 w-7 h-7 border-t-[1.5px] border-l-[1.5px] border-[#f6efe4]/80" />
        <div className="absolute top-0 right-0 w-7 h-7 border-t-[1.5px] border-r-[1.5px] border-[#f6efe4]/80" />
        <div className="absolute bottom-0 left-0 w-7 h-7 border-b-[1.5px] border-l-[1.5px] border-[#f6efe4]/80" />
        <div className="absolute bottom-0 right-0 w-7 h-7 border-b-[1.5px] border-r-[1.5px] border-[#f6efe4]/80" />
      </div>

      {/* Left sign-in smoked-glass card */}
      <div className="relative z-40 px-6 sm:px-14 lg:px-16 pt-10 sm:pt-14 max-w-xl cursor-default">
        <div className="flex items-center gap-3 mb-7 sm:mb-8">
          <AetherisMark className="w-7 h-5" />
          <span className="font-display font-bold text-lg tracking-[0.14em] text-[#f6efe4]">
            AETHERIS
          </span>
        </div>

        <div
          key={glitchKey}
          className={`ae-glass p-6 sm:p-8 max-w-[420px] ${glitchKey > 0 ? 'ae-glitch-enter' : ''}`}
        >
          <h2
            className="font-display font-bold text-[#f6efe4] leading-[1.03] tracking-[-0.02em]"
            style={{ fontSize: 'clamp(2.1rem, 3.6vw, 3.2rem)' }}
          >
            One room.
            <br />
            Every system.
          </h2>

        {sent ? (
          <div className="mt-7 p-5 border border-[#f6efe4]/45 bg-[#060606]/90 ae-glitch-field">
            <div className="font-mono text-xs text-[#e81911] tracking-[0.16em] uppercase mb-1">
              Sign-in Link Preview
            </div>
            <p className="text-sm text-[#f6efe4] leading-relaxed">
              In the live Command workspace, a one-time sign-in link would be emailed to{' '}
              <span className="font-mono">{email}</span>.
            </p>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setEmail('');
                setGlitchKey((k) => k + 1);
              }}
              className="mt-3 text-xs font-mono underline underline-offset-4 text-[#cfc7ba] hover:text-white"
            >
              Use another email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-4 max-w-[360px]">
            <label
              className={`block ${glitchKey > 0 ? 'ae-glitch-field' : ''}`}
              style={{ animationDelay: '90ms' }}
            >
              <span className="block text-sm font-medium text-[#f6efe4] mb-2">Work email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full px-4 py-3 bg-[#060606]/85 border border-[#f6efe4]/75 rounded-[3px] text-[#f6efe4] placeholder:text-[#8f877b] text-sm focus:border-[#e81911] focus:outline-none"
              />
            </label>
            {error && <p className="text-xs font-mono text-[#ff5b52]">{error}</p>}
            <button
              type="submit"
              style={{ animationDelay: '180ms' }}
              className={`${glitchKey > 0 ? 'ae-glitch-field' : ''} w-full py-3.5 bg-[#c8120d] hover:bg-[#e51911] text-white font-semibold text-sm sm:text-[15px] rounded-[3px] transition-colors`}
            >
              Send my sign-in link
            </button>
          </form>
        )}

        <p className="mt-4 text-xs sm:text-[13px] text-[#e8e0d4] leading-relaxed max-w-[360px]">
          A custom tailored company ecosystem connecting every department, every person, and every system to show cause and effect as a whole. Setting goals and outcomes with live ROI tracking has never been easier.
        </p>
        <p className="mt-2.5 text-[11px] font-tactical tracking-[0.06em] text-[#cfc7ba]/80 max-w-[360px]">
          Leak Watch / Command enterprise tier: $5,000/mo.
        </p>
        </div>
      </div>
    </section>
  );
};

/* =========================================================================
   4. THE EXTRAORDINARY PODCAST: HORIZONTAL DISSOLVE + REAL CHANNEL REEL
   ========================================================================= */
interface ChannelVideo {
  id: string;
  title: string;
  url: string;
}

const CHANNEL_VIDEOS: ChannelVideo[] = [
  {
    id: 'l9Y3GLRPcTA',
    title: "It's not about the money. It's time equity. What would you do with 60 extra hours?",
    url: 'https://www.youtube.com/shorts/l9Y3GLRPcTA',
  },
  {
    id: '9IvrlOKCeKA',
    title: '10,000 contacts vs 200. Why would you open the whole network?',
    url: 'https://www.youtube.com/shorts/9IvrlOKCeKA',
  },
  {
    id: 'WafqC5Mr4JQ',
    title: "What's costing so much money? You keep buying subscriptions and paying more for ads.",
    url: 'https://www.youtube.com/shorts/WafqC5Mr4JQ',
  },
  {
    id: 'NG4IuTC1aIs',
    title: "Bad year? It's probably not the economy. 3,000+ companies scanned, and none were perfect.",
    url: 'https://www.youtube.com/shorts/NG4IuTC1aIs',
  },
  {
    id: 'QefmdTINUOY',
    title: '$5,000 a month for Salesforce. Using 6% of it.',
    url: 'https://www.youtube.com/shorts/QefmdTINUOY',
  },
  {
    id: 'U5sl1WU4zyE',
    title: 'The data is just the answer. What led up to it is the real story.',
    url: 'https://www.youtube.com/shorts/U5sl1WU4zyE',
  },
  {
    id: '6HQHT_0ym9M',
    title: "AI already used up the whole public internet. Now it needs your company's data.",
    url: 'https://www.youtube.com/shorts/6HQHT_0ym9M',
  },
  {
    id: '2C6A72p8Dt8',
    title: 'Cut the subscription tax before you sell a new subscription.',
    url: 'https://www.youtube.com/shorts/2C6A72p8Dt8',
  },
  {
    id: 'Oi0XqsAL9Jw',
    title: "I don't need 20 years in your business. I just need 5 minutes to see what's not working.",
    url: 'https://www.youtube.com/shorts/Oi0XqsAL9Jw',
  },
  {
    id: 'zfV2sMrKYko',
    title: 'Your CEO is retiring with everything in their head. What if you could keep asking them?',
    url: 'https://www.youtube.com/shorts/zfV2sMrKYko',
  },
  {
    id: 'oU2npJAUF7w',
    title: 'Prompt it for the first 10%. Let AI take the next 80%. Put your human touch on the last 10%.',
    url: 'https://www.youtube.com/shorts/oU2npJAUF7w',
  },
  {
    id: 'WJ3kwh-JPDE',
    title: 'Does it grow sales or cut costs? If it does neither, why are you buying it?',
    url: 'https://www.youtube.com/shorts/WJ3kwh-JPDE',
  },
];

export const WhySection: React.FC = () => {
  const hostRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const [activeVideo, setActiveVideo] = useState<ChannelVideo | null>(null);
  const micPx = useParallax(hostRef);

  useEffect(() => {
    if (!hostRef.current || !fieldRef.current) return;
    const fx = createDissolveEngine({
      host: hostRef.current,
      field: fieldRef.current,
      word: null,
      text: '',
      axis: 'x',
      color: '#ab0b09',
      dark: '#140101',
      start: 0.42,
      span: 0.2,
      pixel: 6,
      showWordmarks: false,
      showReticle: false,
      showBeam: false,
      intro: false,
    });
    return () => fx.destroy();
  }, []);

  useEffect(() => {
    if (!activeVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVideo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeVideo]);

  const marqueeItems = [...CHANNEL_VIDEOS, ...CHANNEL_VIDEOS];

  return (
    <section
      id="why"
      className="w-full bg-[#060606] text-[#f6efe4] border-t border-[#f6efe4]/15"
    >
      {/* Top horizontal dissolve hero stage */}
      <div
        ref={hostRef}
        className="relative w-full h-[540px] sm:h-[640px] lg:h-[720px] overflow-hidden bg-[#060606] cursor-crosshair select-none"
      >
        {/* Dramatic studio condenser microphone on right with 3D parallax */}
        <div
          className="pointer-events-none absolute inset-y-0 right-[-24%] sm:right-[-6%] w-[105%] sm:w-[75%] lg:w-[68%]"
          style={{
            transform: `translate3d(${micPx.mx * -20}px, ${micPx.scroll * -30 + micPx.my * -12}px, 0) scale(1.06)`,
          }}
        >
          <img
            src="/assets/aetheris/youtube_thumbnail_1.webp"
            alt="High-contrast studio condenser microphone in monochrome lighting"
            className="w-full h-full object-cover object-left"
          />
        </div>

        {/* Horizontal crimson dissolve canvas */}
        <canvas
          ref={fieldRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{ imageRendering: 'pixelated' }}
        />

        {/* Left copy replacing WHY? with The Extraordinary Podcast */}
        <div className="relative z-30 h-full flex flex-col justify-between px-8 sm:px-14 lg:px-16 py-10 sm:py-12 max-w-2xl">
          <div className="flex items-center gap-3">
            <AetherisMark className="w-7 h-5" />
            <span className="font-display font-bold text-lg tracking-[0.14em] text-[#f6efe4]">
              AETHERIS
            </span>
          </div>

          <div className="my-auto py-6">
            <h2
              className="font-display font-bold uppercase text-[#f6efe4] leading-[0.94] tracking-[-0.02em]"
              style={{ fontSize: 'clamp(2.35rem, 5.2vw, 4.75rem)' }}
            >
              The
              <br />
              Extraordinary
              <br />
              Podcast
            </h2>

            <p className="mt-5 font-display font-semibold text-xl sm:text-2xl lg:text-3xl text-[#f6efe4]/95 tracking-[-0.01em]">
              Me. Them. Now.
            </p>

            <p className="mt-4 pl-3.5 border-l-2 border-[#e81911] text-[14.5px] sm:text-base text-[#e8e0d4] leading-relaxed max-w-[460px]">
              Interviews with unique CEOs, founders, and entrepreneurs who have a story to tell and go against traditional methods.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <span className="text-base sm:text-lg font-medium text-[#f6efe4]">
              With Joseph Toney
            </span>
            <a
              href={BUSINESS_INFO.youtube}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#f6efe4] border-b border-[#f6efe4]/70 pb-0.5 hover:border-white"
            >
              @Aetheris.Technology
              <ArrowRightIcon className="w-3.5 h-2.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Scrolling videos strip from the real @Aetheris.Technology channel */}
      <div className="w-full bg-[#090808] border-t border-[#f6efe4]/16 py-10 sm:py-12 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-16 mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-mono text-[11px] tracking-[0.2em] text-[#e81911] uppercase">
              Latest from YouTube
            </span>
            <span className="text-sm text-[#cfc7ba]">
              Click any video to watch directly from @Aetheris.Technology
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPaused((v) => !v)}
              className="px-3.5 py-1.5 border border-[#f6efe4]/28 hover:border-[#f6efe4] font-mono text-[11px] tracking-[0.12em] uppercase text-[#f6efe4] transition-colors whitespace-nowrap"
            >
              {paused ? 'Resume Reel' : 'Pause Reel'}
            </button>
            <a
              href={BUSINESS_INFO.youtube}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#c8120d] hover:bg-[#e51911] font-mono text-[11px] tracking-[0.12em] uppercase text-white transition-colors whitespace-nowrap"
            >
              Open Channel
              <ArrowRightIcon className="w-3.5 h-2.5" />
            </a>
          </div>
        </div>

        {/* Continuous horizontal marquee reel */}
        <div className="relative w-full overflow-hidden">
          <div className={`ae-marquee-track gap-5 px-5 ${paused ? 'is-paused' : ''}`}>
            {marqueeItems.map((video, idx) => (
              <button
                key={`${video.id}-${idx}`}
                type="button"
                onClick={() => {
                  setPaused(true);
                  setActiveVideo(video);
                }}
                className="ae-glass-card group relative w-[270px] sm:w-[310px] shrink-0 text-left border border-[#f6efe4]/18 hover:border-[#e81911] transition-all duration-200 hover:-translate-y-1 overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
                  <img
                    src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`}
                    alt={video.title}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover grayscale contrast-110 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <span className="w-11 h-11 flex items-center justify-center bg-[#c8120d]/92 group-hover:bg-[#e81911] border border-[#f6efe4]/40 transition-transform group-hover:scale-110">
                      <svg viewBox="0 0 16 16" className="w-4 h-4 fill-white ml-0.5">
                        <path d="M3 2.5L13.5 8L3 13.5V2.5Z" />
                      </svg>
                    </span>
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                  <p className="font-sans text-[13.5px] font-medium leading-snug text-[#f6efe4] line-clamp-2 group-hover:text-white">
                    {video.title}
                  </p>
                  <span className="font-mono text-[10.5px] tracking-[0.12em] text-[#b5ada0] uppercase">
                    @Aetheris.Technology
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Inline YouTube Video Player Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 backdrop-blur-sm p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveVideo(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
        >
          <div className="relative w-full max-w-3xl bg-[#0b0a0a] border border-[#f6efe4]/30 overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#f6efe4]/16">
              <div className="min-w-0">
                <div className="font-mono text-[10px] tracking-[0.18em] text-[#e81911] uppercase">
                  The Extraordinary Podcast · @Aetheris.Technology
                </div>
                <h3 className="text-sm sm:text-base font-semibold text-[#f6efe4] truncate mt-0.5">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video player"
                className="shrink-0 px-3 py-1.5 border border-[#f6efe4]/30 hover:border-white font-mono text-xs text-[#f6efe4] transition-colors"
              >
                Close
              </button>
            </div>
            <div className="relative aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeVideo.id}?autoplay=1&rel=0`}
                title={activeVideo.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="px-5 py-3 flex items-center justify-between gap-4 border-t border-[#f6efe4]/14 text-xs font-mono">
              <span className="text-[#b5ada0]">Aetheris Technology Channel</span>
              <a
                href={activeVideo.url}
                target="_blank"
                rel="noreferrer"
                className="text-[#f6efe4] hover:text-[#ff5b52] underline underline-offset-4"
              >
                Open on YouTube ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

/* =========================================================================
   5. BUSINESSFORENSICS.TECH CONTENT, PRICING, AIFM & LINKS
   ========================================================================= */
export const BusinessForensicsSection: React.FC<{ onOpenModal: (m: ModalType) => void }> = ({
  onOpenModal,
}) => {
  const moneyLeakStages = [
    {
      num: '01',
      title: 'Found',
      question: 'Are enough people finding the business?',
      detail: 'Reviewing inquiry volume, search visibility, and competitive discovery gaps.',
    },
    {
      num: '02',
      title: 'Chosen',
      question: 'Do the people who find you say yes?',
      detail: 'Examining response times, quote follow-through, pricing exposure, and conversion.',
    },
    {
      num: '03',
      title: 'Delivered',
      question: 'Can your team do the work without drowning?',
      detail: 'Auditing capacity, dispatch handoffs, labor hours, unbilled work, and rework.',
    },
    {
      num: '04',
      title: 'Back',
      question: 'Do past clients return, buy again, or refer others?',
      detail: 'Measuring retention loops, repeat revenue, and neglected customer relationships.',
    },
  ];

  const offerings = [
    {
      name: 'AI Business Audit',
      price: '$1,200',
      term: '90-minute session',
      desc: 'Investigator-led review of workflow bottlenecks, margin leaks, time waste, and operational handoff breaks.',
      focus: 'AI Business Audit ($1,200)',
    },
    {
      name: 'AI Setup Audit',
      price: '$1,200',
      term: '90-minute session',
      desc: 'Forensic audit of your current AI tools, configuration hygiene, prompts, privacy rules, and team governance.',
      focus: 'AI Setup Audit ($1,200)',
    },
    {
      name: 'Combined AI Audit',
      price: '$2,000',
      term: 'Two 90-min sessions · Save $400',
      featured: true,
      desc: 'Bundles both audits with a full resource pack targeted within 60 minutes: recordings, transcripts, executive summary, time and money leak estimates, prompts, templates, and a 30/60/90-day action plan.',
      focus: 'Combined AI Audit ($2,000)',
    },
    {
      name: 'Leak Watch / Command',
      price: '$5,000',
      term: 'Per month',
      desc: 'Company-wide profit monitoring checking jobs, invoices, purchases, and payments on schedule with custom rules and recurring leadership reports.',
      focus: 'Leak Watch / Command ($5,000/mo)',
    },
    {
      name: 'One-on-One AI Training',
      price: 'Custom',
      term: 'Owner / executive track',
      desc: 'Hands-on working sessions building custom prompt workflows, operating instructions, and repeatable handoffs.',
      focus: 'One-on-One AI Training',
    },
    {
      name: 'Enterprise Team Training & Advisory',
      price: 'Custom',
      term: 'Workshops & monthly roadmap',
      desc: 'Role-based workshops teaching internal teams safe, effective AI workflows paired with ongoing monthly strategic advisory.',
      focus: 'Enterprise AI Team Training',
    },
  ];

  return (
    <section
      id="about"
      className="w-full bg-[#090808] text-[#f6efe4] border-t border-[#f6efe4]/18 px-6 sm:px-10 lg:px-16 py-20 lg:py-28"
    >
      <div className="max-w-[1360px] mx-auto space-y-20 lg:space-y-24">
        {/* Intro + Leadership */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start border-b border-[#f6efe4]/16 pb-16">
          <div className="lg:col-span-7">
            <div className="font-tactical text-[11px] tracking-[0.22em] text-[#e81911] uppercase mb-3">
              Aetheris Technology · {BUSINESS_INFO.location}
            </div>
            <div className="mb-4 pl-3 border-l-2 border-[#e81911] font-brand font-semibold text-xs sm:text-sm tracking-[0.08em] uppercase text-[#f6efe4]">
              The <span className="text-[#ff3a2e] font-bold">FIRST</span> in Human to Super Intelligence Forensics.
            </div>
            <h2
              className="font-display font-bold leading-[1.03] tracking-[-0.02em] text-[#f6efe4]"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3.25rem)' }}
            >
              Chaos theory forensics for commercial contractors.
            </h2>
            <p className="mt-5 text-base sm:text-lg text-[#cfc7ba] leading-relaxed max-w-2xl">
              Founded in 2026, Aetheris Technology serves commercial contractors across the United States including HVAC, plumbing, roofing, electrical, mechanical, and fire protection. We expose small handoff breaks that compound into unbilled work, avoidable costs, and massive downstream revenue loss.
            </p>
            <p className="mt-4 text-sm sm:text-base text-[#b5ada0] leading-relaxed max-w-2xl">
              Built on the <span className="text-[#f6efe4] font-medium">Aetheris Integrated Forensic Methodology (AIFM)</span>: Business Forensics. Real Findings. No Sugar.
            </p>
          </div>

          <div className="lg:col-span-5 lg:border-l border-[#f6efe4]/18 lg:pl-10 space-y-5">
            <div className="flex items-center gap-4">
              <AetherisSeal className="w-16 h-16 sm:w-20 sm:h-20" />
              <div>
                <div className="font-tactical text-[11px] tracking-[0.2em] text-[#c9c1b4] uppercase">
                  Leadership & Direct Links
                </div>
                <div className="font-display text-2xl font-bold text-[#f6efe4] mt-1">
                  {BUSINESS_INFO.founder}
                </div>
                <div className="text-sm text-[#cfc7ba] mt-0.5">
                  CEO · Business Forensic Architect · Human Pattern Architect
                </div>
              </div>
            </div>
            <p className="text-sm text-[#a8a094] leading-relaxed">
              U.S. Marine Corps veteran, IBM AI-certified professional, and operator who built and exited two contracting companies, completing over 1,000 forensic reports across commercial businesses.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 font-mono text-xs">
              <a
                href={BUSINESS_INFO.domain}
                target="_blank"
                rel="noreferrer"
                className="text-[#f6efe4] hover:text-[#ff5b52] underline underline-offset-4 transition-colors"
              >
                businessforensics.tech ↗
              </a>
              <a
                href={BUSINESS_INFO.phoneHref}
                className="text-[#f6efe4] hover:text-[#ff5b52] tabular-nums underline underline-offset-4 transition-colors"
              >
                {BUSINESS_INFO.phoneDisplay}
              </a>
              <a
                href={BUSINESS_INFO.emailHref}
                className="text-[#f6efe4] hover:text-[#ff5b52] underline underline-offset-4 transition-colors break-all"
              >
                {BUSINESS_INFO.email}
              </a>
              <a
                href={BUSINESS_INFO.linkedin}
                target="_blank"
                rel="noreferrer"
                className="text-[#f6efe4] hover:text-[#ff5b52] underline underline-offset-4 transition-colors"
              >
                LinkedIn /thejosephtoney ↗
              </a>
              <a
                href={BUSINESS_INFO.youtube}
                target="_blank"
                rel="noreferrer"
                className="text-[#f6efe4] hover:text-[#ff5b52] underline underline-offset-4 transition-colors"
              >
                YouTube @Aetheris.Technology ↗
              </a>
            </div>
          </div>
        </div>

        {/* Connected Forensics Ecosystem Radar */}
        <AetherisRadar onOpenModal={onOpenModal} />

        {/* The Money Leak Check: Found / Chosen / Delivered / Back */}
        <div id="reports">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="font-mono text-[11px] tracking-[0.2em] text-[#e81911] uppercase mb-2">
                The Money Leak Check
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#f6efe4]">
                Four checkpoints where profit escapes.
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenModal({ kind: 'golden-report', section: 'System Audit' })}
              className="self-start sm:self-auto inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#f6efe4] border-b border-[#e81911] pb-1 hover:text-[#ff5b52] transition-colors"
            >
              Preview Golden Report
              <ArrowRightIcon className="w-3.5 h-2.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-[#f6efe4]/20">
            {moneyLeakStages.map((stage, i) => (
              <div
                key={stage.num}
                className={`py-7 pr-6 ${
                  i > 0 ? 'lg:pl-6 lg:border-l border-[#f6efe4]/14' : ''
                } border-b border-[#f6efe4]/14`}
              >
                <div className="font-mono text-xs text-[#e81911] tabular-nums mb-2">
                  {stage.num}
                </div>
                <div className="font-display text-xl font-bold text-[#f6efe4] mb-1.5">
                  {stage.title}
                </div>
                <div className="text-sm font-medium text-[#e8e0d4] mb-2">{stage.question}</div>
                <p className="text-sm text-[#a8a094] leading-relaxed">{stage.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Audits, Training & Pricing */}
        <div id="pricing">
          <div className="font-mono text-[11px] tracking-[0.2em] text-[#e81911] uppercase mb-2">
            Audits, Training & Monitoring
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#f6efe4] mb-10">
            Clear scope. Flat pricing. No fluff.
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#f6efe4]/16">
            {offerings.map((item) => (
              <div
                key={item.name}
                className={`ae-glass-card p-7 border-r border-b border-[#f6efe4]/16 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${
                  item.featured ? 'bg-[#2a0606]/70 border-[#e81911]/55' : ''
                }`}
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3 mb-2">
                    <h4 className="font-display text-lg font-bold text-[#f6efe4]">{item.name}</h4>
                    <span className="font-mono text-lg font-semibold text-[#ff5b52] tabular-nums shrink-0">
                      {item.price}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] text-[#b5ada0] uppercase tracking-[0.12em] mb-4">
                    {item.term}
                  </div>
                  <p className="text-sm text-[#cfc7ba] leading-relaxed mb-6">{item.desc}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenModal({ kind: 'review', focus: item.focus })}
                  className={`inline-flex items-center justify-between w-full px-4 py-2.5 text-sm font-semibold border transition-colors ${
                    item.featured
                      ? 'bg-[#c8120d] border-[#c8120d] hover:bg-[#e51911] text-white'
                      : 'border-[#f6efe4]/30 hover:border-[#e81911] hover:bg-[#c8120d]/15 text-[#f6efe4]'
                  }`}
                >
                  <span>Request Scope</span>
                  <ArrowRightIcon className="w-4 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Scope Boundaries & Data Handling */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 border-t border-[#f6efe4]/16 pt-12 text-sm text-[#b5ada0]">
          <div>
            <div className="font-mono text-[11px] tracking-[0.18em] text-[#f6efe4] uppercase mb-3">
              Privacy & Confidentiality Rules
            </div>
            <p className="leading-relaxed">
              Nothing is published about your business without written approval. Engagements use approved accounts with AI model training explicitly turned off, follow agreed retention rules, and ask for separate permission before processing client data through any AI service.
            </p>
          </div>
          <div>
            <div className="font-mono text-[11px] tracking-[0.18em] text-[#f6efe4] uppercase mb-3">
              Scope Boundaries & Scheduling
            </div>
            <p className="leading-relaxed">
              Engagements exclude custom software development, managed IT services, emergency tech support, and 24/7 continuous monitoring so your internal team retains full ownership. Payment is required before scheduling audits, with 24 hours&apos; notice for rescheduling.
            </p>
          </div>
        </div>
        {/* Overall Guarantee & Closing CTA */}
        <div
          id="guarantee"
          className="relative ae-glass-red p-8 sm:p-12 lg:p-14 border border-[#e81911]/55 overflow-hidden"
        >
          {/* Corner registration ticks */}
          <div className="pointer-events-none absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#e81911]" />
          <div className="pointer-events-none absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#f6efe4]/75" />
          <div className="pointer-events-none absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#f6efe4]/75" />
          <div className="pointer-events-none absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#e81911]" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3.5 mb-5">
                <AetherisSeal className="w-11 h-11" />
                <span className="font-tactical text-[11px] tracking-[0.22em] text-[#ff5b52] uppercase">
                  The Aetheris Guarantee
                </span>
              </div>

              <h3
                className="font-display font-bold leading-[1.08] tracking-[-0.02em] text-[#f6efe4]"
                style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
              >
                We give you the clients, employees, and tools you&apos;ve always wanted without the price tag or complexity.
              </h3>

              <p className="mt-4 pl-3.5 border-l-2 border-[#e81911] font-brand font-semibold text-base sm:text-lg tracking-[0.04em] uppercase text-[#f6efe4]">
                Be the <span className="text-[#ff3a2e] font-bold">FIRST</span> in your industry to use methodologies that are bleeding edge.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 lg:w-[270px]">
              <button
                type="button"
                onClick={() => onOpenModal({ kind: 'review', focus: 'General Forensic Review' })}
                className="ae-glass-button inline-flex items-center justify-center gap-3 px-6 py-4 text-white font-brand font-semibold text-sm uppercase tracking-[0.08em] rounded-[2px] border border-[#ff6b61]/40 transition-colors"
              >
                <span>Claim Your Advantage</span>
                <ArrowRightIcon className="w-4 h-3" />
              </button>
              <a
                href="#leaks"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-[#f6efe4]/35 hover:border-[#f6efe4] text-[#f6efe4] font-tactical text-xs uppercase tracking-[0.14em] transition-colors"
              >
                Run 2-Min Leak Scan
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
