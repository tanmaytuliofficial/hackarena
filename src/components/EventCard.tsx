import React, { useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Globe,
  MapPin,
  Ticket,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import type { EventPlatform, RadarEvent, TrackerStatus } from '@/types/radar';
import { TRACKER_STATUSES, downloadEventIcs } from '@/lib/radarClient';

interface EventCardProps {
  event: RadarEvent;
  trackerStatus?: TrackerStatus;
  onSetTracker: (eventId: string, status: TrackerStatus | null) => void;
  onDeleteCustom?: (eventId: string) => void;
}

const PLATFORM_BADGE: Record<EventPlatform, string> = {
  Devpost: 'bg-[#E8F0FE] text-[#1967D2] dark:bg-sky-500/15 dark:text-sky-300',
  Unstop: 'bg-[#F3E8FD] text-[#7627BB] dark:bg-purple-500/15 dark:text-purple-300',
  Devfolio: 'bg-[#E8F0FE] text-[#185ABC] dark:bg-blue-500/15 dark:text-blue-300',
  HackerEarth: 'bg-[#E4E7FB] text-[#3C40A0] dark:bg-indigo-500/15 dark:text-indigo-300',
  Codeforces: 'bg-[#FCE8E6] text-[#C5221F] dark:bg-rose-500/15 dark:text-rose-300',
  MLH: 'bg-[#FCE8E6] text-[#B31412] dark:bg-red-500/15 dark:text-red-300',
  Community: 'bg-[#E6F4EA] text-[#137333] dark:bg-emerald-500/15 dark:text-emerald-300',
  Custom: 'bg-[#FEF7E0] text-[#B06000] dark:bg-amber-500/15 dark:text-amber-300',
};

const STATUS_BADGE: Record<RadarEvent['status'], string> = {
  'Closing Soon': 'bg-[#FCE8E6] text-[#C5221F] dark:bg-red-500/15 dark:text-red-300',
  Live: 'bg-[#E6F4EA] text-[#137333] dark:bg-emerald-500/15 dark:text-emerald-300',
  Upcoming: 'bg-[#F1F3F4] text-[#5F6368] dark:bg-white/10 dark:text-zinc-300',
};

export const EventCard: React.FC<EventCardProps> = ({
  event,
  trackerStatus,
  onSetTracker,
  onDeleteCustom,
}) => {
  const [imgError, setImgError] = useState(false);
  const showLogo = Boolean(event.thumbnailUrl && !imgError);

  return (
    <article className="group rounded-[24px] border border-[#E3E5E8] dark:border-white/10 bg-white dark:bg-[#121418] hover:border-[#C4C7C5] dark:hover:border-white/25 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-16px_rgba(17,19,21,0.12)] transition-all duration-200 p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        {/* Top Row: Real Imported Logo + Platform + Status */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {showLogo ? (
              <img
                src={event.thumbnailUrl!}
                alt={event.organizer}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-11 h-11 rounded-xl border border-[#E3E5E8] dark:border-white/10 object-contain bg-white p-0.5 shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl border border-[#E3E5E8] dark:border-white/10 bg-[#F8F9FA] dark:bg-white/5 flex items-center justify-center font-display font-bold text-sm text-[#111315] dark:text-white shrink-0">
                {event.title.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`text-[10px] font-mono-tech font-semibold px-2 py-0.5 rounded-full ${PLATFORM_BADGE[event.platform]}`}
                >
                  {event.platform}
                </span>
                {event.indiaFirst && (
                  <span className="text-[10px] font-mono-tech font-medium px-2 py-0.5 rounded-full bg-[#FEF7E0] text-[#B06000] dark:bg-amber-500/15 dark:text-amber-300">
                    IN INDIA
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#5F6368] dark:text-zinc-400 mt-1 truncate">
                {event.organizer}
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 text-[10px] font-mono-tech font-semibold px-2.5 py-0.5 rounded-full ${STATUS_BADGE[event.status]}`}
          >
            {event.status}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base font-display font-bold text-[#111315] dark:text-white group-hover:text-[#1A73E8] dark:group-hover:text-[#60A5FA] transition-colors line-clamp-2 leading-snug">
          {event.title}
        </h3>

        {/* Verified & Eligibility Badges */}
        <div className="flex flex-wrap gap-1.5">
          {event.cashVerified && (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono-tech px-2 py-0.5 rounded-md bg-[#E6F4EA] text-[#137333] dark:bg-emerald-500/15 dark:text-emerald-300 font-medium">
              <CheckCircle2 className="w-3 h-3" />
              CASH VERIFIED
            </span>
          )}
          {event.deadlineVerified && (
            <span className="inline-flex items-center gap-1 text-[10px] font-mono-tech px-2 py-0.5 rounded-md bg-[#E8F0FE] text-[#1967D2] dark:bg-sky-500/15 dark:text-sky-300 font-medium">
              <CheckCircle2 className="w-3 h-3" />
              DEADLINE VERIFIED
            </span>
          )}
          {(event.eligibility || []).slice(0, 3).map((el) => (
            <span
              key={el}
              className="text-[10px] px-2 py-0.5 rounded-md bg-[#F8F9FA] dark:bg-white/[0.05] border border-[#E3E5E8] dark:border-white/10 text-[#5F6368] dark:text-zinc-300"
            >
              {el}
            </span>
          ))}
          {(!event.eligibility || event.eligibility.length === 0) &&
            event.themes.slice(0, 3).map((theme) => (
              <span
                key={theme}
                className="text-[10px] px-2 py-0.5 rounded-md bg-[#F8F9FA] dark:bg-white/[0.05] border border-[#E3E5E8] dark:border-white/10 text-[#5F6368] dark:text-zinc-300"
              >
                {theme}
              </span>
            ))}
        </div>

        {/* Metadata grid */}
        <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-[#5F6368] dark:text-zinc-400">
          <div className="flex items-center gap-1.5 truncate">
            <Clock className="w-3.5 h-3.5 text-[#1A73E8] shrink-0" />
            <span className="truncate">{event.deadlineLabel}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            {event.mode === 'Online' ? (
              <Globe className="w-3.5 h-3.5 text-[#137333] dark:text-emerald-400 shrink-0" />
            ) : (
              <MapPin className="w-3.5 h-3.5 text-[#C5221F] dark:text-rose-400 shrink-0" />
            )}
            <span className="truncate">
              {event.mode} • {event.location}
            </span>
          </div>
          {event.registrationFee && (
            <div className="flex items-center gap-1.5 truncate">
              <Ticket className="w-3.5 h-3.5 text-[#7627BB] dark:text-purple-400 shrink-0" />
              <span className="truncate">Reg: {event.registrationFee}</span>
            </div>
          )}
          {typeof event.participantsCount === 'number' && event.participantsCount > 0 && (
            <div className="flex items-center gap-1.5 truncate">
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>{event.participantsCount.toLocaleString()} builders</span>
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-[#F1F3F4] dark:border-white/[0.08] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {event.prizePool ? (
            <div className="inline-flex items-center gap-1 text-xs font-display font-bold text-[#111315] dark:text-white mr-1">
              <Trophy className="w-3.5 h-3.5 text-[#B06000] dark:text-amber-400 shrink-0" />
              <span className="truncate max-w-[100px]">{event.prizePool}</span>
            </div>
          ) : (
            <div className="relative flex items-center">
              <Bookmark
                className={`w-3.5 h-3.5 mr-1 ${
                  trackerStatus ? 'text-[#1A73E8] fill-[#1A73E8]' : 'text-[#80868B]'
                }`}
              />
              <select
                aria-label={`Track ${event.title}`}
                value={trackerStatus || ''}
                onChange={(e) =>
                  onSetTracker(
                    event.id,
                    (e.target.value || null) as TrackerStatus | null
                  )
                }
                className="bg-[#F8F9FA] dark:bg-white/5 hover:bg-[#F1F3F4] dark:hover:bg-white/10 border border-[#E3E5E8] dark:border-white/10 rounded-full px-2 py-1 text-[11px] font-medium text-[#111315] dark:text-zinc-200 focus:outline-none focus:border-[#1A73E8] cursor-pointer"
              >
                <option value="" className="dark:bg-[#121418]">+ Track</option>
                {TRACKER_STATUSES.map((st) => (
                  <option key={st} value={st} className="dark:bg-[#121418]">
                    {st}
                  </option>
                ))}
              </select>
            </div>
          )}

          {event.prizePool && (
            <button
              type="button"
              title={trackerStatus ? `Tracked: ${trackerStatus}` : 'Save to Wishlist'}
              onClick={() =>
                onSetTracker(event.id, trackerStatus ? null : 'Interested')
              }
              className="p-1.5 rounded-full bg-[#F8F9FA] dark:bg-white/5 hover:bg-[#F1F3F4] dark:hover:bg-white/10 border border-[#E3E5E8] dark:border-white/10 cursor-pointer"
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${
                  trackerStatus ? 'text-[#1A73E8] fill-[#1A73E8]' : 'text-[#5F6368] dark:text-zinc-400'
                }`}
              />
            </button>
          )}

          <button
            type="button"
            title="Add to Calendar (.ics)"
            onClick={() => downloadEventIcs(event)}
            className="p-1.5 rounded-full bg-[#F8F9FA] dark:bg-white/5 hover:bg-[#F1F3F4] dark:hover:bg-white/10 border border-[#E3E5E8] dark:border-white/10 text-[#5F6368] dark:text-zinc-400 hover:text-[#111315] dark:hover:text-white transition-colors cursor-pointer"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
          </button>

          {event.isCustom && onDeleteCustom && (
            <button
              type="button"
              title="Remove custom event"
              onClick={() => onDeleteCustom(event.id)}
              className="p-1.5 rounded-full bg-[#F8F9FA] dark:bg-white/5 hover:bg-[#FCE8E6] border border-[#E3E5E8] dark:border-white/10 text-[#5F6368] hover:text-[#C5221F] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <a
          href={event.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#111315] dark:bg-white hover:bg-[#1A73E8] dark:hover:bg-[#2CE574] text-white dark:text-[#111315] text-xs font-semibold transition-colors"
        >
          <span>Apply</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </article>
  );
};
