import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Radio } from 'lucide-react';

interface FeedHighlight {
  id: string;
  platform: string;
  category: string;
  title: string;
  meta: string;
  prize: string;
  pillClass: string;
  timeAgo: string;
}

const LIVE_HIGHLIGHTS: FeedHighlight[] = [
  {
    id: '1',
    platform: 'Devfolio',
    category: 'Hackathon',
    title: 'ETHIndia — Ethereum Hackathon',
    meta: 'Bengaluru • In-Person',
    prize: '$150,000+',
    pillClass: 'bg-[#E8F0FE] text-[#1967D2]',
    timeAgo: 'Just now',
  },
  {
    id: '2',
    platform: 'Unstop',
    category: 'Hackathon',
    title: 'Smart India Hackathon 2026',
    meta: 'Pan-India • Hybrid',
    prize: '₹1,00,000',
    pillClass: 'bg-[#FEF7E0] text-[#B06000]',
    timeAgo: '2m ago',
  },
  {
    id: '3',
    platform: 'Devpost',
    category: 'Hackathon',
    title: 'Codegeist: Build with Context',
    meta: 'Global • Online',
    prize: '$100,000+',
    pillClass: 'bg-[#E8F0FE] text-[#1967D2]',
    timeAgo: '5m ago',
  },
  {
    id: '4',
    platform: 'Codeforces',
    category: 'Competition',
    title: 'Codeforces Round 1142 (Div. 3)',
    meta: 'Rated Contest • Online',
    prize: 'Rated',
    pillClass: 'bg-[#FCE8E6] text-[#C5221F]',
    timeAgo: '8m ago',
  },
  {
    id: '5',
    platform: 'Community',
    category: 'Tech Event',
    title: 'AWS Community Day India',
    meta: 'Delhi NCR / Bengaluru',
    prize: 'Free Pass',
    pillClass: 'bg-[#E6F4EA] text-[#137333]',
    timeAgo: '14m ago',
  },
];

export const RadarPhoneMockup: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % LIVE_HIGHLIGHTS.length);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  const current = LIVE_HIGHLIGHTS[activeIndex];
  const nextItems = [
    LIVE_HIGHLIGHTS[(activeIndex + 1) % LIVE_HIGHLIGHTS.length],
    LIVE_HIGHLIGHTS[(activeIndex + 2) % LIVE_HIGHLIGHTS.length],
    LIVE_HIGHLIGHTS[(activeIndex + 3) % LIVE_HIGHLIGHTS.length],
  ];

  return (
    <div className="rounded-[28px] border border-[#E3E5E8] bg-white p-5 sm:p-6 shadow-[0_20px_50px_-20px_rgba(17,19,21,0.12)] space-y-4">
      {/* Window Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#F1F3F4]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#1E8E3E] animate-pulse" />
          <span className="text-xs font-mono-tech font-medium text-[#111315]">
            LIVE STREAM
          </span>
        </div>
        <span className="text-[11px] font-mono-tech text-[#5F6368]">
          68+ events • 60m sync
        </span>
      </div>

      {/* Highlighted Active Ping */}
      <div className="rounded-2xl border border-[#111315]/10 bg-[#F8F9FA] p-4 space-y-2.5 transition-all duration-300">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${current.pillClass}`}
          >
            {current.platform} • {current.category}
          </span>
          <span className="text-[11px] font-mono-tech text-[#5F6368] flex items-center gap-1">
            <Radio className="w-3 h-3 text-[#1A73E8]" />
            {current.timeAgo}
          </span>
        </div>

        <div className="text-base font-display font-bold text-[#111315] leading-snug">
          {current.title}
        </div>

        <div className="flex items-center justify-between text-xs text-[#5F6368] pt-1">
          <span>{current.meta}</span>
          <span className="font-mono-tech font-semibold text-[#111315]">
            {current.prize}
          </span>
        </div>
      </div>

      {/* Upcoming / Recent Stream */}
      <div className="space-y-2">
        {nextItems.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-[#F1F3F4] bg-white hover:bg-[#F8F9FA] px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#111315] truncate">
                {item.title}
              </div>
              <div className="text-[11px] text-[#5F6368] mt-0.5 truncate">
                {item.platform} • {item.meta}
              </div>
            </div>
            <div className="shrink-0 flex items-center gap-2">
              <span className="text-[11px] font-mono-tech font-medium text-[#111315]">
                {item.prize}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#80868B]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
