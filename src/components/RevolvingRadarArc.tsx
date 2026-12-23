import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Trophy } from 'lucide-react';

interface ArcEventCard {
  id: string;
  platform: string;
  category: string;
  title: string;
  subtitle: string;
  prize: string;
  location: string;
  theme: 'obsidian-grid' | 'lavender-wave' | 'spec-white' | 'mint-pop' | 'coral-grid' | 'amber-warm';
}

const ARC_CARDS: ArcEventCard[] = [
  {
    id: 'ethindia',
    platform: 'DEVFOLIO',
    category: 'EXPERIMENT • WEB3',
    title: 'ETHIndia',
    subtitle: '36-hour flagship Ethereum & onchain builder hackathon.',
    prize: '$150,000+',
    location: 'Bengaluru, IN',
    theme: 'obsidian-grid',
  },
  {
    id: 'sih',
    platform: 'UNSTOP',
    category: 'NATIONAL HACKATHON',
    title: 'Smart India Hackathon',
    subtitle: 'Solve real ministry & industry problem statements across India.',
    prize: '₹1,00,000',
    location: 'Pan-India',
    theme: 'lavender-wave',
  },
  {
    id: 'codegeist',
    platform: 'DEVPOST',
    category: 'AI & CLOUD',
    title: 'Codegeist 2026',
    subtitle: 'Build with context. Ship next-gen developer apps.',
    prize: '$100,000+',
    location: 'Global • Online',
    theme: 'spec-white',
  },
  {
    id: 'aws-day',
    platform: 'COMMUNITY',
    category: 'TECH EVENT',
    title: 'AWS Community Day',
    subtitle: 'Cloud architecture talks, serverless labs & AI infra.',
    prize: 'Free Pass',
    location: 'Delhi NCR',
    theme: 'mint-pop',
  },
  {
    id: 'codeforces',
    platform: 'CODEFORCES',
    category: 'COMPETITION',
    title: 'Round 1142 (Div. 3)',
    subtitle: 'Rated algorithmic programming contest for speed & accuracy.',
    prize: 'Rated',
    location: 'Online',
    theme: 'coral-grid',
  },
  {
    id: 'fosshack',
    platform: 'FOSS UNITED',
    category: 'OPEN SOURCE',
    title: 'FOSS Hack India',
    subtitle: 'Build and ship open-source software with local chapters.',
    prize: '₹5,00,000',
    location: 'Hybrid • India',
    theme: 'amber-warm',
  },
];

