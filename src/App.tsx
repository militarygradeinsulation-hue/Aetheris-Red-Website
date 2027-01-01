import { AETHERIS_PORTAL_URL, AETHERIS_CATALOG_URL } from './lib/backendLinks';
import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import heroRefineryImg from './assets/images/hero_refinery_night_1798685141088.jpg';
import { createDissolveEngine } from './lib/aeDissolve';
import { useDepthLayers } from './lib/useDepthLayers';
import {
  AetherisSeal,
  ArrowRightIcon,
  DottedEmblem,
  FindIcon,
  FixIcon,
  GrowIcon,
  WatchIcon,
} from './components/Icons';
import { ModalHost, WelcomeCtaModal, type ModalType } from './components/InteractiveModals';
import { startOffer, claimOffer, OFFER_KEY, type OfferChoice } from './lib/reviewOffer';
import { CaseFileFolder } from './components/CaseFileFolder';
import { CredentialMarquee } from './components/CredentialMarquee';
import { CrosshairScopeCursor } from './components/CrosshairScopeCursor';
import { RobotHumanSection } from './components/RobotHumanAscii';
import {
  BusinessForensicsSection,
  CommandSection,
  LeakScanSection,
  MindPrintSection,
  WhySection,
} from './components/ShowcaseSections';

const RULER_TICKS = ['A1', 'A2', 'A3', 'A4', 'B4', 'B5', 'C5', 'D6'];

const PILLARS: Array<{
  key: 'FIND' | 'FIX' | 'WATCH' | 'GROW';
  desc: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  { key: 'FIND', desc: 'Expose leaks, risks, and gaps.', Icon: FindIcon },
  { key: 'FIX', desc: 'Targeted sprints to close exposure.', Icon: FixIcon },
  { key: 'WATCH', desc: 'Ongoing intelligence and alerts.', Icon: WatchIcon },
  { key: 'GROW', desc: 'Turn findings into measurable gain.', Icon: GrowIcon },
];

const DIRECTORY: Array<{
  title: string;
  sectionId?: string;
  action?: ModalType;
  items: Array<{ label: string; sectionId?: string; action: ModalType }>;
}> = [
  {
    title: 'GOLDEN REPORT',
    action: { kind: 'golden-report', section: 'System Audit' },
    items: [
      { label: 'System Audit', action: { kind: 'golden-report', section: 'System Audit' } },
      {
        label: 'Exposure Analysis',
        action: { kind: 'golden-report', section: 'Exposure Analysis' },
      },
      { label: 'Revenue Leakage', action: { kind: 'golden-report', section: 'Revenue Leakage' } },
    ],
  },
  {
    title: 'AETHERIS COMMAND',
    sectionId: 'command',
    items: [
      {
        label: 'Client Intelligence',
        sectionId: 'command',
        action: { kind: 'command', section: 'Client Intelligence' },
      },
      {
        label: 'Monitoring & Alerts',
        sectionId: 'command',
        action: { kind: 'command', section: 'Monitoring & Alerts' },
      },
      {
        label: 'Action Plans',
        sectionId: 'command',
        action: { kind: 'command', section: 'Action Plans' },
      },
    ],
  },
  {
    title: 'MINDPRINT',
    sectionId: 'mindprint',
    items: [
      {
        label: 'People Intelligence',
        sectionId: 'mindprint',
        action: { kind: 'mindprint', section: 'People Intelligence' },
      },
      {
        label: 'Compatibility & Risk',
        sectionId: 'mindprint',
        action: { kind: 'mindprint', section: 'Compatibility & Risk' },
      },
      {
        label: 'Team & Org Analysis',
        sectionId: 'mindprint',
        action: { kind: 'mindprint', section: 'Team & Org Analysis' },
      },
    ],
  },
  {
    title: 'DISCOVERY',
    sectionId: 'leaks',
    items: [
      {
        label: 'Surface Intelligence',
        sectionId: 'leaks',
        action: { kind: 'discovery', section: 'Surface Intelligence' },
      },
      { label: 'Vulnerability Scan', sectionId: 'leaks', action: { kind: 'review', focus: 'Leak Scan' } },
      {
        label: 'Evidence & Validation',
        sectionId: 'leaks',
        action: { kind: 'discovery', section: 'Evidence & Validation' },
      },
    ],
  },
];

