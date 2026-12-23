import React from 'react';
import { Link } from 'react-router-dom';

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.47.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.58.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
      <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

function SculptedTrophy() {
  return (
    <svg
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-[clamp(3.2rem,10vw,8.5rem)] h-[clamp(3.2rem,10vw,8.5rem)] shrink-0 drop-shadow-[0_14px_26px_rgba(217,168,91,0.28)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="trophyGold" x1="20" y1="15" x2="120" y2="125" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE8A3" />
          <stop offset="45%" stopColor="#E4B35A" />
          <stop offset="100%" stopColor="#9A6B2F" />
        </linearGradient>
        <linearGradient id="trophyInner" x1="40" y1="22" x2="95" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7DC" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#D9A85B" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Left & Right Handles */}
      <path
        d="M36 32 H20 C14 32 12 40 15 50 C18 60 28 66 40 66"
        stroke="url(#trophyGold)"
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M104 32 H120 C126 32 128 40 125 50 C122 60 112 66 100 66"
        stroke="url(#trophyGold)"
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />

      {/* Cup Body */}
      <path
        d="M34 22 H106 L100 62 C98 80 86 92 70 92 C54 92 42 80 40 62 Z"
        fill="url(#trophyGold)"
      />
      <path
        d="M44 28 H64 L60 66 C59 75 63 82 68 85 C56 83 48 73 46 61 Z"
        fill="url(#trophyInner)"
      />

      {/* Stem & Base */}
      <rect x="63" y="90" width="14" height="20" rx="4" fill="url(#trophyGold)" />
      <rect x="44" y="108" width="52" height="10" rx="5" fill="url(#trophyGold)" />
      <rect x="34" y="118" width="72" height="10" rx="5" fill="#242629" />

      {/* Sparkle */}
      <path
        d="M112 14 L115 21 L122 24 L115 27 L112 34 L109 27 L102 24 L109 21 Z"
        fill="#2CE574"
      />
    </svg>
  );
}

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#F5F4EF] text-[#3C4043] border-t border-black/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-10 pb-8">
        {/* Top Micro Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3 text-[#5F6368]">
            <span>HackLab ecosystem &amp; tools</span>
            <div className="flex items-center gap-1.5">
              <a
                href="https://github.com/tanmaytuliofficial/hackarena"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="w-7 h-7 rounded-full border border-black/10 bg-white hover:bg-[#111315] hover:text-white flex items-center justify-center transition-colors"
              >
                <GithubIcon />
              </a>
              <a
                href="https://www.instagram.com/teamhacklab/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-7 h-7 rounded-full border border-black/10 bg-white hover:bg-[#111315] hover:text-white flex items-center justify-center transition-colors"
              >
                <InstagramIcon />
              </a>
              <a
                href="https://www.linkedin.com/company/teamhacklab/"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="w-7 h-7 rounded-full border border-black/10 bg-white hover:bg-[#111315] hover:text-white flex items-center justify-center transition-colors"
              >
                <LinkedinIcon />
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-[#5F6368] font-medium">
            <Link to="/dashboard" className="hover:text-[#111315] transition-colors">
              Live Radar
            </Link>
            <a
              href="https://hacklab-5tg.pages.dev"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#111315] transition-colors"
            >
              HackLab Portal
            </a>
            <a
              href="https://settlr-b2l.pages.dev"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#111315] transition-colors"
            >
              SETTLR
            </a>
            <Link to="/ad-request" className="hover:text-[#111315] transition-colors">
              Ad Request
            </Link>
          </div>
        </div>

        {/* Massive Google Labs Style Wordmark + Trophy */}
        <div className="py-8 sm:py-12 flex items-center justify-center gap-3 sm:gap-6 select-none overflow-hidden">
          <span className="font-display font-extrabold tracking-[-0.045em] leading-[0.88] text-[#242629] text-[clamp(3.3rem,13vw,10.5rem)]">
            HackRadar
          </span>
          <SculptedTrophy />
        </div>

        {/* Bottom Rule + Legal/Nav */}
        <div className="pt-5 border-t border-black/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-base text-[#242629]">
              HackLab
            </span>
            <span className="text-[11px] text-[#5F6368]">
              © {new Date().getFullYear()} HackRadar by HackLab
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[10px] font-mono-tech uppercase tracking-[0.14em] text-[#5F6368]">
            <Link to="/dashboard" className="hover:text-[#111315] transition-colors">
              DASHBOARD
            </Link>
            <Link to="/auth" className="hover:text-[#111315] transition-colors">
              LOG IN
            </Link>
            <Link to="/ad-request" className="hover:text-[#111315] transition-colors">
              ADVERTISE
            </Link>
            <span className="text-[#242629] font-semibold">HACKRADAR.COM</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
