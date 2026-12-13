import React, { useId } from 'react';

export const HackLabMark: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => {
  const uid = useId().replace(/:/g, '');
  const pillarId = `hl-pillar-${uid}`;
  const ribbonVId = `hl-ribbon-v-${uid}`;
  const ribbonHId = `hl-ribbon-h-${uid}`;
  const edgeId = `hl-edge-${uid}`;
  const shadowId = `hl-shadow-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={pillarId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E6EAF2" />
        </linearGradient>
        <linearGradient id={ribbonVId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#020B38" stopOpacity="0" />
          <stop offset="22%" stopColor="#0026A8" stopOpacity="0.92" />
          <stop offset="68%" stopColor="#0055FF" stopOpacity="1" />
          <stop offset="100%" stopColor="#009EFF" stopOpacity="1" />
        </linearGradient>
        <linearGradient id={ribbonHId} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#0077FF" stopOpacity="0.35" />
          <stop offset="45%" stopColor="#00AAFF" stopOpacity="0.7" />
          <stop offset="80%" stopColor="#0038CC" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#001470" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={edgeId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0088FF" />
          <stop offset="50%" stopColor="#1EC8FF" />
          <stop offset="100%" stopColor="#0044DD" />
        </linearGradient>
        <linearGradient id={shadowId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect x="14" y="11" width="23" height="78" fill={`url(#${pillarId})`} />
      <rect x="63" y="11" width="23" height="78" fill={`url(#${pillarId})`} />
      <path d="M 63 58 L 86 58 L 86 70 C 78 63 69 61 63 61 Z" fill={`url(#${shadowId})`} />

      <path
        d="M 37 10 L 47.5 10 L 47.5 38 C 47.5 44.5 50 47 56.5 47 L 65.5 47 C 75.5 47 82 51.5 85 59 L 49.5 59 C 41.5 59 37 55 37 47.5 Z"
        fill={`url(#${ribbonVId})`}
      />
      <path
        d="M 37 10 L 47.5 10 L 47.5 38 C 47.5 44.5 50 47 56.5 47 L 65.5 47 C 75.5 47 82 51.5 85 59 L 49.5 59 C 41.5 59 37 55 37 47.5 Z"
        fill={`url(#${ribbonHId})`}
      />
      <path
        d="M 38.5 50.5 C 40.5 56 44.5 58.2 50 58.2 L 84 58.2"
        stroke={`url(#${edgeId})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
};