function renderInnerCard(card: ArcEventCard) {
  switch (card.theme) {
    case 'obsidian-grid':
      return (
        <div
          className="h-full w-full rounded-[20px] bg-[#121215] text-white p-5 flex flex-col justify-between relative overflow-hidden"
          style={{
            backgroundImage:
              'radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono-tech px-2.5 py-0.5 rounded-full border border-white/20 text-zinc-200">
              {card.platform}
            </span>
            <span className="w-7 h-7 rounded-full bg-[#26E873] text-[#111315] flex items-center justify-center font-bold text-xs">
              ★
            </span>
          </div>

          <div className="my-auto py-3">
            <div className="text-2xl font-display font-extrabold tracking-tight text-white">
              {card.title}
            </div>
            <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">
              {card.subtitle}
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/10 text-[11px] font-mono-tech">
            <span className="text-[#26E873] font-semibold">{card.prize}</span>
            <span className="text-zinc-400">{card.location}</span>
          </div>
        </div>
      );

    case 'lavender-wave':
      return (
        <div className="h-full w-full rounded-[20px] bg-gradient-to-br from-[#EDE9FE] via-[#E0E7FF] to-[#F3F4F6] text-[#111315] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono-tech font-semibold px-2.5 py-0.5 rounded-full bg-white/80 text-[#4338CA]">
              {card.platform}
            </span>
            <span className="text-[10px] font-mono-tech text-[#4338CA]">
              INDIA FIRST
            </span>
          </div>

          {/* Audio/Signal wave motif */}
          <div className="flex items-center gap-1.5 py-2">
            {[18, 30, 42, 26, 48, 34, 22, 38, 28, 16].map((h, i) => (
              <span
                key={i}
                className="w-1.5 rounded-full bg-[#6366F1]/75"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>

          <div>
            <div className="text-lg font-display font-extrabold leading-snug">
              {card.title}
            </div>
            <p className="text-[11px] text-[#4B5563] mt-1 leading-relaxed">
              {card.subtitle}
            </p>
          </div>

          <div className="flex items-center justify-between pt-2.5 border-t border-[#C7D2FE] text-[11px] font-mono-tech">
            <span className="font-bold text-[#3730A3]">{card.prize}</span>
            <span className="text-[#4B5563]">{card.location}</span>
          </div>
        </div>
      );

    case 'spec-white':
      return (
        <div className="h-full w-full rounded-[20px] bg-[#F8FAFC] border border-[#E2E8F0] text-[#111315] p-5 flex flex-col justify-between">
          <div className="grid grid-cols-3 gap-2 text-center pb-3 border-b border-[#E2E8F0]">
            {[
              { n: '01', label: 'AI' },
              { n: '02', label: 'CLOUD' },
              { n: '03', label: 'GLOBAL' },
            ].map((step) => (
              <div key={step.n} className="space-y-1">
                <div className="text-[9px] font-mono-tech text-[#64748B]">{step.n}</div>
                <div className="w-7 h-7 mx-auto rounded-full border border-[#6366F1]/40 bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center text-[10px] font-bold">
                  ✓
                </div>
                <div className="text-[9px] font-mono-tech font-semibold text-[#334155]">
                  {step.label}
                </div>
              </div>
            ))}
          </div>

          <div className="my-auto py-2">
            <span className="text-[10px] font-mono-tech text-[#1A73E8] font-semibold">
              {card.platform}
            </span>
            <div className="text-lg font-display font-extrabold mt-0.5">
              {card.title}
            </div>
            <p className="text-[11px] text-[#5F6368] mt-1 leading-relaxed">
              {card.subtitle}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#E2E8F0] px-3 py-2 flex items-center justify-between text-[11px] font-mono-tech">
            <span className="font-bold text-[#111315]">{card.prize}</span>
            <span className="text-[#5F6368]">{card.location}</span>
          </div>
        </div>
      );

    case 'mint-pop':
      return (
        <div className="h-full w-full rounded-[20px] bg-gradient-to-br from-[#DCFCE7] via-[#BBF7D0] to-[#ECFDF5] text-[#064E3B] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono-tech font-bold px-2.5 py-0.5 rounded-full bg-[#064E3B] text-white">
              {card.platform}
            </span>
            <Sparkles className="w-4 h-4 text-[#059669]" />
          </div>

          <div className="my-auto py-3">
            <div className="text-xl font-display font-extrabold leading-tight">
              {card.title}
            </div>
            <p className="text-xs text-[#065F46] mt-1.5 leading-relaxed">
              {card.subtitle}
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#86EFAC] text-[11px] font-mono-tech">
            <span className="font-bold">{card.prize}</span>
            <span>{card.location}</span>
          </div>
        </div>
      );

    case 'coral-grid':
      return (
        <div className="h-full w-full rounded-[20px] bg-gradient-to-br from-[#FFE4E6] via-[#FECDD3] to-[#FFF1F2] text-[#881337] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono-tech font-bold px-2.5 py-0.5 rounded-full bg-[#881337] text-white">
              {card.platform}
            </span>
            <Trophy className="w-4 h-4 text-[#E11D48]" />
          </div>

          <div className="my-auto py-3">
            <div className="text-xl font-display font-extrabold leading-tight">
              {card.title}
            </div>
            <p className="text-xs text-[#9F1239] mt-1.5 leading-relaxed">
              {card.subtitle}
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#FDA4AF] text-[11px] font-mono-tech">
            <span className="font-bold">{card.prize}</span>
            <span>{card.location}</span>
          </div>
        </div>
      );

    case 'amber-warm':
      return (
        <div className="h-full w-full rounded-[20px] bg-gradient-to-br from-[#FEF3C7] via-[#FDE68A] to-[#FFFBEB] text-[#78350F] p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono-tech font-bold px-2.5 py-0.5 rounded-full bg-[#78350F] text-white">
              {card.platform}
            </span>
            <span className="text-[10px] font-mono-tech font-bold">OPEN SOURCE</span>
          </div>

          <div className="my-auto py-3">
            <div className="text-xl font-display font-extrabold leading-tight">
              {card.title}
            </div>
            <p className="text-xs text-[#92400E] mt-1.5 leading-relaxed">
              {card.subtitle}
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#FCD34D] text-[11px] font-mono-tech">
            <span className="font-bold">{card.prize}</span>
            <span>{card.location}</span>
          </div>
        </div>
      );
  }
}

export const RevolvingRadarArc: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [manualIndex, setManualIndex] = useState(0);

  // Scroll-linked revolution along the arc
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      setScrollOffset(y * 0.0045);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const total = ARC_CARDS.length;

  return (
    <div ref={sectionRef} className="relative w-full overflow-hidden py-8 sm:py-12 select-none">
      {/* Arc Stage */}
      <div className="relative mx-auto h-[350px] sm:h-[380px] max-w-6xl flex items-center justify-center">
        {ARC_CARDS.map((card, idx) => {
          // Circular relative position centered around 0
          const rawPos = (idx - manualIndex + scrollOffset + total * 10) % total;
          const signedPos = rawPos > total / 2 ? rawPos - total : rawPos;

          // Arc geometry: horizontal spread + parabolic drop + rotation tilt
          const translateX = signedPos * 275;
          const translateY = Math.pow(Math.abs(signedPos), 1.8) * 18;
          const rotateDeg = signedPos * 7.5;
          const scale = Math.max(0.82, 1 - Math.abs(signedPos) * 0.07);
          const zIndex = Math.round(30 - Math.abs(signedPos) * 5);
          const opacity = Math.abs(signedPos) > 2.4 ? 0 : 1;

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setManualIndex(idx)}
              style={{
                transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
                zIndex,
                opacity,
              }}
              className="absolute w-[250px] sm:w-[270px] h-[290px] sm:h-[310px] rounded-[28px] bg-white p-2.5 shadow-[0_22px_55px_-18px_rgba(17,19,21,0.22)] border border-black/[0.06] transition-transform duration-300 ease-out cursor-pointer text-left hover:shadow-[0_28px_65px_-16px_rgba(17,19,21,0.28)]"
            >
              {renderInnerCard(card)}
            </button>
          );
        })}
      </div>

      {/* Subtle Arc Controls */}
      <div className="mt-4 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setManualIndex((i) => (i - 1 + total) % total)}
          aria-label="Revolve left"
          className="w-9 h-9 rounded-full bg-white border border-[#DADCE0] flex items-center justify-center text-[#111315] hover:bg-[#F1F3F4] transition-colors cursor-pointer shadow-2xs"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="text-[11px] font-mono-tech text-[#5F6368] px-2">
          Scroll or click cards to revolve
        </span>
        <button
          type="button"
          onClick={() => setManualIndex((i) => (i + 1) % total)}
          aria-label="Revolve right"
          className="w-9 h-9 rounded-full bg-white border border-[#DADCE0] flex items-center justify-center text-[#111315] hover:bg-[#F1F3F4] transition-colors cursor-pointer shadow-2xs"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
