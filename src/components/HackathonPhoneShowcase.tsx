import React, { useEffect, useState } from 'react';
import {
  Bell,
  Bookmark,
  Calendar,
  Check,
  RefreshCw,
  Sparkles,
  Wifi,
  Zap,
} from 'lucide-react';

type ShowcaseTab = 'radar' | 'compare' | 'wishlist' | 'schedule';

const MODES: Array<{
  id: ShowcaseTab;
  label: string;
  headline: string;
  desc: string;
  metric: string;
  accentBg: string;
  accentText: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'radar',
    label: 'Hourly Radar',
    headline: 'India’s first hourly hackathon radar.',
    desc: 'Every hour Hackradar sweeps Devfolio, Unstop, Devpost, HackerEarth & Codeforces so hidden hackathons land in your feed first.',
    metric: 'Auto-refreshes every 60 mins',
    accentBg: 'bg-[#2CE574]',
    accentText: 'text-[#0D2616]',
    icon: RefreshCw,
  },
  {
    id: 'compare',
    label: 'AI Compare',
    headline: 'Compare hackathons with AI.',
    desc: 'Stuck between two hackathons? Compare prize pool, team fit, winning odds, and travel vs online ROI side by side in seconds.',
    metric: '94% squad-fit accuracy',
    accentBg: 'bg-[#9B7BFF]',
    accentText: 'text-white',
    icon: Sparkles,
  },
  {
    id: 'wishlist',
    label: 'Wishlist & Alerts',
    headline: 'Bookmark & arm smart reminders.',
    desc: 'Tap to save hackathons into your personal wishlist and get pinged before team lock or submission deadlines.',
    metric: 'Zero missed deadlines',
    accentBg: 'bg-[#FBBF24]',
    accentText: 'text-[#1A1205]',
    icon: Bookmark,
  },
  {
    id: 'schedule',
    label: 'Sprint Schedule',
    headline: 'Turn any hackathon into a 48h plan.',
    desc: 'Auto-generate a milestone checklist from problem lock to MVP freeze and final pitch submission.',
    metric: 'Built-in 48h sprint tracker',
    accentBg: 'bg-[#FF5A6E]',
    accentText: 'text-white',
    icon: Calendar,
  },
];

