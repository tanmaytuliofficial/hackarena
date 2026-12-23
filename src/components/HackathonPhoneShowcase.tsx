import React, { useEffect, useState } from 'react';
import { Bell, ChevronRight, Clock, Sparkles } from 'lucide-react';

const AI_PROMPTS = [
  'Compare ETHIndia vs SIH',
  'Best AI hackathon this week?',
  'Highest prize-to-team ratio',
];

const SCHEDULE_ITEMS = [
  { label: 'Wishlist Armed', sub: 'ETHIndia • 48h alert set' },
  { label: 'Team Lock', sub: '4 builders confirmed' },
  { label: 'Sprint Schedule', sub: 'MVP freeze • Day 2, 9 AM' },
  { label: 'Final Pitch', sub: 'Demo & Devfolio submit' },
];

const RADAR_PLATFORMS = [
  { name: 'Devfolio', color: 'bg-[#181A1D] text-white' },
  { name: 'Unstop', color: 'bg-[#4285F4] text-white' },
  { name: 'Devpost', color: 'bg-[#2CE574] text-[#0D2616]' },
  { name: 'HackerEarth', color: 'bg-[#9B7BFF] text-white' },
  { name: 'Codeforces', color: 'bg-[#FF6B6B] text-white' },
];

const RADAR_DROPS = [
  { title: 'ETHIndia 2026', src: 'Devfolio • Bengaluru', prize: '$150k+' },
  { title: 'Smart India Hackathon', src: 'Unstop • Pan-India', prize: '₹1,00,000' },
  { title: 'Codegeist 2026', src: 'Devpost • Online', prize: '$100k+' },
  { title: 'AI Agents Buildathon', src: 'HackerEarth • Online', prize: '₹2.5L' },
  { title: 'Round 1142 (Div. 3)', src: 'Codeforces • Rated', prize: 'Live' },
];

