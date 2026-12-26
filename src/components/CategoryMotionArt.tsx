import React from 'react';

export const HackathonsMotionArt: React.FC = () => (
  <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-[#0A0A0A] flex items-center justify-center">
    {/* Subtle dot grid */}
    <div
      className="absolute inset-0 opacity-25"
      style={{
        backgroundImage: 'radial-gradient(#3B82F6 1px, transparent 1px)',
        backgroundSize: '18px 18px',
      }}
    />

    {/* Soft ambient blue glow */}
    <div className="pointer-events-none absolute w-44 h-44 rounded-full bg-blue-500/20 blur-3xl" />

    <svg viewBox="0 0 320 200" className="relative z-10 w-full h-full" aria-hidden="true">
      <style>{`
        .hm-sweep {
          transform-origin: 96px 100px;
          animation: hmRotate 4.2s linear infinite;
        }
        .hm-blip-1 { animation: hmPing 2.4s ease-out infinite; transform-origin: 126px 72px; }
        .hm-blip-2 { animation: hmPing 2.4s ease-out 0.8s infinite; transform-origin: 68px 124px; }
        .hm-blip-3 { animation: hmPing 2.4s ease-out 1.5s infinite; transform-origin: 118px 134px; }
        .hm-cursor { animation: hmBlink 1s step-end infinite; }
        .hm-bar { animation: hmProgress 3.6s ease-in-out infinite; transform-origin: left center; }
        @keyframes hmRotate { to { transform: rotate(360deg); } }
        @keyframes hmPing {
          0% { opacity: 0; transform: scale(0.4); }
          30% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(2.2); }
        }
        @keyframes hmBlink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
        @keyframes hmProgress {
          0% { transform: scaleX(0.18); }
          50% { transform: scaleX(0.92); }
          100% { transform: scaleX(0.18); }
        }
        @media (prefers-reduced-motion: reduce) {
          .hm-sweep, .hm-blip-1, .hm-blip-2, .hm-blip-3, .hm-cursor, .hm-bar { animation: none; }
        }
      `}</style>

      {/* Radar rings */}
      <circle cx="96" cy="100" r="68" fill="#111111" stroke="#3B82F6" strokeOpacity="0.4" strokeWidth="1.2" />
      <circle cx="96" cy="100" r="46" fill="none" stroke="#60A5FA" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="4 4" />
      <circle cx="96" cy="100" r="24" fill="none" stroke="#22D3EE" strokeOpacity="0.4" strokeWidth="1" />
      <line x1="28" y1="100" x2="164" y2="100" stroke="#3B82F6" strokeOpacity="0.18" strokeWidth="1" />
      <line x1="96" y1="32" x2="96" y2="168" stroke="#3B82F6" strokeOpacity="0.18" strokeWidth="1" />

      {/* Sweep wedge */}
      <g className="hm-sweep">
        <path d="M96 100 L96 32 A68 68 0 0 1 155 66 Z" fill="url(#hmSweepGrad)" />
        <line x1="96" y1="100" x2="96" y2="32" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Pulsing blips */}
      <circle cx="126" cy="72" r="4" fill="#38BDF8" />
      <circle className="hm-blip-1" cx="126" cy="72" r="6" fill="none" stroke="#38BDF8" strokeWidth="1.5" />
      <circle cx="68" cy="124" r="3.5" fill="#93C5FD" />
      <circle className="hm-blip-2" cx="68" cy="124" r="5.5" fill="none" stroke="#93C5FD" strokeWidth="1.4" />
      <circle cx="118" cy="134" r="3.5" fill="#FFFFFF" />
      <circle className="hm-blip-3" cx="118" cy="134" r="5.5" fill="none" stroke="#FFFFFF" strokeWidth="1.4" />
      <circle cx="96" cy="100" r="4" fill="#FFFFFF" />

      {/* Floating mini build terminal card */}
      <g transform="translate(178, 56)">
        <rect x="0" y="0" width="118" height="86" rx="12" fill="#141414" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1.2" />
        <circle cx="14" cy="14" r="3" fill="#FF6B35" />
        <circle cx="24" cy="14" r="3" fill="#FBBF24" />
        <circle cx="34" cy="14" r="3" fill="#3B82F6" />
        <text x="14" y="38" fill="#38BDF8" fontSize="11" fontWeight="700" fontFamily="monospace">&gt; build</text>
        <rect className="hm-cursor" x="68" y="29" width="6" height="11" rx="1" fill="#38BDF8" />
        <text x="14" y="54" fill="#D4D4D8" fontSize="9.5" fontFamily="monospace">48h sprint live</text>
        <rect x="14" y="65" width="90" height="6" rx="3" fill="#262626" />
        <rect className="hm-bar" x="14" y="65" width="90" height="6" rx="3" fill="url(#hmBarGrad)" />
      </g>

      <defs>
        <linearGradient id="hmSweepGrad" x1="96" y1="32" x2="155" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hmBarGrad" x1="14" y1="0" x2="104" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
    </svg>
  </div>
);