export const HackathonPhoneShowcase: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('radar');
  const [autoCycle, setAutoCycle] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [comparePair, setComparePair] = useState<0 | 1>(0);
  const [savedIds, setSavedIds] = useState<string[]>(['foss', 'ethindia']);
  const [doneSteps, setDoneSteps] = useState<number[]>([0, 1]);

  useEffect(() => {
    if (!autoCycle) return;
    const order: ShowcaseTab[] = ['radar', 'compare', 'wishlist', 'schedule'];
    const timer = setInterval(() => {
      setActiveTab((prev) => order[(order.indexOf(prev) + 1) % order.length]);
    }, 4500);
    return () => clearInterval(timer);
  }, [autoCycle]);

  const selectTab = (tab: ShowcaseTab) => {
    setAutoCycle(false);
    setActiveTab(tab);
  };

  const triggerScan = () => {
    setAutoCycle(false);
    setScanning(true);
    setTimeout(() => setScanning(false), 900);
  };

  const toggleSave = (id: string) => {
    setAutoCycle(false);
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleStep = (idx: number) => {
    setAutoCycle(false);
    setDoneSteps((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  const currentMode = MODES.find((m) => m.id === activeTab)!;
  const readiness = Math.round((doneSteps.length / 4) * 100);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div
        className="relative rounded-[36px] bg-[#111315] text-white p-6 sm:p-12 overflow-hidden border border-black/10 shadow-[0_32px_80px_-24px_rgba(17,19,21,0.35)]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        {/* Subtle playful corner color accents */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#2CE574]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#9B7BFF]/15 blur-3xl" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Interactive Controls + Copy */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.08] border border-white/10 text-[11px] font-mono-tech text-[#2CE574]">
              <Zap className="w-3.5 h-3.5" />
              <span>INTERACTIVE DEMO • TAP INSIDE THE PHONE</span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-[1.06]">
              Your unfair{' '}
              <span className="text-[#2CE574]">hackathon</span>{' '}
              advantage.
            </h2>

            {/* Playful Mode Pills */}
            <div className="flex flex-wrap gap-2">
              {MODES.map((m) => {
                const Icon = m.icon;
                const active = m.id === activeTab;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => selectTab(m.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? `${m.accentBg} ${m.accentText} scale-[1.03] shadow-lg`
                        : 'bg-white/[0.07] text-zinc-300 hover:bg-white/[0.14] hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Mode Story Card */}
            <div className="rounded-3xl border border-white/10 bg-white/[0.05] backdrop-blur-sm p-6 space-y-3">
              <h3 className="text-xl font-display font-bold text-white">
                {currentMode.headline}
              </h3>
              <p className="text-sm text-zinc-300 leading-relaxed">
                {currentMode.desc}
              </p>
              <div className="pt-2 flex items-center gap-2 text-xs font-mono-tech text-[#2CE574]">
                <span className="w-2 h-2 rounded-full bg-[#2CE574] animate-pulse" />
                <span>{currentMode.metric}</span>
              </div>
            </div>
          </div>

          {/* Right Playable Phone */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="w-[315px] sm:w-[340px] rounded-[48px] border-[8px] border-[#272A2E] bg-[#0B0C0E] p-3.5 shadow-[0_32px_70px_-15px_rgba(0,0,0,0.8)]">
              {/* Status Bar */}
              <div className="flex items-center justify-between px-3 pb-3 text-[10px] font-mono-tech text-zinc-300">
                <span>9:41</span>
                <div className="w-24 h-5 rounded-full bg-black border border-white/10 flex items-center justify-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2CE574] animate-pulse" />
                  <span className="text-[8px] text-white tracking-wider">HACKRADAR</span>
                </div>
                <div className="flex items-center gap-1">
                  <Wifi className="w-3 h-3" />
                  <span>5G</span>
                </div>
              </div>

              {/* Screen */}
              <div className="rounded-[30px] bg-white text-[#111315] p-4 min-h-[410px] flex flex-col justify-between">
                {activeTab === 'radar' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-display font-bold">Hourly Radar</span>
                      <button
                        type="button"
                        onClick={triggerScan}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#111315] text-white text-[10px] font-semibold cursor-pointer hover:bg-[#2CE574] hover:text-[#0D2616] transition-colors"
                      >
                        <RefreshCw className={`w-3 h-3 ${scanning ? 'animate-spin' : ''}`} />
                        <span>{scanning ? 'Scanning...' : 'Scan Now'}</span>
                      </button>
                    </div>

                    {[
                      { name: 'ETHIndia 2026', src: 'Devfolio • Bengaluru', prize: '$150,000+', pill: 'bg-[#E8F0FE] text-[#1967D2]' },
                      { name: 'Smart India Hackathon', src: 'Unstop • Pan-India', prize: '₹1,00,000', pill: 'bg-[#FEF7E0] text-[#B06000]' },
                      { name: 'AI Agents Buildathon', src: 'HackerEarth • Online', prize: '₹2,50,000', pill: 'bg-[#E6F4EA] text-[#137333]' },
                      { name: 'Codegeist 2026', src: 'Devpost • Global', prize: '$100,000+', pill: 'bg-[#F3E8FD] text-[#7627BB]' },
                    ].map((item) => (
                      <div
                        key={item.name}
                        className="rounded-2xl border border-[#F1F3F4] bg-[#F8F9FA] p-3 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{item.name}</div>
                          <div className="text-[10px] text-[#5F6368] mt-0.5">{item.src}</div>
                        </div>
                        <span className={`shrink-0 text-[10px] font-mono-tech font-bold px-2 py-0.5 rounded-full ${item.pill}`}>
                          {item.prize}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'compare' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-display font-bold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#9B7BFF]" />
                        AI VS Matchup
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAutoCycle(false);
                          setComparePair((p) => (p === 0 ? 1 : 0));
                        }}
                        className="text-[10px] font-mono-tech px-2.5 py-1 rounded-full bg-[#EDE9FE] text-[#5B21B6] font-semibold cursor-pointer"
                      >
                        Swap Pair ↻
                      </button>
                    </div>

                    {comparePair === 0 ? (
                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-2xl border-2 border-[#9B7BFF] bg-[#F5F3FF] p-3 space-y-2">
                          <div className="text-[10px] font-mono-tech font-bold text-[#5B21B6]">
                            AI PICK • 94%
                          </div>
                          <div className="text-xs font-bold">ETHIndia</div>
                          <div className="h-1.5 rounded-full bg-[#DDD6FE] overflow-hidden">
                            <div className="h-full w-[94%] bg-[#7C3AED] rounded-full" />
                          </div>
                          <div className="text-[10px] text-[#5F6368]">$150k+ • Bengaluru</div>
                        </div>
                        <div className="rounded-2xl border border-[#E3E5E8] bg-[#F8F9FA] p-3 space-y-2">
                          <div className="text-[10px] font-mono-tech font-bold text-[#5F6368]">
                            MATCH • 79%
                          </div>
                          <div className="text-xs font-bold">SIH 2026</div>
                          <div className="h-1.5 rounded-full bg-[#E5E7EB] overflow-hidden">
                            <div className="h-full w-[79%] bg-[#111315] rounded-full" />
                          </div>
                          <div className="text-[10px] text-[#5F6368]">₹1L • Pan-India</div>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-2xl border-2 border-[#2CE574] bg-[#ECFDF5] p-3 space-y-2">
                          <div className="text-[10px] font-mono-tech font-bold text-[#065F46]">
                            AI PICK • 91%
                          </div>
                          <div className="text-xs font-bold">Codegeist</div>
                          <div className="h-1.5 rounded-full bg-[#A7F3D0] overflow-hidden">
                            <div className="h-full w-[91%] bg-[#059669] rounded-full" />
                          </div>
                          <div className="text-[10px] text-[#5F6368]">$100k+ • Online</div>
                        </div>
                        <div className="rounded-2xl border border-[#E3E5E8] bg-[#F8F9FA] p-3 space-y-2">
                          <div className="text-[10px] font-mono-tech font-bold text-[#5F6368]">
                            MATCH • 76%
                          </div>
                          <div className="text-xs font-bold">HackMIT</div>
                          <div className="h-1.5 rounded-full bg-[#E5E7EB] overflow-hidden">
                            <div className="h-full w-[76%] bg-[#111315] rounded-full" />
                          </div>
                          <div className="text-[10px] text-[#5F6368]">$50k+ • Global</div>
                        </div>
                      </div>
                    )}

                    <div className="rounded-2xl bg-[#111315] text-white p-3 text-[11px] leading-relaxed">
                      <span className="text-[#2CE574] font-bold">AI Insight:</span> Higher
                      prize-to-team ratio for your AI + Full-Stack squad this weekend.
                    </div>
                  </div>
                )}

                {activeTab === 'wishlist' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-display font-bold">Wishlist &amp; Alerts</span>
                      <span className="text-[10px] font-mono-tech px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#92400E] font-bold">
                        {savedIds.length} Armed
                      </span>
                    </div>

                    {[
                      { id: 'foss', title: 'FOSS Hack India', meta: 'Alert: 48h before close' },
                      { id: 'ethindia', title: 'ETHIndia 2026', meta: 'Alert: Team lock tomorrow' },
                      { id: 'cf', title: 'Codeforces Div. 3', meta: 'Alert: 15m before start' },
                    ].map((w) => {
                      const isSaved = savedIds.includes(w.id);
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => toggleSave(w.id)}
                          className={`w-full text-left rounded-2xl border p-3 flex items-center justify-between gap-2 transition-all cursor-pointer ${
                            isSaved
                              ? 'border-[#FBBF24] bg-[#FFFBEB]'
                              : 'border-[#E3E5E8] bg-[#F8F9FA] opacity-65'
                          }`}
                        >
                          <div>
                            <div className="text-xs font-bold">{w.title}</div>
                            <div className="text-[10px] text-[#92400E] mt-0.5 flex items-center gap-1">
                              <Bell className="w-3 h-3" />
                              {isSaved ? w.meta : 'Tap to arm reminder'}
                            </div>
                          </div>
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
                              isSaved
                                ? 'bg-[#FBBF24] text-[#1A1205]'
                                : 'bg-[#E5E7EB] text-[#5F6368]'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {activeTab === 'schedule' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-display font-bold">48h Sprint Plan</span>
                      <span className="text-[10px] font-mono-tech px-2.5 py-0.5 rounded-full bg-[#FCE7F3] text-[#9D174D] font-bold">
                        {readiness}% Ready
                      </span>
                    </div>

                    <div className="h-1.5 rounded-full bg-[#F1F3F4] overflow-hidden">
                      <div
                        className="h-full bg-[#FF5A6E] rounded-full transition-all duration-300"
                        style={{ width: `${readiness}%` }}
                      />
                    </div>

                    {[
                      { time: 'Day 1 • 10 AM', task: 'Lock problem & GitHub repo' },
                      { time: 'Day 1 • 08 PM', task: 'Working API + AI core' },
                      { time: 'Day 2 • 09 AM', task: 'UI polish & deploy live' },
                      { time: 'Day 2 • 02 PM', task: 'Record 2-min pitch & submit' },
                    ].map((step, idx) => {
                      const done = doneSteps.includes(idx);
                      return (
                        <button
                          key={step.task}
                          type="button"
                          onClick={() => toggleStep(idx)}
                          className="w-full text-left rounded-2xl border border-[#E3E5E8] bg-[#F8F9FA] hover:bg-[#F1F3F4] p-2.5 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                        >
                          <div>
                            <div className="text-[9px] font-mono-tech text-[#FF5A6E] font-bold">
                              {step.time}
                            </div>
                            <div
                              className={`text-xs font-semibold mt-0.5 ${
                                done ? 'line-through text-[#80868B]' : 'text-[#111315]'
                              }`}
                            >
                              {step.task}
                            </div>
                          </div>
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              done
                                ? 'bg-[#2CE574] text-[#0D2616]'
                                : 'border border-[#DADCE0] bg-white text-transparent'
                            }`}
                          >
                            ✓
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Bottom Phone Tab Bar */}
                <div className="pt-3 mt-3 border-t border-[#F1F3F4] grid grid-cols-4 gap-1">
                  {MODES.map((m) => {
                    const Icon = m.icon;
                    const active = activeTab === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => selectTab(m.id)}
                        className={`py-1.5 rounded-xl flex flex-col items-center gap-0.5 text-[9px] font-semibold cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#111315] text-white'
                            : 'text-[#80868B] hover:text-[#111315]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span className="truncate max-w-full px-1">{m.label.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mx-auto mt-3 h-1 w-24 rounded-full bg-white/20" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
