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

export const HackathonPhoneShowcase: React.FC = () => {
  const [promptIdx, setPromptIdx] = useState(0);
  const [activeSchedule, setActiveSchedule] = useState(2);

  useEffect(() => {
    const pTimer = setInterval(() => {
      setPromptIdx((i) => (i + 1) % AI_PROMPTS.length);
    }, 2400);
    const sTimer = setInterval(() => {
      setActiveSchedule((i) => (i + 1) % SCHEDULE_ITEMS.length);
    }, 1700);
    return () => {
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
            <div className="relative h-[320px] rounded-[32px] bg-white p-6 flex flex-col justify-center gap-4 overflow-hidden shadow-2xl">
              {/* Background feed skeleton rows */}
              <div className="rounded-2xl bg-[#F1F3F4] p-4 space-y-2">
                <div className="h-2.5 w-24 rounded-full bg-[#DADCE0]" />
                <div className="h-2 w-40 rounded-full bg-[#E8EAED]" />
              </div>
              <div className="rounded-2xl bg-[#F1F3F4] p-4 space-y-2">
                <div className="h-2.5 w-28 rounded-full bg-[#DADCE0]" />
                <div className="h-2 w-36 rounded-full bg-[#E8EAED]" />
              </div>
              <div className="rounded-2xl bg-[#F1F3F4] p-4 space-y-2">
                <div className="h-2.5 w-20 rounded-full bg-[#DADCE0]" />
                <div className="h-2 w-44 rounded-full bg-[#E8EAED]" />
              </div>

              {/* Floating Animated Cursor Tags */}
              <div className="animate-cursor-1 absolute top-16 left-10 flex items-start gap-1">
                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 -mt-1" aria-hidden="true">
                  <path d="M2 1 L14 7 L8 9 L6 15 Z" fill="#181A1D" />
                </svg>
                <span className="rounded-full bg-[#2CE574] text-[#0D2616] px-3 py-1 text-[11px] font-bold shadow-md">
                  Devfolio: ETHIndia live!
                </span>
              </div>

              <div className="animate-cursor-2 absolute top-36 right-6 flex items-start gap-1">
                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 -mt-1" aria-hidden="true">
                  <path d="M2 1 L14 7 L8 9 L6 15 Z" fill="#181A1D" />
                </svg>
                <span className="rounded-full bg-[#4285F4] text-white px-3 py-1 text-[11px] font-bold shadow-md">
                  Unstop: SIH 2026 open
                </span>
              </div>

              <div className="animate-cursor-3 absolute bottom-12 left-12 flex items-start gap-1">
                <svg viewBox="0 0 16 16" className="w-3.5 h-3.5 -mt-1" aria-hidden="true">
                  <path d="M2 1 L14 7 L8 9 L6 15 Z" fill="#181A1D" />
                </svg>
                <span className="rounded-full bg-[#FF6B6B] text-white px-3 py-1 text-[11px] font-bold shadow-md">
                  Devpost: +$100k added
                </span>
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
