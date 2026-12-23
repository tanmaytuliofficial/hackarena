import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { BANNER_ADS } from '@/data/ads';
import { GoogleAdSlot } from '@/components/GoogleAdSlot';
import { HackRadarLogo } from '@/components/HackRadarLogo';
import { KineticPuttyHero } from '@/components/KineticPuttyHero';
import { RevolvingRadarArc } from '@/components/RevolvingRadarArc';
import { HackathonPhoneShowcase } from '@/components/HackathonPhoneShowcase';
import { Footer } from '@/components/Footer';

export const LandingPage: React.FC = () => {
  const { user, signInWithHackLab } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white text-[#111315] flex flex-col overflow-x-hidden">
      {/* Minimal Google Labs Style Top Bar */}
      <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <HackRadarLogo size="sm" tone="light" showSubtext={false} />
          </Link>

          <div className="flex items-center gap-4 text-xs font-semibold">
            <a
              href="https://hacklab-5tg.pages.dev"
              target="_blank"
              rel="noreferrer"
              className="text-[#5F6368] hover:text-[#111315] transition-colors"
            >
              HackLab
            </a>
            <Link to="/ad-request" className="text-[#5F6368] hover:text-[#111315] transition-colors">
              Advertise
            </Link>
            <Link
              to={user ? '/dashboard' : '/auth'}
              className="px-4 py-2 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white transition-colors"
            >
              {user ? 'Dashboard' : 'Log in'}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Interactive Putty-Style Kinetic Hero */}
        <KineticPuttyHero
          isLoggedIn={Boolean(user)}
          onPrimaryClick={() => navigate(user ? '/dashboard' : '/auth')}
          onHackLabClick={signInWithHackLab}
        />

        {/* Revolving Arc of Hackathon Cards on Warm Canvas */}
        <section
          id="arc-gallery"
          className="relative bg-[#F5F4EF] border-y border-black/[0.05] py-12 overflow-hidden"
        >
          <svg
            viewBox="0 0 600 500"
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 right-[4%] w-[360px] sm:w-[500px] opacity-85"
          >
            <path
              d="M120,65 C220,10 420,25 495,125 C570,225 540,390 425,445 C310,500 135,455 75,345 C15,235 20,120 120,65 Z"
              fill="#2CE574"
            />
          </svg>
          <svg
            viewBox="0 0 400 400"
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 -left-20 w-[260px] sm:w-[320px] opacity-80"
          >
            <path
              d="M80,70 C165,15 310,55 345,165 C380,275 275,375 155,355 C35,335 -5,125 80,70 Z"
              fill="#5C8DFF"
            />
          </svg>

          <div className="relative z-10 max-w-4xl mx-auto px-4 text-center mb-4 space-y-2">
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] text-[#111315]">
              Too many hackathons.{' '}
              <span className="text-[#C8008F]">Don&apos;t know which to join?</span>
            </h2>
          </div>

          <div className="relative z-10">
            <RevolvingRadarArc />
          </div>
        </section>

        {/* Core Features (Google Labs Play-with-Putty style) */}
        <HackathonPhoneShowcase />

        {/* Clean Partner / Ad Placement */}
        <div className="bg-[#F8F9FA] py-14 px-4 sm:px-6">
          <section className="max-w-6xl mx-auto">
            <GoogleAdSlot variant="banner" fallbackAd={BANNER_ADS[0]} />
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};
