import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Megaphone, Sparkles } from 'lucide-react';
import type { SponsoredAd } from '@/data/ads';

const ACCENT_STYLES: Record<
  SponsoredAd['accent'],
  { border: string; bg: string; badge: string; button: string }
> = {
  amber: {
    border: 'border-amber-500/30 hover:border-amber-400/60',
    bg: 'bg-gradient-to-r from-amber-500/[0.09] via-[#150D0B] to-red-500/[0.06]',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    button: 'bg-amber-400 hover:bg-amber-300 text-[#1A0808]',
  },
  sky: {
    border: 'border-sky-500/30 hover:border-sky-400/60',
    bg: 'bg-gradient-to-r from-sky-500/[0.09] via-[#0E1116] to-indigo-500/[0.06]',
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
    button: 'bg-sky-400 hover:bg-sky-300 text-[#07111A]',
  },
  emerald: {
    border: 'border-emerald-500/30 hover:border-emerald-400/60',
    bg: 'bg-gradient-to-r from-emerald-500/[0.09] via-[#0C1410] to-teal-500/[0.06]',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    button: 'bg-emerald-400 hover:bg-emerald-300 text-[#06150E]',
  },
};

export const AdBanner: React.FC<{ ad: SponsoredAd }> = ({ ad }) => {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#120F0D] via-[#0C0A09] to-[#080707] p-6 sm:p-8 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]">
      {/* Subtle top hairline gold accent */}
      <div
        className="pointer-events-none absolute top-0 left-8 right-8 h-px opacity-50"
        style={{
          background:
            'linear-gradient(90deg, transparent, rgba(217,168,91,0.7), transparent)',
        }}
      />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-tech font-semibold uppercase tracking-[0.18em] px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[#D9A85B]">
              <Megaphone className="w-3 h-3" />
              <span>{ad.badge}</span>
            </span>
            <span className="text-xs text-zinc-500 font-medium">{ad.sponsor}</span>
          </div>

          <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white leading-snug">
            {ad.title}
          </h3>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            {ad.description}
          </p>
        </div>

        <div className="shrink-0 flex items-center gap-3">
          {ad.href.startsWith('/') ? (
            <Link
              to={ad.href}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D9A85B] hover:bg-[#F7DC9C] text-[#140E09] text-xs sm:text-sm font-bold shadow-[0_8px_24px_rgba(217,168,91,0.18)] transition-all"
            >
              <span>{ad.ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          ) : (
            <a
              href={ad.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D9A85B] hover:bg-[#F7DC9C] text-[#140E09] text-xs sm:text-sm font-bold shadow-[0_8px_24px_rgba(217,168,91,0.18)] transition-all"
            >
              <span>{ad.ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export const NativeAdCard: React.FC<{ ad: SponsoredAd }> = ({ ad }) => {
  const style = ACCENT_STYLES[ad.accent];
  return (
    <aside
      className={`rounded-2xl border border-dashed ${style.border} ${style.bg} p-5 flex flex-col justify-between gap-4 transition-all`}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 text-[10px] font-mono-tech font-semibold px-2.5 py-0.5 rounded-full border ${style.badge}`}
          >
            <Sparkles className="w-3 h-3" />
            <span>{ad.badge}</span>
          </span>
          <span className="text-[10px] font-mono-tech text-zinc-400">{ad.sponsor}</span>
        </div>

        <div>
          <h3 className="text-base font-bold text-white leading-snug">{ad.title}</h3>
          <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{ad.description}</p>
        </div>
      </div>

      <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between">
        <span className="text-[10px] font-mono-tech uppercase tracking-wider text-zinc-500">
          Partner Promotion
        </span>
        {ad.href.startsWith('/') ? (
          <Link
            to={ad.href}
            className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${style.button}`}
          >
            <span>{ad.ctaLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        ) : (
          <a
            href={ad.href}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${style.button}`}
          >
            <span>{ad.ctaLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </aside>
  );
};
