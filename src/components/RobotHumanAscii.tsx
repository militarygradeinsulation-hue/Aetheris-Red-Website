import React from 'react';
import {ArrowRightIcon} from './Icons';

const CHECKPOINTS = [
  ['01','Found','Are enough people finding the business?','Reviewing inquiry volume, search visibility and competitive discovery gaps.'],
  ['02','Chosen','Do the people who find you say yes?','Examining response times, quote follow-through, pricing exposure and conversion.'],
  ['03','Delivered','Can your team do the work without drowning?','Auditing capacity, dispatch handoffs, labor hours, unbilled work and rework.'],
  ['04','Back','Do past clients return, buy again, or refer others?','Measuring retention loops, repeat revenue and neglected customer relationships.']
];
export const RobotHumanSection: React.FC<{onRequestReview:()=>void;onPreviewGoldenReport:()=>void}> = ({onRequestReview,onPreviewGoldenReport}) => (
  <section id="reports" aria-label="Human to Super Intelligence Forensics" className="relative w-full bg-[#060606] border-t border-b border-[#f6efe4]/15 overflow-hidden">
    <div className="absolute inset-0 z-0 opacity-80"><img src="/red-release/assets/aetheris/mindprint_opening_screen_1.webp" alt="" className="w-full h-full object-cover ae-human-machine"/></div>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 mix-blend-color" style={{background:'radial-gradient(circle at 50% 42%, rgba(232,25,17,.42),rgba(120,12,8,.48) 55%,rgba(10,8,8,.88))'}}/>
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10" style={{background:'linear-gradient(180deg, rgba(6,6,6,.84),rgba(6,6,6,.34) 40%,rgba(6,6,6,.74) 72%,rgba(6,6,6,.94)),linear-gradient(90deg,rgba(6,6,6,.86),rgba(6,6,6,.35) 50%,rgba(6,6,6,.68))'}}/>
    <div className="pointer-events-none absolute inset-4 sm:inset-7 z-20"><div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-[#e81911]"/><div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-white/75"/><div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-white/75"/><div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-[#e81911]"/></div>
    <div className="relative z-20 w-full max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-14 py-14 sm:py-16 lg:py-20 space-y-10 sm:space-y-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl"><div className="font-tactical text-[10.5px] sm:text-[11px] tracking-[0.22em] text-[#ff5b52] uppercase mb-3">Human + Machine // Business Forensics</div>
          <h2 className="font-display font-bold leading-[1.02] tracking-[-0.02em] text-[#f6efe4]" style={{fontSize:'clamp(1.9rem,3.8vw,3.35rem)'}}>Four checkpoints where <span className="text-[#e81911]">profit escapes.</span></h2>
          <p className="mt-3 pl-3.5 border-l-2 border-[#e81911] font-brand font-semibold text-xs sm:text-sm tracking-[0.06em] uppercase text-[#f6efe4]">Human to Super Intelligence Forensics.</p>
          <p className="mt-3 text-sm sm:text-base text-[#e8e0d4]/92 leading-relaxed max-w-xl">Where human instinct meets machine precision. We decode every stage of your business so every move is backed by proof instead of guesswork.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0"><button type="button" onClick={onRequestReview} className="ae-glass-button inline-flex items-center gap-3 px-5 py-3 text-white font-brand font-semibold text-sm uppercase tracking-[0.08em] rounded-[2px] border border-[#ff6b61]/40">Request Review <ArrowRightIcon className="w-4 h-3"/></button><button type="button" onClick={onPreviewGoldenReport} className="inline-flex items-center gap-2 px-5 py-3 border border-[#f6efe4]/35 hover:border-white bg-[#0a0808]/72 font-tactical text-[11px] uppercase">Preview Golden Report <ArrowRightIcon className="w-3.5 h-2.5"/></button></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CHECKPOINTS.map(([number,title,question,detail])=><div key={number} className="ae-glass p-5 sm:p-6 border border-[#f6efe4]/22 hover:border-[#e81911]/75 transition-colors flex flex-col"><div className="flex justify-between items-center mb-2"><span className="font-mono text-xs text-[#ff5b52] tabular-nums">{number}</span><span className="w-1.5 h-1.5 bg-[#e81911]/85"/></div><div className="font-display text-xl font-bold mb-1.5">{title}</div><div className="text-sm font-medium mb-2 leading-snug">{question}</div><p className="text-xs sm:text-[13px] text-[#c9c1b4] leading-relaxed">{detail}</p></div>)}
      </div>
    </div>
  </section>
);
