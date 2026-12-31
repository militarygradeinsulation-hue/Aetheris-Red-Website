import React from 'react';
import aetherisSealImg from '../assets/images/aetheris_seal_crimson_1798686229374.jpg';

interface IconProps {
  className?: string;
}

/**
 * Circular restyled Aetheris Business Forensics medallion seal (obsidian, gunmetal, crimson, cream).
 * Slightly scaled inside rounded-full to cleanly crop the outer black studio margin.
 */
export const AetherisSeal: React.FC<{ className?: string; alt?: string }> = ({
  className = 'w-9 h-9',
  alt = 'Aetheris Business Forensics emblem',
}) => (
  <span
    className={`relative inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 ring-1 ring-[#f6efe4]/28 shadow-[0_0_16px_rgba(232,25,17,0.22)] bg-[#060606] ${className}`}
  >
    <img
      src={aetherisSealImg}
      alt={alt}
      draggable={false}
      className="w-full h-full object-cover scale-[1.24]"
    />
  </span>
);

/**
 * Vector emblem faithful to the Aetheris Business Forensics logo:
 * Sharp angular 'A', sweeping crimson eyelid arch, and geometric watching eye.
 */
export const AetherisMark: React.FC<{ className?: string; monochrome?: boolean }> = ({
  className = 'w-8 h-7',
  monochrome = false,
}) => (
  <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
    {/* Angular A frame */}
    <path
      d="M60 6L100 92H83L60 40L37 92H20L60 6Z"
      fill={monochrome ? '#f6efe4' : '#f0e9dd'}
    />
    {/* Sweeping eyelid arch cutting across the A */}
    <path
      d="M14 70C28 52 92 52 106 70C90 59 30 59 14 70Z"
      fill={monochrome ? '#f6efe4' : '#e81911'}
    />
    {/* Inner geometric eye */}
    <path
      d="M39 74C46 66 74 66 81 74C74 82 46 82 39 74Z"
      fill="#0b0a0a"
      stroke={monochrome ? '#f6efe4' : '#f0e9dd'}
      strokeWidth="2.5"
    />
    <circle
      cx="60"
      cy="74"
      r="5.5"
      fill={monochrome ? '#f6efe4' : '#e81911'}
    />
    <circle cx="60" cy="74" r="2.1" fill="#0b0a0a" />
  </svg>
);

export const FindIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <path
      d="M5 12V6H11M25 6H31V12M31 24V30H25M11 30H5V24"
      stroke="#f6efe4"
      strokeWidth="1.9"
      strokeLinecap="square"
    />
    <path
      d="M18 12.5V23.5M12.5 18H23.5"
      stroke="#e81911"
      strokeWidth="2.1"
      strokeLinecap="square"
    />
  </svg>
);

export const FixIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <path
      d="M18 6L30 12.5L18 19L6 12.5L18 6Z"
      stroke="#f6efe4"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M6 18L18 24.5L30 18"
      stroke="#f6efe4"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M6 23.5L18 30L30 23.5"
      stroke="#f6efe4"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

export const WatchIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <path
      d="M3 19H10L14 9L19.5 27L23.5 15L26.5 19H33"
      stroke="#f6efe4"
      strokeWidth="2"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
  </svg>
);

export const GrowIcon: React.FC<IconProps> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <rect x="6" y="21" width="4.5" height="9" stroke="#f6efe4" strokeWidth="1.8" />
    <rect x="13" y="16" width="4.5" height="14" stroke="#f6efe4" strokeWidth="1.8" />
    <rect x="20" y="11" width="4.5" height="19" stroke="#f6efe4" strokeWidth="1.8" />
    <rect x="27" y="6" width="4.5" height="24" stroke="#f6efe4" strokeWidth="1.8" />
  </svg>
);

export const ArrowRightIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-3' }) => (
  <svg viewBox="0 0 20 12" fill="none" className={className} aria-hidden="true">
    <path
      d="M0 6H18M13 1L18 6L13 11"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="square"
    />
  </svg>
);

export const DottedEmblem: React.FC<{ className?: string }> = ({ className = 'w-20 h-20' }) => (
  <div className={`relative flex items-center justify-center ${className}`} aria-hidden="true">
    <svg viewBox="0 0 100 100" className="w-full h-full absolute inset-0" fill="none">
      <circle
        cx="50"
        cy="50"
        r="46"
        stroke="#f6efe4"
        strokeWidth="2"
        strokeDasharray="1.8 6.4"
        strokeLinecap="round"
        opacity="0.72"
      />
    </svg>
    <AetherisSeal className="w-[62px] h-[62px] relative z-10" />
  </div>
);
