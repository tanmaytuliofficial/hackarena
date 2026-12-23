import React from 'react';
import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import { HackRadarLogo } from '@/components/HackRadarLogo';

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.47.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.58.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#E3E5E8] bg-white text-[#5F6368]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
        <div className="flex flex-col md:flex-row justify-between gap-10">
          {/* Left Brand + Bio + Socials */}
          <div className="max-w-sm space-y-4">
            <HackRadarLogo size="md" tone="light" />
            <p className="text-xs sm:text-sm text-[#5F6368] leading-relaxed">
              Find Your Next Big opportunity with Hackradar. An hourly live discovery radar for hackathons, competitions, and tech events built by HackLab.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <a
                href="https://github.com/tanmaytuliofficial/hackarena"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="w-9 h-9 rounded-full border border-[#E3E5E8] bg-[#F8F9FA] hover:bg-[#111315] hover:border-[#111315] flex items-center justify-center text-[#5F6368] hover:text-white transition-all"
              >
                <GithubIcon />
              </a>
              <a
                href="https://www.instagram.com/teamhacklab/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full border border-[#E3E5E8] bg-[#F8F9FA] hover:bg-[#111315] hover:border-[#111315] flex items-center justify-center text-[#5F6368] hover:text-white transition-all"
              >
                <InstagramIcon />
              </a>
              <a
                href="https://www.linkedin.com/company/teamhacklab/"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-full border border-[#E3E5E8] bg-[#F8F9FA] hover:bg-[#111315] hover:border-[#111315] flex items-center justify-center text-[#5F6368] hover:text-white transition-all"
              >
                <LinkedinIcon />
              </a>
              <Link
                to="/ad-request"
                aria-label="Contact & Ads"
                className="w-9 h-9 rounded-full border border-[#E3E5E8] bg-[#F8F9FA] hover:bg-[#111315] hover:border-[#111315] flex items-center justify-center text-[#5F6368] hover:text-white transition-all"
              >
                <Send className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Platform Links */}
          <div className="md:text-right space-y-3">
            <div className="text-[11px] font-mono-tech uppercase tracking-[0.16em] text-[#80868B]">
              PLATFORM
            </div>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link to="/dashboard" className="hover:text-[#111315] transition-colors">
                  Live Radar Dashboard
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-[#111315] transition-colors">
                  Log In / HackLab SSO
                </Link>
              </li>
              <li>
                <a
                  href="https://hacklab-5tg.pages.dev"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#111315] transition-colors"
                >
                  HackLab Portal
                </a>
              </li>
              <li>
                <a
                  href="https://settlr-b2l.pages.dev"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#111315] transition-colors"
                >
                  SETTLR by HackLab
                </a>
              </li>
              <li>
                <Link
                  to="/ad-request"
                  className="text-[#111315] font-semibold hover:text-[#1A73E8] transition-colors"
                >
                  Ad Request &amp; Sponsors
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-10 pt-6 border-t border-[#E3E5E8] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#80868B]">
          <span>© {new Date().getFullYear()} Hackradar by HackLab Community. All rights reserved.</span>
          <span className="font-mono-tech text-[11px]">hackradar.com</span>
        </div>
      </div>
    </footer>
  );
};
