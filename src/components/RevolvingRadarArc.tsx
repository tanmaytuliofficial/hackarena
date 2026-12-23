import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles, Trophy } from 'lucide-react';

interface ArcEventCard {
  id: string;
  platform: string;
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
    title: 'ETHIndia 2026',
    subtitle: '36-hour flagship Ethereum & onchain builder hackathon.',
    prize: '$150,000+',
    location: 'Bengaluru',
    theme: 'obsidian-grid',
  },
  {
    id: 'sih',
    platform: 'UNSTOP',
    title: 'Smart India Hackathon',
    subtitle: 'Solve real ministry & industry problem statements.',
    prize: '₹1,00,000',
    location: 'Pan-India',
    theme: 'lavender-wave',
  },
  {
    id: 'codegeist',
    platform: 'DEVPOST',
    title: 'Codegeist 2026',
    subtitle: 'Build with context. Ship next-gen developer apps.',
    prize: '$100,000+',
    location: 'Online',
    theme: 'spec-white',
  },
  {
    id: 'aws-day',
    platform: 'COMMUNITY',
    title: 'AWS Community Day',
    subtitle: 'Cloud architecture talks, serverless labs & AI infra.',
    prize: 'Free Pass',
    location: 'Delhi NCR',
    theme: 'mint-pop',
  },
  {
    id: 'codeforces',
    platform: 'CODEFORCES',
    title: 'Round 1142 (Div. 3)',
    subtitle: 'Rated algorithmic programming contest for speed.',
    prize: 'Rated',
    location: 'Online',
    theme: 'coral-grid',
  },
  {
    id: 'fosshack',
    platform: 'FOSS UNITED',
    title: 'FOSS Hack India',
    subtitle: 'Build and ship open-source software with chapters.',
    prize: '₹5,00,000',
    location: 'Hybrid',
    theme: 'amber-warm',
  },
  {
    id: 'hacknorth',
    platform: 'DEVFOLIO',
    title: 'HackNorth: Polar Edition',
    subtitle: '48-hour student buildathon with hardware & AI tracks.',
    prize: '₹2,50,000',
    location: 'India',
    theme: 'obsidian-grid',
  },
  {
    id: 'innerve',
    platform: 'DEVFOLIO',
    title: 'Innerve 11.0',
    subtitle: 'National-level innovation & product engineering sprint.',
    prize: '₹3,00,000',
    location: 'Pune, IN',
    theme: 'lavender-wave',
  },
  {
    id: 'codespark',
    platform: 'UNSTOP',
    title: 'CodeSpark India 2027',
    subtitle: 'National hackathon with cash awards & hardware kits.',
    prize: '₹3,00,000',
    location: 'India',
    theme: 'spec-white',
  },
  {
    id: 'ai-agents',
    platform: 'HACKEREARTH',
    title: 'AI Agents Buildathon',
    subtitle: 'Autonomous workflows, RAG & multi-agent systems.',
    prize: '₹2,50,000',
    location: 'Online',
    theme: 'mint-pop',
  },
  {
    id: 'pycon-in',
    platform: 'COMMUNITY',
    title: 'PyCon India 2026',
    subtitle: 'Python, AI engineering & open-source conference.',
    prize: 'Summit',
    location: 'Hyderabad',
    theme: 'coral-grid',
  },
  {
    id: 'mlh-ghw',
    platform: 'MLH',
    title: 'Global Hack Week',
    subtitle: 'Week-long festival of mini-hacks and live workshops.',
    prize: 'Swag & Grants',
    location: 'Global',
    theme: 'amber-warm',
  },
  {
    id: 'flipkart-grid',
    platform: 'UNSTOP',
    title: 'Flipkart GRiD 6.0',
    subtitle: 'Engineering & software development challenge across India.',
    prize: '₹1,50,000+',
    location: 'Pan-India',
    theme: 'obsidian-grid',
  },
  {
    id: 'hackmit',
    platform: 'DEVPOST',
    title: 'HackMIT',
    subtitle: 'Flagship weekend hackathon for builders worldwide.',
    prize: '$50,000+',
    location: 'Cambridge / Online',
    theme: 'lavender-wave',
  },
  {
    id: 'hack4bengal',
    platform: 'DEVFOLIO',
    title: 'Hack4Bengal 3.0',
    subtitle: 'Eastern India’s largest community-led hackathon.',
    prize: '₹4,00,000',
    location: 'Kolkata, IN',
    theme: 'spec-white',
  },
  {
    id: 'amazon-hackon',
    platform: 'UNSTOP',
    title: 'Amazon HackOn',
    subtitle: 'Build scalable commerce & AI solutions for India.',
    prize: '₹1,00,000+',
    location: 'Online',
    theme: 'mint-pop',
  },
  {
    id: 'nasa-space-apps',
    platform: 'COMMUNITY',
    title: 'NASA Space Apps',
    subtitle: 'Global Earth & space science open-data hackathon.',
    prize: 'Global Award',
    location: '40+ Cities, IN',
    theme: 'coral-grid',
  },
  {
    id: 'hackverse',
    platform: 'DEVFOLIO',
    title: 'HackVerse NITK',
    subtitle: '24-hour national collegiate hackathon at NIT Surathkal.',
    prize: '₹2,00,000',
    location: 'Karnataka, IN',
    theme: 'amber-warm',
  },
  {
    id: 'google-sol',
    platform: 'DEVPOST',
    title: 'Google Solution Challenge',
    subtitle: 'Build for UN SDGs with Gemini, Flutter & Firebase.',
    prize: '$12,000+',
    location: 'Global',
    theme: 'obsidian-grid',
  },
  {
    id: 'buildwithdelhi',
    platform: 'DEVFOLIO',
    title: 'BuildWithDelhi',
    subtitle: 'Delhi NCR’s builder sprint for AI, Web3 & SaaS.',
    prize: '₹1,50,000',
    location: 'Delhi NCR',
    theme: 'lavender-wave',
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
            <div className="text-xl font-display font-extrabold tracking-tight text-white">
              {card.title}
            </div>
            <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">{card.subtitle}</p>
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
            <span className="text-[10px] font-mono-tech text-[#4338CA]">INDIA FIRST</span>
          </div>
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
            <div className="text-lg font-display font-extrabold leading-snug">{card.title}</div>
            <p className="text-[11px] text-[#4B5563] mt-1 leading-relaxed">{card.subtitle}</p>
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
            <div className="text-lg font-display font-extrabold mt-0.5">{card.title}</div>
            <p className="text-[11px] text-[#5F6368] mt-1 leading-relaxed">{card.subtitle}</p>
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
            <div className="text-xl font-display font-extrabold leading-tight">{card.title}</div>
            <p className="text-xs text-[#065F46] mt-1.5 leading-relaxed">{card.subtitle}</p>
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
            <div className="text-xl font-display font-extrabold leading-tight">{card.title}</div>
            <p className="text-xs text-[#9F1239] mt-1.5 leading-relaxed">{card.subtitle}</p>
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
            <div className="text-xl font-display font-extrabold leading-tight">{card.title}</div>
            <p className="text-xs text-[#92400E] mt-1.5 leading-relaxed">{card.subtitle}</p>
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
  const cards = useMemo(() => {
    const copy = [...ARC_CARDS];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, []);

  const [phase, setPhase] = useState(0);

  // Continuous, non-stop revolution along the curved arc (never pauses)
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      setPhase((p) => (p + dt * 2.1) % cards.length);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [cards.length]);

  const total = cards.length;

  return (
    <div className="relative w-full overflow-hidden py-6 sm:py-10 select-none">
      <div className="relative mx-auto h-[340px] sm:h-[370px] max-w-6xl flex items-center justify-center">
        {cards.map((card, idx) => {
          const rawPos = (idx - phase + total * 10) % total;
          const signedPos = rawPos > total / 2 ? rawPos - total : rawPos;

          const translateX = signedPos * 270;
          const translateY = Math.pow(Math.abs(signedPos), 1.85) * 18;
          const rotateDeg = signedPos * 7.2;
          const scale = Math.max(0.8, 1 - Math.abs(signedPos) * 0.065);
          const zIndex = Math.round(40 - Math.abs(signedPos) * 5);
          const opacity = Math.abs(signedPos) > 2.6 ? 0 : 1;

          return (
            <div
              key={card.id}
              style={{
                transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
                zIndex,
                opacity,
                willChange: 'transform',
              }}
              className="absolute w-[245px] sm:w-[265px] h-[285px] sm:h-[305px] rounded-[28px] bg-white p-2.5 shadow-[0_22px_55px_-18px_rgba(17,19,21,0.22)] border border-black/[0.06]"
            >
              {renderInnerCard(card)}
            </div>
          );
        })}
      </div>

      <div className="mt-2 text-center">
        <span className="inline-flex items-center gap-2 text-[11px] font-mono-tech text-[#5F6368] bg-white/80 border border-black/[0.06] px-3 py-1 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2CE574] animate-pulse" />
          100+ hackathons spinning non-stop
        </span>
      </div>
    </div>
  );
};
