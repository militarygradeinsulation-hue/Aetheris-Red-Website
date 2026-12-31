import React, { useEffect, useState } from 'react';
import { ArrowRightIcon } from './Icons';

const ASCII_VIDEO_SRC =
  'https://assets.21st.dev/ascii-recipes/videos/user_3JJSuFU9CSbl5VeOKE63isvGVXQ/022d4ddb-851b-42d1-8cd2-54d42fc7c2e7.mp4';
const ASCII_POSTER_SRC =
  'https://assets.21st.dev/ascii-recipes/thumbnails/user_3JJSuFU9CSbl5VeOKE63isvGVXQ/baaf7425-6723-47c2-abdc-0997341b761f.webp';

export function AsciiArt({ className }: { className?: string }) {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (reduced) {
    return (
      <img
        src={ASCII_POSTER_SRC}
        alt="Robot and Human animated ASCII art"
        className={className}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
    );
  }

  return (
    <video
      className={className}
      src={ASCII_VIDEO_SRC}
      poster={ASCII_POSTER_SRC}
      autoPlay
      loop
      muted
      playsInline
      aria-label="Robot and Human animated ASCII art"
      style={{
        display: 'block',
        width: '100%',
        height: '100%',
        objectFit: 'cover',
      }}
    />
  );
}

interface RobotHumanSectionProps {
  onRequestReview: () => void;
}

export const RobotHumanSection: React.FC<RobotHumanSectionProps> = ({ onRequestReview }) => {
  return (
    <section
      id="human-to-si"
      aria-label="Human to Super Intelligence Forensics"
      className="relative w-full min-h-[420px] sm:min-h-[500px] lg:min-h-[580px] bg-[#060606] border-t border-b border-[#f6efe4]/15 overflow-hidden flex items-center"
    >
      {/* Animated Robot + Human ASCII video layer */}
      <div className="absolute inset-0 z-0 opacity-85">
        <AsciiArt className="w-full h-full object-center" />
      </div>

      {/* Subtle crimson forensic color wash so video harmonizes with Aetheris palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 mix-blend-color"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(232,25,17,0.38) 0%, rgba(120,12,10,0.45) 55%, rgba(10,8,8,0.85) 100%)',
        }}
      />

      {/* Dark edge vignette for crisp headline contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'linear-gradient(90deg, rgba(6,6,6,0.92) 0%, rgba(6,6,6,0.58) 38%, rgba(6,6,6,0.22) 65%, rgba(6,6,6,0.82) 100%), linear-gradient(180deg, rgba(6,6,6,0.72) 0%, rgba(6,6,6,0) 24%, rgba(6,6,6,0) 76%, rgba(6,6,6,0.82) 100%)',
        }}
      />

      {/* Tactical corner registration ticks */}
      <div className="pointer-events-none absolute inset-4 sm:inset-7 z-20">
        <div className="absolute top-0 left-0 w-5 h-5 sm:w-7 sm:h-7 border-t-[1.5px] border-l-[1.5px] border-[#e81911]/85" />
        <div className="absolute top-0 right-0 w-5 h-5 sm:w-7 sm:h-7 border-t-[1.5px] border-r-[1.5px] border-[#f6efe4]/75" />
        <div className="absolute bottom-0 left-0 w-5 h-5 sm:w-7 sm:h-7 border-b-[1.5px] border-l-[1.5px] border-[#f6efe4]/75" />
        <div className="absolute bottom-0 right-0 w-5 h-5 sm:w-7 sm:h-7 border-b-[1.5px] border-r-[1.5px] border-[#e81911]/85" />
      </div>

      {/* Foreground narrative copy */}
      <div className="relative z-20 w-full max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-14 sm:py-20">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2.5 font-tactical text-[10.5px] sm:text-[11px] tracking-[0.22em] text-[#ff5b52] uppercase mb-3">
            <span>INTERFACE 01</span>
            <span className="text-[#f6efe4]/35">//</span>
            <span>HUMAN + MACHINE</span>
          </div>

          <h2
            className="font-display font-bold leading-[1.02] tracking-[-0.02em] text-[#f6efe4]"
            style={{ fontSize: 'clamp(1.9rem, 3.8vw, 3.4rem)' }}
          >
            The <span className="text-[#e81911]">FIRST</span> in Human to Super Intelligence Forensics.
          </h2>

          <p className="mt-4 text-sm sm:text-base text-[#e8e0d4]/92 leading-relaxed max-w-lg">
            Where human instinct meets machine precision. We decode how your people, clients, and systems operate so every move is backed by proof instead of guesswork.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRequestReview}
              className="ae-glass-button inline-flex items-center gap-3 px-6 py-3.5 text-white font-brand font-semibold text-xs sm:text-sm uppercase tracking-[0.08em] rounded-[2px] border border-[#ff6b61]/40 transition-colors cursor-pointer"
            >
              <span>Request a Forensic Review</span>
              <ArrowRightIcon className="w-4 h-3" />
            </button>
            <a
              href="#mindprint"
              className="inline-flex items-center gap-2 px-5 py-3 border border-[#f6efe4]/32 hover:border-[#f6efe4] bg-[#0a0808]/65 text-[#f6efe4] font-tactical text-[11px] uppercase tracking-[0.14em] transition-colors"
            >
              Explore MindPrint 3D
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
