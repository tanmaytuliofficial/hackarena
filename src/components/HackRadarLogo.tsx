import React from 'react';

interface HackRadarLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtext?: boolean;
}

export const HackRadarLogo: React.FC<HackRadarLogoProps> = ({
  size = 'md',
  showSubtext = true,
}) => {
  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/hackradar-logo.svg"
        alt="Hackradar by HackLab"
        className={`${iconSize} rounded-xl shrink-0`}
      />
      <div className="leading-none">
        <div className={`${textSize} font-extrabold tracking-tight`}>
          <span className="text-white">Hack</span>
          <span className="text-[#D9A85B]">radar</span>
        </div>
        {showSubtext && (
          <div className="text-[9px] font-mono-tech uppercase tracking-[0.22em] text-zinc-400 mt-1">
            by HackLab
          </div>
        )}
      </div>
    </div>
  );
};
