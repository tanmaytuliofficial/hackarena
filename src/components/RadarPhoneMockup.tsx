import React, { useEffect, useState } from 'react';
import { Bell, Radio, Trophy, Wifi } from 'lucide-react';

interface PhoneAlert {
  id: string;
  platform: string;
  category: string;
  title: string;
  meta: string;
  prize: string;
  accent: string;
  timeAgo: string;
}

const LIVE_ALERTS: PhoneAlert[] = [
  {
    id: '1',
    platform: 'Devfolio',
    category: 'Hackathon',
    title: 'ETHIndia — Ethereum Hackathon',
    meta: 'Bengaluru • In-Person',
    prize: '$150,000+',
    accent: 'text-sky-300 bg-sky-500/15 border-sky-500/30',
    timeAgo: 'Just now',
  },
  {
    id: '2',
    platform: 'Unstop',
    category: 'Hackathon',
    title: 'Smart India Hackathon 2026',
    meta: 'Pan-India • Hybrid',
    prize: '₹1,00,000',
    accent: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/30',
    timeAgo: '1m ago',
  },
  {
    id: '3',
    platform: 'Devpost',
    category: 'Hackathon',
    title: 'Codegeist: Build with Context',
    meta: 'Global • Online',
    prize: '$100,000+',
    accent: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
    timeAgo: '3m ago',
  },
  {
    id: '4',
    platform: 'Codeforces',
    category: 'Competition',
    title: 'Codeforces Round 1142 (Div. 3)',
    meta: 'Rated Contest • Online',
    prize: 'Rated',
    accent: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
    timeAgo: '6m ago',
  },
  {
    id: '5',
    platform: 'HackerEarth',
    category: 'Hackathon',
    title: 'AI Agents & Edge Buildathon',
    meta: 'India First • Online',
    prize: '₹2,50,000',
    accent: 'text-violet-300 bg-violet-500/15 border-violet-500/30',
    timeAgo: '9m ago',
  },
  {
    id: '6',
    platform: 'Community',
    category: 'Tech Event',
    title: 'AWS Community Day India',
    meta: 'Delhi NCR / Bengaluru',
    prize: 'Free Pass',
    accent: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
    timeAgo: '12m ago',
  },
];

export const RadarPhoneMockup: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % LIVE_ALERTS.length);
      setPulseKey((k) => k + 1);
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  const currentAlert = LIVE_ALERTS[activeIndex];
  const feedItems = [
    LIVE_ALERTS[(activeIndex + 1) % LIVE_ALERTS.length],
    LIVE_ALERTS[(activeIndex + 2) % LIVE_ALERTS.length],
    LIVE_ALERTS[(activeIndex + 3) % LIVE_ALERTS.length],
  ];

  return (
    <div className="flex justify-center">
      <div className="relative w-[300px] sm:w-[320px] rounded-[2.75rem] border-[6px] border-[#261E19] bg-[#0B0908] p-3.5 shadow-[0_30px_80px_-15px_rgba(0,0,0,0.9),0_0_45px_rgba(217,168,91,0.14)]">
        {/* Ambient top glow */}
        <div
          className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 w-48 h-24 rounded-full opacity-35 blur-2xl"
          style={{
            background: 'radial-gradient(circle, rgba(217,168,91,0.6), transparent 70%)',
          }}
        />

        {/* Status Bar + Dynamic Island */}
        <div className="relative z-10 flex items-center justify-between px-3 pt-1 pb-3 text-[10px] font-mono-tech text-zinc-300">
          <span>9:41</span>
          <div className="w-20 h-5 rounded-full bg-black border border-white/10 flex items-center justify-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[8px] text-[#F7DC9C] tracking-wider">LIVE</span>
          </div>
          <div className="flex items-center gap-1">
            <Wifi className="w-3 h-3 text-zinc-300" />
            <span>5G</span>
          </div>
        </div>

        {/* App Header inside Phone */}
        <div className="flex items-center justify-between px-2 pb-3 border-b border-white/[0.07]">
          <div className="flex items-center gap-2">
            <img src="/hackradar-logo.svg" alt="Hackradar" className="w-6 h-6 rounded-md" />
            <div>
              <div className="text-xs font-bold text-white leading-none">Hackradar Alerts</div>
              <div className="text-[9px] font-mono-tech text-[#D9A85B] mt-0.5">
                HOURLY RADAR ACTIVE
              </div>
            </div>
          </div>
          <div className="w-7 h-7 rounded-full bg-[#D9A85B]/15 border border-[#D9A85B]/35 flex items-center justify-center text-[#F7DC9C]">
            <Bell className="w-3.5 h-3.5 animate-bounce" />
          </div>
        </div>

        {/* Incoming Push Notification Card */}
        <div
          key={pulseKey}
          className="mt-3 rounded-2xl border border-[#D9A85B]/50 bg-gradient-to-br from-[#231911] to-[#130E0B] p-3.5 shadow-lg transition-all duration-500"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1 text-[9px] font-mono-tech font-bold text-[#F7DC9C] uppercase tracking-wider">
              <Radio className="w-3 h-3 text-emerald-400 animate-pulse" />
              NEW {currentAlert.category}
            </span>
            <span className="text-[9px] font-mono-tech text-zinc-400">Just now</span>
          </div>

          <div className="text-xs font-bold text-white leading-snug">
            {currentAlert.title}
          </div>
          <div className="text-[10px] text-zinc-400 mt-1">{currentAlert.meta}</div>

          <div className="mt-2.5 flex items-center justify-between">
            <span
              className={`text-[9px] font-mono-tech px-2 py-0.5 rounded-full border ${currentAlert.accent}`}
            >
              {currentAlert.platform}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-mono-tech font-bold text-[#F7DC9C]">
              <Trophy className="w-3 h-3 text-[#D9A85B]" />
              {currentAlert.prize}
            </span>
          </div>
        </div>

        {/* Recent Stream */}
        <div className="mt-3 space-y-2">
          <div className="text-[9px] font-mono-tech uppercase tracking-widest text-zinc-500 px-1">
            Recent Radar Pings
          </div>
          {feedItems.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-zinc-100 truncate">
                  {item.title}
                </div>
                <div className="text-[9px] text-zinc-400 mt-0.5 truncate">
                  {item.platform} • {item.meta}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-[10px] font-mono-tech font-bold text-[#D9A85B]">
                  {item.prize}
                </div>
                <div className="text-[8px] font-mono-tech text-zinc-500">{item.timeAgo}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Home Indicator */}
        <div className="mx-auto mt-4 h-1 w-24 rounded-full bg-white/20" />
      </div>
    </div>
  );
};
