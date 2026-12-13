import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Filter,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { BANNER_ADS } from '@/data/ads';
import { GoogleAdSlot } from '@/components/GoogleAdSlot';
import { HackRadarLogo } from '@/components/HackRadarLogo';
import { HackLabMark } from '@/components/HackLabMark';
import { RadarPhoneMockup } from '@/components/RadarPhoneMockup';
import { Footer } from '@/components/Footer';

const PLATFORMS = [
  'Devpost',
  'Unstop',
  'Devfolio',
  'HackerEarth',
  'Codeforces',
  'MLH',
  'Community',
];

const FEATURE_CARDS = [
  {
    num: '01/03',
    tag: 'HOURLY RADAR',
    icon: RefreshCw,
    title: 'Auto-refreshed every 60 minutes.',
    body: 'Aggregates live hackathons, coding competitions, and tech events across major platforms without stale links.',
    metricLabel: 'CADENCE',
    metric: '1-Hour Sync',
  },
  {
    num: '02/03',
    tag: 'SMART FILTERS',
    icon: Filter,
    title: 'Search & slice every platform at once.',
    body: 'Filter by India First, Online/In-Person/Hybrid, theme (AI, Web3, FinTech, Cloud), prize pool, or deadline.',
    metricLabel: 'COVERAGE',
    metric: '7+ Sources',
  },
  {
    num: '03/03',
    tag: 'SQUAD TRACKER',
    icon: Bookmark,
    title: 'Track, import CSV & export to calendar.',
    body: 'Mark events as Interested, Registered, Building, or Submitted, upload custom CSVs, and download .ics invites.',
    metricLabel: 'IDENTITY',
    metric: 'HackLab SSO',
  },
];

export const LandingPage: React.FC = () => {
  const { user, signInWithHackLab } = useAuth();
  const navigate = useNavigate();
  const [activeCard, setActiveCard] = useState(0);

  return (
    <div className="min-h-screen bg-[#090708] text-[#F5F7F8] flex flex-col relative overflow-x-hidden">
      {/* Ambient crimson-amber glow */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full opacity-25 blur-[140px]"
        style={{
          background:
            'radial-gradient(circle, rgba(245,158,11,0.45) 0%, rgba(220,38,38,0.2) 55%, transparent 75%)',
        }}
      />

      {/* Top Nav */}
      <header className="relative z-10 border-b border-white/[0.07] bg-[#090708]/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <HackRadarLogo />

          <div className="flex items-center gap-2.5">
            {user ? (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1A0808] text-xs font-bold transition-all cursor-pointer"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1A0808] text-xs font-bold transition-all"
                >
                  <span>Launch Radar</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Hero */}
      <main className="relative z-10 flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-16 space-y-16">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.05]">
              Find Your Next Big{' '}
              <span className="text-[#D9A85B]">opportunity with Hackradar.</span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-400 max-w-xl leading-relaxed">
              Stop checking 10 tabs. HackRadar scans Devpost, Unstop, Devfolio, HackerEarth, Codeforces, MLH &amp; tech communities every hour — categorized, searchable, and synced with your HackLab account.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate(user ? '/dashboard' : '/auth')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1A0808] text-sm font-bold shadow-[0_0_28px_rgba(251,191,36,0.25)] transition-all cursor-pointer"
              >
                <span>{user ? 'Go to Dashboard' : 'Get Started Free'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {!user && (
                <button
                  type="button"
                  onClick={signInWithHackLab}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-white text-sm font-semibold transition-all cursor-pointer"
                >
                  <HackLabMark className="w-4 h-4 shrink-0" />
                  <span>Continue with HackLab</span>
                </button>
              )}
            </div>

            {/* Platform Pills */}
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono-tech text-zinc-500 uppercase mr-1">
                Scanning:
              </span>
              {PLATFORMS.map((p) => (
                <span
                  key={p}
                  className="text-[11px] font-mono-tech px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-zinc-300"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>

          {/* Right Live Hackathon Notification Phone Mockup */}
          <div className="lg:col-span-5">
            <RadarPhoneMockup />
          </div>
        </section>

        {/* 3-Card Overlapping Spotlight Carousel (Settlr-style) */}
        <section className="pt-4">
          <div className="relative mx-auto max-w-4xl h-[340px] flex items-center justify-center">
            {FEATURE_CARDS.map((card, idx) => {
              const offset =
                (idx - activeCard + FEATURE_CARDS.length) % FEATURE_CARDS.length;
              const isCenter = offset === 0;
              const isRight = offset === 1;
              const Icon = card.icon;

              const positionClass = isCenter
                ? 'translate-x-0 scale-100 opacity-100 z-20 bg-[#14100D] border-[#D9A85B]/45 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.95),0_0_38px_rgba(217,168,91,0.14)]'
                : isRight
                  ? 'translate-x-[38%] sm:translate-x-[52%] scale-90 opacity-30 z-10 bg-[#0E0B09] border-white/[0.06] hover:opacity-55'
                  : '-translate-x-[38%] sm:-translate-x-[52%] scale-90 opacity-30 z-10 bg-[#0E0B09] border-white/[0.06] hover:opacity-55';

              return (
                <button
                  key={card.num}
                  type="button"
                  onClick={() => setActiveCard(idx)}
                  className={`absolute w-[88%] sm:w-[400px] text-left rounded-3xl p-7 transition-all duration-500 ease-out cursor-pointer border ${positionClass}`}
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className="h-10 w-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-[#D9A85B]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono-tech font-semibold tracking-wider uppercase border border-white/[0.1] bg-white/[0.03] text-zinc-400">
                      {card.tag}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold tracking-tight leading-snug text-white">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-xs text-zinc-400 leading-relaxed">
                    {card.body}
                  </p>

                  <div className="mt-8 pt-4 border-t border-white/[0.06] flex items-end justify-between">
                    <div>
                      <div className="text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
                        {card.metricLabel}
                      </div>
                      <div className="text-base font-bold font-mono-tech text-[#F7DC9C] mt-0.5">
                        {card.metric}
                      </div>
                    </div>
                    <span className="text-xs font-mono-tech text-zinc-500">
                      {card.num}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Carousel Controls */}
          <div className="mt-5 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() =>
                setActiveCard(
                  (c) => (c - 1 + FEATURE_CARDS.length) % FEATURE_CARDS.length
                )
              }
              aria-label="Previous card"
              className="h-9 w-9 rounded-full border border-white/[0.1] bg-[#14100D] flex items-center justify-center text-zinc-400 hover:text-white hover:border-[#D9A85B]/40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-mono-tech text-zinc-400">
              0{activeCard + 1} / 0{FEATURE_CARDS.length}
            </span>
            <button
              type="button"
              onClick={() => setActiveCard((c) => (c + 1) % FEATURE_CARDS.length)}
              aria-label="Next card"
              className="h-9 w-9 rounded-full border border-white/[0.1] bg-[#14100D] flex items-center justify-center text-zinc-400 hover:text-white hover:border-[#D9A85B]/40 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Sponsored / Google AdSense Slot below the cards */}
        <section>
          <GoogleAdSlot variant="banner" fallbackAd={BANNER_ADS[0]} />
        </section>
      </main>

      <Footer />
    </div>
  );
};
