import React, { useState } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  MapPin,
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
  badgeText: string;
  subText: string;
  tone: 'urgent' | 'soon' | 'normal' | 'muted';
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
      badgeText: event.deadlineLabel || 'Open',
      subText: 'Deadline open',
      tone: 'muted',
    };
  }
  if (days < 0) {
    return {
      badgeText: 'Closed',
      subText: 'Submissions ended',
      tone: 'muted',
    };
  }
  if (days === 0) {
    return {
      badgeText: 'Closing today',
      subText: 'Ends today',
      tone: 'urgent',
    };
  }
  if (days < 14) {
    return {
      badgeText: `${days}d left`,
      subText: 'Closing soon',
      tone: 'urgent',
    };
  }
  if (days <= 30) {
    return {
      badgeText: `${days}d left`,
      subText: 'This month',
      tone: 'soon',
    };
  }
  return {
    badgeText: `${days}d left`,
    subText: event.endDate ? event.endDate.slice(0, 10) : 'Open',
    tone: 'normal',
  };
}

const URGENCY_STYLES: Record<DeadlineDisplay['tone'], string> = {
  urgent:
    'bg-rose-500/10 text-rose-600 border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30',
  soon:
    'bg-amber-500/10 text-amber-700 border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  normal:
    'bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  muted:
    'bg-slate-500/10 text-slate-600 border-slate-500/20 dark:bg-slate-400/10 dark:text-slate-300 dark:border-slate-400/20',
};

export const EventCard: React.FC<EventCardProps> = ({
  event,
  trackerStatus,
  onSetTracker,
  onDeleteCustom,
}) => {
  const [imgError, setImgError] = useState(false);
  const showLogo = Boolean(event.thumbnailUrl && !imgError);
  const deadline = getDeadlineDisplay(event);

  const initials = event.title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  return (
    <article className="group relative flex flex-col justify-between rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#11162B] p-5 shadow-sm hover:shadow-xl hover:shadow-indigo-500/10 dark:hover:shadow-indigo-950/50 hover:border-indigo-300/80 dark:hover:border-indigo-400/35 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 transition-all duration-200">
      <div>
        {/* Top Row: Platform + Badges + Urgency Pill */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-white/[0.07] px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
              {event.platform}
            </span>
            {event.indiaFirst && (
              <span className="inline-flex items-center rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200/70 dark:border-indigo-400/25 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                India
              </span>
            )}
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold shrink-0 ${URGENCY_STYLES[deadline.tone]}`}
            title={deadline.subText}
          >
            <Clock className="w-3 h-3" />
            <span>{deadline.badgeText}</span>
          </span>
        </div>

        {/* Logo + Title + Organizer */}
        <div className="flex items-start gap-3.5 mb-3.5">
          <div className="w-12 h-12 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1E] flex items-center justify-center overflow-hidden shrink-0">
            {showLogo ? (
              <img
                src={event.thumbnailUrl ?? undefined}
                alt={`${event.title} logo`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-bricolage text-sm font-bold text-indigo-600 dark:text-indigo-300">
                {initials || 'HR'}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="font-bricolage text-base font-bold leading-snug text-slate-900 dark:text-white line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors">
              {event.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {event.organizer}
            </p>
          </div>
        </div>

        {/* Themes */}
        {event.themes.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {event.themes.slice(0, 3).map((t) => (
              <span
                key={t}
                className="rounded-md bg-slate-100/90 dark:bg-white/[0.05] px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        {/* Metadata Grid */}
        <div className="grid grid-cols-2 gap-y-2 gap-x-3 rounded-xl bg-slate-50/90 dark:bg-[#0B0F1E]/70 border border-slate-200/60 dark:border-white/[0.06] p-3 text-xs text-slate-600 dark:text-slate-300 mb-4">
          <div className="flex items-center gap-1.5 min-w-0">
            {event.mode === 'Online' ? (
              <Globe className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
            ) : (
              <MapPin className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
            )}
            <span className="truncate">{event.location || event.mode}</span>
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {event.participantsCount !== null && event.participantsCount > 0
                ? `${event.participantsCount.toLocaleString()} builders`
                : 'Open entry'}
            </span>
          </div>

          {event.prizePool ? (
            <div className="flex items-center gap-1.5 min-w-0 col-span-2 text-amber-700 dark:text-amber-300 font-semibold">
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{event.prizePool}</span>
            </div>
          ) : null}

          <div className="flex items-center gap-1.5 min-w-0 col-span-2 text-slate-500 dark:text-slate-400">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="truncate">
              Fee: {event.registrationFee || 'Not listed'}
              {event.teamSize && event.teamSize !== 'Not listed' ? ` • Team ${event.teamSize}` : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-white/[0.07]">
        <div className="flex items-center gap-1.5">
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
            className={`min-h-[40px] cursor-pointer rounded-xl border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              trackerStatus
                ? 'border-indigo-500/40 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200 dark:border-indigo-400/40'
                : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B0F1E] text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-white/25'
            }`}
          >
            <option value="" className="bg-white dark:bg-[#11162B]">
              + Track
            </option>
            {TRACKER_STATUSES.map((s) => (
              <option key={s} value={s} className="bg-white dark:bg-[#11162B]">
                {s}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => downloadEventIcs(event)}
            title="Add to calendar (.ics)"
            aria-label={`Add ${event.title} to calendar`}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B0F1E] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.06] hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <CalendarPlus className="h-4 w-4" />
          </button>

          {onDeleteCustom && (
            <button
              type="button"
              onClick={() => onDeleteCustom(event.id)}
              title="Delete custom event"
              aria-label={`Delete ${event.title}`}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B0F1E] text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>

        <a
          href={event.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-indigo-500 px-4 text-xs font-semibold text-white hover:bg-indigo-600 dark:hover:bg-indigo-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          <span>Apply</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
};
