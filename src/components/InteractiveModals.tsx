import { AETHERIS_PORTAL_URL, AETHERIS_CATALOG_URL } from '../lib/backendLinks';
import React, { useEffect, useState } from 'react';
import { X, Check, ArrowRight, ShieldAlert, Lock, Eye, FileText } from 'lucide-react';
import { AetherisMark, AetherisSeal } from './Icons';
import { offerSeconds, type OfferChoice, type OfferClaim } from '../lib/reviewOffer';

type ServiceDetails = {name:string;price:string;term:string;description:string};

export type ModalType =
  | null
  | { kind: 'review'; focus?: string; service?:ServiceDetails; offer?: OfferClaim }
  | { kind: 'golden-report'; section?: string }
  | { kind: 'command'; section?: string }
  | { kind: 'mindprint'; section?: string }
  | { kind: 'discovery'; section?: string }
  | { kind: 'pillar'; pillar: 'FIND' | 'FIX' | 'WATCH' | 'GROW' }
  | { kind: 'about' }
  | { kind: 'legal'; doc: 'Privacy' | 'Terms' | 'Use Policy' | 'Contact' };

interface ModalHostProps {
  modal: ModalType;
  onClose: () => void;
  onOpenModal: (next: ModalType) => void;
}

const PILLAR_CONTENT = {
  FIND: {
    title: 'Find: Expose leaks, risks, and gaps.',
    summary:
      'Every forensic engagement opens with passive, evidence-based reconnaissance across your public digital footprint, intake funnels, pricing surfaces, and operational touchpoints.',
    deliverables: [
      'Domain, subdomain, and exposed-asset inventory',
      'Lead-routing and quote-form integrity audit',
      'Public document and metadata leakage sweep',
      'Prioritized exposure ledger mapped by financial impact',
    ],
  },
  FIX: {
    title: 'Fix: Targeted sprints to close exposure.',
    summary:
      'We deliver plain-English remediation playbooks and focused engineering sprints so your team seals the highest-cost leaks without stalling day-to-day operations.',
    deliverables: [
      'Step-by-step closure instructions per finding',
      'Fixed-scope sprint prioritization (7-day & 30-day tracks)',
      'Verification re-testing once patches ship',
      'Executive summary quantifying closed exposure',
    ],
  },
  WATCH: {
    title: 'Watch: Ongoing intelligence and alerts.',
    summary:
      'Aetheris Command keeps continuous sight on the domains, forms, vendors, and competitive surfaces that drift after a one-time audit.',
    deliverables: [
      'Automated drift and subdomain change alerts',
      'Form and tracking-tag health monitoring',
      'Client and counterparty intelligence briefs',
      'Monthly forensic posture snapshots',
    ],
  },
  GROW: {
    title: 'Grow: Turn findings into measurable gain.',
    summary:
      'Closing silent leakage directly recovers lost leads, eliminates misallocated ad spend, and gives leadership verified ground truth for high-stakes negotiations.',
    deliverables: [
      'Recovered pipeline and conversion-attribution cleanup',
      'Pre-meeting MindPrint briefs for key deal stakeholders',
      'Competitive positioning blind-spot comparisons',
      'Board-ready forensic briefings with clear next actions',
    ],
  },
};

export const ModalHost: React.FC<ModalHostProps> = ({ modal, onClose, onOpenModal }) => {
  // Close on Escape
  useEffect(() => {
    if (!modal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modal, onClose]);

  if (!modal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/84 backdrop-blur-sm p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-3xl max-h-[92svh] overflow-y-auto ae-glass bg-[#0b0a0a]/88 text-[#f6efe4] shadow-2xl">
        {/* Corner ticks */}
        <div className="pointer-events-none absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#e81911]" />
        <div className="pointer-events-none absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#f6efe4]/60" />
        <div className="pointer-events-none absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#f6efe4]/60" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#e81911]" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-20 p-2 text-[#c9c1b4] hover:text-white border border-transparent hover:border-[#f6efe4]/30 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {modal.kind === 'review' && (
          <ReviewFormView key={modal.focus} initialFocus={modal.focus} service={modal.service} offer={modal.offer} onClose={onClose} />
        )}
        {modal.kind === 'golden-report' && (
          <GoldenReportView
            initialSection={modal.section}
            onRequestReview={() => onOpenModal({ kind: 'review', focus: 'Golden Report' })}
          />
        )}
        {modal.kind === 'command' && (
          <CommandSignInView
            section={modal.section}
            onRequestAccess={() => onOpenModal({ kind: 'review', focus: 'Aetheris Command' })}
          />
        )}
        {modal.kind === 'mindprint' && (
          <MindPrintView
            section={modal.section}
            onRequest={() => onOpenModal({ kind: 'review', focus: 'MindPrint Analysis' })}
          />
        )}
        {modal.kind === 'discovery' && (
          <DiscoveryView
            section={modal.section}
            onLaunchScan={() => onOpenModal({ kind: 'review', focus: 'Leak Scan' })}
            onRequestReview={() => onOpenModal({ kind: 'review', focus: 'Discovery & Surface Intelligence' })}
          />
        )}
        {modal.kind === 'pillar' && (
          <PillarView
            pillar={modal.pillar}
            onRequestReview={() => onOpenModal({ kind: 'review', focus: `${modal.pillar} Phase` })}
            onLaunchScan={() => onOpenModal({ kind: 'review', focus: 'Leak Scan' })}
          />
        )}
        {modal.kind === 'about' && (
          <AboutView
            onRequestReview={() => onOpenModal({ kind: 'review', focus: 'General Forensic Review' })}
            onLaunchScan={() => onOpenModal({ kind: 'review', focus: 'Leak Scan' })}
          />
        )}
        {modal.kind === 'legal' && <LegalView doc={modal.doc} onOpenReview={() => onOpenModal({ kind: 'review', focus: 'General Inquiry' })} />}
      </div>
    </div>
  );
};

