import React from 'react';
import { ArrowRight, BarChart3, Network, ShieldCheck, Workflow } from 'lucide-react';

const capabilities = [
  [Network, 'Connected systems', 'Bring your departments, data and operational context together.'],
  [Workflow, 'Action plans', 'Prioritize findings and assign next steps across the business.'],
  [ShieldCheck, 'Monitoring & alerts', 'Review changes in the systems and exposure points you choose to monitor.'],
  [BarChart3, 'Goals & ROI', 'Track the outcomes and metrics that matter to your organization.'],
] as const;

export function CommandDemo({compact=false,onRequestAccess}: {compact?:boolean;onRequestAccess:()=>void}) {
  return <div className={`relative w-full overflow-hidden border border-[#f6efe4]/22 ${compact?'ae-glass p-4 sm:p-6':'ae-glass-card py-10 sm:py-12 px-4 sm:px-8'}`}>
    <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 left-1/2 -translate-x-1/2 w-20 h-20 flex items-center justify-center opacity-55">
      <div className="ae-radar-spin absolute right-1/2 top-1/2 h-[3px] w-[260px] sm:w-[420px]" style={{transformOrigin:'right center'}}><div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#e81911] to-[#ff6b61] shadow-[0_0_16px_rgba(232,25,17,0.85)]" /></div>
      {[1,2,3,4,5,6].map(n=><div key={n} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{width:`${n*6.5}rem`,height:`${n*6.5}rem`,border:`1px solid rgba(246,239,228,${Math.max(.05,.28-n*.035)})`}}/>)}
    </div>
    <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 mb-5">
      <div><div className="font-tactical text-[10.5px] tracking-[0.22em] text-[#ff5b52] uppercase">Connected Forensics Ecosystem</div><h3 className="font-display font-bold text-lg sm:text-2xl text-[#f6efe4] mt-0.5">Every system visible on one radar.</h3></div>
      <button type="button" onClick={onRequestAccess} className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#c8120d] hover:bg-[#e51911] text-white">Request a workspace <ArrowRight className="w-4 h-4"/></button>
    </div>
    <div className="relative z-20 grid grid-cols-1 sm:grid-cols-2 gap-px border border-[#f6efe4]/22 bg-[#f6efe4]/15">
      {capabilities.map(([Icon,label,description])=><div key={label} className="bg-[#0b0808] p-5"><Icon className="w-6 h-6 text-[#ff5b52] mb-3"/><h4 className="font-display font-bold text-base">{label}</h4><p className="text-sm text-[#c9c1b4] mt-2 leading-relaxed">{description}</p></div>)}
    </div>
    <p className="relative z-20 mt-4 text-xs text-[#cfc7ba]">Your workspace is configured for your business. No sample accounts or fabricated metrics are displayed.</p>
    <div className="relative z-20 mt-3 flex flex-wrap gap-4 text-xs"><a className="underline" href="/portal">Existing client sign-in</a><a className="underline" href="mailto:aetheris.technology@outlook.com">Email Aetheris</a></div>
  </div>;
}
