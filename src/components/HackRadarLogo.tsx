import React from 'react';

interface HackRadarLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtext?: boolean;
  tone?: 'light' | 'dark';
}

export const HackRadarLogo: React.FC<HackRadarLogoProps> = ({
  size = 'md',
  showSubtext = true,
  tone = 'light',
}) => {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';
  const primaryColor = tone === 'light' ? 'text-[#111315]' : 'text-white';
  const subtextColor = tone === 'light' ? 'text-[#5F6368]' : 'text-zinc-400';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/hackradar-logo.svg?v=6"
        alt="HackRadar by HackLab"
        className={`${iconSize} rounded-xl shrink-0 shadow-xs`}
      />
      <div className="leading-none">
        <div className={`${textSize} font-display font-extrabold tracking-tight flex items-center`}>
          <span className={primaryColor}>Hack</span>
          <span className="text-[#0066FF]">Radar</span>
          <svg
            viewBox="0 0 16 16"
            className="w-3 h-3 ml-0.5 -mt-2.5 fill-[#22D3EE]"
            aria-hidden="true"
          >
            <path d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z" />
          </svg>
        </div>
        {showSubtext && (
          <div className={`text-[9px] font-mono-tech uppercase tracking-[0.2em] ${subtextColor} mt-0.5`}>
            by HackLab
          </div>
        )}
      </div>
    </div>
  );
};
