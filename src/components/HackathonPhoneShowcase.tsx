import React, { useEffect, useState } from 'react';
import {
  Bell,
  Bookmark,
  Calendar,
  Check,
  RefreshCw,
  Sparkles,
  Wifi,
} from 'lucide-react';

type ShowcaseTab = 'radar' | 'compare' | 'wishlist' | 'schedule';

const TABS: Array<{
  id: ShowcaseTab;
  label: string;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  pill: string;
}> = [
  {
    id: 'radar',
    label: 'Hourly Radar',
    title: 'India’s First Hourly Hackathon Tracker',
    desc: 'Stop missing hidden hackathons across 10+ platforms. Hackradar scans Devfolio, Unstop, Devpost, HackerEarth & Codeforces every 60 minutes.',
    icon: RefreshCw,
    pill: 'bg-[#E6F4EA] text-[#137333]',
  },
  {
    id: 'compare',
    label: 'AI Compare',
    title: 'Compare Hackathons with AI',
    desc: 'Not sure which hackathon fits your squad? Let AI compare prize pools, acceptance odds, tech stack fit, and travel vs online ROI side by side.',
    icon: Sparkles,
    pill: 'bg-[#E8F0FE] text-[#1967D2]',
  },
  {
    id: 'wishlist',
    label: 'Wishlist & Reminders',
    title: 'Create Wishlists & Add Reminders',
    desc: 'Bookmark top hackathons into your personal wishlist and get smart deadline alerts before registrations close.',
    icon: Bookmark,
    pill: 'bg-[#FEF7E0] text-[#B06000]',
  },
  {
    id: 'schedule',
    label: 'Schedules',
    title: 'Build Hackathon Schedules',
    desc: 'Turn any hackathon into an actionable sprint timeline — team lock, MVP freeze, pitch deck, and final submission.',
    icon: Calendar,
    pill: 'bg-[#F3E8FD] text-[#7627BB]',
  },
];

