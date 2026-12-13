import React from 'react';
import {
  ArrowUpRight,
  Bookmark,
  CalendarPlus,
  Clock,
  Globe,
  MapPin,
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
  Devpost: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Unstop: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  Devfolio: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  HackerEarth: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  Codeforces: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  MLH: 'bg-red-500/15 text-red-300 border-red-500/30',
  Community: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Custom: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

const STATUS_BADGE: Record<RadarEvent['status'], string> = {
  'Closing Soon': 'bg-red-500/15 text-red-300 border-red-500/35',
  Live: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  Upcoming: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

export const EventCard: React.FC<EventCardProps> = ({
  event,
  trackerStatus,
  onSetTracker,
  onDeleteCustom,
}) => {
  return (
    <article className="group rounded-2xl border border-white/10 bg-[#110C0D]/90 hover:border-amber-500/40 hover:bg-[#160F10] transition-all duration-200 p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3">
        {/* Top Row: Platform + Category + Status */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`text-[10px] font-mono-tech font-semibold px-2.5 py-0.5 rounded-full border ${PLATFORM_BADGE[event.platform]}`}
            >
              {event.platform}
            </span>
            <span className="text-[10px] font-mono-tech px-2.5 py-0.5 rounded-full border border-white/10 bg-white/[0.04] text-zinc-300">
              {event.category}
            </span>
            {event.indiaFirst && (
              <span className="text-[10px] font-mono-tech px-2 py-0.5 rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-300">
                🇮🇳 India
              </span>
            )}
          </div>

          <span
            className={`text-[10px] font-mono-tech font-semibold px-2.5 py-0.5 rounded-full border ${STATUS_BADGE[event.status]}`}
          >
            {event.status}
          </span>
        </div>

        {/* Title & Organizer */}
        <div>
          <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition-colors line-clamp-2 leading-snug">
            {event.title}
          </h3>
          <p className="text-xs text-zinc-400 mt-1 truncate">{event.organizer}</p>
        </div>

        {/* Description */}
        <p className="text-xs text-zinc-400/90 line-clamp-2 leading-relaxed">
          {event.description}
        </p>

        {/* Themes */}
        <div className="flex flex-wrap gap-1.5">
          {event.themes.map((theme) => (
            <span
              key={theme}
              className="text-[10px] px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.07] text-zinc-300"
            >
              {theme}
            </span>
          ))}
        </div>

        {/* Metadata grid */}
        <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-zinc-300">
          <div className="flex items-center gap-1.5 truncate">
            <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{event.deadlineLabel}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            {event.mode === 'Online' ? (
              <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            ) : (
              <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            )}
            <span className="truncate">
              {event.mode} • {event.location}
            </span>
          </div>
          {event.prizePool && (
            <div className="flex items-center gap-1.5 truncate text-amber-300 font-medium">
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{event.prizePool}</span>
            </div>
          )}
          {typeof event.participantsCount === 'number' && event.participantsCount > 0 && (
            <div className="flex items-center gap-1.5 truncate text-zinc-400">
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>{event.participantsCount.toLocaleString()} builders</span>
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <div className="relative flex items-center">
            <Bookmark
              className={`w-3.5 h-3.5 mr-1 ${
                trackerStatus ? 'text-amber-400 fill-amber-400' : 'text-zinc-400'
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
              className="bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-200 focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="" className="bg-[#140E0F] text-zinc-300">
                + Track
              </option>
              {TRACKER_STATUSES.map((st) => (
                <option key={st} value={st} className="bg-[#140E0F] text-white">
                  {st}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            title="Add to Calendar (.ics)"
            onClick={() => downloadEventIcs(event)}
            className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-zinc-300 hover:text-amber-300 transition-colors cursor-pointer"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
          </button>

          {event.isCustom && onDeleteCustom && (
            <button
              type="button"
              title="Remove custom event"
              onClick={() => onDeleteCustom(event.id)}
              className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-red-500/20 border border-white/10 text-zinc-400 hover:text-red-300 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <a
          href={event.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-[#1A0808] border border-amber-500/30 text-xs font-bold transition-all"
        >
          <span>Open</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </article>
  );
};
