import React from 'react';
import {
  ArrowUpDown,
  Flame,
  Globe2,
  MapPin,
  Radio,
  RotateCcw,
  Tag,
  Trophy,
  Wifi,
} from 'lucide-react';
import type { EventMode, EventPlatform, EventStatus, PlatformHealth } from '@/types/radar';

export type DockSortOption = 'urgency' | 'deadline' | 'prize' | 'title' | 'participants';

interface RadarControlDockProps {
  sources: PlatformHealth[];
  platform: 'All' | EventPlatform;
  onPlatformChange: (p: 'All' | EventPlatform) => void;
  indiaOnly: boolean;
  onToggleIndia: () => void;
  cashOnly: boolean;
  onToggleCash: () => void;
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
  HackerEarth: {
    bar: 'bg-[#8B5CF6]',
    dot: 'bg-[#8B5CF6]',
    activeText: 'text-[#7C3AED] dark:text-violet-400',
  },
  Codeforces: {
    bar: 'bg-[#FF6B35]',
    dot: 'bg-[#FF6B35]',
    activeText: 'text-[#EA580C] dark:text-orange-400',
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
          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-tech font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                <Radio className="w-3.5 h-3.5 text-emerald-500" />
                Live Source Feed
              </span>
              {platform !== 'All' && (
                <span className="rounded-full bg-slate-100 dark:bg-white/[0.08] px-2 py-0.5 text-[10px] font-mono-tech font-semibold text-slate-600 dark:text-slate-300">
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

          {/* Proportional Live Signal Bar */}
          <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06] gap-[2px]">
            {sources.map((s) => {
              if (!s.count || totalFromSources === 0) return null;
              const pct = Math.max((s.count / totalFromSources) * 100, 3);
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

          {/* Clickable Source Legend Tabs */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {sources.map((s) => {
              const accent = SOURCE_ACCENT[s.platform] || DEFAULT_ACCENT;
              const isActive = platform === s.platform;
              const isDimmed = platform !== 'All' && !isActive;
              const pct =
                totalFromSources > 0 ? Math.round((s.count / totalFromSources) * 100) : 0;

              return (
                <button
                  key={s.platform}
                  type="button"
                  onClick={() => onPlatformChange(isActive ? 'All' : s.platform)}
                  className={`group inline-flex items-center gap-2 py-1 border-b-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xs ${
                    isActive
                      ? 'border-current ' + accent.activeText
                      : isDimmed
                        ? 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
                        : 'border-transparent text-slate-700 dark:text-slate-200 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      s.ok && s.count > 0 ? accent.dot : 'bg-rose-500'
                    }`}
                  />
                  <span className="text-xs font-semibold">{s.platform}</span>
                  <span className="font-mono-tech text-[11px] opacity-75">
                    {s.count}
                  </span>
                  {pct > 0 && (
                    <span className="hidden sm:inline font-mono-tech text-[10px] opacity-45">
                      {pct}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Band: Unified Control Deck */}
      <div className="px-4 sm:px-5 py-3 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 bg-slate-50/60 dark:bg-[#0A0A0A]">
        {/* Left: Segmented Mode Switcher + Tactile Toggles */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Segmented Format Track */}
          <div
            role="group"
            aria-label="Event mode"
            className="inline-flex items-center rounded-xl bg-slate-200/70 dark:bg-white/[0.06] p-1 gap-0.5"
          >
            {MODE_OPTIONS.map((opt) => {
              const active = modeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onModeChange(active && opt.id !== 'All' ? 'All' : opt.id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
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

          {/* Tactile Signal Toggles */}
          <button
            type="button"
            onClick={onToggleIndia}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              indiaOnly
                ? 'bg-blue-600 border-blue-600 text-white shadow-xs shadow-blue-500/25'
                : 'bg-white dark:bg-[#111111] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-slate-300 dark:hover:border-white/25'
            }`}
          >
            <Globe2 className="w-3.5 h-3.5" />
            <span>India First</span>
          </button>

          <button
            type="button"
            onClick={onToggleCash}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              cashOnly
                ? 'bg-amber-500 border-amber-500 text-slate-950 shadow-xs shadow-amber-500/25'
                : 'bg-white dark:bg-[#111111] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-amber-400/60'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Cash Only</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onStatusChange(statusFilter === 'Closing Soon' ? 'All' : 'Closing Soon')
            }
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] ${
              statusFilter === 'Closing Soon'
                ? 'bg-[#FF6B35] border-[#FF6B35] text-white shadow-xs shadow-orange-500/25'
                : 'bg-white dark:bg-[#111111] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-[#FF6B35]/50'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Closing Soon</span>
          </button>

          <button
            type="button"
            onClick={() => onStatusChange(statusFilter === 'Live' ? 'All' : 'Live')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              statusFilter === 'Live'
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs shadow-emerald-500/25'
                : 'bg-white dark:bg-[#111111] border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-emerald-400/60'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                statusFilter === 'Live' ? 'bg-white' : 'bg-emerald-500'
              }`}
            />
            <span>Live</span>
          </button>
        </div>

        {/* Right: Integrated Theme & Sort Chips + Reset */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="relative inline-flex items-center rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] px-2.5 h-9 hover:border-slate-300 dark:hover:border-white/25 transition-colors">
            <Tag className="w-3.5 h-3.5 text-slate-400 mr-1.5 shrink-0 pointer-events-none" />
            <select
              aria-label="Filter by theme"
              value={themeFilter}
              onChange={(e) => onThemeChange(e.target.value)}
              className="bg-transparent text-[11px] font-semibold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer pr-1"
            >
              {allThemes.map((t) => (
                <option key={t} value={t} className="bg-white dark:bg-[#111111]">
                  {t === 'All' ? 'All Themes' : t}
                </option>
              ))}
            </select>
          </div>

          <div className="relative inline-flex items-center rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] px-2.5 h-9 hover:border-slate-300 dark:hover:border-white/25 transition-colors">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 mr-1.5 shrink-0 pointer-events-none" />
            <select
              aria-label="Sort events"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as DockSortOption)}
              className="bg-transparent text-[11px] font-semibold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer pr-1"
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
