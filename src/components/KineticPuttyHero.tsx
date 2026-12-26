import React, { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { HackLabMark } from '@/components/HackLabMark';
import { FallingHardwareProps } from '@/components/FallingHardwareProps';

interface KineticPuttyHeroProps {
  isLoggedIn: boolean;
  onPrimaryClick: () => void;
  onHackLabClick: () => void;
}

const PUTTY_STYLES = [
  {
    color: '#FF5A6E',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    badgeBg: '#FEF08A',
    badgeText: '#854D0E',
    tag: 'Devfolio',
  },
  {
    color: '#2CE574',
    fontFamily: "'Silkscreen', monospace",
    fontStyle: 'normal',
    badgeBg: '#DCFCE7',
    badgeText: '#065F46',
    tag: 'Unstop',
  },
  {
    color: '#9B7BFF',
    fontFamily: "'Pacifico', cursive",
    fontStyle: 'normal',
    badgeBg: '#EDE9FE',
    badgeText: '#5B21B6',
    tag: 'Devpost',
  },
  {
    color: '#4285F4',
    fontFamily: "'Syne', sans-serif",
    fontStyle: 'normal',
    badgeBg: '#DBEAFE',
    badgeText: '#1E40AF',
    tag: 'Codeforces',
  },
  {
    color: '#F59E0B',
    fontFamily: "'Righteous', sans-serif",
    fontStyle: 'normal',
    badgeBg: '#FEF3C7',
    badgeText: '#92400E',
    tag: 'India First',
  },
  {
    color: '#EC4899',
    fontFamily: "'Playfair Display', Georgia, serif",
    fontStyle: 'italic',
    badgeBg: '#FCE7F3',
    badgeText: '#9D174D',
    tag: 'Hourly',
  },
  {
    color: '#10B981',
    fontFamily: "'JetBrains Mono', monospace",
    fontStyle: 'normal',
    badgeBg: '#D1FAE5',
    badgeText: '#065F46',
    tag: 'HackerEarth',
  },
  {
    color: '#F97316',
    fontFamily: "'Bebas Neue', sans-serif",
    fontStyle: 'normal',
    badgeBg: '#FFEDD5',
    badgeText: '#9A3412',
    tag: 'MLH',
  },
  {
    color: '#6366F1',
    fontFamily: "'Pacifico', cursive",
    fontStyle: 'normal',
    badgeBg: '#E0E7FF',
    badgeText: '#3730A3',
    tag: 'HackLab',
  },
];

const LINE_1 = 'HACK'.split('');
const LINE_2 = 'RADAR'.split('');

export const KineticPuttyHero: React.FC<KineticPuttyHeroProps> = ({
  isLoggedIn,
  onPrimaryClick,
  onHackLabClick,
}) => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const renderLetter = (char: string, idx: number, rowOffset: number) => {
    const key = `${rowOffset}-${idx}`;
    const styleIdx = (idx + rowOffset * 4) % PUTTY_STYLES.length;
    const putty = PUTTY_STYLES[styleIdx];
    const isHovered = hoveredKey === key;
    const isDefaultAccent = rowOffset === 0 && idx === 1 && hoveredKey === null;
    const activeStyle = isHovered ? putty : isDefaultAccent ? PUTTY_STYLES[0] : null;
    const tilt = (idx + rowOffset) % 2 === 0 ? -8 : 8;

    return (
      <span
        key={key}
        onMouseEnter={() => setHoveredKey(key)}
        onMouseLeave={() => setHoveredKey(null)}
        style={{
          color: activeStyle ? activeStyle.color : '#181A1D',
          fontFamily: activeStyle ? activeStyle.fontFamily : "'Plus Jakarta Sans', sans-serif",
          fontStyle: activeStyle ? activeStyle.fontStyle : 'normal',
          transform: isHovered
            ? `translateY(-14px) rotate(${tilt}deg) scale(1.14)`
            : isDefaultAccent
              ? 'translateY(-4px) rotate(-5deg) scale(1.04)'
              : 'translateY(0) rotate(0deg) scale(1)',
        }}
        className="relative inline-flex items-center justify-center min-w-[0.72em] cursor-pointer select-none transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] px-0.5 sm:px-1"
      >
        {char}
        {activeStyle && (
          <span className="pointer-events-none absolute -bottom-4 left-1/2 -translate-x-1/2 flex items-start gap-0.5">
            <svg
              viewBox="0 0 16 16"
              className="w-3.5 h-3.5 -mt-1.5 drop-shadow-xs"
              aria-hidden="true"
            >
              <path
                d="M2 1 L14 7 L8 9 L6 15 Z"
                fill="#181A1D"
                stroke="#FFFFFF"
                strokeWidth="1.2"
              />
            </svg>
            <span
              style={{
                backgroundColor: activeStyle.badgeBg,
                color: activeStyle.badgeText,
              }}
              className="whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] sm:text-[11px] font-mono-tech font-bold shadow-sm border border-black/[0.06] tracking-normal"
            >
              {activeStyle.tag}
            </span>
          </span>
        )}
      </span>
    );
  };

  return (
    <section className="relative bg-white pt-14 sm:pt-24 pb-12 px-4 sm:px-6 text-center overflow-hidden">
      <FallingHardwareProps />
      <div className="relative z-10 max-w-4xl mx-auto flex flex-col items-center">
        {/* Giant Interactive Kinetic Putty Title */}
        <h1
          aria-label="HACK RADAR"
          className="font-display font-extrabold text-[4.4rem] sm:text-[7.2rem] md:text-[8.6rem] leading-[0.9] tracking-[-0.04em] uppercase"
        >
          <div className="flex items-center justify-center">
            {LINE_1.map((ch, i) => renderLetter(ch, i, 0))}
          </div>
          <div className="flex items-center justify-center mt-2 sm:mt-3">
            {LINE_2.map((ch, i) => renderLetter(ch, i, 1))}
          </div>
        </h1>

        {/* Subtitle with Mint Highlight Pill */}
        <p className="mt-12 sm:mt-14 text-base sm:text-xl text-[#3C4043] font-medium max-w-2xl leading-relaxed">
          Find Your Next Big{' '}
          <span className="inline-block rounded-lg bg-[#D3F9D8] text-[#137333] font-bold px-2.5 py-0.5 mx-0.5">
            opportunity
          </span>{' '}
          with Hackradar — live hourly across every platform.
        </p>

        {/* Pill CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPrimaryClick}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#2CE574] hover:bg-[#22D066] text-[#0D2616] text-sm font-bold shadow-[0_10px_28px_-8px_rgba(44,229,116,0.55)] transition-all cursor-pointer"
          >
            <span>{isLoggedIn ? 'Open Dashboard' : 'Explore Hackradar'}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>

          {!isLoggedIn && (
            <button
              type="button"
              onClick={onHackLabClick}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#F8F9FA] hover:bg-[#F1F3F4] border border-[#DADCE0] text-[#111315] text-sm font-semibold transition-all cursor-pointer"
            >
              <span className="w-5 h-5 rounded-md bg-[#111315] flex items-center justify-center p-0.5">
                <HackLabMark className="w-full h-full" />
              </span>
              <span>Continue with HackLab</span>
            </button>
          )}
        </div>

        {/* Scroll Cue */}
        <a
          href="#arc-gallery"
          aria-label="Scroll to live hackathons"
          className="mt-10 inline-flex items-center justify-center w-9 h-9 rounded-full text-[#80868B] hover:text-[#111315] hover:bg-[#F1F3F4] transition-colors"
        >
          <ChevronDown className="w-5 h-5 animate-bounce" />
        </a>
      </div>
    </section>
  );
};
