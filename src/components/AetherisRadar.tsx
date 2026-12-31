import React from 'react';
import {
  Activity,
  Brain,
  FileSearch,
  Mic,
  Radar as RadarIcon,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import type { ModalType } from './InteractiveModals';

interface RadarNode {
  label: string;
  sub: string;
  Icon: React.FC<{ className?: string }>;
  sectionId?: string;
  modal?: ModalType;
}

const ROW_1: RadarNode[] = [
  {
    label: 'Golden Report',
    sub: 'System Audit',
    Icon: FileSearch,
    modal: { kind: 'golden-report', section: 'System Audit' },
  },
  {
    label: 'MindPrint',
    sub: 'Clone Equation',
    Icon: Brain,
    sectionId: 'mindprint',
  },
  {
    label: 'Leak Scan',
    sub: 'Exposure Map',
    Icon: ShieldAlert,
    sectionId: 'leaks',
  },
];

const ROW_2: RadarNode[] = [
  {
    label: 'Command',
    sub: 'Live Ecosystem',
    Icon: RadarIcon,
    sectionId: 'command',
  },
  {
    label: 'Live ROI',
    sub: 'Cause & Effect',
    Icon: TrendingUp,
    sectionId: 'pricing',
  },
];

const ROW_3: RadarNode[] = [
  {
    label: 'Podcast',
    sub: 'Real Founders',
    Icon: Mic,
    sectionId: 'why',
  },
  {
    label: 'Leak Watch',
    sub: 'Ongoing Signals',
    Icon: Activity,
    modal: { kind: 'review', focus: 'Leak Watch / Command' },
  },
];

const RadarNodeTile: React.FC<{
  node: RadarNode;
  onSelect: (node: RadarNode) => void;
}> = ({ node, onSelect }) => {
  const { Icon } = node;
  return (
    <button
      type="button"
      onClick={() => onSelect(node)}
      className="group relative z-20 flex flex-col items-center gap-2 focus:outline-none"
    >
      <span className="ae-glass-card w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center border border-[#f6efe4]/22 group-hover:border-[#e81911] group-hover:shadow-[0_0_24px_rgba(232,25,17,0.45)] transition-all duration-200 group-hover:-translate-y-0.5 rounded-[4px]">
        <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-[#f6efe4] group-hover:text-[#ff5b52] transition-colors" />
      </span>
      <span className="flex flex-col items-center leading-tight">
        <span className="font-brand text-[11px] sm:text-xs font-semibold uppercase tracking-[0.08em] text-[#f6efe4] group-hover:text-white whitespace-nowrap">
          {node.label}
        </span>
        <span className="hidden sm:block font-tactical text-[9.5px] uppercase tracking-[0.12em] text-[#b5ada0] mt-0.5">
          {node.sub}
        </span>
      </span>
    </button>
  );
};

export const AetherisRadar: React.FC<{ onOpenModal: (m: ModalType) => void }> = ({
  onOpenModal,
}) => {
  const rings = [1, 2, 3, 4, 5, 6, 7];

  const handleSelect = (node: RadarNode) => {
    if (node.modal) {
      onOpenModal(node.modal);
      return;
    }
    if (node.sectionId) {
      const el = document.getElementById(node.sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="relative w-full overflow-hidden ae-glass-card border border-[#f6efe4]/16 py-12 sm:py-16 px-4 sm:px-8">
      <div className="max-w-3xl mx-auto text-center mb-10 relative z-20">
        <div className="font-tactical text-[11px] tracking-[0.22em] text-[#e81911] uppercase mb-2">
          Connected Forensics Ecosystem
        </div>
        <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#f6efe4]">
          Every system visible on one radar.
        </h3>
      </div>

      {/* Interactive radar matrix */}
      <div className="relative max-w-3xl mx-auto flex flex-col items-center justify-center gap-8 sm:gap-10 pb-8">
        {/* Row 1 */}
        <div className="w-full grid grid-cols-3 gap-4 sm:gap-8 place-items-center">
          {ROW_1.map((node) => (
            <RadarNodeTile key={node.label} node={node} onSelect={handleSelect} />
          ))}
        </div>

        {/* Row 2 */}
        <div className="w-full max-w-md grid grid-cols-2 gap-8 place-items-center">
          {ROW_2.map((node) => (
            <RadarNodeTile key={node.label} node={node} onSelect={handleSelect} />
          ))}
        </div>

        {/* Row 3 */}
        <div className="w-full max-w-xl grid grid-cols-2 gap-8 sm:gap-16 place-items-center">
          {ROW_3.map((node) => (
            <RadarNodeTile key={node.label} node={node} onSelect={handleSelect} />
          ))}
        </div>

        {/* Bottom-centered concentric radar sweep */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 left-1/2 -translate-x-1/2 w-20 h-20 flex items-center justify-center"
        >
          {/* Rotating crimson sweep arm */}
          <div
            className="ae-radar-spin absolute right-1/2 top-1/2 h-[3px] w-[260px] sm:w-[440px] flex items-center"
            style={{ transformOrigin: 'right center' }}
          >
            <div className="h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#e81911] to-[#ff6b61] shadow-[0_0_16px_rgba(232,25,17,0.85)]" />
          </div>

          {/* Concentric rings */}
          {rings.map((idx) => (
            <div
              key={idx}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                width: `${idx * 7.5}rem`,
                height: `${idx * 7.5}rem`,
                border: `1px solid rgba(246, 239, 228, ${Math.max(0.06, 0.34 - idx * 0.04)})`,
              }}
            />
          ))}

          {/* Origin beacon */}
          <span className="w-2.5 h-2.5 rounded-full bg-[#e81911] shadow-[0_0_18px_rgba(232,25,17,0.95)]" />
        </div>
      </div>

      {/* Bottom baseline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#e81911]/70 to-transparent"
      />
    </div>
  );
};