export const HackathonPhoneShowcase: React.FC = () => {
  const [scanIdx, setScanIdx] = useState(0);
  const [promptIdx, setPromptIdx] = useState(0);
  const [activeSchedule, setActiveSchedule] = useState(2);

  useEffect(() => {
    const rTimer = setInterval(() => {
      setScanIdx((i) => (i + 1) % RADAR_PLATFORMS.length);
    }, 1150);
    const pTimer = setInterval(() => {
      setPromptIdx((i) => (i + 1) % AI_PROMPTS.length);
    }, 2400);
    const sTimer = setInterval(() => {
      setActiveSchedule((i) => (i + 1) % SCHEDULE_ITEMS.length);
    }, 1700);
    return () => {
      clearInterval(rTimer);
      clearInterval(pTimer);
      clearInterval(sTimer);
    };
  }, []);

  return (
    <section className="bg-[#181A1D] text-white py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-14">
        <h2 className="text-center font-display text-4xl sm:text-5xl font-extrabold tracking-[-0.03em] text-white">
          Core Features
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: White Card — Hourly Multi-Platform Radar */}
          <div className="space-y-4">
            <div className="relative h-[320px] rounded-[32px] bg-white p-5 flex flex-col justify-between overflow-hidden shadow-2xl text-[#111315]">
              {/* Top Live Scanner Header */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-tech font-bold text-[#111315]">
                    <span className="w-2 h-2 rounded-full bg-[#2CE574] animate-ping" />
                    HOURLY RADAR SWEEP
                  </span>
                  <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-full bg-[#F1F3F4] text-[#5F6368]">
                    60m sync
                  </span>
                </div>

                {/* Sweeping Platform Pills */}
                <div className="flex flex-wrap gap-1.5">
                  {RADAR_PLATFORMS.map((p, idx) => {
                    const active = idx === scanIdx;
                    return (
                      <span
                        key={p.name}
                        className={`text-[9px] font-mono-tech font-bold px-2 py-0.5 rounded-full transition-all duration-300 ${
                          active
                            ? `${p.color} scale-105 shadow-sm`
                            : 'bg-[#F1F3F4] text-[#80868B]'
                        }`}
                      >
                        {p.name}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Animated Incoming Hackathon Drops */}
              <div className="space-y-2 my-auto pt-2">
                {[0, 1, 2].map((offset) => {
                  const item = RADAR_DROPS[(scanIdx + offset) % RADAR_DROPS.length];
                  const isNewest = offset === 0;
                  return (
                    <div
                      key={`${item.title}-${offset}`}
                      className={`rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2 transition-all duration-300 ${
                        isNewest
                          ? 'bg-[#181A1D] text-white shadow-md scale-[1.02]'
                          : 'bg-[#F8F9FA] border border-[#E3E5E8] text-[#111315]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          {isNewest && (
                            <span className="text-[8px] font-mono-tech font-bold px-1.5 py-0.5 rounded bg-[#2CE574] text-[#0D2616]">
                              NEW
                            </span>
                          )}
                          <span className="text-xs font-bold truncate">{item.title}</span>
                        </div>
                        <div
                          className={`text-[10px] mt-0.5 ${
                            isNewest ? 'text-zinc-400' : 'text-[#5F6368]'
                          }`}
                        >
                          {item.src}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 text-[10px] font-mono-tech font-bold ${
                          isNewest ? 'text-[#2CE574]' : 'text-[#111315]'
                        }`}
                      >
                        {item.prize}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="px-1">
              <h3 className="text-lg font-display font-bold text-white">
                Hourly Multi-Platform Radar
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1 leading-relaxed">
                India’s first tracker scanning Devfolio, Unstop, Devpost, HackerEarth &amp; Codeforces every 60 minutes.
              </p>
            </div>
          </div>

          {/* Card 2: Pink/Lavender Card — AI Hackathon Compare */}
          <div className="space-y-4">
            <div className="relative h-[320px] rounded-[32px] bg-[#F778BA] p-6 flex items-center justify-center overflow-hidden shadow-2xl">
              {/* Mini Canvas Card */}
              <div className="w-56 rounded-3xl bg-[#F8F9FA] p-4 shadow-xl space-y-3 text-[#111315]">
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-16 rounded-2xl bg-white border border-[#E3E5E8] p-2.5 flex flex-col justify-between">
                    <span className="text-[9px] font-mono-tech text-[#5F6368]">ETHINDIA</span>
                    <span className="text-xs font-bold text-[#137333]">94% Fit</span>
                  </div>
                  <div className="h-16 rounded-2xl bg-white border border-[#E3E5E8] p-2.5 flex flex-col justify-between">
                    <span className="text-[9px] font-mono-tech text-[#5F6368]">SIH 2026</span>
                    <span className="text-xs font-bold text-[#1967D2]">81% Fit</span>
                  </div>
                </div>

                <div className="h-7 rounded-xl bg-white border border-[#E3E5E8] px-2.5 flex items-center gap-1.5 text-[10px] text-[#5F6368]">
                  <Sparkles className="w-3 h-3 text-[#9B7BFF]" />
                  <span>AI Match Engine Ready</span>
                </div>

                {/* Floating Dark Prompt Pill */}
                <div className="relative">
                  <div className="rounded-full bg-[#181A1D] text-white px-3.5 py-2 text-[11px] font-medium shadow-lg text-center truncate">
                    {AI_PROMPTS[promptIdx]}
                  </div>
                  <div className="mt-2 rounded-2xl border border-dashed border-[#4285F4]/50 bg-[#E8F0FE]/60 py-2 flex items-center justify-center">
                    <span className="h-2 w-12 rounded-full bg-[#4285F4]" />
                  </div>
                </div>
              </div>
            </div>

            <div className="px-1">
              <h3 className="text-lg font-display font-bold text-white">
                Compare Hackathons with AI
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1 leading-relaxed">
                Side-by-side AI scoring for prize pools, tech stack fit, and winning odds before you commit.
              </p>
            </div>
          </div>

          {/* Card 3: Coral Card — Wishlist, Reminders & Schedules */}
          <div className="space-y-4">
            <div className="relative h-[320px] rounded-[32px] bg-[#FF6B6B] p-6 flex flex-col justify-between overflow-hidden shadow-2xl">
              <div className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase tracking-wider text-white/85">
                <Clock className="w-3.5 h-3.5" />
                <span>WISHLIST &amp; SCHEDULE</span>
              </div>

              <div className="space-y-2.5 my-auto">
                {SCHEDULE_ITEMS.map((item, idx) => {
                  const isActive = idx === activeSchedule;
                  return (
                    <div
                      key={item.label}
                      className={`rounded-2xl px-4 py-3 flex items-center justify-between transition-all duration-300 ${
                        isActive
                          ? 'bg-white text-[#111315] shadow-lg scale-[1.03]'
                          : 'bg-white/15 text-white/75'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold">{item.label}</div>
                        <div
                          className={`text-[10px] mt-0.5 ${
                            isActive ? 'text-[#5F6368]' : 'text-white/60'
                          }`}
                        >
                          {item.sub}
                        </div>
                      </div>
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center ${
                          isActive ? 'bg-[#F1F3F4] text-[#111315]' : 'text-white/50'
                        }`}
                      >
                        {idx === 0 ? (
                          <Bell className="w-3 h-3" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="px-1">
              <h3 className="text-lg font-display font-bold text-white">
                Wishlist, Reminders &amp; Schedules
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1 leading-relaxed">
                Save hackathons, set deadline alerts, and auto-build 48h sprint schedules for your team.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
