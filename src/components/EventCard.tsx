import React, { useState } from 'react';
import { CalendarPlus, ExternalLink, Trash2 } from 'lucide-react';
import type { RadarEvent, TrackerStatus } from '@/types/radar';
import { TRACKER_STATUSES, downloadEventIcs } from '@/lib/radarClient';

interface EventCardProps {
  event: RadarEvent;
  trackerStatus?: TrackerStatus;
  onSetTracker: (eventId: string, status: TrackerStatus | null) => void;
  onDeleteCustom?: (eventId: string) => void;
}

export interface DaysRingInfo {
  numericDays: number | null;
  ringValue: string;
  ringSub: string;
  isUrgent: boolean;
  isExpired: boolean;
}

export function parseDaysLeft(endDate: string | null, deadlineLabel: string): number | null {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  if (endDate) {
    const ms = new Date(endDate).getTime();
    if (!Number.isNaN(ms)) {
      return Math.ceil((ms - startOfToday) / 86400000);
    }
  }

  const label = (deadlineLabel || '').trim();
  if (!label) return null;

  const lower = label.toLowerCase();
  if (lower.includes('today')) return 0;
  if (lower.includes('expired') || lower.includes('ended') || lower.includes('closed')) return -1;

  const daysMatch = lower.match(/(\d+)\s*day/);
  if (daysMatch) return Number.parseInt(daysMatch[1], 10);

  const hoursMatch = lower.match(/(\d+)\s*hour/);
  if (hoursMatch) return 0;

  const monthMatch = lower.match(/(\d+)\s*month/);
  if (monthMatch) return Number.parseInt(monthMatch[1], 10) * 30;
  if (lower.includes('about 1 month')) return 30;

  const parsedMs = Date.parse(label);
  if (!Number.isNaN(parsedMs)) {
    return Math.ceil((parsedMs - startOfToday) / 86400000);
  }

  return null;
}

