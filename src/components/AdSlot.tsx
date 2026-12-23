import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Megaphone, Sparkles } from 'lucide-react';
import type { SponsoredAd } from '@/data/ads';

export const AdBanner: React.FC<{ ad: SponsoredAd }> = ({ ad }) => {
  return (
    <div className="rounded-[24px] border border-[#E3E5E8] bg-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-[0_8px_28px_-16px_rgba(17,19,21,0.08)]">
      <div className="space-y-2 max-w-2xl">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-tech font-medium uppercase tracking-[0.14em] px-2.5 py-0.5 rounded-full bg-[#F1F3F4] text-[#5F6368]">
            <Megaphone className="w-3 h-3 text-[#1A73E8]" />
            <span>{ad.badge}</span>
          </span>
          <span className="text-xs text-[#80868B] font-medium">{ad.sponsor}</span>
        </div>

        <h3 className="text-lg sm:text-xl font-display font-bold tracking-tight text-[#111315] leading-snug">
          {ad.title}
        </h3>
        <p className="text-xs sm:text-sm text-[#5F6368] leading-relaxed">
          {ad.description}
        </p>
      </div>

      <div className="shrink-0">
        {ad.href.startsWith('/') ? (
          <Link
            to={ad.href}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white text-xs sm:text-sm font-semibold transition-all"
          >
            <span>{ad.ctaLabel}</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        ) : (
          <a
            href={ad.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white text-xs sm:text-sm font-semibold transition-all"
          >
            <span>{ad.ctaLabel}</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        )}
      </div>
    </div>
  );
};

export const NativeAdCard: React.FC<{ ad: SponsoredAd }> = ({ ad }) => {
  return (
    <aside className="rounded-[24px] border border-dashed border-[#DADCE0] bg-[#F8F9FA] p-5 flex flex-col justify-between gap-4 hover:border-[#1A73E8]/50 hover:bg-white transition-all">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-mono-tech font-medium px-2.5 py-0.5 rounded-full bg-[#E8F0FE] text-[#1967D2]">
            <Sparkles className="w-3 h-3" />
            <span>{ad.badge}</span>
          </span>
          <span className="text-[11px] font-mono-tech text-[#80868B]">{ad.sponsor}</span>
        </div>

        <div>
          <h3 className="text-base font-display font-bold text-[#111315] leading-snug">
            {ad.title}
          </h3>
          <p className="text-xs text-[#5F6368] mt-2 leading-relaxed">{ad.description}</p>
        </div>
      </div>

      <div className="pt-3 border-t border-[#E3E5E8] flex items-center justify-between">
        <span className="text-[10px] font-mono-tech uppercase tracking-wider text-[#80868B]">
          Partner Spot
        </span>
        {ad.href.startsWith('/') ? (
          <Link
            to={ad.href}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white text-xs font-semibold transition-all"
          >
            <span>{ad.ctaLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        ) : (
          <a
            href={ad.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white text-xs font-semibold transition-all"
          >
            <span>{ad.ctaLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </aside>
  );
};
