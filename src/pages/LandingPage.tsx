import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bookmark,
  Compass,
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

const EXPERIMENTS = [
  {
    num: '01',
    tag: 'HOURLY AGGREGATION',
    icon: RefreshCw,
    tint: 'bg-[#E8F0FE] text-[#1967D2]',
    title: 'Fresh every 60 minutes.',
    body: 'Pulls live hackathons, coding rounds, and developer summits from Devpost, Unstop, Devfolio, HackerEarth, and Codeforces automatically.',
    footer: '68+ active listings',
  },
  {
    num: '02',
    tag: 'INDIA FIRST FILTERING',
    icon: Filter,
    tint: 'bg-[#FEF7E0] text-[#B06000]',
    title: 'Slice every platform in one search.',
    body: 'Filter by India First, Online, In-Person, Hybrid, prize pool, or domain theme — AI & ML, Web3, FinTech, Cloud, or Competitive Programming.',
    footer: 'Zero tab switching',
  },
  {
    num: '03',
    tag: 'SQUAD TRACKER',
    icon: Bookmark,
    tint: 'bg-[#E6F4EA] text-[#137333]',
    title: 'Track, import CSV, export to calendar.',
    body: 'Save events as Interested, Registered, Building, or Submitted. Upload your college fest CSVs and download .ics invites in one click.',
    footer: 'Synced with HackLab',
  },
];

export const LandingPage: React.FC = () => {
  const { user, signInWithHackLab } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#111315] flex flex-col">
      {/* Google Labs Style Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[#E3E5E8] bg-white/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <HackRadarLogo size="sm" tone="light" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-[#5F6368]">
            <a href="#features" className="hover:text-[#111315] transition-colors">
              Features
            </a>
            <Link to="/ad-request" className="hover:text-[#111315] transition-colors">
              Advertise
            </Link>
            <a
              href="https://hacklab-5tg.pages.dev"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#111315] transition-colors"
            >
              HackLab
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {user ? (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>Open Dashboard</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="px-3.5 py-2 rounded-full text-xs font-medium text-[#5F6368] hover:text-[#111315] hover:bg-[#F1F3F4] transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/auth"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white text-xs font-semibold transition-colors"
                >
                  <span>Launch Radar</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-20 space-y-20">
        {/* Editorial Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E3E5E8] text-[11px] font-mono-tech text-[#5F6368] shadow-2xs">
              <Compass className="w-3.5 h-3.5 text-[#1A73E8]" />
              <span>HACKLAB DISCOVERY EXPERIMENT</span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-[-0.03em] leading-[1.04] text-[#111315]">
              Find Your Next Big opportunity with{' '}
              <span className="text-[#1A73E8]">Hackradar.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#5F6368] max-w-xl leading-relaxed">
              Every hackathon, coding competition, and developer event across Devpost, Unstop, Devfolio, HackerEarth, and Codeforces — refreshed hourly in one clean workspace.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate(user ? '/dashboard' : '/auth')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white text-sm font-semibold transition-all cursor-pointer"
              >
                <span>{user ? 'Go to Dashboard' : 'Explore Hackradar'}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              {!user && (
                <button
                  type="button"
                  onClick={signInWithHackLab}
                  className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-white hover:bg-[#F1F3F4] border border-[#DADCE0] text-[#111315] text-sm font-semibold transition-all cursor-pointer"
                >
                  <span className="w-5 h-5 rounded-md bg-[#111315] flex items-center justify-center p-0.5">
                    <HackLabMark className="w-full h-full" />
                  </span>
                  <span>Continue with HackLab</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <RadarPhoneMockup />
          </div>
        </section>

        {/* Google Labs Bento Grid */}
        <section id="features" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-mono-tech uppercase tracking-[0.16em] text-[#5F6368]">
                HOW IT WORKS
              </span>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#111315] mt-1">
                Built for builders, not tab hoarders.
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {EXPERIMENTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.num}
                  className="rounded-[24px] border border-[#E3E5E8] bg-white p-7 flex flex-col justify-between gap-6 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-14px_rgba(17,19,21,0.1)] transition-all duration-200"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${item.tint}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-mono-tech text-[#80868B]">
                        {item.num}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] font-mono-tech uppercase tracking-[0.14em] text-[#5F6368]">
                        {item.tag}
                      </span>
                      <h3 className="text-lg font-display font-bold text-[#111315] mt-1 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5F6368] mt-2 leading-relaxed">
                        {item.body}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#F1F3F4] text-xs font-mono-tech font-medium text-[#111315]">
                    {item.footer}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Clean Partner / Ad Placement */}
        <section>
          <GoogleAdSlot variant="banner" fallbackAd={BANNER_ADS[0]} />
        </section>
      </main>

      <Footer />
    </div>
  );
};
