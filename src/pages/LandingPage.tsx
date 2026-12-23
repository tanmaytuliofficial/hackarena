import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Bookmark,
  Filter,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { BANNER_ADS } from '@/data/ads';
import { GoogleAdSlot } from '@/components/GoogleAdSlot';
import { HackRadarLogo } from '@/components/HackRadarLogo';
import { HackLabMark } from '@/components/HackLabMark';
import { RevolvingRadarArc } from '@/components/RevolvingRadarArc';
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
    <div className="min-h-screen bg-[#F5F4EF] text-[#111315] flex flex-col overflow-x-hidden">
      {/* Google Labs Style Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-[#F5F4EF]/85 backdrop-blur-md">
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
                  className="px-3.5 py-2 rounded-full text-xs font-medium text-[#5F6368] hover:text-[#111315] hover:bg-black/[0.04] transition-colors"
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

      <main className="flex-1">
        {/* Google Labs Centered Hero + Playful Organic Blob + Revolving Arc */}
        <section className="relative pt-14 sm:pt-20 pb-8 overflow-hidden">
          {/* Playful Google Labs Organic Green & Blue Blobs */}
          <svg
            viewBox="0 0 600 500"
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 right-[4%] w-[360px] sm:w-[540px] opacity-90"
          >
            <path
              d="M120,65 C220,10 420,25 495,125 C570,225 540,390 425,445 C310,500 135,455 75,345 C15,235 20,120 120,65 Z"
              fill="#2CE574"
            />
          </svg>
          <svg
            viewBox="0 0 400 400"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-12 -left-24 w-[280px] sm:w-[360px] opacity-85"
          >
            <path
              d="M80,70 C165,15 310,55 345,165 C380,275 275,375 155,355 C35,335 -5,125 80,70 Z"
              fill="#5C8DFF"
            />
          </svg>

          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
            <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] font-extrabold tracking-[-0.035em] leading-[1.03] text-[#111315]">
              Find Your Next Big{' '}
              <span className="text-[#C8008F]">opportunity</span> with Hackradar.
            </h1>

            <p className="text-sm sm:text-lg text-[#3C4043] max-w-2xl mx-auto leading-relaxed">
              Live hackathons, coding competitions, and tech events across Devpost, Unstop, Devfolio, HackerEarth &amp; Codeforces — refreshed every hour.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate(user ? '/dashboard' : '/auth')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white text-sm font-semibold shadow-md transition-all cursor-pointer"
              >
                <span>{user ? 'Go to Dashboard' : 'Explore Hackradar'}</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>

              {!user && (
                <button
                  type="button"
                  onClick={signInWithHackLab}
                  className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-white hover:bg-[#F1F3F4] border border-black/10 text-[#111315] text-sm font-semibold shadow-sm transition-all cursor-pointer"
                >
                  <span className="w-5 h-5 rounded-md bg-[#111315] flex items-center justify-center p-0.5">
                    <HackLabMark className="w-full h-full" />
                  </span>
                  <span>Continue with HackLab</span>
                </button>
              )}
            </div>
          </div>

          {/* Revolving Arc of Hackathon Cards */}
          <div className="relative z-10 mt-6">
            <RevolvingRadarArc />
          </div>
        </section>

        {/* How It Works + Partner Section */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-16">
          <section id="features" className="space-y-6">
            <div>
              <span className="text-[11px] font-mono-tech uppercase tracking-[0.16em] text-[#5F6368]">
                HOW IT WORKS
              </span>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#111315] mt-1">
                Built for builders, not tab hoarders.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {EXPERIMENTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.num}
                    className="rounded-[24px] border border-black/[0.07] bg-white p-7 flex flex-col justify-between gap-6 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-14px_rgba(17,19,21,0.1)] transition-all duration-200"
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
        </div>
      </main>

      <Footer />
    </div>
  );
};
