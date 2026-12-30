import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarPlus,
  Check,
  Copy,
  ExternalLink,
  Gem,
  Globe,
  MapPin,
  Share2,
  Trophy,
  Users,
} from 'lucide-react';
import type { RadarEvent } from '@/types/radar';
import {
  downloadEventIcs,
  fetchRadarFeed,
  loadCustomEvents,
  sanitizeHttpUrl,
} from '@/lib/radarClient';
import {
  getPrizePerBuilder,
  isHiddenGem,
  parseDaysLeft,
  trackOutboundClick,
} from '@/lib/eventSignals';
import { copyEventShareLink, findEventBySlugOrId } from '@/lib/eventSlug';
import { shareOrDownloadEventCard } from '@/lib/shareCard';
import { HackRadarLogo } from '@/components/HackRadarLogo';
import { HackLabMark } from '@/components/HackLabMark';
import { useTheme } from '@/contexts/ThemeContext';

const SPLASH_DURATION_MS = 3200;

interface EventDetailPageProps {
  showIntroSplash?: boolean;
}

export const EventDetailPage: React.FC<EventDetailPageProps> = ({
  showIntroSplash = false,
}) => {
  const params = useParams<{ id?: string; slug?: string }>();
  const rawParam = params.slug || params.id || '';
  const { theme } = useTheme();
  const [event, setEvent] = useState<RadarEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [splashDone, setSplashDone] = useState(!showIntroSplash);
  const [splashFading, setSplashFading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [bannerError, setBannerError] = useState(false);

  useEffect(() => {
    if (!showIntroSplash) return;
    const fadeTimer = setTimeout(() => setSplashFading(true), SPLASH_DURATION_MS - 350);
    const doneTimer = setTimeout(() => setSplashDone(true), SPLASH_DURATION_MS);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [showIntroSplash, rawParam]);

  useEffect(() => {
    let active = true;
    const decoded = rawParam ? decodeURIComponent(rawParam) : '';
    const customMatch = findEventBySlugOrId(loadCustomEvents(), decoded);
    if (customMatch) {
      setEvent(customMatch);
      setLoading(false);
      return;
    }

    fetchRadarFeed(false)
      .then((feed) => {
        if (!active) return;
        const found = findEventBySlugOrId(feed.events, decoded);
        setEvent(found);
      })
      .catch(() => {
        if (active) setEvent(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [rawParam]);

  useEffect(() => {
    if (!event) return;
    document.title = `${event.title} — HackRadar`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        `${event.title} (${event.platform}) • ${event.prizePool || event.mode} • ${event.deadlineLabel} — tracked live on HackRadar.`
      );
    }
    return () => {
      document.title = 'HackRadar By HackLab';
    };
  }, [event]);

  const handleCopyLink = async () => {
    if (!event) return;
    const ok = await copyEventShareLink(event);
    if (ok) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    }
  };

  const handleShareCard = async () => {
    if (!event) return;
    setShareState('busy');
    const res = await shareOrDownloadEventCard(event);
    setShareState(res === 'failed' ? 'idle' : 'done');
    if (res !== 'failed') setTimeout(() => setShareState('idle'), 2000);
  };

  // Branded 3.2s HackRadar by HackLab splash screen on shared links
  if (!splashDone) {
    return (
      <div
        className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#000000] text-white px-6 transition-opacity duration-300 ${
          splashFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {/* Deep blue ambient radial glow (mirrors HackLab shared-link style) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(29, 78, 216, 0.28) 0%, rgba(15, 23, 42, 0.14) 36%, rgba(0, 0, 0, 1) 68%)',
          }}
        />

        <div className="relative z-10 flex flex-col items-center text-center gap-5 max-w-md">
          <div className="text-[10px] sm:text-[11px] font-mono-tech uppercase tracking-[0.28em] text-neutral-400">
            Welcome to
          </div>

          <div className="flex flex-col items-center gap-3">
            <HackRadarLogo size="md" tone="dark" showSubtext={false} />
            <div className="inline-flex items-center gap-2 text-[11px] font-mono-tech uppercase tracking-[0.26em] text-neutral-300">
              <span>by</span>
              <span className="inline-flex items-center gap-1.5 text-white font-semibold tracking-[0.22em]">
                <span className="w-4 h-4 rounded-sm bg-blue-600/20 border border-blue-400/30 flex items-center justify-center p-0.5">
                  <HackLabMark className="w-full h-full" />
                </span>
                HACKLAB
              </span>
            </div>
          </div>

          {/* 3 pulsing minimal blue dots */}
          <div className="flex items-center gap-2 pt-1" aria-hidden="true">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
            <span
              className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"
              style={{ animationDelay: '180ms' }}
            />
            <span
              className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse"
              style={{ animationDelay: '360ms' }}
            />
          </div>

          {event && (
            <p className="text-xs text-neutral-400 line-clamp-1 pt-1">
              Opening <span className="text-neutral-200 font-medium">{event.title}</span>…
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setSplashDone(true)}
          className="relative z-10 mt-10 rounded-full border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] px-4 py-1.5 text-[11px] font-medium text-neutral-400 hover:text-white transition-colors cursor-pointer"
        >
          Skip →
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#000000] text-slate-500 dark:text-neutral-400 flex items-center justify-center text-sm">
        Loading event...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#000000] text-slate-900 dark:text-white flex flex-col items-center justify-center p-6 text-center gap-4">
        <h1 className="font-bricolage text-2xl font-bold">Event not found</h1>
        <p className="text-sm text-slate-500 dark:text-neutral-400 max-w-md">
          This listing may have closed or rotated off the live feed.
        </p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black px-5 py-2.5 text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Browse Live Radar
        </Link>
      </div>
    );
  }

  const days = parseDaysLeft(event.endDate, event.deadlineLabel);
  const deadlineText =
    days === null
      ? event.deadlineLabel || 'Not listed'
      : days < 0
        ? 'Closed'
        : days === 0
          ? 'Closing today'
          : `${days} days left`;
  const hiddenGem = isHiddenGem(event);
  const prizePerBuilder = getPrizePerBuilder(event);

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#000000] text-slate-900 dark:text-neutral-100">
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#0A0A0A]/90 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/dashboard">
            <HackRadarLogo size="sm" tone={theme} />
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/15 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:border-blue-500 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Radar</span>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <article className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] overflow-hidden shadow-sm">
          <div className="relative h-48 sm:h-64 bg-gradient-to-br from-[#0A0A0A] via-[#0B1220] to-[#111827] overflow-hidden">
            {event.bannerUrl && !bannerError && (
              <img
                src={event.bannerUrl}
                alt={`${event.title} banner`}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="w-full h-full object-cover opacity-80"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-white/15 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-mono-tech font-semibold text-white">
                  {event.platform}
                </span>
                <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-mono-tech font-semibold text-white">
                  {event.category}
                </span>
                {event.indiaFirst && (
                  <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-black">
                    India
                  </span>
                )}
                {event.deadlineExtended && (
                  <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-semibold text-black">
                    Extended
                  </span>
                )}
              </div>
              <h1 className="font-bricolage text-2xl sm:text-4xl font-extrabold text-white leading-tight">
                {event.title}
              </h1>
              <p className="text-xs sm:text-sm text-neutral-300">by {event.organizer}</p>
            </div>
          </div>

          <div className="p-5 sm:p-8 space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0A0A0A] p-3.5">
                <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-neutral-400">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  <span>Prize Pool</span>
                </div>
                <div className="font-bricolage text-base font-bold mt-1">
                  {event.prizePool || 'Not listed'}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0A0A0A] p-3.5">
                <div className="text-[11px] text-slate-500 dark:text-neutral-400">Deadline</div>
                <div className="font-bricolage text-base font-bold mt-1 text-blue-600 dark:text-blue-400">
                  {deadlineText}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0A0A0A] p-3.5">
                <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-neutral-400">
                  {event.mode === 'Online' ? <Globe className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
                  <span>Mode / City</span>
                </div>
                <div className="text-sm font-semibold mt-1 truncate">
                  {event.city || event.location || event.mode}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0A0A0A] p-3.5">
                <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-neutral-400">
                  <Users className="w-3.5 h-3.5" />
                  <span>Builders</span>
                </div>
                <div className="font-bricolage text-base font-bold mt-1">
                  {event.participantsCount && event.participantsCount > 0
                    ? event.participantsCount.toLocaleString()
                    : 'Not listed'}
                </div>
              </div>
            </div>

            {hiddenGem && prizePerBuilder !== null && (
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 flex items-start gap-2.5 text-xs text-emerald-900 dark:text-emerald-200">
                <Gem className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  <strong>Low Competition Pick:</strong> Real prize pool with fewer than 500 builders
                  (~₹{prizePerBuilder.toLocaleString('en-IN')} prize pool per builder).
                </span>
              </div>
            )}

            <div className="space-y-2">
              <h2 className="text-[11px] font-mono-tech uppercase tracking-widest text-slate-400">
                About
              </h2>
              <p className="text-sm text-slate-700 dark:text-neutral-300 leading-relaxed">
                {event.description || 'Not listed'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-slate-100 dark:border-white/10">
              <a
                href={sanitizeHttpUrl(event.url)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackOutboundClick(event)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black px-6 text-xs font-semibold hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white transition-colors"
              >
                <span>Apply now</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => downloadEventIcs(event)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/15 px-4 text-xs font-semibold cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4" />
                <span>Add to calendar</span>
              </button>
              <button
                type="button"
                onClick={handleShareCard}
                disabled={shareState === 'busy'}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/15 px-4 text-xs font-semibold cursor-pointer"
              >
                {shareState === 'done' ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
                <span>{shareState === 'done' ? 'Shared!' : 'Share card'}</span>
              </button>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/15 px-4 text-xs font-semibold cursor-pointer"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                <span>{copiedLink ? 'Link copied' : 'Copy link'}</span>
              </button>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
};

export default EventDetailPage;