export function getDaysRingInfo(event: RadarEvent): DaysRingInfo {
  const days = parseDaysLeft(event.endDate, event.deadlineLabel);

  if (days === null) {
    return {
      numericDays: null,
      ringValue: 'TBD',
      ringSub: 'Open',
      isUrgent: false,
      isExpired: false,
    };
  }

  if (days < 0) {
    return {
      numericDays: days,
      ringValue: '0',
      ringSub: 'Closed',
      isUrgent: true,
      isExpired: true,
    };
  }

  if (days === 0) {
    return {
      numericDays: 0,
      ringValue: '0',
      ringSub: 'Today',
      isUrgent: true,
      isExpired: false,
    };
  }

  return {
    numericDays: days,
    ringValue: String(days),
    ringSub: days === 1 ? 'day' : 'days',
    isUrgent: days < 30,
    isExpired: false,
  };
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  trackerStatus,
  onSetTracker,
  onDeleteCustom,
}) => {
  const [imgError, setImgError] = useState(false);
  const showLogo = Boolean(event.thumbnailUrl && !imgError);
  const ring = getDaysRingInfo(event);

  const cityText =
    event.location && event.location.toLowerCase() !== 'online'
      ? event.location
      : event.mode;

  const buildersText =
    event.participantsCount && event.participantsCount > 0
      ? `${event.participantsCount.toLocaleString()} builders`
      : 'Open entry';

  const ringStrokeClass = ring.isUrgent
    ? 'border-[#FF6B4A] text-[#FF6B4A]'
    : ring.numericDays === null
      ? 'border-white/20 text-[#A3A8D0]'
      : 'border-[#F4F5FF]/70 text-[#F4F5FF]';

  return (
    <article
      className="group flex flex-col gap-3 px-4 py-3.5 sm:px-5 md:flex-row md:items-center md:justify-between md:gap-4 transition-colors duration-150 hover:bg-white/[0.04]"
    >
      {/* Line 1 on mobile / Left group on desktop: Logo + Name + City + Mobile Ring */}
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#0D1030]">
          {showLogo ? (
            <img
              src={event.thumbnailUrl ?? undefined}
              alt={`${event.title} logo`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="font-bricolage text-sm font-bold text-[#A3A8D0]">
              {event.title.slice(0, 2).toUpperCase()}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-bricolage truncate text-base font-bold tracking-tight text-[#F4F5FF]">
              {event.title}
            </h3>
            {event.indiaFirst && (
              <span className="hidden sm:inline-block shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[11px] font-medium text-[#A3A8D0]">
                India
              </span>
            )}
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#A3A8D0]">
            <span className="truncate">{cityText}</span>
            <span aria-hidden="true" className="text-white/25">•</span>
            <span className="shrink-0">{event.platform}</span>
            {event.registrationFee && event.registrationFee !== 'Free' && (
              <>
                <span aria-hidden="true" className="text-white/25">•</span>
                <span className="shrink-0">{event.registrationFee}</span>
              </>
            )}
          </div>
        </div>

        {/* Days left ring on mobile (right side of line 1) */}
        <div
          className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full border-[1.5px] md:hidden ${ringStrokeClass}`}
          title={event.deadlineLabel || 'Deadline'}
        >
          <span className="font-bricolage text-sm font-bold leading-none">
            {ring.ringValue}
          </span>
          <span className="mt-0.5 text-[9px] font-medium uppercase tracking-wider text-[#A3A8D0]">
            {ring.ringSub}
          </span>
        </div>
      </div>

      {/* Line 2 on mobile / Right columns on desktop: Builders | Days Ring | Track | Apply */}
      <div className="flex items-center justify-between gap-3 md:justify-end md:gap-5">
        <div className="min-w-[96px] text-left md:text-right">
          <p className="text-xs font-medium text-[#A3A8D0]">{buildersText}</p>
          <p className="text-[11px] text-[#A3A8D0]/70">
            {event.deadlineVerified ? 'Verified' : event.status}
          </p>
        </div>

        {/* Days left thin circular ring on desktop */}
        <div
          className={`hidden h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full border-[1.5px] md:flex ${ringStrokeClass}`}
          title={event.deadlineLabel || 'Deadline'}
        >
          <span className="font-bricolage text-sm font-bold leading-none">
            {ring.ringValue}
          </span>
          <span className="mt-0.5 text-[9px] font-medium uppercase tracking-wider text-[#A3A8D0]">
            {ring.ringSub}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <label className="sr-only" htmlFor={`track-${event.id}`}>
            Track {event.title}
          </label>
          <select
            id={`track-${event.id}`}
            value={trackerStatus ?? ''}
            onChange={(e) =>
              onSetTracker(
                event.id,
                (e.target.value || null) as TrackerStatus | null
              )
            }
            className={`min-h-[44px] cursor-pointer rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] ${
              trackerStatus
                ? 'border-white/25 bg-white/10 text-[#F4F5FF]'
                : 'border-white/10 bg-transparent text-[#A3A8D0] hover:border-white/25 hover:text-[#F4F5FF]'
            }`}
          >
            <option value="" className="bg-[#161A45] text-[#F4F5FF]">
              + Track
            </option>
            {TRACKER_STATUSES.map((s) => (
              <option key={s} value={s} className="bg-[#161A45] text-[#F4F5FF]">
                {s}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => downloadEventIcs(event)}
            title="Add to calendar (.ics)"
            aria-label={`Add ${event.title} to calendar`}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/10 text-[#A3A8D0] transition-colors hover:border-white/25 hover:text-[#F4F5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
          >
            <CalendarPlus className="h-4 w-4" />
          </button>

          {onDeleteCustom && (
            <button
              type="button"
              onClick={() => onDeleteCustom(event.id)}
              title="Delete custom event"
              aria-label={`Delete ${event.title}`}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/10 text-[#A3A8D0] transition-colors hover:border-[#FF6B4A]/50 hover:text-[#FF6B4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}

          <a
            href={event.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#FF6B4A] px-4 text-xs font-semibold text-[#0D1030] transition-colors hover:bg-[#FF7F62] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#161A45]"
          >
            <span>Apply</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
};