const ReviewFormView: React.FC<{ initialFocus?: string; service?:ServiceDetails; offer?: OfferClaim; onClose: () => void }> = ({
  initialFocus,
  service,
  offer,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [domain, setDomain] = useState('');
  const [scope, setScope] = useState(initialFocus || 'Golden Report');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!name.trim() || name.trim().length > 100) {
      setError('Please enter your name (up to 100 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid work email address.');
      return;
    }
    const message = ['Review focus: ' + scope, offer ? 'One-time 10% review offer selected before expiry (browser-recorded; confirm with intake). Selected: ' + new Date(offer.claimedAt).toISOString() + '; deadline: ' + new Date(offer.expiresAt).toISOString() : '', domain.trim() ? 'Website: ' + domain.trim() : '', notes.trim()].filter(Boolean).join('\n');
    if (message.length > 1500) { setError('Please shorten your request to 1,500 characters.'); return; }
    setSending(true); setError('');
    const topic = ['AI Business Audit','AI Setup Audit','Combined AI Audit','One-on-One AI Training','Enterprise AI Team Training'].find(option => scope === option || scope.startsWith(option + ' (')) || 'Business question';
    try {
      if (window.location.hostname !== 'businessforensics.tech' && window.location.hostname !== 'every-business-leaks.lovable.app' && !['localhost','127.0.0.1'].includes(window.location.hostname)) {
        if (offer) {
          window.location.href = 'mailto:aetheris.technology@outlook.com?subject=' + encodeURIComponent('10% review offer request') + '&body=' + encodeURIComponent('Name: ' + name.trim() + '\nEmail: ' + email.trim() + '\n' + message);
          setError('Your request is ready in your email app. Send it to Aetheris to complete your request.');
          return;
        }
        window.location.assign('https://businessforensics.tech/?design=classic#contact');
        return;
      }
      const response = await fetch('/', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({name: name.trim(),email: email.trim(),topic,message,fax:''}),
      });
      const result = await response.json();
      if (!response.ok || result.sent !== true) { setError(typeof result.message === 'string' ? result.message : 'Delivery was not confirmed. Please contact us directly.'); return; }
      setSubmitted(true);
    } catch { setError('Delivery was not confirmed. Please contact us directly.'); }
    finally { setSending(false); }
  };

  if (submitted) {
    return (
      <div className="p-8 sm:p-10">
        <div className="flex items-center gap-3 text-[#e81911] font-mono text-xs tracking-[0.2em] uppercase mb-4">
          <Check className="w-4 h-4" />
          Request Logged
        </div>
        <h2 className="font-display text-3xl font-bold tracking-tight mb-3">
          Forensic review brief received.
        </h2>
        <p className="text-[#c9c1b4] leading-relaxed mb-6">
          Our intake team will review <span className="text-[#f6efe4] font-medium">{domain || email}</span> and reply to the email you provided.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="px-6 py-3 bg-[#c8120d] hover:bg-[#e51911] text-white font-semibold text-sm transition-colors"
        >
          Return to overview
        </button>
      </div>
    );
  }

  return (
    <div className="p-8 sm:p-10 ae-glitch-enter">
      <div className="flex items-center gap-3.5 mb-4">
        <AetherisSeal className="w-10 h-10" />
        <div className="flex flex-col leading-none">
          <span className="font-tactical text-[11px] tracking-[0.22em] text-[#e81911] uppercase">
            Forensic Intake
          </span>
          <span className="font-brand text-[11px] tracking-[0.12em] text-[#cfc7ba] uppercase mt-1">
            Aetheris Business Forensics
          </span>
        </div>
      </div>
      <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight mb-2">
        {service ? <>Request <span className="text-[#e81911]">{service.name}</span></> : <>Request a forensic <span className="text-[#e81911]">review.</span></>}
      </h2>
      <p className="text-[#c9c1b4] text-sm sm:text-base mb-6 max-w-xl">
        Direct, confidential review of your public systems, lead capture, and exposure points. No obligation and no long-term contracts.
      </p>

      {offer && <div className="mb-5 border border-[#ff5b52]/60 p-4 text-sm text-[#f6efe4]" role="status"><strong className="text-[#ff5b52]">10% discount selected.</strong> Submit this request for the selected review. Aetheris will confirm the discounted quote by email.</div>}
      {service && <div className="mb-6 p-4 border border-[#e81911]/50 ae-glass-card"><div className="flex flex-wrap items-baseline gap-4"><span className="font-display font-bold text-xl text-[#ff5b52]">{service.price}</span><span className="font-mono text-xs uppercase text-[#c9c1b4]">{service.term}</span></div><p className="mt-2 text-sm text-[#e8e0d4]">{service.description}</p></div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 ae-glitch-field"
          style={{ animationDelay: '70ms' }}
        >
          <label className="block">
            <span className="block font-mono text-[11px] tracking-[0.14em] uppercase text-[#c9c1b4] mb-1.5">
              Full Name *
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Mercer"
              className="w-full px-3.5 py-2.5 bg-[#121010] border border-[#f6efe4]/22 text-[#f6efe4] placeholder:text-[#7c7469] focus:border-[#e81911] focus:outline-none text-sm"
            />
          </label>
          <label className="block">
            <span className="block font-mono text-[11px] tracking-[0.14em] uppercase text-[#c9c1b4] mb-1.5">
              Work Email *
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@company.com"
              className="w-full px-3.5 py-2.5 bg-[#121010] border border-[#f6efe4]/22 text-[#f6efe4] placeholder:text-[#7c7469] focus:border-[#e81911] focus:outline-none text-sm"
            />
          </label>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-4 ae-glitch-field"
          style={{ animationDelay: '140ms' }}
        >
          <label className="block">
            <span className="block font-mono text-[11px] tracking-[0.14em] uppercase text-[#c9c1b4] mb-1.5">
              {offer?.choice === 'competitor' ? 'Competitor Website' : 'Primary Domain'}
            </span>
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="company.com"
              className="w-full px-3.5 py-2.5 bg-[#121010] border border-[#f6efe4]/22 text-[#f6efe4] placeholder:text-[#7c7469] focus:border-[#e81911] focus:outline-none text-sm"
            />
          </label>
          <label className="block">
            <span className="block font-mono text-[11px] tracking-[0.14em] uppercase text-[#c9c1b4] mb-1.5">
              Review Focus
            </span>
            <select
              value={scope}
              disabled={!!offer}
              onChange={(e) => setScope(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#121010] border border-[#f6efe4]/22 text-[#f6efe4] focus:border-[#e81911] focus:outline-none text-sm"
            >
              <option value="My Business Leak Review">My Business Leak Review</option>
              <option value="Competitor Leak Review">Competitor Leak Review</option>
              <option value="Golden Report">Golden Report: System Audit</option>
              <option value="Aetheris Command">Aetheris Command: Company Ecosystem</option>
              <option value="MindPrint Analysis">MindPrint: People Intelligence</option>
              <option value="Discovery & Surface Intelligence">Discovery: Surface & Vulnerability Scan</option>
              <option value="Leak Scan">Leak Scan</option>
              {['AI Business Audit','AI Setup Audit','Combined AI Audit','One-on-One AI Training','Enterprise AI Team Training','FIND Phase','FIX Phase','WATCH Phase','GROW Phase','General Inquiry'].map(option=><option key={option} value={option}>{option}</option>)}
              <option value="General Forensic Review">General Forensic Review</option>
            </select>
          </label>
        </div>

        <label
          className="block ae-glitch-field"
          style={{ animationDelay: '210ms' }}
        >
          <span className="block font-mono text-[11px] tracking-[0.14em] uppercase text-[#c9c1b4] mb-1.5">
            Key Concern or Context
          </span>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Share systems, acquisition channels, or upcoming transactions you want examined."
            className="w-full px-3.5 py-2.5 bg-[#121010] border border-[#f6efe4]/22 text-[#f6efe4] placeholder:text-[#7c7469] focus:border-[#e81911] focus:outline-none text-sm resize-none"
          />
        </label>

        {error && <p role="alert" className="text-[#ff5b52] font-mono text-xs">{error} <a className="underline" href="mailto:aetheris.technology@outlook.com">Email Aetheris</a></p>}

        <div
          className="pt-2 flex flex-wrap items-center justify-between gap-4 ae-glitch-field"
          style={{ animationDelay: '280ms' }}
        >
          <span className="text-xs text-[#9c9487]">
            Passive analysis only. Zero disruption to live infrastructure.
          </span>
          <button
            type="submit" disabled={sending}
            className="inline-flex items-center gap-3 px-6 py-3 bg-[#c8120d] hover:bg-[#e51911] text-white font-semibold text-sm transition-colors"
          >
            {sending ? "Sending..." : "Submit Review Request"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
};

const GoldenReportView: React.FC<{ initialSection?: string; onRequestReview: () => void }> = ({
  initialSection,
  onRequestReview,
}) => {
  const tabs = ['System Audit', 'Exposure Analysis', 'Revenue Leakage'];
  const [active, setActive] = useState(
    initialSection && tabs.includes(initialSection) ? initialSection : tabs[0]
  );

  const details: Record<string, { heading: string; desc: string; points: string[] }> = {
    'System Audit': {
      heading: 'Full-perimeter structural audit.',
      desc: 'Maps every public domain, form endpoint, embedded script, pricing file, and third-party vendor touchpoint.',
      points: [
        'DNS, subdomain, and forgotten asset enumeration',
        'Third-party pixel, analytics, and tag integrity review',
        'Public metadata and document crawl exposure check',
      ],
    },
    'Exposure Analysis': {
      heading: 'What competitors can already see.',
      desc: 'Ranks every open vector by exploitability, competitive visibility, and reputational risk with verifiable screenshots.',
      points: [
        'Annotated evidence dossiers with zero jargon',
        'Staff directory and contact-harvesting risk map',
        'Remediation order sequenced by speed to close',
      ],
    },
    'Revenue Leakage': {
      heading: 'Where deals and ad spend vanish.',
      desc: 'Pinpoints silent conversion failures, broken intake routing, misattributed campaigns, and unclosed follow-up loops.',
      points: [
        'End-to-end quote and contact form delivery tests',
        'Duplicate tracking and ad-reporting discrepancy audit',
        'Estimated monthly leakage translated to plain dollars',
      ],
    },
  };

  const current = details[active];

  return (
    <div className="grid grid-cols-1 md:grid-cols-12">
      <div className="relative md:col-span-5 min-h-[220px] md:min-h-[460px] overflow-hidden bg-black">
        <img
          src="/red-release/assets/aetheris/golden_report_cover_0.webp"
          alt="Golden Report cover architecture photograph"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#8c0a08]/95 via-black/45 to-black/70 p-6 flex flex-col justify-between">
          <div className="flex items-center gap-2 font-display font-bold tracking-[0.12em] text-sm">
            <AetherisMark className="w-5 h-4" />
            <span>AETHERIS</span>
          </div>
          <div>
            <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#f6efe4]/80 mb-2">
              Golden Report Dossier
            </div>
            <div className="font-display text-2xl font-bold leading-tight">
              What your building shows at night.
            </div>
            <div className="text-xs text-[#e5ddd0] mt-2">
              Business Forensics. Real Findings. No Sugar.
            </div>
          </div>
        </div>
      </div>

      <div className="md:col-span-7 p-6 sm:p-8 flex flex-col">
        <div className="flex items-center gap-2 text-[#e81911] font-mono text-[11px] tracking-[0.2em] uppercase mb-2">
          <FileText className="w-4 h-4" />
          Golden Report for Leaks
        </div>
        <p className="text-xs sm:text-sm text-[#e8e0d4] leading-relaxed mb-4">
          Shows how your entire system is actually operating, with details Google and agencies are afraid to show or tell you.
        </p>
        <div className="flex flex-wrap gap-2 border-b border-[#f6efe4]/18 pb-3 mb-5">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActive(tab)}
              className={`px-3 py-1.5 text-xs font-mono tracking-[0.06em] border transition-colors ${
                active === tab
                  ? 'border-[#e81911] bg-[#c8120d]/25 text-white'
                  : 'border-[#f6efe4]/18 text-[#c9c1b4] hover:border-[#f6efe4]/45'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <h3 className="font-display text-2xl font-bold mb-2">{current.heading}</h3>
        <p className="text-[#c9c1b4] text-sm leading-relaxed mb-5">{current.desc}</p>
        <ul className="space-y-2.5 mb-8">
          {current.points.map((pt) => (
            <li key={pt} className="flex items-start gap-2.5 text-sm text-[#e8e0d4]">
              <span className="mt-1.5 w-1.5 h-1.5 bg-[#e81911] shrink-0" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto">
          <button
            type="button"
            onClick={onRequestReview}
            className="inline-flex items-center gap-3 px-6 py-3 bg-[#c8120d] hover:bg-[#e51911] text-white font-semibold text-sm transition-colors"
          >
            Commission a Golden Report
            <ArrowRight className="w-4 h-4" />
          </button>
          <a href="/sample-audit" className="ml-3 underline text-white">Open sample audit →</a>
        </div>
      </div>
    </div>
  );
};

const CommandSignInView: React.FC<{ section?: string; onRequestAccess: () => void }> = ({
  section,
  onRequestAccess,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12">
      <div className="relative md:col-span-5 min-h-[200px] md:min-h-[420px] overflow-hidden bg-black">
        <img
          src="/red-release/assets/aetheris/aetheris_command_sign_in_0.webp"
          alt="Dark server corridor for Aetheris Command"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/60 p-6 flex flex-col justify-between">
          <div className="flex items-center gap-2 font-display font-bold tracking-[0.12em] text-sm">
            <AetherisMark className="w-5 h-4" />
            <span>AETHERIS COMMAND</span>
          </div>
          <div>
            <div className="font-display text-2xl font-bold leading-tight">One room. Every system.</div>
            <p className="text-xs text-[#cfc7ba] mt-1.5 leading-relaxed">
              A custom tailored company ecosystem for every department, every person, and every system showing cause and effect as a whole, with goals and live ROI tracking.
            </p>
          </div>
        </div>
      </div>
      <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
        <div className="flex items-center gap-2 text-[#e81911] font-mono text-[11px] tracking-[0.2em] uppercase mb-2">
          <Lock className="w-4 h-4" />
          {section || 'Client Intelligence Portal'}
        </div>
        <h3 className="font-display text-3xl font-bold mb-2">Request Command Access</h3>
        <p className="text-sm text-[#c9c1b4] mb-6">
          Tell us about your business to request a Command workspace. Existing clients can still sign in securely.
        </p>

        <button type="button" onClick={onRequestAccess} className="mb-5 inline-flex items-center justify-center gap-3 px-6 py-3 bg-[#c8120d] hover:bg-[#e51911] text-white font-semibold text-sm">Request Command Access <ArrowRight className="w-4 h-4" /></button>
        <a href={AETHERIS_PORTAL_URL} className="text-left font-mono text-xs text-[#c9c1b4] hover:text-white underline underline-offset-4">Already a client? Sign in to your secure portal</a>
        <a href={AETHERIS_CATALOG_URL} className="mt-3 text-left font-mono text-xs text-[#c9c1b4] hover:text-white underline underline-offset-4">Catalog & Pricing</a>
      </div>
    </div>
  );
};

const MindPrintView: React.FC<{ section?: string; onRequest: () => void }> = ({
  section,
  onRequest,
}) => (
  <div className="p-8 sm:p-10">
    <div className="flex items-center gap-2 text-[#e81911] font-mono text-[11px] tracking-[0.2em] uppercase mb-2">
      <Eye className="w-4 h-4" />
      MindPrint · {section || 'People Intelligence'}
    </div>
    <h2 className="font-display text-3xl sm:text-4xl font-bold mb-3">
      Know how they communicate and decide.
    </h2>
    <p className="text-[#e8e0d4] text-base leading-relaxed max-w-2xl mb-5">
      Explore evidence-based communication, decision and leadership patterns. Mindprint is an analytical model, not a literal reading of someone’s thoughts or emotions.
    </p>
    <a href="https://forensicai.technology" className="text-white underline">Open Mindprint →</a>
    <div className="mb-7 pl-4 border-l-2 border-[#e81911] max-w-2xl space-y-1">
      <p className="font-brand font-semibold text-sm sm:text-base text-[#f6efe4] leading-snug">
        Explore relevant evidence and make more informed decisions. People remain in control of every decision.
      </p>
      <p className="font-tactical text-xs tracking-[0.16em] uppercase text-[#ff3a2e]">
        Explore the live tool.
      </p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-b border-[#f6efe4]/18 py-6 mb-8">
      {[
        {
          label: 'Remembers',
          body: 'Every written record by them and about them, back to their very first word online.',
        },
        {
          label: 'Decides',
          body: 'A complete operating equation for how they think, act, and make decisions.',
        },
        {
          label: 'Reacts',
          body: 'Emotions, likes, and dislikes pulled straight from written accounts and pictures.',
        },
      ].map((item) => (
        <div key={item.label}>
          <div className="font-display text-xl font-bold text-[#f6efe4] mb-1.5">{item.label}</div>
          <p className="text-sm text-[#c9c1b4] leading-relaxed">{item.body}</p>
        </div>
      ))}
    </div>

    <div className="flex flex-wrap items-center justify-between gap-4">
      <span className="font-mono text-xs text-[#9c9487]">
        Written history · Photo emotion &amp; preference signals · Closest thing to a clone
      </span>
      <button
        type="button"
        onClick={onRequest}
        className="inline-flex items-center gap-3 px-6 py-3 bg-[#c8120d] hover:bg-[#e51911] text-white font-semibold text-sm transition-colors"
      >
        Start a MindPrint
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  </div>
);

const DiscoveryView: React.FC<{
  section?: string;
  onLaunchScan: () => void;
  onRequestReview: () => void;
}> = ({ section, onLaunchScan, onRequestReview }) => (
  <div className="p-8 sm:p-10">
    <div className="flex items-center gap-2 text-[#e81911] font-mono text-[11px] tracking-[0.2em] uppercase mb-2">
      <ShieldAlert className="w-4 h-4" />
      Discovery · {section || 'Surface Intelligence'}
    </div>
    <h2 className="font-display text-3xl sm:text-4xl font-bold mb-3">
      Surface intelligence & <span className="text-[#e81911]">validation.</span>
    </h2>
    <p className="text-[#c9c1b4] leading-relaxed max-w-2xl mb-6">
      Identify exposed assets, misconfigured subdomains, unindexed pricing sheets, and silent funnel breaks before external actors exploit them.
    </p>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-b border-[#f6efe4]/18 py-5 mb-7">
      <div>
        <div className="font-display font-bold text-base mb-1">Surface Intelligence</div>
        <p className="text-xs text-[#b9b1a4]">External asset and domain footprint mapping.</p>
      </div>
      <div>
        <div className="font-display font-bold text-base mb-1">Vulnerability Scan</div>
        <p className="text-xs text-[#b9b1a4]">Passive exposure and configuration hygiene review.</p>
      </div>
      <div>
        <div className="font-display font-bold text-base mb-1">Evidence & Validation</div>
        <p className="text-xs text-[#b9b1a4]">Timestamped findings ready for leadership action.</p>
      </div>
    </div>
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={onLaunchScan}
        className="inline-flex items-center gap-3 px-6 py-3 bg-[#c8120d] hover:bg-[#e51911] text-white font-semibold text-sm transition-colors"
      >
        Request a Leak Scan
        <ArrowRight className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={onRequestReview}
        className="px-6 py-3 border border-[#f6efe4]/35 hover:border-[#f6efe4] text-[#f6efe4] font-medium text-sm transition-colors"
      >
        Request Full Discovery
      </button>
    </div>
  </div>
);

const PillarView: React.FC<{
  pillar: 'FIND' | 'FIX' | 'WATCH' | 'GROW';
  onRequestReview: () => void;
  onLaunchScan: () => void;
}> = ({ pillar, onRequestReview, onLaunchScan }) => {
  const data = PILLAR_CONTENT[pillar];
  return (
    <div className="p-8 sm:p-10">
      <div className="font-mono text-[11px] tracking-[0.22em] text-[#e81911] uppercase mb-2">
        Methodology Phase · {pillar}
      </div>
      <h2 className="font-display text-3xl font-bold mb-3">{data.title}</h2>
      <p className="text-[#c9c1b4] leading-relaxed mb-6">{data.summary}</p>
      <ul className="space-y-2.5 border-t border-b border-[#f6efe4]/18 py-5 mb-7">
        {data.deliverables.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-sm text-[#e8e0d4]">
            <span className="mt-1.5 w-1.5 h-1.5 bg-[#e81911] shrink-0" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onRequestReview}
          className="inline-flex items-center gap-3 px-6 py-3 bg-[#c8120d] hover:bg-[#e51911] text-white font-semibold text-sm transition-colors"
        >
          Request a Forensic Review
          <ArrowRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onLaunchScan}
          className="px-6 py-3 border border-[#f6efe4]/35 hover:border-[#f6efe4] text-[#f6efe4] font-medium text-sm transition-colors"
        >
          Request a Leak Scan
        </button>
      </div>
    </div>
  );
};

const AboutView: React.FC<{ onRequestReview: () => void; onLaunchScan: () => void }> = ({
  onRequestReview,
  onLaunchScan,
}) => (
  <div className="p-8 sm:p-10">
    <div className="flex items-center gap-3.5 mb-4">
      <AetherisSeal className="w-12 h-12" />
      <div className="flex flex-col leading-tight">
        <span className="font-tactical text-[11px] tracking-[0.2em] text-[#e81911] uppercase">
          About Aetheris Technology · Noblesville, IN
        </span>
        <span className="font-brand text-xs tracking-[0.08em] uppercase text-[#f6efe4] mt-0.5">
          The <span className="text-[#ff3a2e]">FIRST</span> in Human to Super Intelligence Forensics.
        </span>
      </div>
    </div>
    <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight mb-4">
      Business Forensics. Real Findings. <span className="text-[#e81911]">No Sugar.</span>
    </h2>
    <p className="text-[#c9c1b4] leading-relaxed mb-4">
      Founded in 2026 by Joseph Toney (U.S. Marine Corps veteran, IBM AI-certified professional, and operator who built and exited two contracting companies), Aetheris Technology delivers operational audits and forensic reports for commercial contractors across HVAC, plumbing, roofing, electrical, mechanical, and fire protection.
    </p>
    <p className="text-[#a8a094] text-sm leading-relaxed mb-6">
      Every review applies the Aetheris Integrated Forensic Methodology (AIFM) across Found, Chosen, Delivered, and Back.
    </p>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-b border-[#f6efe4]/18 py-5 mb-6 font-mono text-xs">
      <div>
        <div className="text-[#e81911] font-semibold mb-1">01 / FOUND</div>
        <div className="text-[#c9c1b4]">Inquiry & discovery</div>
      </div>
      <div>
        <div className="text-[#e81911] font-semibold mb-1">02 / CHOSEN</div>
        <div className="text-[#c9c1b4]">Response & conversion</div>
      </div>
      <div>
        <div className="text-[#e81911] font-semibold mb-1">03 / DELIVERED</div>
        <div className="text-[#c9c1b4]">Capacity & handoffs</div>
      </div>
      <div>
        <div className="text-[#e81911] font-semibold mb-1">04 / BACK</div>
        <div className="text-[#c9c1b4]">Retention & referrals</div>
      </div>
    </div>
    <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-mono text-[#c9c1b4] mb-7">
      <a href="https://businessforensics.tech" target="_blank" rel="noreferrer" className="hover:text-white underline underline-offset-4">
        businessforensics.tech ↗
      </a>
      <a href="tel:+13173762110" className="hover:text-white underline underline-offset-4 tabular-nums">
        (317) 376-2110
      </a>
      <a href="mailto:aetheris.technology@outlook.com" className="hover:text-white underline underline-offset-4">
        aetheris.technology@outlook.com
      </a>
      <a href="https://www.linkedin.com/in/thejosephtoney" target="_blank" rel="noreferrer" className="hover:text-white underline underline-offset-4">
        LinkedIn ↗
      </a>
      <a href="https://www.youtube.com/@BusinessForensicArchitect" target="_blank" rel="noreferrer" className="hover:text-white underline underline-offset-4">
        YouTube ↗
      </a>
    </div>
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={onRequestReview}
        className="inline-flex items-center gap-3 px-6 py-3 bg-[#c8120d] hover:bg-[#e51911] text-white font-semibold text-sm transition-colors"
      >
        Request a Forensic Review
        <ArrowRight className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={onLaunchScan}
        className="px-6 py-3 border border-[#f6efe4]/35 hover:border-[#f6efe4] text-[#f6efe4] font-medium text-sm transition-colors"
      >
        Request a Leak Scan
      </button>
    </div>
  </div>
);

const LegalView: React.FC<{
  doc: 'Privacy' | 'Terms' | 'Use Policy' | 'Contact';
  onOpenReview: () => void;
}> = ({ doc, onOpenReview }) => {
  const copy: Record<typeof doc, string[]> = {
    Privacy: [
      'Aetheris Technology publishes nothing about a company without written approval.',
      'Engagements use approved accounts with AI model training explicitly turned off, follow agreed retention rules, and request separate permission before processing any client data through an AI service.',
    ],
    Terms: [
      'Payment is required before scheduling audits, with at least 24 hours notice for rescheduling.',
      'Recording and data-handling terms are mutually agreed prior to every session. Formal engagements operate exclusively under written scope-of-work agreements.',
    ],
    'Use Policy': [
      'Aetheris forensic methods rely strictly on authorized assessments and publicly observable system artifacts.',
      'Engagements exclude custom software development, managed IT services, emergency tech support, and 24/7 continuous monitoring so internal teams keep full ownership.',
    ],
    Contact: [
      'Aetheris Technology, Noblesville, Indiana. Direct inquiries: (317) 376-2110 or aetheris.technology@outlook.com.',
      'Official website: https://businessforensics.tech · LinkedIn: /in/thejosephtoney · YouTube: @BusinessForensicArchitect.',
    ],
  };

  return (
    <div className="p-8 sm:p-10">
      <div className="font-mono text-[11px] tracking-[0.2em] text-[#e81911] uppercase mb-2">
        Documentation · {doc}
      </div>
      <h2 className="font-display text-3xl font-bold mb-4">{doc}</h2>
      <div className="space-y-3 text-sm sm:text-base text-[#c9c1b4] leading-relaxed mb-7">
        {copy[doc].map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <button
        type="button"
        onClick={onOpenReview}
        className="inline-flex items-center gap-3 px-5 py-2.5 bg-[#c8120d] hover:bg-[#e51911] text-white font-semibold text-sm transition-colors"
      >
        Open Contact Form
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
};

interface WelcomeCtaModalProps {
  deadline: number | null;
  onClose: () => void;
  onClaim: (choice: OfferChoice) => void;
}

export const WelcomeCtaModal: React.FC<WelcomeCtaModalProps> = ({ deadline, onClose, onClaim }) => {
  const [seconds, setSeconds] = useState(10);
  useEffect(() => {
    if (deadline === null) return;
    const update = () => {
      const remaining = offerSeconds(deadline);
      setSeconds(remaining);
      if (remaining === 0) onClose();
    };
    update();
    const timer = window.setInterval(update, 100);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { window.clearInterval(timer); window.removeEventListener('keydown', onKey); };
  }, [deadline, onClose]);

  if (deadline === null) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/84 backdrop-blur-md p-3.5 sm:p-6"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog" aria-modal="true" aria-labelledby="review-offer-title">
      <div className="relative w-full max-w-2xl max-h-[92svh] overflow-y-auto ae-glass-red p-6 sm:p-10 border border-[#e81911]/60 shadow-[0_24px_80px_rgba(0,0,0,0.8)]">
        <button type="button" onClick={onClose} aria-label="Close offer popup" className="absolute top-3.5 right-3.5 p-2 text-[#cfc7ba] hover:text-white"><X className="w-5 h-5" /></button>
        <div className="flex items-center gap-3 mb-5 pr-8">
          <AetherisSeal className="w-12 h-12" />
          <span className="font-tactical text-xs tracking-[0.18em] text-[#ff5b52] uppercase">One-time review offer</span>
        </div>
        <h2 id="review-offer-title" className="font-display font-bold text-3xl sm:text-4xl leading-tight text-[#f6efe4]">Want to see your competitor’s leaks and gaps?</h2>
        <p className="font-display font-bold text-2xl sm:text-3xl text-[#ff5b52] mt-2">Want to see yours?</p>
        <p className="mt-4 text-[#e8e0d4]">Many businesses have leaks and gaps in their public data.</p>
        <div className="mt-6 border border-[#e81911]/60 bg-black/40 p-4">
          <div className="flex items-center justify-between gap-3">
            <div><strong className="text-xl text-white">Get 10% off your selected review.</strong><p className="text-xs text-[#cfc7ba] mt-1">Choose within 10 seconds. This offer does not reset on refresh.</p></div>
            <span role="timer" aria-label={seconds + ' seconds remaining'} className="font-mono text-3xl font-bold text-[#ff5b52] tabular-nums">{String(seconds).padStart(2,'0')}</span>
          </div>
          <div aria-hidden="true" className="h-1.5 mt-4 bg-[#f6efe4]/15"><div className="h-full bg-[#e81911] transition-[width] duration-200" style={{width: seconds * 10 + '%'}} /></div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <button autoFocus type="button" disabled={seconds === 0} onClick={() => onClaim('own')} className="ae-glass-button flex items-center justify-center gap-2 px-4 py-3.5 text-white font-semibold border border-[#ff6b61]/40 disabled:opacity-50">Find My Business Leaks <ArrowRight className="w-4 h-4 shrink-0" /></button>
          <button type="button" disabled={seconds === 0} onClick={() => onClaim('competitor')} className="flex items-center justify-center gap-2 px-4 py-3.5 border border-[#f6efe4]/35 hover:border-[#f6efe4] text-[#f6efe4] font-semibold disabled:opacity-50">Investigate a Competitor <ArrowRight className="w-4 h-4 shrink-0" /></button>
        </div>
        <button type="button" onClick={onClose} className="mt-4 text-xs underline text-[#cfc7ba]">Continue without discount</button>
      </div>
    </div>
  );
};

