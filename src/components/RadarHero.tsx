import React from 'react';
import { Plus, Radio, RefreshCw, Upload, Volume2, VolumeX } from 'lucide-react';

interface RadarHeroProps {
  signalOn: boolean;
  onToggleSignal: () => void;
  refreshing: boolean;
  onRefresh: () => void;
  onOpenCsv: () => void;
  onOpenAdd: () => void;
  countdownLabel: string;
  totalEvents: number;
}

export const RadarHero: React.FC<RadarHeroProps> = ({
  signalOn,
  onToggleSignal,
  refreshing,
  onRefresh,
  onOpenCsv,
  onOpenAdd,
  countdownLabel,
  totalEvents,
}) => {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-amber-500/20 bg-gradient-to-br from-[#2B0808] via-[#170607] to-[#0B0708] shadow-2xl">
      {/* Concentric Radar Rings */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute right-[-8%] top-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full border border-amber-500/15" />
        <div className="absolute right-[2%] top-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full border border-amber-500/20" />
        <div className="absolute right-[10%] top-1/2 -translate-y-1/2 w-[240px] h-[240px] rounded-full border border-red-500/25 animate-radar-pulse" />
        <div
          className="absolute right-[6%] top-1/2 -translate-y-1/2 w-[320px] h-[320px] rounded-full opacity-30 blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(245,158,11,0.45) 0%, rgba(220,38,38,0.2) 55%, transparent 75%)',
          }}
        />
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-10 items-center">
        {/* Left Copy + Controls */}
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-mono-tech uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            <span>LIVE RADAR • {totalEvents} EVENTS TRACKED • NEXT AUTO-REFRESH {countdownLabel}</span>
          </div>

          <div>
            <h1 className="font-display text-6xl sm:text-7xl lg:text-8xl leading-[0.88] tracking-tight text-amber-400 drop-shadow-[0_6px_24px_rgba(245,158,11,0.22)]">
              HACK
              <br />
              RADAR
              <span className="text-base sm:text-lg align-top ml-1.5 text-amber-500/80 font-mono-tech">
                TM
              </span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-amber-50/85 max-w-xl leading-relaxed">
              <span className="text-[#D9A85B] font-semibold">Find Your Next Big opportunity with Hackradar</span> — India first, auto-refreshed every hour across Devpost, Unstop, Devfolio, HackerEarth, Codeforces &amp; community events.
            </p>
          </div>

          {/* Action Buttons matching screenshot */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onToggleSignal}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                signalOn
                  ? 'bg-amber-400 text-[#1A0808] border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.35)]'
                  : 'bg-amber-500/15 text-amber-200 border-amber-500/30 hover:bg-amber-500/25'
              }`}
            >
              {signalOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>Signal {signalOn ? 'ON' : ''}</span>
            </button>

            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-[#1A0808] text-xs font-bold hover:bg-amber-400 transition-all cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Scanning...' : 'Refresh radar'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-semibold transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4 text-amber-300" />
              <span>Upload CSV</span>
            </button>

            <button
              type="button"
              onClick={onOpenAdd}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1A0808] text-xs font-bold transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New hackathon</span>
            </button>
          </div>
        </div>

        {/* Right Illustrated Radar Dish */}
        <div className="lg:col-span-5 flex items-center justify-center relative">
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
            {/* Rotating sweep beam */}
            <div className="absolute inset-2 rounded-full animate-radar-sweep pointer-events-none">
              <div
                className="w-full h-full rounded-full"
                style={{
                  background:
                    'conic-gradient(from 0deg, rgba(251,191,36,0.28) 0deg, rgba(251,191,36,0.0) 65deg, transparent 360deg)',
                }}
              />
            </div>

            {/* Dish Logo */}
            <img
              src="/hackradar-logo.svg"
              alt="Hackradar"
              className="w-48 h-48 sm:w-56 sm:h-56 relative z-10 rounded-[2.5rem] drop-shadow-[0_16px_40px_rgba(0,0,0,0.75)]"
            />

            {/* Floating badge */}
            <div className="absolute -bottom-1 right-0 rotate-[-3deg] rounded-xl border border-amber-400/50 bg-[#1B0909]/95 px-3.5 py-2 shadow-xl">
              <div className="flex items-center gap-1.5 text-[10px] font-mono-tech font-bold text-[#F7DC9C] uppercase tracking-wider">
                <Radio className="w-3.5 h-3.5 text-red-400" />
                <span>FIND YOUR NEXT BIG OPPORTUNITY</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Ticker */}
      <div className="bg-amber-400 text-[#1A0808] px-4 py-2 text-[11px] font-mono-tech font-bold uppercase tracking-widest flex items-center justify-between gap-4 overflow-x-auto whitespace-nowrap">
        <span>✦ INDIA FIRST</span>
        <span>✦ AUTO-REFRESHED EVERY HOUR</span>
        <span>✦ HACKATHONS • COMPETITIONS • TECH EVENTS</span>
        <span>✦ DISCOVER THE NEXT BIG THING</span>
      </div>
    </section>
  );
};
