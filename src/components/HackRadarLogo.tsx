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
  const accentColor = tone === 'light' ? 'text-[#111315]' : 'text-white';
  const subtextColor = tone === 'light' ? 'text-[#5F6368]' : 'text-zinc-400';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/hackradar-logo.svg?v=4"
        alt="HackRadar by HackLab"
        className={`${iconSize} rounded-xl shrink-0 shadow-xs`}
      />
      <div className="leading-none">
        <div className={`${textSize} font-display font-extrabold tracking-tight flex items-center gap-0.5`}>
          <span className={primaryColor}>Hack</span>
          <span className={accentColor}>Radar</span>
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#2CE574] ml-0.5 mb-2" />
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