export const CompetitionsMotionArt: React.FC = () => (
  <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-[#0A0A0A] flex items-center justify-center">
    {/* Subtle grid */}
    <div
      className="absolute inset-0 opacity-15"
      style={{
        backgroundImage: 'linear-gradient(to right, #3B82F6 1px, transparent 1px), linear-gradient(to bottom, #3B82F6 1px, transparent 1px)',
        backgroundSize: '26px 26px',
      }}
    />

    <div className="pointer-events-none absolute w-44 h-44 rounded-full bg-blue-500/15 blur-3xl" />

    <svg viewBox="0 0 320 200" className="relative z-10 w-full h-full" aria-hidden="true">
      <style>{`
        .cm-bar-1 { transform-origin: 108px 160px; animation: cmRise1 2.8s ease-in-out infinite; }
        .cm-bar-2 { transform-origin: 160px 160px; animation: cmRise2 2.8s ease-in-out infinite; }
        .cm-bar-3 { transform-origin: 212px 160px; animation: cmRise3 2.8s ease-in-out infinite; }
        .cm-float { animation: cmFloat 3s ease-in-out infinite; }
        .cm-line { stroke-dasharray: 280; stroke-dashoffset: 280; animation: cmDraw 3.2s ease-in-out infinite; }
        @keyframes cmRise1 { 0%,100%{transform:scaleY(0.75);} 50%{transform:scaleY(1.05);} }
        @keyframes cmRise2 { 0%,100%{transform:scaleY(0.95);} 50%{transform:scaleY(1.08);} }
        @keyframes cmRise3 { 0%,100%{transform:scaleY(0.65);} 50%{transform:scaleY(0.98);} }
        @keyframes cmFloat { 0%,100%{transform:translateY(0);} 50%{transform:translateY(-7px);} }
        @keyframes cmDraw {
          0% { stroke-dashoffset: 280; opacity: 0.4; }
          50%, 80% { stroke-dashoffset: 0; opacity: 1; }
          100% { stroke-dashoffset: -280; opacity: 0.4; }
        }
        @media (prefers-reduced-motion: reduce) {
          .cm-bar-1, .cm-bar-2, .cm-bar-3, .cm-float, .cm-line { animation: none; stroke-dashoffset: 0; }
        }
      `}</style>

      {/* Rating trend line behind podium */}
      <path
        className="cm-line"
        d="M28 142 L84 114 L126 122 L176 74 L224 88 L292 40"
        fill="none"
        stroke="#FF6B35"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Base line */}
      <line x1="68" y1="160" x2="252" y2="160" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1.5" />

      {/* Animated podium / ranking bars */}
      <g className="cm-bar-1">
        <rect x="88" y="106" width="40" height="54" rx="8" fill="#171717" stroke="#FFFFFF" strokeOpacity="0.2" strokeWidth="1.2" />
        <text x="108" y="138" textAnchor="middle" fill="#E5E7EB" fontSize="13" fontWeight="800" fontFamily="monospace">#2</text>
      </g>

      <g className="cm-bar-2">
        <rect x="140" y="76" width="40" height="84" rx="8" fill="url(#cmWinGrad)" />
        <text x="160" y="122" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="800" fontFamily="monospace">#1</text>
      </g>

      <g className="cm-bar-3">
        <rect x="192" y="118" width="40" height="42" rx="8" fill="#171717" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1.2" />
        <text x="212" y="144" textAnchor="middle" fill="#D4D4D8" fontSize="12" fontWeight="800" fontFamily="monospace">#3</text>
      </g>

      {/* Floating crown beacon centered cleanly above #1 */}
      <g transform="translate(144, 34)">
        <g className="cm-float">
          <path
            d="M4 22 L0 6 L10 14 L16 2 L22 14 L32 6 L28 22 Z"
            fill="#FBBF24"
            stroke="#FEF3C7"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <rect x="4" y="25" width="24" height="4" rx="2" fill="#FF6B35" />
        </g>
      </g>

      <defs>
        <linearGradient id="cmWinGrad" x1="160" y1="76" x2="160" y2="160" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF6B35" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
      </defs>
    </svg>
  </div>
);

