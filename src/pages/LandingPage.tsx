import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Filter,
  Globe,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { BANNER_ADS } from '@/data/ads';
import { AdBanner } from '@/components/AdSlot';
import { HackRadarLogo } from '@/components/HackRadarLogo';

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
    metric: '1-Hour Sync',
  },
  {
    num: '02/03',
    tag: 'SMART FILTERS',
    icon: Filter,
    title: 'Search & slice every platform at once.',
    body: 'Filter by India First, Online/In-Person/Hybrid, theme (AI, Web3, FinTech, Cloud), prize pool, or deadline.',
    metric: '7+ Sources',
  },
  {
    num: '03/03',
    tag: 'SQUAD TRACKER',
    icon: Bookmark,
    title: 'Track, import CSV & export to calendar.',
    body: 'Mark events as Interested, Registered, Building, or Submitted, upload custom CSVs, and download .ics invites.',
    metric: 'HackLab SSO',
  },
];

export const LandingPage: React.FC = () => {
  const { user, signInWithHackLab } = useAuth();
  const navigate = useNavigate();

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
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] font-mono-tech uppercase tracking-wider">
              <Radio className="w-3.5 h-3.5 text-red-400 animate-pulse" />
              <span>INDIA FIRST • AUTO-REFRESHED EVERY HOUR</span>
            </div>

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
                  <ShieldCheck className="w-4 h-4 text-[#38BDF8]" />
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

          {/* Right Radar Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-amber-500/25 bg-gradient-to-br from-[#290909] via-[#150708] to-[#0B0708] p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-mono-tech text-amber-200 uppercase tracking-wider">
                    LIVE RADAR PREVIEW
                  </span>
                </div>
                <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                  HOURLY SYNC
                </span>
              </div>

              <div className="space-y-3">
                {[
                  {
                    title: 'ETHIndia — Asia’s Largest Ethereum Hackathon',
                    platform: 'Devfolio',
                    tag: 'Hackathon • 🇮🇳 India',
                    prize: '$150,000+',
                  },
                  {
                    title: 'Smart India Hackathon — National Innovation',
                    platform: 'Community',
                    tag: 'Hackathon • Hybrid',
                    prize: '₹1,00,000',
                  },
                  {
                    title: 'Codeforces Global Round',
                    platform: 'Codeforces',
                    tag: 'Competition • Online',
                    prize: 'Rated',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl border border-white/10 bg-black/35 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{item.title}</div>
                      <div className="text-[11px] text-zinc-400 mt-0.5">
                        {item.platform} • {item.tag}
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] font-mono-tech font-semibold text-amber-300">
                      {item.prize}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Sign in to unlock full radar &amp; personal tracker
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Sponsored / Partner Ad Slot on Landing Page */}
        <section>
          <AdBanner ad={BANNER_ADS[0]} />
        </section>

        {/* Feature Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.num}
                className="rounded-2xl border border-white/10 bg-[#110C0D]/90 p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono-tech tracking-widest text-amber-400">
                      {card.tag}
                    </span>
                    <span className="text-[10px] font-mono-tech text-zinc-500">
                      {card.num}
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{card.body}</p>
                </div>
                <div className="pt-3 border-t border-white/[0.06] text-[11px] font-mono-tech text-amber-300">
                  {card.metric}
                </div>
              </div>
            );
          })}
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.07] py-6 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <span>© {new Date().getFullYear()} HackRadar by HackLab</span>
          <div className="flex items-center gap-4">
            <a href="https://hacklab-5tg.pages.dev" className="hover:text-zinc-300">
              HackLab
            </a>
            <a href="https://settlr-b2l.pages.dev" className="hover:text-zinc-300">
              SETTLR
            </a>
            <Link to="/auth" className="hover:text-amber-300">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
