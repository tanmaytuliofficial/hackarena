import React, { useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  CalendarPlus,
  Check,
  Globe,
  MapPin,
  Ticket,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import type { RadarEvent, TrackerStatus } from '@/types/radar';
import { TRACKER_STATUSES, downloadEventIcs } from '@/lib/radarClient';

interface EventCardProps {
  event: RadarEvent;
  trackerStatus?: TrackerStatus;
  onSetTracker: (eventId: string, status: TrackerStatus | null) => void;
  onDeleteCustom?: (eventId: string) => void;
}

interface DeadlineDisplay {
  bigText: string;
  subText: string;
  bgClass: string;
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

function getDeadlineDisplay(event: RadarEvent): DeadlineDisplay {
  const days = parseDaysLeft(event.endDate, event.deadlineLabel);

  if (days === null) {
    return {
      bigText: 'TBD',
      subText: 'DEADLINE OPEN',
      bgClass: 'bg-[#FFB8E6]',
    };
  }

  if (days < 0) {
    return {
      bigText: 'ENDED',
      subText: 'EXPIRED',
      bgClass: 'bg-[#FF5A36]',
    };
  }

  if (days === 0) {
    return {
      bigText: 'TODAY',
      subText: 'CLOSING TODAY',
      bgClass: 'bg-[#FF5A36]',
    };
  }

  if (days < 30) {
    return {
      bigText: String(days),
      subText: days === 1 ? 'DAY LEFT' : 'DAYS LEFT',
      bgClass: 'bg-[#FF5A36]',
    };
  }

  if (days <= 40) {
    return {
      bigText: String(days),
      subText: 'DAYS LEFT',
      bgClass: 'bg-[#D7FF4A]',
    };
  }

  return {
    bigText: String(days),
    subText: 'DAYS LEFT',
    bgClass: 'bg-[#FFB8E6]',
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
  const deadline = getDeadlineDisplay(event);

  return (
    <article className="group rounded-[24px] border-[3px] border-[#10102B] dark:border-[#EEF0FF] bg-white dark:bg-[#1B1B40] text-[#10102B] dark:text-[#EEF0FF] shadow-[8px_8px_0_#10102B] dark:shadow-[8px_8px_0_#EEF0FF] hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[10px_10px_0_#10102B] dark:hover:shadow-[10px_10px_0_#EEF0FF] motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 transition-all duration-150 overflow-hidden flex flex-col justify-between">
      {/* Top Coloured Block with HUGE Days Left */}
      <div
        className={`${deadline.bgClass} text-[#10102B] px-5 py-4 border-b-[3px] border-[#10102B] dark:border-[#EEF0FF] flex items-end justify-between gap-3`}
      >
        <div>
          <div className="font-bricolage text-4xl sm:text-5xl leading-none tracking-tight">
            {deadline.bigText}
          </div>
          <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider mt-1">
            {deadline.subText}
          </div>
        </div>

        <div className="text-right space-y-1">
          <span className="inline-block rounded-full border-2 border-[#10102B] bg-white px-2.5 py-0.5 text-[10px] font-mono-tech font-bold uppercase text-[#10102B]">
            {event.platform}
          </span>
          {event.prizePool && (
            <div className="flex items-center justify-end gap-1 text-xs font-extrabold text-[#10102B]">
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate max-w-[120px]">{event.prizePool}</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          {/* Logo + Organizer + Title */}
          <div className="flex items-start gap-3">
            {showLogo ? (
              <img
                src={event.thumbnailUrl!}
                alt={event.organizer}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-12 h-12 rounded-2xl border-2 border-[#10102B] dark:border-[#EEF0FF] object-contain bg-white p-0.5 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-2xl border-2 border-[#10102B] dark:border-[#EEF0FF] bg-[#EEF0FF] dark:bg-[#10102B] flex items-center justify-center font-bricolage text-lg text-[#10102B] dark:text-[#EEF0FF] shrink-0">
                {event.title.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#10102B]/70 dark:text-[#EEF0FF]/75 truncate">
                {event.organizer}
              </p>
              <h3 className="font-bricolage text-lg leading-snug text-[#10102B] dark:text-[#EEF0FF] line-clamp-2 mt-0.5">
                {event.title}
              </h3>
            </div>
          </div>

          {/* Badges: Deadline Verified + India + Themes */}
          <div className="flex flex-wrap gap-1.5">
            {event.deadlineVerified && (
              <span className="inline-flex items-center gap-1 rounded-full border-2 border-[#10102B] bg-[#D7FF4A] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#10102B]">
                <Check className="w-3 h-3 stroke-[3]" />
                Deadline verified
              </span>
            )}
            {event.indiaFirst && (
              <span className="rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] bg-[#EEF0FF] dark:bg-[#10102B] px-2.5 py-0.5 text-[10px] font-bold uppercase">
                India First
              </span>
            )}
            {(event.eligibility && event.eligibility.length > 0
              ? event.eligibility
              : event.themes
            )
              .slice(0, 2)
              .map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border-2 border-[#10102B]/25 dark:border-[#EEF0FF]/30 px-2.5 py-0.5 text-[10px] font-semibold"
                >
                  {tag}
                </span>
              ))}
          </div>

          {/* Metadata: Mode, City, Fee, Builder Count */}
          <div className="grid grid-cols-2 gap-2 pt-1 text-xs font-medium text-[#10102B]/80 dark:text-[#EEF0FF]/80">
            <div className="flex items-center gap-1.5 truncate">
              {event.mode === 'Online' ? (
                <Globe className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <MapPin className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="truncate">
                {event.mode} • {event.location}
              </span>
            </div>

            <div className="flex items-center gap-1.5 truncate">
              <Ticket className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Fee: {event.registrationFee || 'Free'}</span>
            </div>

            {typeof event.participantsCount === 'number' && event.participantsCount > 0 && (
              <div className="flex items-center gap-1.5 truncate col-span-2">
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>{event.participantsCount.toLocaleString()} builders</span>
              </div>
            )}
          </div>
        </div>

        {/* Actions: Black Apply Now, Outlined Track, Calendar, Bookmark */}
        <div className="pt-3 border-t-2 border-[#10102B]/15 dark:border-[#EEF0FF]/20 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <select
              aria-label={`Track ${event.title}`}
              value={trackerStatus || ''}
              onChange={(e) =>
                onSetTracker(
                  event.id,
                  (e.target.value || null) as TrackerStatus | null
                )
              }
              className="min-h-[44px] rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] bg-white dark:bg-[#10102B] px-3 text-xs font-semibold text-[#10102B] dark:text-[#EEF0FF] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] dark:focus-visible:outline-[#D7FF4A] cursor-pointer"
            >
              <option value="">Track</option>
              {TRACKER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <button
              type="button"
              title="Add to Calendar (.ics)"
              aria-label={`Add ${event.title} to calendar`}
              onClick={() => downloadEventIcs(event)}
              className="min-w-[44px] min-h-[44px] rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] bg-white dark:bg-[#10102B] flex items-center justify-center text-[#10102B] dark:text-[#EEF0FF] hover:bg-[#D7FF4A] hover:text-[#10102B] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] dark:focus-visible:outline-[#D7FF4A] transition-colors cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" />
            </button>

            <button
              type="button"
              title={trackerStatus ? `Bookmarked: ${trackerStatus}` : 'Bookmark'}
              aria-label={`Bookmark ${event.title}`}
              onClick={() =>
                onSetTracker(event.id, trackerStatus ? null : 'Interested')
              }
              className={`min-w-[44px] min-h-[44px] rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] flex items-center justify-center focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] dark:focus-visible:outline-[#D7FF4A] transition-colors cursor-pointer ${
                trackerStatus
                  ? 'bg-[#D7FF4A] text-[#10102B]'
                  : 'bg-white dark:bg-[#10102B] text-[#10102B] dark:text-[#EEF0FF] hover:bg-[#FFB8E6] hover:text-[#10102B]'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${trackerStatus ? 'fill-[#10102B]' : ''}`} />
            </button>

            {event.isCustom && onDeleteCustom && (
              <button
                type="button"
                title="Remove custom event"
                aria-label={`Delete ${event.title}`}
                onClick={() => onDeleteCustom(event.id)}
                className="min-w-[44px] min-h-[44px] rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] bg-white dark:bg-[#10102B] flex items-center justify-center text-[#FF5A36] hover:bg-[#FF5A36] hover:text-[#10102B] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <a
            href={event.url}
            target="_blank"
            rel="noreferrer"
            className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] bg-[#10102B] dark:bg-[#EEF0FF] text-white dark:text-[#10102B] hover:bg-[#2F35E8] hover:text-white dark:hover:bg-[#D7FF4A] dark:hover:text-[#10102B] px-4 text-xs font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] dark:focus-visible:outline-[#D7FF4A] transition-colors"
          >
            <span>Apply now</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </article>
  );
};