export const TechEventsMotionArt: React.FC = () => (
  <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-[#0A0A0A] flex items-center justify-center">
    {/* Subtle grid */}
    <div
      className="absolute inset-0 opacity-20"
      style={{
        backgroundImage: 'radial-gradient(#38BDF8 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    />

    <div className="pointer-events-none absolute w-44 h-44 rounded-full bg-blue-500/15 blur-3xl" />

    <svg viewBox="0 0 320 200" className="relative z-10 w-full h-full" aria-hidden="true">
      <style>{`
        .te-node-1 { animation: tePulse 2.6s ease-out infinite; transform-origin: 222px 66px; }
        .te-node-2 { animation: tePulse 2.6s ease-out 0.9s infinite; transform-origin: 266px 112px; }
        .te-node-3 { animation: tePulse 2.6s ease-out 1.7s infinite; transform-origin: 204px 136px; }
        .te-day-a { animation: teGlow 3s ease-in-out infinite; }
        .te-day-b { animation: teGlow 3s ease-in-out 1s infinite; }
        .te-day-c { animation: teGlow 3s ease-in-out 2s infinite; }
        @keyframes tePulse {
          0% { opacity: 0.9; transform: scale(0.6); }
          100% { opacity: 0; transform: scale(2.4); }
        }
        @keyframes teGlow {
          0%, 100% { fill: #1F2937; }
          50% { fill: #2563EB; }
        }
        @media (prefers-reduced-motion: reduce) {
          .te-node-1, .te-node-2, .te-node-3, .te-day-a, .te-day-b, .te-day-c { animation: none; }
        }
      `}</style>

      {/* Mini live calendar card */}
      <g transform="translate(36, 42)">
        <rect x="0" y="0" width="122" height="114" rx="14" fill="#141414" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="1.2" />
        <rect x="0" y="0" width="122" height="28" rx="14" fill="#2563EB" fillOpacity="0.28" />
        <rect x="0" y="16" width="122" height="12" fill="#2563EB" fillOpacity="0.28" />
        <text x="14" y="19" fill="#93C5FD" fontSize="10" fontWeight="700" fontFamily="monospace">LIVE SUMMITS</text>

        {/* Calendar day squares */}
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3, 4].map((col) => {
            const x = 14 + col * 20;
            const y = 39 + row * 17;
            const cls =
              row === 0 && col === 2
                ? 'te-day-a'
                : row === 1 && col === 4
                  ? 'te-day-b'
                  : row === 2 && col === 1
                    ? 'te-day-c'
                    : '';
            return (
              <rect
                key={`${row}-${col}`}
                className={cls}
                x={x}
                y={y}
                width="14"
                height="11"
                rx="3"
                fill={cls ? '#2563EB' : '#262626'}
              />
            );
          })
        )}
      </g>

      {/* Connected glowing event hub nodes */}
      <g stroke="#60A5FA" strokeOpacity="0.4" strokeWidth="1.4" strokeDasharray="4 4">
        <line x1="158" y1="88" x2="222" y2="66" />
        <line x1="222" y1="66" x2="266" y2="112" />
        <line x1="222" y1="66" x2="204" y2="136" />
        <line x1="204" y1="136" x2="266" y2="112" />
      </g>

      {/* Nodes + radar rings */}
      <circle className="te-node-1" cx="222" cy="66" r="8" fill="none" stroke="#3B82F6" strokeWidth="1.6" />
      <circle cx="222" cy="66" r="6" fill="#3B82F6" />

      <circle className="te-node-2" cx="266" cy="112" r="8" fill="none" stroke="#38BDF8" strokeWidth="1.6" />
      <circle cx="266" cy="112" r="5" fill="#38BDF8" />

      <circle className="te-node-3" cx="204" cy="136" r="8" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
      <circle cx="204" cy="136" r="5" fill="#FFFFFF" />
    </svg>
  </div>
);