export const HackathonPhoneShowcase: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('radar');
  const [autoCycle, setAutoCycle] = useState(true);

  useEffect(() => {
    if (!autoCycle) return;
    const order: ShowcaseTab[] = ['radar', 'compare', 'wishlist', 'schedule'];
    const timer = setInterval(() => {
      setActiveTab((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 3600);
    return () => clearInterval(timer);
  }, [autoCycle]);

  const handleSelect = (id: ShowcaseTab) => {
    setAutoCycle(false);
    setActiveTab(id);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Story + Interactive Feature Selector */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <span className="text-[11px] font-mono-tech uppercase tracking-[0.16em] text-[#5F6368]">
              INDIA’S FIRST HACKATHON OS
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-[#111315] mt-2 leading-[1.1]">
              One tracker to find, compare, and win.
            </h2>
            <p className="text-sm sm:text-base text-[#5F6368] mt-3 leading-relaxed">
              Every week hundreds of hackathons go live — most builders never even hear about them. Hackradar brings them to your pocket, hourly.
            </p>
          </div>

          <div className="space-y-2.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelect(tab.id)}
                  className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                    isActive
                      ? 'border-[#111315] bg-white shadow-[0_12px_30px_-14px_rgba(17,19,21,0.14)]'
                      : 'border-[#E3E5E8] bg-[#F8F9FA] hover:bg-white'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${tab.pill}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-display font-bold text-[#111315]">
                        {tab.title}
                      </div>
                      <p className="text-xs text-[#5F6368] mt-1 leading-relaxed">
                        {tab.desc}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Tactile Google Labs Light iPhone Mockup */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-[310px] sm:w-[335px] rounded-[46px] border-[8px] border-[#181A1D] bg-[#F8F9FA] p-4 shadow-[0_30px_70px_-20px_rgba(17,19,21,0.28)]">
            {/* Status Bar + Dynamic Island */}
            <div className="flex items-center justify-between px-2 pb-3 text-[10px] font-mono-tech text-[#111315]">
              <span>9:41</span>
              <div className="w-24 h-5 rounded-full bg-[#181A1D] flex items-center justify-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2CE574] animate-pulse" />
                <span className="text-[8px] text-white tracking-wider">HACKRADAR</span>
              </div>
              <div className="flex items-center gap-1">
                <Wifi className="w-3 h-3" />
                <span>5G</span>
              </div>
            </div>

            {/* Inner Phone Screen */}
            <div className="rounded-[28px] bg-white border border-[#E3E5E8] p-4 min-h-[400px] flex flex-col justify-between">
              {activeTab === 'radar' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-display font-bold text-[#111315]">
                      Hourly Feed
                    </span>
                    <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-full bg-[#E6F4EA] text-[#137333]">
                      Synced 2m ago
                    </span>
                  </div>

                  {[
                    {
                      name: 'ETHIndia 2026',
                      src: 'Devfolio • Bengaluru',
                      prize: '$150,000+',
                      tag: 'New',
                    },
                    {
                      name: 'Smart India Hackathon',
                      src: 'Unstop • Pan-India',
                      prize: '₹1,00,000',
                      tag: 'India First',
                    },
                    {
                      name: 'AI Agents Buildathon',
                      src: 'HackerEarth • Online',
                      prize: '₹2,50,000',
                      tag: 'Live',
                    },
                    {
                      name: 'Codegeist 2026',
                      src: 'Devpost • Global',
                      prize: '$100,000+',
                      tag: 'Open',
                    },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="rounded-2xl border border-[#F1F3F4] bg-[#F8F9FA] p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#111315] truncate">
                          {item.name}
                        </div>
                        <div className="text-[10px] text-[#5F6368] mt-0.5">{item.src}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[11px] font-mono-tech font-bold text-[#111315]">
                          {item.prize}
                        </div>
                        <div className="text-[9px] font-mono-tech text-[#137333]">{item.tag}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'compare' && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-display font-bold text-[#111315] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#1A73E8]" />
                      AI Comparison
                    </span>
                    <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-full bg-[#E8F0FE] text-[#1967D2]">
                      94% Match
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-2xl border border-[#1A73E8]/35 bg-[#E8F0FE]/40 p-3 space-y-1.5">
                      <div className="text-[11px] font-bold text-[#111315]">ETHIndia</div>
                      <div className="text-[10px] text-[#5F6368]">Prize: $150k+</div>
                      <div className="text-[10px] text-[#5F6368]">Mode: In-Person</div>
                      <div className="text-[10px] font-semibold text-[#1967D2]">
                        Best for: Web3 + AI
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[#E3E5E8] bg-[#F8F9FA] p-3 space-y-1.5">
                      <div className="text-[11px] font-bold text-[#111315]">SIH 2026</div>
                      <div className="text-[10px] text-[#5F6368]">Prize: ₹1L / PS</div>
                      <div className="text-[10px] text-[#5F6368]">Mode: Hybrid</div>
                      <div className="text-[10px] font-semibold text-[#137333]">
                        Best for: Govt/IoT
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#E3E5E8] bg-[#F8F9FA] p-3 text-[11px] text-[#3C4043] leading-relaxed">
                    <span className="font-bold text-[#111315]">AI Verdict:</span> Pick{' '}
                    <span className="font-semibold text-[#1967D2]">ETHIndia</span> if your squad
                    already has a working prototype; pick{' '}
                    <span className="font-semibold text-[#137333]">SIH</span> for college team
                    impact.
                  </div>
                </div>
              )}

              {activeTab === 'wishlist' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-display font-bold text-[#111315]">
                      My Wishlist &amp; Alerts
                    </span>
                    <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-full bg-[#FEF7E0] text-[#B06000]">
                      3 Saved
                    </span>
                  </div>

                  {[
                    {
                      title: 'FOSS Hack India',
                      reminder: 'Reminder: 48h before deadline',
                      active: true,
                    },
                    {
                      title: 'ETHIndia 2026',
                      reminder: 'Reminder: Team lock tomorrow',
                      active: true,
                    },
                    {
                      title: 'Codeforces Round 1142',
                      reminder: 'Reminder: 15m before start',
                      active: true,
                    },
                  ].map((w) => (
                    <div
                      key={w.title}
                      className="rounded-2xl border border-[#E3E5E8] bg-[#F8F9FA] p-3 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#111315]">{w.title}</div>
                        <div className="text-[10px] text-[#B06000] mt-0.5 flex items-center gap-1">
                          <Bell className="w-3 h-3" />
                          {w.reminder}
                        </div>
                      </div>
                      <span className="w-6 h-6 rounded-full bg-[#2CE574] text-[#0D2616] flex items-center justify-center">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'schedule' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-display font-bold text-[#111315]">
                      Sprint Schedule
                    </span>
                    <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-full bg-[#F3E8FD] text-[#7627BB]">
                      ETHIndia
                    </span>
                  </div>

                  {[
                    { time: 'Day 1 • 10:00 AM', task: 'Lock problem statement & repo', done: true },
                    { time: 'Day 1 • 08:00 PM', task: 'Core API & AI agent working', done: true },
                    { time: 'Day 2 • 09:00 AM', task: 'UI polish & live deployment', done: false },
                    { time: 'Day 2 • 02:00 PM', task: 'Record 2-min demo & submit', done: false },
                  ].map((step) => (
                    <div
                      key={step.task}
                      className="rounded-2xl border border-[#E3E5E8] bg-[#F8F9FA] p-2.5 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="text-[9px] font-mono-tech text-[#7627BB]">
                          {step.time}
                        </div>
                        <div className="text-xs font-semibold text-[#111315] mt-0.5">
                          {step.task}
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                          step.done
                            ? 'bg-[#2CE574] text-[#0D2616]'
                            : 'border border-[#DADCE0] bg-white text-transparent'
                        }`}
                      >
                        ✓
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Bottom Pill Nav inside Phone */}
              <div className="pt-3 mt-3 border-t border-[#F1F3F4] grid grid-cols-4 gap-1">
                {TABS.map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSelect(t.id)}
                      className={`py-1.5 rounded-xl flex flex-col items-center gap-0.5 text-[9px] font-medium cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#111315] text-white'
                          : 'text-[#80868B] hover:text-[#111315]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="truncate max-w-full px-1">{t.label.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Home Indicator */}
            <div className="mx-auto mt-3 h-1 w-24 rounded-full bg-[#181A1D]/20" />
          </div>
        </div>
      </div>
    </section>
  );
};