export default function App() {
  const hostRef = useRef<HTMLElement>(null);
  const fieldRef = useRef<HTMLCanvasElement>(null);
  const wordRef = useRef<HTMLCanvasElement>(null);
  const marksRef = useRef<HTMLCanvasElement>(null);
  useDepthLayers(hostRef);

  const [modal, setModal] = useState<ModalType>(null);
  const [offerDeadline, setOfferDeadline] = useState<number | null>(null);
  useEffect(() => {
    if (modal || offerDeadline !== null) return;
    let timer: number | undefined;
    const schedule = () => {
      if (document.hidden || timer !== undefined) return;
      timer = window.setTimeout(() => {
        timer = undefined;
        if (document.hidden) return;
        try {
          const deadline = startOffer(window.localStorage);
          if (deadline !== null) setOfferDeadline(deadline);
        } catch { /* Cannot offer a one-time discount without persistent storage. */ }
      }, 5000);
    };
    try { if (localStorage.getItem(OFFER_KEY) !== null) return; } catch { return; }
    schedule();
    document.addEventListener('visibilitychange', schedule);
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [modal, offerDeadline]);
  const closeWelcome = () => setOfferDeadline(null);
  const chooseOffer = (choice: OfferChoice) => {
    if (offerDeadline === null) return;
    try {
      const claim = claimOffer(window.localStorage, offerDeadline, choice);
      closeWelcome();
      if (claim) setModal({ kind: 'review', focus: choice === 'own' ? 'My Business Leak Review' : 'Competitor Leak Review', offer: claim });
    } catch { closeWelcome(); }
  };
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('Home');

  useEffect(()=>{
    if(typeof IntersectionObserver==='undefined')return;
    const nodes=Array.from(document.querySelectorAll('main > section, main > div, footer'));
    const io=new IntersectionObserver(entries=>{
      for(const entry of entries)entry.target.classList.toggle('ae-offscreen',!entry.isIntersecting);
    },{rootMargin:'40px'});
    nodes.forEach(node=>io.observe(node));
    return()=>{io.disconnect();nodes.forEach(node=>node.classList.remove('ae-offscreen'));};
  },[]);
  const [coords, setCoords] = useState({
    x: '0487',
    y: '0271',
    z: '0012',
    rowLabel: 'B4',
  });

  useEffect(() => {
    if (!hostRef.current || !fieldRef.current) return;
    const fx = createDissolveEngine({
      host: hostRef.current,
      field: fieldRef.current,
      word: wordRef.current,
      marks: marksRef.current,
      text: 'AETHERIS',
      color: '#ab0b09',
      dark: '#140101',
      ink: '#f6efe4',
      start: 0.45,
      span: 0.16,
      pixel: 4,
      axis: 'y',
      wordWidth: 0.565,
      wordY: 0.585,
      rest: [0.715, 0.51],
      restLabel: 'B4',
      showWordmarks: true,
      showBeam: true,
      interactive: true,
      intro: true,
      onPointer: ({ normX, normY, inside }) => {
        if (!inside) {
          setCoords({ x: '0487', y: '0271', z: '0012', rowLabel: 'B4' });
          return;
        }
        const sx = String(Math.round(normX * 1440)).padStart(4, '0');
        const sy = String(Math.round(normY * 900)).padStart(4, '0');
        const sz = String(Math.round(8 + (1 - normY) * 24)).padStart(4, '0');
        const idx = Math.min(
          RULER_TICKS.length - 1,
          Math.max(0, Math.floor(normY * RULER_TICKS.length))
        );
        setCoords({ x: sx, y: sy, z: sz, rowLabel: RULER_TICKS[idx] });
      },
    });
    return () => fx.destroy();
  }, []);

  const scrollToSection = (id: string, navLabel?: string) => {
    setSolutionsOpen(false);
    setMobileMenuOpen(false);
    if (navLabel) setActiveNav(navLabel);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#060606] text-[#f6efe4] flex flex-col">
      {/* ================= TOP NAVIGATION BAR ================= */}
      <header className="ae-glass-nav sticky top-0 z-40 h-[62px] border-b border-[#f6efe4]/14 px-4 sm:px-8 lg:px-10 flex items-center justify-between gap-3">
        {/* Left brand lockup + descriptor */}
        <div className="flex items-center gap-4 sm:gap-5 min-w-0">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home', 'Home');
            }}
            className="flex items-center gap-2.5 sm:gap-3 shrink-0 group"
          >
            <AetherisSeal className="w-8 h-8 sm:w-10 sm:h-10 transition-transform group-hover:scale-105" />
            <div className="flex flex-col leading-none">
              <span className="font-brand font-bold text-[17px] sm:text-[20px] tracking-[0.16em] sm:tracking-[0.18em] text-[#f6efe4] uppercase">
                AETHERIS
              </span>
              <span className="font-tactical text-[8.5px] sm:text-[9.5px] tracking-[0.3em] sm:tracking-[0.34em] text-[#cfc7ba] mt-[2px] sm:mt-[3px] uppercase">
                TECHNOLOGY
              </span>
            </div>
          </a>

          <div className="hidden 2xl:block h-6 w-px bg-[#f6efe4]/28 shrink-0" aria-hidden="true" />

          <div className="hidden 2xl:flex items-center gap-3 font-tactical text-[11px] tracking-[0.18em] text-[#cfc7ba] whitespace-nowrap uppercase">
            <span>BUSINESS FORENSICS</span>
            <span className="text-[#e81911]/75">/</span>
            <span>SYSTEM INTELLIGENCE</span>
            <span className="text-[#e81911]/75">/</span>
            <span>RISK EXPOSURE</span>
          </div>
        </div>

        {/* Desktop nav + CTA */}
        <div className="hidden lg:flex items-center gap-5 shrink-0">
          <nav className="flex items-center gap-4 font-brand text-[13px] font-semibold uppercase tracking-[0.12em]">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('home', 'Home');
              }}
              className={`relative py-1 whitespace-nowrap transition-colors ${
                activeNav === 'Home' ? 'text-white' : 'text-[#cfc7ba] hover:text-white'
              }`}
            >
              Home
              {activeNav === 'Home' && (
                <span className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-[#e81911]" />
              )}
            </a>

            {/* Solutions dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setSolutionsOpen((v) => !v)}
                className={`inline-flex items-center gap-1 py-1 whitespace-nowrap uppercase transition-colors ${
                  activeNav === 'Solutions' ? 'text-white' : 'text-[#cfc7ba] hover:text-white'
                }`}
              >
                Solutions
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {solutionsOpen && (
                <div
                  className="ae-glass absolute right-0 mt-3 w-60 py-1.5 z-50"
                  onMouseLeave={() => setSolutionsOpen(false)}
                >
                  {[
                    { label: 'Golden Report', action: () => setModal({ kind: 'golden-report', section: 'System Audit' }) },
                    { label: 'MindPrint', action: () => scrollToSection('mindprint', 'Solutions') },
                    { label: 'Leak Scan', action: () => scrollToSection('leaks', 'Solutions') },
                    { label: 'Aetheris Command', action: () => scrollToSection('command', 'Command') },
                    { label: 'The Extraordinary Podcast', action: () => scrollToSection('why', 'Solutions') },
                    { label: 'Audits & Pricing', action: () => scrollToSection('pricing', 'Reports') },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setSolutionsOpen(false);
                        item.action();
                      }}
                      className="w-full text-left px-4 py-2 text-xs font-tactical tracking-[0.1em] uppercase text-[#e8e0d4] hover:bg-[#c8120d]/30 hover:text-white transition-colors"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <a
              href="#command"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('command', 'Command');
              }}
              className={`relative py-1 whitespace-nowrap transition-colors ${
                activeNav === 'Command' ? 'text-white' : 'text-[#cfc7ba] hover:text-white'
              }`}
            >
              Command
              {activeNav === 'Command' && (
                <span className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-[#e81911]" />
              )}
            </a>

            <a
              href="#reports"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('reports', 'Reports');
              }}
              className={`relative py-1 whitespace-nowrap transition-colors ${
                activeNav === 'Reports' ? 'text-white' : 'text-[#cfc7ba] hover:text-white'
              }`}
            >
              Reports
              {activeNav === 'Reports' && (
                <span className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-[#e81911]" />
              )}
            </a>

            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('about', 'About');
              }}
              className={`relative py-1 whitespace-nowrap transition-colors ${
                activeNav === 'About' ? 'text-white' : 'text-[#cfc7ba] hover:text-white'
              }`}
            >
              About
              {activeNav === 'About' && (
                <span className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-[#e81911]" />
              )}
            </a>
          </nav>

          <a href={AETHERIS_PORTAL_URL} className="text-sm font-semibold text-white whitespace-nowrap hover:text-[#ff5b52]">Client Portal</a>
          <button
            type="button"
            onClick={() => setModal({ kind: 'review' })}
            className="inline-flex items-center gap-2.5 px-4 py-2 bg-[#7e0b09]/55 hover:bg-[#c8120d] border border-[#e81911] rounded-[2px] font-brand text-[12.5px] font-semibold uppercase tracking-[0.1em] text-white whitespace-nowrap shrink-0 transition-colors"
          >
            <span>Request Review</span>
            <ArrowRightIcon className="w-3.5 h-2.5" />
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          className="lg:hidden p-2 text-[#f6efe4] border border-[#f6efe4]/25"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed overflow-y-auto max-h-[calc(100dvh-62px)] top-[62px] inset-x-0 z-30 bg-[#0b0a0a] border-b border-[#f6efe4]/22 p-5 flex flex-col gap-3">
          {[
            { label: 'Home', id: 'home' },
            { label: 'MindPrint', id: 'mindprint' },
            { label: 'Leak Scan', id: 'leaks' },
            { label: 'Command', id: 'command' },
            { label: 'The Extraordinary Podcast', id: 'why' },
            { label: 'Reports & Pricing', id: 'pricing' },
            { label: 'About', id: 'about' },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => scrollToSection(item.id, item.label)}
              className="text-left py-2 border-b border-[#f6efe4]/10 font-mono text-sm text-[#e8e0d4]"
            >
              {item.label}
            </button>
          ))}
          <a href={AETHERIS_PORTAL_URL} className="text-left py-2 border-b border-[#f6efe4]/10 font-mono text-sm text-white">Client Portal</a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setModal({ kind: 'review' });
            }}
            className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#c8120d] text-white font-semibold text-sm"
          >
            Request Review
            <ArrowRightIcon className="w-4 h-3" />
          </button>
        </div>
      )}

      {/* ================= SCREEN 1: HERO REFINERY REPLICA ================= */}
      <main id="home" className="flex-1">
        <section
          ref={hostRef}
          className="ae-stage-3d relative w-full pb-6 xl:pb-0 xl:h-[calc(100vh-106px)] xl:min-h-[760px] xl:max-h-[900px] overflow-hidden bg-[#060606] cursor-crosshair select-none"
        >
          {/* Generated ultra-crisp monochrome refinery photo with subtle 3D scroll & pointer parallax */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[66%] overflow-hidden bg-[#050505]">
            <img
              src={heroRefineryImg}
              alt="High-contrast black and white industrial refinery at night"
              draggable={false}
              className="w-full h-full object-cover object-[center_42%] contrast-110 brightness-95"
              data-depth-layer data-speed-x=".03" data-speed-y=".038" data-speed-z=".04" data-rotation=".025" data-scale="1.14" style={{transform:'scale(1.14)'}}
            />
            {/* Dark left vignette so headline has crisp readability */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(6,6,6,0.94) 0%, rgba(6,6,6,0.78) 32%, rgba(6,6,6,0.18) 62%, rgba(6,6,6,0.52) 100%)',
              }}
            />
            <div
              className="absolute inset-x-0 top-0 h-24"
              style={{
                background: 'linear-gradient(180deg, rgba(6,6,6,0.85) 0%, rgba(6,6,6,0) 100%)',
              }}
            />
          </div>

          {/* Interactive Pixel-Dissolve Field Canvas */}
          <canvas
            ref={fieldRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{ imageRendering: 'pixelated' }}
          />

          {/* Decorative Blueprint Lines, Dotted Arcs & Registration Crosshairs (mid depth plane) */}
          <svg
            viewBox="0 0 1440 800"
            className="pointer-events-none absolute inset-0 w-full h-full z-20 hidden md:block"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
            data-depth-layer data-speed-x=".055" data-speed-y=".03" data-speed-z=".14" data-rotation=".045"
          >
            {/* Inner framing rule */}
            <path
              d="M204 420V535M1236 420V535"
              stroke="#f6efe4"
              strokeWidth="1"
              strokeDasharray="1.5 5"
              opacity="0.55"
            />
            {/* Left subtle curved orbital arc */}
            <path
              d="M90 540 A170 170 0 0 0 340 420"
              stroke="#f6efe4"
              strokeWidth="1"
              strokeDasharray="1.5 5"
              opacity="0.45"
            />
            {/* Right subtle curved orbital arc */}
            <path
              d="M1195 690 A155 155 0 0 1 1410 580"
              stroke="#f6efe4"
              strokeWidth="1"
              strokeDasharray="1.5 5"
              opacity="0.52"
            />
            {/* Horizontal hairline around AETHERIS left/right flanks */}
            <path
              d="M204 416 H1236"
              stroke="#f6efe4"
              strokeWidth="0.7"
              opacity="0.32"
            />
            {/* Registration '+' crosshairs flanking pixel wordmark */}
            <path
              d="M196 530 H212 M204 522 V538 M1228 530 H1244 M1236 522 V538"
              stroke="#f6efe4"
              strokeWidth="1.4"
              opacity="0.88"
            />
          </svg>

          {/* Monumental Pixel Wordmark Canvas ('AETHERIS') */}
          <canvas
            ref={wordRef}
            aria-hidden="true"
            className="hidden xl:block pointer-events-none absolute inset-0 z-20"
          />

          {/* TECHNOLOGY wide-tracked rule right beneath pixel wordmark (desktop positioned) */}
          <div className="pointer-events-none hidden xl:flex absolute inset-x-0 top-[73.2%] z-20 items-center justify-center gap-4 px-24">
            <span className="h-[1px] w-28 xl:w-52 bg-gradient-to-r from-transparent to-[#f6efe4]/80" />
            <span className="font-sans text-[19px] font-medium tracking-[0.72em] text-[#f6efe4] pl-[0.72em]">
              TECHNOLOGY
            </span>
            <span className="h-[1px] w-28 xl:w-52 bg-gradient-to-l from-transparent to-[#f6efe4]/80" />
          </div>

          {/* Interactive Crosshair Reticle + Laser Beam Canvas */}
          <canvas
            ref={marksRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30"
          />

          {/* Outer Corner L-Brackets */}
          <div className="pointer-events-none absolute inset-3 sm:inset-6 z-30">
            <div className="absolute top-0 left-0 w-7 h-7 border-t-[1.5px] border-l-[1.5px] border-[#f6efe4]/75" />
            <div className="absolute top-0 right-0 w-7 h-7 border-t-[1.5px] border-r-[1.5px] border-[#f6efe4]/75" />
            <div className="absolute bottom-0 left-0 w-7 h-7 border-b-[1.5px] border-l-[1.5px] border-[#f6efe4]/75" />
            <div className="absolute bottom-0 right-0 w-7 h-7 border-b-[1.5px] border-r-[1.5px] border-[#f6efe4]/75" />
          </div>

          {/* Left Vertical Coordinate Ruler (A1 to D6) */}
          <div className="pointer-events-none hidden xl:flex flex-col justify-between items-start absolute left-8 top-[30%] h-[25.5%] z-30">
            <div className="absolute left-0 top-0 bottom-0 w-px bg-[#f6efe4]/45" />
            {RULER_TICKS.map((label) => {
              const active = coords.rowLabel === label;
              return (
                <div key={label} className="relative flex items-center pl-2">
                  <span
                    className={`absolute left-0 w-2 h-px ${
                      active ? 'bg-[#e81911] w-3' : 'bg-[#f6efe4]/45'
                    }`}
                  />
                  {active && (
                    <span className="absolute -left-[5px] w-0 h-0 border-t-[4px] border-b-[4px] border-l-[5px] border-t-transparent border-b-transparent border-l-[#e81911]" />
                  )}
                  <span
                    className={`font-mono text-[10px] tracking-[0.06em] px-1.5 py-[1px] tabular-nums ${
                      active
                        ? 'border border-[#f6efe4] bg-[#060606]/90 text-white font-semibold'
                        : 'text-[#cfc7ba]/80'
                    }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Right Live Coordinates Readout (X / Y / Z) */}
          <div className="pointer-events-none hidden xl:block absolute right-10 top-[30%] z-30 font-mono text-[10.5px] tracking-[0.12em] text-[#e8e0d4]/85 tabular-nums leading-[1.75] text-right">
            <div>X: {coords.x}</div>
            <div>Y: {coords.y}</div>
            <div>Z: {coords.z}</div>
          </div>

          {/* Left & Right Vertical Rotated Labels inside Red Field */}
          <div
            className="pointer-events-none hidden xl:block absolute left-8 bottom-[14%] z-30 font-mono text-[10px] tracking-[0.28em] text-[#f6efe4]/80 uppercase"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            FORENSIC INTELLIGENCE
          </div>
          <div
            className="pointer-events-none hidden xl:block absolute right-8 bottom-[14%] z-30 font-mono text-[10px] tracking-[0.28em] text-[#f6efe4]/80 uppercase"
            style={{ writingMode: 'vertical-rl' }}
          >
            BUSINESS SYSTEMS
          </div>

          {/* Upper-Left Hero Headline Block (floating depth plane) */}
          <div
            className="relative z-30 px-7 sm:px-14 xl:pl-[112px] xl:pr-4 pt-10 sm:pt-12 xl:pt-[48px] max-w-[760px] xl:max-w-[54%]"
            data-depth-layer data-speed-x=".04" data-speed-y=".028" data-speed-z=".28" data-rotation=".08"
          >
            <div className="font-tactical text-[10.5px] sm:text-[11.5px] tracking-[0.2em] text-[#dfd7ca] uppercase mb-3">
              BUSINESS INTELLIGENCE <span className="text-[#e81911] mx-1.5">//</span> DIGITAL
              FORENSICS <span className="text-[#e81911] mx-1.5">//</span> SYSTEM EXPOSURE
            </div>

            <h1
              className="font-display font-bold text-[#f6efe4] leading-[0.98] tracking-[-0.025em]"
              style={{ fontSize: 'clamp(2.35rem, 4.2vw, 3.85rem)' }}
            >
              See what your
              <br />
              systems <span className="text-[#e81911]">hide.</span>
            </h1>

            <div className="mt-4 pl-3.5 border-l-2 border-[#e81911] font-brand font-semibold text-[13px] sm:text-[14.5px] tracking-[0.06em] uppercase text-[#f6efe4]">
              Human to Super Intelligence Forensics.
            </div>

            <p className="mt-3.5 text-[14.5px] sm:text-[16px] text-[#e8e0d4] leading-[1.45] max-w-[430px]">
              Forensic analysis of your digital, operational, and market systems to expose risk,
              loss, and hidden opportunity.
            </p>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => setModal({ kind: 'review' })}
                className="ae-glass-button inline-flex items-center gap-3.5 px-6 py-3.5 text-white font-semibold text-[15px] rounded-[3px] border border-[#ff6b61]/35 transition-colors cursor-pointer"
              >
                <span>Request a Forensic Review</span>
                <ArrowRightIcon className="w-4 h-3" />
              </button>
              <button type="button" onClick={()=>setModal({kind:"review",focus:"Leak Scan"})} className="inline-flex mt-3 sm:ml-3 sm:mt-0 px-4 py-3 text-white underline font-semibold">Request a leak scan →</button>
            </div>
          </div>

          {/* Upper-Right 4-Pillar Process Strip (smoked-glass panel) */}
          <div
            className="relative xl:absolute xl:right-[62px] xl:top-[44px] z-30 mt-8 xl:mt-0 mx-6 sm:mx-12 xl:mx-0 ae-glass p-3 sm:py-4 sm:px-2 grid grid-cols-2 sm:grid-cols-4 gap-y-5 xl:gap-y-0"
            data-depth-layer data-speed-x=".048" data-speed-y=".032" data-speed-z=".34" data-rotation=".11"
          >
            {PILLARS.map(({ key, desc, Icon }, idx) => (
              <button
                key={key}
                type="button"
                onClick={() => setModal({ kind: 'pillar', pillar: key })}
                className={`group flex flex-col items-center text-center px-3 sm:px-4 xl:w-[132px] cursor-pointer ${
                  idx > 0 ? 'sm:border-l border-[#f6efe4]/22' : ''
                }`}
              >
                <Icon className="w-8 h-8 mb-2.5 transition-transform group-hover:-translate-y-0.5" />
                <span className="font-display font-bold text-[14px] tracking-[0.12em] text-[#f6efe4] group-hover:text-white">
                  {key}
                </span>
                <span className="mt-1 text-[11px] leading-[1.35] text-[#cfc7ba] group-hover:text-[#f6efe4] transition-colors">
                  {desc}
                </span>
              </button>
            ))}
          </div>

          {/* Bottom-Left & Bottom-Right Dotted Circular Emblems */}
          <DottedEmblem className="hidden xl:flex absolute left-[76px] bottom-[34px] z-30 w-[82px] h-[82px]" />
          <DottedEmblem className="hidden xl:flex absolute right-[76px] bottom-[34px] z-30 w-[82px] h-[82px]" />

          <div className="relative z-30 xl:hidden text-center font-display font-bold text-4xl tracking-widest mt-8">AETHERIS<div className="text-xs tracking-[.5em] mt-1">TECHNOLOGY</div></div>

          {/* Bottom 4-Column Service Directory inside Crimson 8-bit Flame Zone (natural stack on mobile, absolute on lg+) */}
          <div data-depth-layer data-speed-x=".022" data-speed-y=".015" data-speed-z=".16" data-rotation=".04" className="ae-glass-red relative xl:absolute mt-6 xl:mt-0 xl:bottom-[26px] mx-5 sm:mx-10 xl:mx-0 xl:inset-x-[186px] z-30 px-5 sm:px-7 py-4 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-y-5 gap-x-6 xl:gap-x-0">
            {DIRECTORY.map((col, idx) => (
              <nav
                key={col.title}
                aria-label={col.title}
                className={`${idx > 0 ? 'xl:border-l border-[#f6efe4]/35 xl:pl-6' : ''} xl:pr-6`}
              >
                <button
                  type="button"
                  onClick={() =>
                    col.sectionId
                      ? scrollToSection(col.sectionId)
                      : setModal(col.action ?? null)
                  }
                  className="w-full flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[#f6efe4]/65 font-display font-bold text-[13px] sm:text-[14.5px] tracking-[0.06em] text-[#f6efe4] hover:text-white group cursor-pointer"
                >
                  <span className="whitespace-nowrap">{col.title}</span>
                  <ArrowRightIcon className="w-3.5 h-2.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </button>
                <ul className="space-y-[3px]">
                  {col.items.map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => {
                          setModal(item.action);
                        }}
                        className="font-mono text-[11px] sm:text-[12.5px] text-[#f6efe4]/92 hover:text-white hover:underline underline-offset-4 text-left leading-[1.45] cursor-pointer"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </section>

        {/* ================= SCREEN 2: MINDPRINT ================= */}
        <MindPrintSection onOpenModal={setModal} />

        {/* ================= SCREEN 3: TWO-MINUTE LEAK SCAN ================= */}
        <LeakScanSection onRequestScan={()=>setModal({kind:"review",focus:"Leak Scan"})} />

        <CaseFileFolder />

        {/* ================= SCREEN 4: AETHERIS COMMAND ================= */}
        <CommandSection onRequestAccess={() => setModal({ kind: 'review', focus: 'Aetheris Command' })} />

        {/* ================= SCREEN 5: WHY? PODCAST / INTERVIEWS ================= */}
        <WhySection />

        {/* ================= HUMAN + SUPER INTELLIGENCE ASCII BRIDGE ================= */}
        <RobotHumanSection onRequestReview={() => setModal({ kind: 'review' })} onPreviewGoldenReport={() => setModal({kind:'golden-report',section:'System Audit'})} />

        {/* ================= SECTION 6: REAL BUSINESSFORENSICS.TECH CONTENT & PRICING ================= */}
        <BusinessForensicsSection onOpenModal={setModal} />
      </main>

      {/* ================= BOTTOM FOOTER BAR ================= */}
      <footer className="bg-[#060606] border-t border-[#f6efe4]/14 text-[12px]">
        <nav aria-label="Resources" className="px-5 sm:px-8 lg:px-10 py-3 flex flex-wrap items-center justify-center gap-4 font-mono text-xs">
          {[
            ['Client portal', AETHERIS_PORTAL_URL],
            ['Catalog & Pricing', AETHERIS_CATALOG_URL],
            ['Audit & pricing','/margin-leak-audit'], ['Sample audit','/sample-audit'],
            ['Calculator','/calculator'], ['Owner Score','/owner-score'],
            ['Leak Ledger','/leak-ledger'], ['Data security','/security'], ['Our work','/work'],
            ['Learn','/learn'], ['Industries','/industries'], ['Podcast guest','/podcast'],
            ['AI Setup Audit','/ai-setup-audit'], ['Combined AI Audit','/combined-ai-audit'],
            ['Enterprise training','/enterprise-training'], ['Traditional view','/?design=classic'],
          ].map(([label,href]) => <a key={href} href={href} className="hover:text-[#ff5b52] underline-offset-4 hover:underline">{label}</a>)}
        </nav>
        <aside aria-label="Lovable referral offer" className="px-5 sm:px-8 lg:px-10 py-3 border-t border-[#f6efe4]/12 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[#cfc7ba]">
          <a href="https://lovable.dev/invite/NRXRILN" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#ff8980] underline underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">Claim 10 bonus Lovable credits</a>
          <p className="max-w-2xl text-center leading-relaxed">Eligible new Lovable users receive 10 bonus build/chat credits when signing up through this invite. Aetheris may earn referral rewards. Terms and limits apply. <a href="https://docs.lovable.dev/introduction/referral-program" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-white">Referral terms</a>.</p>
        </aside>
        <CredentialMarquee />
        <div className="px-5 sm:px-8 lg:px-10 py-3 border-t border-[#f6efe4]/12 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[#cfc7ba]">
          <span className="whitespace-nowrap">
            © 2027 Aetheris Technology. All Rights Reserved.
          </span>
          <span className="hidden sm:inline text-[#f6efe4]/28">|</span>
          {(['Privacy', 'Terms', 'Use Policy', 'Contact'] as const).map((doc, idx) => (
            <React.Fragment key={doc}>
              {idx > 0 && <span className="text-[#f6efe4]/28">|</span>}
              <button
                type="button"
                onClick={() => setModal({ kind: 'legal', doc })}
                className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap"
              >
                {doc}
              </button>
            </React.Fragment>
          ))}
        </div>
      </footer>

      <WelcomeCtaModal deadline={offerDeadline} onClose={closeWelcome} onClaim={chooseOffer} />
      {/* Interactive Modal Experiences */}
      <ModalHost modal={modal} onClose={() => setModal(null)} onOpenModal={setModal} />

      {/* Desktop Forensic Crosshair Scope Cursor */}
      <CrosshairScopeCursor
        config={{
          color: '#f6efe4',
          lockedColor: '#e81911',
          radius: 26,
          scanSpeed: 0.045,
          pointerAnim: true,
          pointerSpeedMult: 2.2,
          clickAnim: true,
          clickSqueeze: 0.72,
        }}
      />
    </div>
  );
}

