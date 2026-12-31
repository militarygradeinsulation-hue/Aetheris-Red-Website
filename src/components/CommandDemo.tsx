import React, { useEffect, useState } from 'react';
import { ExternalLink, Maximize2, X } from 'lucide-react';

const DEMO = 'https://aetheriscommand.lovable.app/demo';
const control = 'inline-flex items-center gap-1.5 px-3 py-1.5 font-tactical text-[10.5px] uppercase tracking-[0.12em] text-white transition-colors whitespace-nowrap';
export function CommandDemo({compact = false}: {compact?: boolean}) {
  const [expanded,setExpanded]=useState(false);
  const [loaded,setLoaded]=useState(false);
  useEffect(()=>{ if(!expanded)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setExpanded(false);};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close);},[expanded]);
  const preview=(title:string, full=false)=><iframe src={DEMO} title={title} loading={full?'eager':'lazy'} onLoad={()=>setLoaded(true)} className="w-full h-full border-0 bg-[#060606]" allow="fullscreen" referrerPolicy="no-referrer" />;
  return <>
    <div className={`relative w-full overflow-hidden border border-[#f6efe4]/22 ${compact?'ae-glass p-4 sm:p-6':'ae-glass-card py-10 sm:py-12 px-4 sm:px-8'}`}>
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 left-1/2 -translate-x-1/2 w-20 h-20 flex items-center justify-center opacity-55">
        <div className="ae-radar-spin absolute right-1/2 top-1/2 h-[3px] w-[260px] sm:w-[420px]" style={{transformOrigin:'right center'}}><div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#e81911] to-[#ff6b61] shadow-[0_0_16px_rgba(232,25,17,0.85)]" /></div>
        {[1,2,3,4,5,6].map(n=><div key={n} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{width:`${n*6.5}rem`,height:`${n*6.5}rem`,border:`1px solid rgba(246,239,228,${Math.max(.05,.28-n*.035)})`}}/>)}
      </div>
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 mb-4">
        <div><div className="font-tactical text-[10.5px] tracking-[0.22em] text-[#ff5b52] uppercase">Connected Forensics Ecosystem</div><h3 className="font-display font-bold text-lg sm:text-2xl text-[#f6efe4] mt-0.5">Every system visible on one radar.</h3></div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={()=>setExpanded(true)} className={control+' bg-[#080606]/80 border border-[#f6efe4]/28 hover:border-white'}><Maximize2 className="w-3.5 h-3.5"/>Expand</button>
          <a href={DEMO} target="_blank" rel="noopener noreferrer" className={control+' bg-[#c8120d] hover:bg-[#e51911]'}>Open Demo <ExternalLink className="w-3.5 h-3.5"/></a>
        </div>
      </div>
      <div className="relative z-20 w-full rounded-[4px] border border-[#f6efe4]/28 bg-[#050505] overflow-hidden shadow-[0_18px_42px_rgba(0,0,0,0.65)]">
        <div className="flex items-center justify-between gap-3 px-3 py-2 bg-[#0d0707] border-b border-[#f6efe4]/16"><span className="text-[#e81911] text-xs">● <span className="text-[#cfc7ba]">● ●</span></span><span className="min-w-0 flex-1 text-center font-mono text-[10px] sm:text-[11px] truncate">aetheriscommand.lovable.app/demo</span><span className="font-tactical text-[9.5px] uppercase tracking-[0.14em] text-[#ff5b52]">Live Preview</span></div>
        <div className="relative w-full h-[360px] sm:h-[430px] lg:h-[470px] bg-[#060606]">
          {!loaded&&<div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#060606] text-[#cfc7ba] font-tactical text-[11px] uppercase tracking-[0.16em] pointer-events-none">Loading Command Dashboard Preview...</div>}
          {preview('Aetheris Command Dashboard Demo Preview')}
        </div>
      </div>
      <a href={DEMO} target="_blank" rel="noopener noreferrer" className="relative z-20 block mt-3 text-xs underline">If preview is unavailable, open the demo directly.</a>
    </div>
    {expanded&&<div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Expanded Aetheris Command Demo Preview" onClick={e=>e.target===e.currentTarget&&setExpanded(false)}>
      <div className="relative w-full max-w-[1400px] h-[90svh] bg-[#0b0a0a] border border-[#f6efe4]/30 flex flex-col overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#f6efe4]/18 bg-[#0d0707]"><div className="font-tactical text-[#ff5b52] text-xs uppercase">Aetheris Command Demo</div><div className="flex items-center gap-2"><a href={DEMO} target="_blank" rel="noopener noreferrer" className={control+' bg-[#c8120d]'}>Open in New Tab <ExternalLink className="w-3.5 h-3.5"/></a><button autoFocus type="button" onClick={()=>setExpanded(false)} className={control+' border border-[#f6efe4]/30'} aria-label="Close expanded preview"><X className="w-3.5 h-3.5"/>Close</button></div></div>
        <div className="flex-1 min-h-0">{preview('Aetheris Command Dashboard Full Preview',true)}</div>
      </div>
    </div>}
  </>;
}
