import React from 'react';
import {
  ArrowUpDown,
  Flame,
  Gem,
  Globe2,
  MapPin,
  Pin,
  Radio,
  RotateCcw,
  Tag,
  Ticket,
  Trophy,
  Wifi,
} from 'lucide-react';
import type { EventMode, EventPlatform, EventStatus, PlatformHealth } from '@/types/radar';

export type DockSortOption = 'urgency' | 'deadline' | 'prize' | 'title' | 'participants';

export const NEAR_ME_CITIES = [
  'All',
  'Bengaluru',
  'Delhi NCR',
  'Pune',
  'Hyderabad',
  'Mumbai',
  'Chennai',
  'Jaipur',
  'Online',
] as const;

interface RadarControlDockProps {
  sources: PlatformHealth[];
  platform: 'All' | EventPlatform;
  onPlatformChange: (p: 'All' | EventPlatform) => void;
  indiaOnly: boolean;
  onToggleIndia: () => void;
  cashOnly: boolean;
  onToggleCash: () => void;
  freeOnly: boolean;
  onToggleFree: () => void;
  lowCompOnly: boolean;
  onToggleLowComp: () => void;
  soloOnly: boolean;
  onToggleSolo: () => void;
  beginnerOnly: boolean;
  onToggleBeginner: () => void;
  hardwareOnly: boolean;
  onToggleHardware: () => void;
  travelOnly: boolean;
  onToggleTravel: () => void;
  cityFilter: string;
  pinnedCity: string | null;
  onPinCity: (city: string | null) => void;
  onCityChange: (city: string) => void;
  modeFilter: 'All' | EventMode;
  onModeChange: (m: 'All' | EventMode) => void;
  statusFilter: 'All' | EventStatus;
  onStatusChange: (st: 'All' | EventStatus) => void;
  themeFilter: string;
  allThemes: string[];
  onThemeChange: (t: string) => void;
  sortBy: DockSortOption;
  onSortChange: (s: DockSortOption) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

const SOURCE_ACCENT: Record<string, { bar: string; dot: string; activeText: string }> = {
  Unstop: {
    bar: 'bg-[#2563EB]',
    dot: 'bg-[#2563EB]',
    activeText: 'text-[#2563EB] dark:text-blue-400',
  },
  Devpost: {
    bar: 'bg-[#0EA5E9]',
    dot: 'bg-[#0EA5E9]',
    activeText: 'text-[#0284C7] dark:text-sky-400',
  },
  Devfolio: {
    bar: 'bg-[#10B981]',
    dot: 'bg-[#10B981]',
    activeText: 'text-[#059669] dark:text-emerald-400',
  },
  MLH: {
    bar: 'bg-[#E11D48]',
    dot: 'bg-[#E11D48]',
    activeText: 'text-rose-600 dark:text-rose-400',
  },
  Luma: {
    bar: 'bg-[#8B5CF6]',
    dot: 'bg-[#8B5CF6]',
    activeText: 'text-violet-600 dark:text-violet-400',
  },
  Hack2Skill: {
    bar: 'bg-[#14B8A6]',
    dot: 'bg-[#14B8A6]',
    activeText: 'text-teal-600 dark:text-teal-400',
  },
  'Dyso Medias': {
    bar: 'bg-[#F43F5E]',
    dot: 'bg-[#F43F5E]',
    activeText: 'text-rose-600 dark:text-rose-400',
  },
  CTFtime: {
    bar: 'bg-[#F59E0B]',
    dot: 'bg-[#F59E0B]',
    activeText: 'text-amber-600 dark:text-amber-400',
  },
  HackerEarth: {
    bar: 'bg-[#64748B]',
    dot: 'bg-[#64748B]',
    activeText: 'text-slate-700 dark:text-slate-300',
  },
  Codeforces: {
    bar: 'bg-[#FF6B35]',
    dot: 'bg-[#FF6B35]',
    activeText: 'text-[#EA580C] dark:text-orange-400',
  },
  CodeChef: {
    bar: 'bg-[#A16207]',
    dot: 'bg-[#A16207]',
    activeText: 'text-amber-800 dark:text-amber-300',
  },
  LeetCode: {
    bar: 'bg-[#EAB308]',
    dot: 'bg-[#EAB308]',
    activeText: 'text-yellow-700 dark:text-yellow-400',
  },
};

const DEFAULT_ACCENT = {
  bar: 'bg-slate-400',
  dot: 'bg-slate-400',
  activeText: 'text-slate-900 dark:text-white',
};

const MODE_OPTIONS: Array<{ id: 'All' | EventMode; label: string; icon?: React.ReactNode }> = [
  { id: 'All', label: 'All' },
  { id: 'Online', label: 'Online', icon: <Wifi className="w-3 h-3" /> },
  { id: 'In-Person', label: 'In-Person', icon: <MapPin className="w-3 h-3" /> },
  { id: 'Hybrid', label: 'Hybrid' },
];

export const RadarControlDock: React.FC<RadarControlDockProps> = ({
  sources,
  platform,
  onPlatformChange,
  indiaOnly,
  onToggleIndia,
  cashOnly,
  onToggleCash,
  freeOnly,
  onToggleFree,
  lowCompOnly,
  onToggleLowComp,
  soloOnly,
  onToggleSolo,
  beginnerOnly,
  onToggleBeginner,
  hardwareOnly,
  onToggleHardware,
  travelOnly,
  onToggleTravel,
  cityFilter,
  pinnedCity,
  onPinCity,
  onCityChange,
  modeFilter,
  onModeChange,
  statusFilter,
  onStatusChange,
  themeFilter,
  allThemes,
  onThemeChange,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onClearFilters,
}) => {
  const totalFromSources = sources.reduce((sum, s) => sum + (s.count || 0), 0);

  const activeFilterCount =
    (platform !== 'All' ? 1 : 0) +
    (indiaOnly ? 1 : 0) +
    (cashOnly ? 1 : 0) +
    (freeOnly ? 1 : 0) +
    (lowCompOnly ? 1 : 0) +
    (soloOnly ? 1 : 0) +
    (beginnerOnly ? 1 : 0) +
    (hardwareOnly ? 1 : 0) +
    (travelOnly ? 1 : 0) +
    (cityFilter !== 'All' ? 1 : 0) +
    (modeFilter !== 'All' ? 1 : 0) +
    (statusFilter !== 'All' ? 1 : 0) +
    (themeFilter !== 'All' ? 1 : 0);

  return (
    <section
      aria-label="Sources and filters"
      className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#111111] shadow-sm overflow-hidden"
    >
      {/* Top Band: Interactive Live Source Signal Distribution Meter */}
      {sources.length > 0 && (
        <div className="px-4 sm:px-5 pt-4 pb-3.5 border-b border-slate-100 dark:border-white/[0.07] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-tech font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-neutral-500">
                <Radio className="w-3.5 h-3.5 text-blue-500" />
                Live Source Feed
              </span>
              {platform !== 'All' && (
                <span className="rounded-full bg-slate-100 dark:bg-white/[0.08] px-2 py-0.5 text-[10px] font-mono-tech font-semibold text-slate-600 dark:text-neutral-300">
                  Filtered: {platform}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => onPlatformChange('All')}
              className={`text-[11px] font-semibold transition-colors cursor-pointer ${
                platform === 'All'
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All ({totalFromSources})
            </button>
          </div>

          <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06] gap-[2px]">
            {sources.map((s) => {
              if (!s.count || totalFromSources === 0) return null;
              const pct = Math.max((s.count / totalFromSources) * 100, 2);
              const accent = SOURCE_ACCENT[s.platform] || DEFAULT_ACCENT;
              const isActive = platform === s.platform;
              const isDimmed = platform !== 'All' && !isActive;

              return (
                <button
                  key={s.platform}
                  type="button"
                  title={`${s.platform}: ${s.count} events`}
                  aria-label={`Filter by ${s.platform} (${s.count} events)`}
                  onClick={() => onPlatformChange(isActive ? 'All' : s.platform)}
                  style={{ width: `${pct}%` }}
                  className={`h-full transition-all duration-200 cursor-pointer first:rounded-l-full last:rounded-r-full ${accent.bar} ${
                    isDimmed ? 'opacity-25 hover:opacity-70' : 'opacity-100'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
            {sources.map((s) => {
              const accent = SOURCE_ACCENT[s.platform] || DEFAULT_ACCENT;
              const isActive = platform === s.platform;
              const isDimmed = platform !== 'All' && !isActive;

              return (
                <button
                  key={s.platform}
                  type="button"
                  onClick={() => onPlatformChange(isActive ? 'All' : s.platform)}
                  className={`group inline-flex items-center gap-1.5 py-0.5 border-b-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xs ${
                    isActive
                      ? 'border-current ' + accent.activeText
                      : isDimmed
                        ? 'border-transparent text-slate-400 dark:text-neutral-500 hover:text-slate-700 dark:hover:text-neutral-200'
                        : 'border-transparent text-slate-700 dark:text-neutral-200 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      s.ok && s.count > 0 ? accent.dot : 'bg-rose-500'
                    }`}
                  />
                  <span className="text-[11px] font-semibold">{s.platform}</span>
                  <span className="font-mono-tech text-[10px] opacity-70">{s.count}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Middle Band: City / "Near Me" Quick Selector */}
      <div className="px-4 sm:px-5 py-2 border-b border-slate-100 dark:border-white/[0.06] flex items-center gap-1.5 overflow-x-auto">
        <span className="inline-flex items-center gap-1 text-[10px] font-mono-tech uppercase tracking-wider text-slate-400 dark:text-neutral-500 mr-1 shrink-0">
          <MapPin className="w-3 h-3 text-blue-500" />
          City:
        </span>
        {NEAR_ME_CITIES.map((c) => {
          const active = cityFilter === c;
          const isPinned = pinnedCity === c && c !== 'All';
          return (
            <button
              key={c}
              type="button"
              onClick={() => onCityChange(active && c !== 'All' ? 'All' : c)}
              className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-black'
                  : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-white/[0.07] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {isPinned && <Pin className="w-2.5 h-2.5 text-blue-500" />}
              <span>{c === 'All' ? 'All Cities' : c}</span>
            </button>
          );
        })}
        {cityFilter !== 'All' && (
          <button
            type="button"
            onClick={() => onPinCity(pinnedCity === cityFilter ? null : cityFilter)}
            title={
              pinnedCity === cityFilter
                ? `Unpin ${cityFilter} as default city`
                : `Remember ${cityFilter} as my default city`
            }
            className={`shrink-0 ml-1 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold transition-colors cursor-pointer ${
              pinnedCity === cityFilter
                ? 'border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400'
                : 'border-slate-200 dark:border-white/15 text-slate-500 dark:text-neutral-400 hover:border-blue-500 hover:text-blue-500'
            }`}
          >
            <Pin className="w-2.5 h-2.5" />
            <span>{pinnedCity === cityFilter ? 'Pinned' : 'Pin'}</span>
          </button>
        )}
      </div>

      {/* Bottom Band: Unified Control Deck */}
      <div className="px-4 sm:px-5 py-2.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5 bg-slate-50/60 dark:bg-[#0A0A0A]">
        <div className="flex flex-wrap items-center gap-1.5">
          <div
            role="group"
            aria-label="Event mode"
            className="inline-flex items-center rounded-xl bg-slate-200/70 dark:bg-white/[0.06] p-1 gap-0.5 max-w-full overflow-x-auto"
          >
            {MODE_OPTIONS.map((opt) => {
              const active = modeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onModeChange(active && opt.id !== 'All' ? 'All' : opt.id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    active
                      ? 'bg-white dark:bg-[#1F1F1F] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {opt.icon}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <span className="hidden sm:block h-5 w-px bg-slate-200 dark:bg-white/10" aria-hidden="true" />

          <button
            type="button"
            onClick={onToggleIndia}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              indiaOnly
                ? 'bg-blue-600 border-blue-600 text-white shadow-xs shadow-blue-500/25'
                : 'bg-white dark:bg-[#111111] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-slate-300 dark:hover:border-white/25'
            }`}
          >
            <Globe2 className="w-3 h-3" />
            <span>India First</span>
          </button>

          <button
            type="button"
            onClick={onToggleCash}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              cashOnly
                ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-xs shadow-amber-500/25'
                : 'bg-white dark:bg-[#111111] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-amber-400/60'
            }`}
          >
            <Trophy className="w-3 h-3" />
            <span>Cash Only</span>
          </button>

          <button
            type="button"
            onClick={onToggleFree}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              freeOnly
                ? 'bg-sky-600 border-sky-600 text-white shadow-xs shadow-sky-500/25'
                : 'bg-white dark:bg-[#111111] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-sky-400/60'
            }`}
          >
            <Ticket className="w-3 h-3" />
            <span>Free Entry</span>
          </button>

          <button
            type="button"
            onClick={onToggleLowComp}
            title="Real cash prize with fewer than 500 builders"
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              lowCompOnly
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs shadow-emerald-500/25'
                : 'bg-white dark:bg-[#111111] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-emerald-400/60'
            }`}
          >
            <Gem className="w-3 h-3" />
            <span>Low Comp</span>
          </button>

          <button
            type="button"
            onClick={onToggleSolo}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold border transition-all cursor-pointer ${
              soloOnly
                ? 'bg-slate-900 dark:bg-white border-slate-900 dark:border-white text-white dark:text-black'
                : 'bg-white dark:bg-[#111111] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-slate-400'
            }`}
          >
            <span>Solo OK</span>
          </button>

          <button
            type="button"
            onClick={onToggleBeginner}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold border transition-all cursor-pointer ${
              beginnerOnly
                ? 'bg-slate-900 dark:bg-white border-slate-900 dark:border-white text-white dark:text-black'
                : 'bg-white dark:bg-[#111111] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-slate-400'
            }`}
          >
            <span>Beginner</span>
          </button>

          <button
            type="button"
            onClick={onToggleHardware}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold border transition-all cursor-pointer ${
              hardwareOnly
                ? 'bg-slate-900 dark:bg-white border-slate-900 dark:border-white text-white dark:text-black'
                : 'bg-white dark:bg-[#111111] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-slate-400'
            }`}
          >
            <span>Hardware / IoT</span>
          </button>

          <button
            type="button"
            onClick={onToggleTravel}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold border transition-all cursor-pointer ${
              travelOnly
                ? 'bg-slate-900 dark:bg-white border-slate-900 dark:border-white text-white dark:text-black'
                : 'bg-white dark:bg-[#111111] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-slate-400'
            }`}
          >
            <span>Travel Paid</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onStatusChange(statusFilter === 'Closing Soon' ? 'All' : 'Closing Soon')
            }
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] ${
              statusFilter === 'Closing Soon'
                ? 'bg-[#FF6B35] border-[#FF6B35] text-white shadow-xs shadow-orange-500/25'
                : 'bg-white dark:bg-[#111111] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-[#FF6B35]/50'
            }`}
          >
            <Flame className="w-3 h-3" />
            <span>Closing Soon</span>
          </button>

          <button
            type="button"
            onClick={() => onStatusChange(statusFilter === 'Live' ? 'All' : 'Live')}
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              statusFilter === 'Live'
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs shadow-emerald-500/25'
                : 'bg-white dark:bg-[#111111] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-emerald-400/60'
            }`}
          >
            <span>Live</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <div className="relative inline-flex items-center flex-1 sm:flex-none min-w-0 max-w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] px-2.5 h-9 hover:border-slate-300 dark:hover:border-white/25 transition-colors">
            <Tag className="w-3.5 h-3.5 text-slate-400 mr-1.5 shrink-0 pointer-events-none" />
            <select
              aria-label="Filter by theme"
              value={themeFilter}
              onChange={(e) => onThemeChange(e.target.value)}
              className="w-full min-w-0 max-w-full sm:max-w-[180px] truncate bg-transparent text-[11px] font-semibold text-slate-700 dark:text-neutral-200 focus:outline-none cursor-pointer pr-1"
            >
              {allThemes.map((t) => (
                <option key={t} value={t} className="bg-white dark:bg-[#111111]">
                  {t === 'All' ? 'All Themes' : t}
                </option>
              ))}
            </select>
          </div>

          <div className="relative inline-flex items-center flex-1 sm:flex-none min-w-0 max-w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] px-2.5 h-9 hover:border-slate-300 dark:hover:border-white/25 transition-colors">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 mr-1.5 shrink-0 pointer-events-none" />
            <select
              aria-label="Sort events"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as DockSortOption)}
              className="w-full min-w-0 bg-transparent text-[11px] font-semibold text-slate-700 dark:text-neutral-200 focus:outline-none cursor-pointer pr-1"
            >
              <option value="urgency" className="bg-white dark:bg-[#111111]">
                Urgency &amp; India
              </option>
              <option value="deadline" className="bg-white dark:bg-[#111111]">
                Deadline
              </option>
              <option value="prize" className="bg-white dark:bg-[#111111]">
                Highest Prize (₹)
              </option>
              <option value="participants" className="bg-white dark:bg-[#111111]">
                Most Builders
              </option>
              <option value="title" className="bg-white dark:bg-[#111111]">
                A to Z
              </option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              title="Reset all filters"
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 hover:bg-rose-500/15 px-3 h-9 text-[11px] font-semibold text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
