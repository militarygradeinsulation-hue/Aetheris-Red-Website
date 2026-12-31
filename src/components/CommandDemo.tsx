import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useQuality, useNearViewport } from '../lib/performance';
import { ExternalLink, Maximize2, X } from 'lucide-react';

const DEMO = 'https://aetheriscommand.lovable.app/demo';
const control = 'inline-flex items-center gap-1.5 px-3 py-2 font-tactical text-[11px] uppercase tracking-[0.08em] text-white border border-[#f6efe4]/28 hover:border-white';

export function CommandDemo() {
  const [expanded, setExpanded] = useState(false);
  const [requested,setRequested]=useState(false);
  const quality=useQuality();
  const hostRef=useRef<HTMLDivElement>(null);
  const near=useNearViewport(hostRef,'300px');
  const showFrame=expanded || (near && (requested||quality==='full'));
  const expandRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = () => {setExpanded(false); requestAnimationFrame(() => expandRef.current?.focus());};
  useEffect(() => {
    if (!expanded) return;
    closeRef.current?.focus();
    const escape = (event: KeyboardEvent) => {if (event.key === 'Escape') close();};
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [expanded]);

  const preview = <div className={expanded?'fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-3 sm:p-6':'relative w-full'} role={expanded?'dialog':undefined} aria-modal={expanded?true:undefined} aria-label={expanded?'Expanded Aetheris Command demo':undefined} onClick={e=>{if(expanded && e.target===e.currentTarget)close();}}>
      <div className={'relative w-full overflow-hidden rounded-[3px] border border-[#f6efe4]/28 bg-[#050505] flex flex-col '+(expanded?'max-w-[1400px] h-[90dvh]':'h-[380px] sm:h-[460px] lg:h-[510px]')}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-[#0d0707] border-b border-[#f6efe4]/16">
          <span className="font-mono text-[10px] text-[#ff5b52]">● <span className="text-[#cfc7ba]">● ●</span> COMMAND / DEMO</span>
          {expanded?<button type="button" ref={closeRef} onClick={close} className={control} aria-label="Close expanded demo"><X className="w-3.5 h-3.5"/>Close</button>:<span className="font-tactical text-[10px] tracking-[0.1em] text-[#cfc7ba] uppercase">Interactive preview</span>}
        </div>
        {showFrame ? <iframe src={DEMO} title="Aetheris Command interactive demo" loading="lazy" allow="fullscreen" referrerPolicy="no-referrer" className="w-full flex-1 min-h-0 border-0 bg-[#060606]" /> :
          <div className="flex-1 grid place-content-center text-center px-5 bg-[#100707]">
            <p className="font-display text-xl text-[#f6efe4]">Explore Aetheris Command</p>
            <p className="text-xs text-[#cfc7ba] mt-2">Load the original interactive preview when you are ready.</p>
            <button type="button" onClick={()=>setRequested(true)} className="mt-5 mx-auto bg-[#c8120d] px-4 py-2 text-sm font-semibold">Load interactive demo</button>
          </div>}
      </div>
    </div>;

  return <div ref={hostRef} className="relative w-full ae-glass p-4 sm:p-6 border border-[#f6efe4]/22">
    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div>
        <p className="font-tactical text-[10.5px] tracking-[0.22em] text-[#ff5b52] uppercase">Connected Forensics Ecosystem</p>
        <h3 className="font-display font-bold text-lg sm:text-2xl text-[#f6efe4] mt-0.5">Every system visible on one radar.</h3>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" ref={expandRef} onClick={() => setExpanded(true)} className={control} aria-expanded={expanded}><Maximize2 className="w-3.5 h-3.5"/>Expand</button>
        <a href={DEMO} target="_blank" rel="noopener noreferrer" className={control+' bg-[#c8120d] hover:bg-[#e51911]'}>Open Demo <ExternalLink className="w-3.5 h-3.5"/></a>
      </div>
    </div>
    <p className="mb-3 text-xs text-[#cfc7ba]">Interactive product demonstration · fictional company and sample figures only. No private company data or real financial results.</p>
    {expanded ? <><div className="h-[380px] sm:h-[460px] lg:h-[510px]" aria-hidden="true" />{createPortal(preview, document.body)}</> : preview}
    <p className="mt-3 text-xs text-[#cfc7ba]">If the embedded preview is unavailable, <a href={DEMO} target="_blank" rel="noopener noreferrer" className="underline">open the original demo directly.</a></p>
  </div>;
}
