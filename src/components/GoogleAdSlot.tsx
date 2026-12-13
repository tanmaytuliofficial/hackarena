import React, { useEffect, useRef } from 'react';
import { AdBanner, NativeAdCard } from '@/components/AdSlot';
import type { SponsoredAd } from '@/data/ads';

interface GoogleAdSlotProps {
  variant: 'banner' | 'infeed';
  slotId?: string;
  fallbackAd: SponsoredAd;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

const ADSENSE_CLIENT = import.meta.env.VITE_ADSENSE_CLIENT as string | undefined;

export const GoogleAdSlot: React.FC<GoogleAdSlotProps> = ({
  variant,
  slotId,
  fallbackAd,
}) => {
  const pushedRef = useRef(false);
  const effectiveSlot =
    slotId ||
    (variant === 'banner'
      ? (import.meta.env.VITE_ADSENSE_SLOT_BANNER as string | undefined)
      : (import.meta.env.VITE_ADSENSE_SLOT_INFEED as string | undefined));

  const isAdSenseActive = Boolean(
    ADSENSE_CLIENT &&
      ADSENSE_CLIENT.startsWith('ca-pub-') &&
      effectiveSlot
  );

  useEffect(() => {
    if (!isAdSenseActive || pushedRef.current) return;

    if (!document.querySelector('script[data-hackradar-adsense="true"]')) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
      script.crossOrigin = 'anonymous';
      script.setAttribute('data-hackradar-adsense', 'true');
      document.head.appendChild(script);
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {
      // Ignore AdSense push errors during hot-reload
    }
  }, [isAdSenseActive]);

  if (!isAdSenseActive) {
    return variant === 'banner' ? (
      <AdBanner ad={fallbackAd} />
    ) : (
      <NativeAdCard ad={fallbackAd} />
    );
  }

  return (
    <div
      className={
        variant === 'banner'
          ? 'rounded-2xl border border-white/10 bg-[#110C0D]/70 p-3 overflow-hidden'
          : 'rounded-2xl border border-white/10 bg-[#110C0D]/70 p-4 flex items-center justify-center min-h-[240px] overflow-hidden'
      }
    >
      <ins
        className="adsbygoogle block w-full"
        style={{ display: 'block' }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={effectiveSlot}
        data-ad-format={variant === 'banner' ? 'horizontal' : 'fluid'}
        data-full-width-responsive="true"
      />
    </div>
  );
};
