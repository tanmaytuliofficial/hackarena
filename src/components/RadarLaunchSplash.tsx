import React from 'react';
import { HackRadarLogo } from '@/components/HackRadarLogo';
import { HackLabMark } from '@/components/HackLabMark';
import type { RadarEvent } from '@/types/radar';

interface RadarLaunchSplashProps {
  event: RadarEvent | null;
  fading: boolean;
  durationMs: number;
  onSkip: () => void;
}

export const RadarLaunchSplash: React.FC<RadarLaunchSplashProps> = ({
  event,
  fading,
  durationMs,
  onSkip,
}) => {
  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#000000] text-white px-5 transition-all duration-400 ease-out ${
        fading ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <style>{`
        .hr-splash-sweep {
          transform-origin: 260px 260px;
          animation: hrSweep 2.4s linear infinite;
        }
        .hr-splash-wave-1 {
          transform-origin: 260px 260px;
          animation: hrWave 2.6s cubic-bezier(0.16, 1, 0.3, 1) infinite;
        }
        .hr-splash-wave-2 {
          transform-origin: 260px 260px;
          animation: hrWave 2.6s cubic-bezier(0.16, 1, 0.3, 1) 1.3s infinite;
        }
        .hr-splash-blip-1 { animation: hrBlip 2.4s ease-out 0.25s infinite; }
        .hr-splash-blip-2 { animation: hrBlip 2.4s ease-out 0.95s infinite; }
        .hr-splash-blip-3 { animation: hrBlip 2.4s ease-out 1.65s infinite; }
        .hr-splash-glow { animation: hrGlow 2.8s ease-in-out infinite; }
        .hr-splash-pop {
          animation: hrPop 680ms cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .hr-splash-rise {
          animation: hrRise 620ms cubic-bezier(0.22, 1, 0.36, 1) 260ms both;
        }
        .hr-splash-badge {
          animation: hrRise 580ms cubic-bezier(0.22, 1, 0.36, 1) 520ms both;
        }
        .hr-splash-bracket {
          animation: hrBracket 750ms cubic-bezier(0.22, 1, 0.36, 1) 120ms both;
        }
        .hr-splash-bar {
          transform-origin: left center;
          animation: hrBar ${durationMs}ms cubic-bezier(0.22, 0.61, 0.36, 1) forwards;
        }
        .hr-splash-scanline {
          animation: hrScanline 2.8s linear infinite;
        }
        @keyframes hrSweep { to { transform: rotate(360deg); } }
        @keyframes hrWave {
          0% { transform: scale(0.22); opacity: 0.85; }
          100% { transform: scale(1.08); opacity: 0; }
        }
        @keyframes hrBlip {
          0%, 100% { opacity: 0.15; transform: scale(0.85); }
          18% { opacity: 1; transform: scale(1.45); }
          55% { opacity: 0.5; transform: scale(1); }
        }
        @keyframes hrGlow {
          0%, 100% { opacity: 0.72; transform: scale(0.95); }
          50% { opacity: 1; transform: scale(1.08); }
        }
        @keyframes hrPop {
          0% { opacity: 0; transform: scale(0.76) translateY(10px); filter: blur(8px); }
          100% { opacity: 1; transform: scale(1) translateY(0); filter: blur(0); }
        }
        @keyframes hrRise {
          0% { opacity: 0; transform: translateY(14px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes hrBracket {
          0% { opacity: 0; transform: scale(1.38); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes hrBar {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
        @keyframes hrScanline {
          0% { transform: translateY(-100%); opacity: 0; }
          20% { opacity: 0.45; }
          80% { opacity: 0.45; }
          100% { transform: translateY(100vh); opacity: 0; }
        }
        @media (prefers-reduced-motion: reduce) {
          .hr-splash-sweep, .hr-splash-wave-1, .hr-splash-wave-2,
          .hr-splash-blip-1, .hr-splash-blip-2, .hr-splash-blip-3,
          .hr-splash-glow, .hr-splash-pop, .hr-splash-rise,
          .hr-splash-badge, .hr-splash-bracket, .hr-splash-bar,
          .hr-splash-scanline {
            animation: none !important;
          }
          .hr-splash-bar { transform: scaleX(1); }
        }
      `}</style>

      {/* Subtle blueprint dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage: 'radial-gradient(rgba(59, 130, 246, 0.55) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(circle at center, black 25%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(circle at center, black 25%, transparent 78%)',
        }}
      />

      {/* Moving horizontal blue scanline */}
      <div
        aria-hidden="true"
        className="hr-splash-scanline pointer-events-none absolute left-0 right-0 top-0 h-[2px]"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(37, 99, 235, 0.65) 50%, transparent 100%)',
        }}
      />

      {/* Breathing electric-blue radial glow */}
      <div
        aria-hidden="true"
        className="hr-splash-glow pointer-events-none absolute w-[520px] h-[520px] sm:w-[680px] sm:h-[680px] rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.34) 0%, rgba(14, 165, 233, 0.12) 34%, rgba(0, 0, 0, 0) 70%)',
        }}
      />

      {/* Live Radar Sweep Background SVG */}
      <svg
        viewBox="0 0 520 520"
        aria-hidden="true"
        className="pointer-events-none absolute w-[360px] h-[360px] sm:w-[540px] sm:h-[540px] opacity-90"
      >
        <defs>
          <linearGradient id="hrSweepCone" x1="260" y1="260" x2="260" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#2563EB" stopOpacity="0.38" />
          </linearGradient>
        </defs>

        {/* Crosshair axes */}
        <line x1="26" y1="260" x2="494" y2="260" stroke="#2563EB" strokeOpacity="0.2" strokeWidth="1" />
        <line x1="260" y1="26" x2="260" y2="494" stroke="#2563EB" strokeOpacity="0.2" strokeWidth="1" />

        {/* Concentric rings */}
        <circle cx="260" cy="260" r="232" fill="none" stroke="#3B82F6" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="4 6" />
        <circle cx="260" cy="260" r="176" fill="none" stroke="#3B82F6" strokeOpacity="0.28" strokeWidth="1.2" />
        <circle cx="260" cy="260" r="118" fill="none" stroke="#38BDF8" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="2 5" />

        {/* Expanding sonar waves */}
        <circle className="hr-splash-wave-1" cx="260" cy="260" r="228" fill="none" stroke="#38BDF8" strokeOpacity="0.55" strokeWidth="1.6" />
        <circle className="hr-splash-wave-2" cx="260" cy="260" r="228" fill="none" stroke="#2563EB" strokeOpacity="0.55" strokeWidth="1.6" />

        {/* Rotating sweep cone + razor beam */}
        <g className="hr-splash-sweep">
          <path d="M260 260 L260 28 A232 232 0 0 1 461 144 Z" fill="url(#hrSweepCone)" />
          <line x1="260" y1="260" x2="260" y2="28" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
        </g>

        {/* Orbiting radar blips */}
        <circle className="hr-splash-blip-1" cx="352" cy="146" r="5" fill="#38BDF8" style={{ transformOrigin: '352px 146px' }} />
        <circle className="hr-splash-blip-2" cx="148" cy="196" r="4.5" fill="#FFFFFF" style={{ transformOrigin: '148px 196px' }} />
        <circle className="hr-splash-blip-3" cx="364" cy="348" r="4.5" fill="#60A5FA" style={{ transformOrigin: '364px 348px' }} />
      </svg>

      {/* Center Target-Lock Frame + Brand Lockup */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-md w-full">
        <div className="hr-splash-rise mb-4 inline-flex items-center gap-2 rounded-full border border-blue-500/35 bg-blue-500/10 px-3.5 py-1 text-[10px] font-mono-tech font-bold uppercase tracking-[0.26em] text-sky-300 backdrop-blur-md">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
          <span>{event ? 'Signal Locked' : 'Welcome To'}</span>
        </div>

        {/* Brand Box with Snap-In Corner Targeting Brackets */}
        <div className="relative px-8 py-6 sm:px-10 sm:py-7">
          <span className="hr-splash-bracket pointer-events-none absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-sky-400 rounded-tl-md" />
          <span className="hr-splash-bracket pointer-events-none absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-sky-400 rounded-tr-md" />
          <span className="hr-splash-bracket pointer-events-none absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-sky-400 rounded-bl-md" />
          <span className="hr-splash-bracket pointer-events-none absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-sky-400 rounded-br-md" />

          <div className="hr-splash-pop flex flex-col items-center gap-3.5">
            <div className="scale-110 sm:scale-125">
              <HackRadarLogo size="md" tone="dark" showSubtext={false} />
            </div>

            <div className="inline-flex items-center gap-2 pt-1 text-[11px] font-mono-tech uppercase tracking-[0.28em] text-neutral-300">
              <span>BY</span>
              <span className="inline-flex items-center gap-1.5 text-white font-bold tracking-[0.22em]">
                <span className="w-4 h-4 rounded-sm bg-blue-600/25 border border-sky-400/40 flex items-center justify-center p-0.5 shadow-[0_0_12px_rgba(56,189,248,0.45)]">
                  <HackLabMark className="w-full h-full" />
                </span>
                HACKLAB
              </span>
            </div>
          </div>
        </div>

        {/* Locked Event Target Preview */}
        <div className="hr-splash-badge mt-5 w-full max-w-sm space-y-3">
          {event ? (
            <div className="rounded-2xl border border-white/12 bg-white/[0.04] backdrop-blur-md px-4 py-3 text-center">
              <div className="text-[10px] font-mono-tech uppercase tracking-[0.2em] text-sky-400">
                {event.platform}
                {event.prizePool ? ` • ${event.prizePool}` : ''}
              </div>
              <div className="font-bricolage text-sm sm:text-base font-bold text-white line-clamp-1 mt-0.5">
                {event.title}
              </div>
            </div>
          ) : (
            <div className="text-xs font-mono-tech uppercase tracking-[0.2em] text-neutral-400">
              Scanning live radar…
            </div>
          )}

          {/* Sleek Launch Progress Fill */}
          <div className="mx-auto h-[3px] w-48 sm:w-56 overflow-hidden rounded-full bg-white/10">
            <div
              className="hr-splash-bar h-full w-full rounded-full"
              style={{
                background: 'linear-gradient(90deg, #2563EB 0%, #38BDF8 70%, #FFFFFF 100%)',
                boxShadow: '0 0 12px rgba(56, 189, 248, 0.8)',
              }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="mt-7 rounded-full border border-white/12 bg-white/[0.04] hover:bg-white/[0.1] hover:border-sky-400/50 px-4 py-1.5 text-[11px] font-medium text-neutral-300 hover:text-white transition-all cursor-pointer backdrop-blur-xs"
        >
          Skip intro →
        </button>
      </div>
    </div>
  );
};
