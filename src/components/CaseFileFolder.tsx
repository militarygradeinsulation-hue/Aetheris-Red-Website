import { getQuality } from '../lib/performance';
import { useRef, useState, type PointerEvent, type CSSProperties } from 'react';
import { ArrowUpRight, FileText, FolderOpen, Folder } from 'lucide-react';
import stayDry from '../assets/case-files/stay-dry-roofing.webp';
import gpd from '../assets/case-files/gpd-group.webp';
import group1795 from '../assets/case-files/1795-group.webp';
import hamida from '../assets/case-files/hamida-architects.webp';

export const publicCaseFiles = [
  { code: 'GR-01', title: 'Stay Dry Roofing', image: stayDry, href: '/reports/stay-dry-roofing.pdf', topic: 'Search visibility and contact paths' },
  { code: 'GR-02', title: 'GPD Group', image: gpd, href: '/reports/gpd-group.pdf', topic: 'Website and lead-capture review' },
  { code: 'GR-03', title: '1795 Group', image: group1795, href: '/reports/1795-group.pdf', topic: 'Archived forensic audit' },
  { code: 'GR-04', title: 'Hamida Architects', image: hamida, href: '/reports/hamida-architects.pdf', topic: 'Archived forensic audit' },
] as const;

// All four covers are rendered from PDFs already published in the website's
// public report archive. Keep internal case work and client data out of this list.
export function CaseFileFolder() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function toggle() {
    setOpen(value => !value);
    trigger.current?.style.setProperty('--case-rx', '0deg');
    trigger.current?.style.setProperty('--case-ry', '0deg');
  }
  function tilt(e: PointerEvent<HTMLButtonElement>) {
    if (getQuality()!=='full' || open || e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box=e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--case-rx', ((.5 - (e.clientY-box.top)/box.height)*8).toFixed(2)+'deg');
    e.currentTarget.style.setProperty('--case-ry', (((e.clientX-box.left)/box.width-.5)*10).toFixed(2)+'deg');
  }
  return (
    <section id="reports" className="ae-case-section" aria-labelledby="ae-case-heading" onKeyDown={e=>{
      if(e.key==='Escape' && open){setOpen(false);trigger.current?.focus();}
    }}>
      <div className="ae-case-wrap">
        <div className="ae-case-intro">
          <div className="ae-case-eyebrow"><span aria-hidden="true" /> Golden Report archive</div>
          <h2 id="ae-case-heading">Open a <span>case file.</span></h2>
          <p>Explore published forensic reports and their documented review priorities. Historical modeled estimates are not verified losses or client results.</p>
          <button className="ae-case-action" type="button" onClick={toggle} aria-expanded={open} aria-controls="ae-case-files">
            {open ? <Folder className="w-4 h-4" aria-hidden="true" /> : <FolderOpen className="w-4 h-4" aria-hidden="true" />}
            {open ? 'Close case files' : 'Open case files'} <span aria-hidden="true">→</span>
          </button>
          <a className="ae-case-sample" href="/sample-audit">Explore the full sample audit <ArrowUpRight size={13} aria-hidden="true" /></a>
        </div>
        <div className={'ae-case-stage' + (open ? ' is-open' : '')}>
          <div className="ae-case-stage-label" aria-hidden="true"><span>CASE ARCHIVE</span><span>04 / PUBLIC</span></div>
          <button className="ae-folder-trigger" type="button" ref={trigger}
            aria-label={open ? 'Close Golden Report case folder' : 'Open Golden Report case folder'}
            aria-expanded={open} aria-controls="ae-case-files"
            onClick={toggle} onPointerMove={tilt}
            onPointerLeave={e=>{e.currentTarget.style.setProperty('--case-rx','0deg');e.currentTarget.style.setProperty('--case-ry','0deg')}}>
            <span className="ae-folder-back" aria-hidden="true" />
            <span className="ae-folder-paper paper-one" aria-hidden="true" />
            <span className="ae-folder-paper paper-two" aria-hidden="true" />
            <span className="ae-folder-paper paper-three" aria-hidden="true"><span>GOLDEN REPORT</span></span>
            <span className="ae-folder-cover" aria-hidden="true">
              <span className="ae-folder-top"><FileText size={17} /> <span>AETHERIS // AIFM</span></span>
              <span className="ae-folder-title">CASE<br/>FILES</span>
              <span className="ae-folder-sub">GOLDEN REPORT<br/>PUBLIC ARCHIVE</span>
              <span className="ae-folder-stamp">AETHERIS <b>TECHNOLOGY</b></span>
              <span className="ae-folder-gloss" />
            </span>
            <span className="ae-folder-binder" aria-hidden="true"><i/><i/></span>
            <span className="ae-folder-tag" aria-hidden="true">{open ? 'OPEN' : '4 FILES'}</span>
          </button>
          <div id="ae-case-files" className="ae-case-files" hidden={!open}>
            {open && publicCaseFiles.map((file,index) => (
              <a key={file.code} className="ae-case-document" href={file.href}
                target="_blank" rel="noopener noreferrer" style={{'--case-index':index} as CSSProperties}
                aria-label={'Read archived Golden Report: '+file.title+' (opens PDF in new tab)'}>
                <span className="ae-case-document-cover">
                  <img src={file.image} alt={file.title+' published report cover'} width="495" height="700" decoding="async" loading="lazy" />
                </span>
                <span className="ae-case-document-code">{file.code} <ArrowUpRight size={13} aria-hidden="true"/></span>
                <span className="ae-case-document-title">{file.title}</span>
                <span className="ae-case-document-topic">{file.topic}</span>
                <span className="ae-case-document-link">Read report (PDF)</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
