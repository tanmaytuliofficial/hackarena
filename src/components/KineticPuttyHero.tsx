import React, { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { HackLabMark } from '@/components/HackLabMark';

interface KineticPuttyHeroProps {
  isLoggedIn: boolean;
  onPrimaryClick: () => void;
  onHackLabClick: () => void;
}

const PUTTY_PALETTE = [
  { color: '#9B7BFF', badgeBg: '#EDE9FE', badgeText: '#5B21B6', tag: 'Devfolio' },
  { color: '#2CE574', badgeBg: '#DCFCE7', badgeText: '#065F46', tag: 'Unstop' },
  { color: '#FF6B9D', badgeBg: '#FCE7F3', badgeText: '#9D174D', tag: 'Devpost' },
  { color: '#4285F4', badgeBg: '#DBEAFE', badgeText: '#1E40AF', tag: 'Codeforces' },
  { color: '#FBBF24', badgeBg: '#FEF3C7', badgeText: '#92400E', tag: 'India First' },
  { color: '#34D399', badgeBg: '#D1FAE5', badgeText: '#065F46', tag: 'Hourly' },
  { color: '#F97316', badgeBg: '#FFEDD5', badgeText: '#9A3412', tag: 'HackerEarth' },
  { color: '#A78BFA', badgeBg: '#F3E8FF', badgeText: '#6B21A8', tag: 'MLH' },
  { color: '#EC4899', badgeBg: '#FCE7F3', badgeText: '#9D174D', tag: 'HackLab' },
];

const LINE_1 = 'HACK'.split('');
const LINE_2 = 'RADAR'.split('');

export const KineticPuttyHero: React.FC<KineticPuttyHeroProps> = ({
  isLoggedIn,
  onPrimaryClick,
  onHackLabClick,
}) => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [activeTag, setActiveTag] = useState<number>(0);

  const renderLetter = (char: string, idx: number, rowOffset: number) => {
    const key = `${rowOffset}-${idx}`;
    const palette = PUTTY_PALETTE[(idx + rowOffset * 4) % PUTTY_PALETTE.length];
    const isHovered = hoveredKey === key;
    const isFeaturedR = rowOffset === 1 && idx === 0 && hoveredKey === null;
    const tilt = (idx + rowOffset) % 2 === 0 ? -9 : 9;

    return (
      <span
        key={key}
        onMouseEnter={() => {
          setHoveredKey(key);
          setActiveTag((idx + rowOffset * 4) % PUTTY_PALETTE.length);
        }}
        onMouseLeave={() => setHoveredKey(null)}
        style={{
          color: isHovered
            ? palette.color
            : isFeaturedR
              ? '#9B7BFF'
              : '#181A1D',
          transform: isHovered
            ? `translateY(-14px) rotate(${tilt}deg) scale(1.16)`
            : isFeaturedR
              ? 'translateY(-4px) rotate(-6deg) scale(1.04)'
              : 'translateY(0) rotate(0deg) scale(1)',
        }}
        className="relative inline-block cursor-pointer select-none transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] px-0.5 sm:px-1"
      >
        {char}
        {(isHovered || isFeaturedR) && (
          <span
            style={{
              backgroundColor: palette.badgeBg,
              color: palette.badgeText,
            }}
            className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] sm:text-[11px] font-mono-tech font-bold shadow-sm border border-black/[0.06] tracking-normal"
          >
            {PUTTY_PALETTE[isHovered ? activeTag : 0].tag}
          </span>
        )}
      </span>
    );
  };

  return (
    <section className="relative bg-white pt-14 sm:pt-24 pb-12 px-4 sm:px-6 text-center overflow-hidden">
      <div className="max-w-4xl mx-auto flex flex-col items-center">
        {/* Giant Interactive Kinetic Putty Title */}
        <h1
          aria-label="HACK RADAR"
          className="font-display font-extrabold text-[4.4rem] sm:text-[7.2rem] md:text-[8.6rem] leading-[0.88] tracking-[-0.04em] uppercase"
        >
          <div className="flex items-center justify-center">
            {LINE_1.map((ch, i) => renderLetter(ch, i, 0))}
          </div>
          <div className="flex items-center justify-center mt-1 sm:mt-2">
            {LINE_2.map((ch, i) => renderLetter(ch, i, 1))}
          </div>
        </h1>

        {/* Subtitle with Mint Highlight Pill (Play with Putty style) */}
        <p className="mt-10 sm:mt-12 text-base sm:text-xl text-[#3C4043] font-medium max-w-2xl leading-relaxed">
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
