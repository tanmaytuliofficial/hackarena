import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Filter,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import {
  downloadEventsCsv,
  fetchRadarFeed,
  loadCustomEvents,
  loadTrackerMap,
  saveCustomEvents,
  saveTrackerMap,
} from '@/lib/radarClient';
import type {
  EventCategory,
  EventMode,
  EventPlatform,
  EventStatus,
  PlatformHealth,
  RadarEvent,
  TrackedEventEntry,
  TrackerStatus,
} from '@/types/radar';
import { EventCard } from '@/components/EventCard';
import { AddEventModal } from '@/components/AddEventModal';
import { GoogleAdSlot } from '@/components/GoogleAdSlot';
import { HackRadarLogo } from '@/components/HackRadarLogo';
import { Footer } from '@/components/Footer';
import { BANNER_ADS, NATIVE_FEED_ADS } from '@/data/ads';

type TabFilter = 'All' | EventCategory | 'Tracked';
type SortOption = 'urgency' | 'title' | 'participants';

const PLATFORMS: Array<'All' | EventPlatform> = [
  'All',
  'Unstop',
  'Devpost',
  'Devfolio',
  'HackerEarth',
  'Codeforces',
  'MLH',
  'Community',
  'Custom',
];

function playRadarPing() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.26);
  } catch {
    // Ignore audio errors when autoplay is restricted
  }
}

export const RadarPage: React.FC = () => {
  const { user, signOut } = useAuth();

  const [remoteEvents, setRemoteEvents] = useState<RadarEvent[]>([]);
  const [customEvents, setCustomEvents] = useState<RadarEvent[]>(() => loadCustomEvents());
  const [tracker, setTracker] = useState<Record<string, TrackedEventEntry>>(() =>
    loadTrackerMap()
  );
  const [sources, setSources] = useState<PlatformHealth[]>([]);
  const [refreshedAt, setRefreshedAt] = useState<string | null>(null);
  const [nextRefreshAt, setNextRefreshAt] = useState<number>(() => Date.now() + 3600 * 1000);
  const [countdownLabel, setCountdownLabel] = useState('59m 59s');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signalOn, setSignalOn] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'csv' | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<TabFilter>('All');
  const [platform, setPlatform] = useState<'All' | EventPlatform>('All');
  const [modeFilter, setModeFilter] = useState<'All' | EventMode>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | EventStatus>('All');
  const [themeFilter, setThemeFilter] = useState<string>('All');
  const [indiaOnly, setIndiaOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('urgency');

  const loadFeed = useCallback(async (force = false) => {
    if (force) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const feed = await fetchRadarFeed(force);
      setRemoteEvents(feed.events);
      setSources(feed.sources);
      setRefreshedAt(feed.refreshedAt);
      const nextMs = new Date(feed.nextRefreshAt).getTime();
      setNextRefreshAt(Number.isNaN(nextMs) ? Date.now() + 3600 * 1000 : nextMs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach radar feed.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadFeed(false);
  }, [loadFeed]);

  // 1-hour auto-refresh countdown & trigger
  useEffect(() => {
    const interval = setInterval(() => {
      const diffMs = nextRefreshAt - Date.now();
      if (diffMs <= 0) {
        loadFeed(true);
        return;
      }
      const totalSec = Math.floor(diffMs / 1000);
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      setCountdownLabel(`${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`);
    }, 1000);
    return () => clearInterval(interval);
  }, [nextRefreshAt, loadFeed]);

  const allEvents = useMemo(
    () => [...customEvents, ...remoteEvents],
    [customEvents, remoteEvents]
  );

  const allThemes = useMemo(() => {
    const set = new Set<string>();
    for (const ev of allEvents) {
      for (const t of ev.themes) set.add(t);
    }
    return ['All', ...Array.from(set).sort()];
  }, [allEvents]);

  const counts = useMemo(() => {
    return {
      All: allEvents.length,
      Hackathon: allEvents.filter((e) => e.category === 'Hackathon').length,
      Competition: allEvents.filter((e) => e.category === 'Competition').length,
      'Tech Event': allEvents.filter((e) => e.category === 'Tech Event').length,
      Tracked: allEvents.filter((e) => Boolean(tracker[e.id])).length,
    };
  }, [allEvents, tracker]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allEvents.filter((ev) => {
      if (tab === 'Tracked' && !tracker[ev.id]) return false;
      if (tab !== 'All' && tab !== 'Tracked' && ev.category !== tab) return false;
      if (platform !== 'All' && ev.platform !== platform) return false;
      if (modeFilter !== 'All' && ev.mode !== modeFilter) return false;
      if (statusFilter !== 'All' && ev.status !== statusFilter) return false;
      if (indiaOnly && !ev.indiaFirst) return false;
      if (themeFilter !== 'All' && !ev.themes.includes(themeFilter)) return false;

      if (q) {
        const haystack = `${ev.title} ${ev.organizer} ${ev.platform} ${ev.category} ${ev.location} ${ev.themes.join(' ')} ${ev.prizePool || ''} ${ev.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'title') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'participants') {
      return [...list].sort(
        (a, b) => (b.participantsCount || 0) - (a.participantsCount || 0)
      );
    }
    return list;
  }, [
    allEvents,
    tracker,
    tab,
    platform,
    modeFilter,
    statusFilter,
    indiaOnly,
    themeFilter,
    search,
    sortBy,
  ]);

  const handleSetTracker = (eventId: string, status: TrackerStatus | null) => {
    setTracker((prev) => {
      const next = { ...prev };
      if (!status) {
        delete next[eventId];
      } else {
        next[eventId] = {
          eventId,
          status,
          updatedAt: new Date().toISOString(),
        };
      }
      saveTrackerMap(next);
      return next;
    });
  };

  const handleAddCustomEvents = (newOnes: RadarEvent[]) => {
    setCustomEvents((prev) => {
      const next = [...newOnes, ...prev];
      saveCustomEvents(next);
      return next;
    });
  };

  const handleDeleteCustom = (eventId: string) => {
    setCustomEvents((prev) => {
      const next = prev.filter((e) => e.id !== eventId);
      saveCustomEvents(next);
      return next;
    });
  };

  const handleToggleSignal = () => {
    const next = !signalOn;
    setSignalOn(next);
    if (next) playRadarPing();
  };

  const hasActiveFilters =
    search !== '' ||
    tab !== 'All' ||
    platform !== 'All' ||
    modeFilter !== 'All' ||
    statusFilter !== 'All' ||
    themeFilter !== 'All' ||
    indiaOnly;

  const clearFilters = () => {
    setSearch('');
    setTab('All');
    setPlatform('All');
    setModeFilter('All');
    setStatusFilter('All');
    setThemeFilter('All');
    setIndiaOnly(false);
  };

  return (
    <div className="min-h-screen bg-[#090708] text-[#F5F7F8]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#090708]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <HackRadarLogo size="sm" />
          </Link>

          <div className="flex items-center gap-2.5">
            <a
              href="https://hacklab-5tg.pages.dev/team"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs text-zinc-300 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>HackLab Portal</span>
            </a>

            <button
              type="button"
              onClick={() => downloadEventsCsv(filteredEvents, tracker)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs text-zinc-200 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline text-xs text-zinc-400 truncate max-w-[160px]">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-zinc-200 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#0055FF] to-[#0099FF] text-white text-xs font-bold hover:brightness-110 transition-all"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Log In / HackLab SSO</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Compact Dashboard Header + Actions */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Live Radar
              </h1>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-tech px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                NEXT SYNC {countdownLabel}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Find Your Next Big opportunity with Hackradar — refreshed every hour across all platforms.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSignal}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                signalOn
                  ? 'bg-[#D9A85B] text-[#140E09] border-[#D9A85B]'
                  : 'bg-white/[0.04] text-zinc-300 border-white/10 hover:bg-white/[0.08]'
              }`}
            >
              {signalOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>Signal</span>
            </button>

            <button
              type="button"
              onClick={() => loadFeed(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-xs font-semibold text-white transition-all cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#D9A85B] ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Scanning...' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={() => setModalMode('csv')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-xs font-semibold text-zinc-200 transition-all cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#D9A85B]" />
              <span>Upload CSV</span>
            </button>

            <button
              type="button"
              onClick={() => setModalMode('add')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D9A85B] hover:bg-[#F7DC9C] text-[#140E09] text-xs font-bold transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Hackathon</span>
            </button>
          </div>
        </section>

        {/* Live KPI Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-amber-500/20 bg-[#150A0B] p-4">
            <div className="text-[10px] font-mono-tech uppercase tracking-widest text-zinc-400">
              ON THE GRID
            </div>
            <div className="text-3xl font-extrabold text-amber-400 mt-1 font-mono-tech">
              {allEvents.length}
            </div>
          </div>
          <div className="rounded-2xl border border-amber-500/20 bg-[#150A0B] p-4">
            <div className="text-[10px] font-mono-tech uppercase tracking-widest text-zinc-400">
              IN INDIA 🇮🇳
            </div>
            <div className="text-3xl font-extrabold text-amber-400 mt-1 font-mono-tech">
              {allEvents.filter((e) => e.indiaFirst).length}
            </div>
          </div>
          <div className="rounded-2xl border border-amber-500/20 bg-[#150A0B] p-4">
            <div className="text-[10px] font-mono-tech uppercase tracking-widest text-zinc-400">
              WITH PRIZE POOL
            </div>
            <div className="text-3xl font-extrabold text-amber-400 mt-1 font-mono-tech">
              {allEvents.filter((e) => Boolean(e.prizePool)).length}
            </div>
          </div>
          <div className="rounded-2xl border border-amber-500/20 bg-[#150A0B] p-4">
            <div className="text-[10px] font-mono-tech uppercase tracking-widest text-zinc-400">
              LAST PIT STOP
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-amber-300 mt-2 font-mono-tech truncate">
              {refreshedAt
                ? new Date(refreshedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : 'Scanning...'}
            </div>
          </div>
        </section>

        {/* Platform Health Strip */}
        {sources.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-tech">
            <span className="text-zinc-400 mr-1">SOURCES:</span>
            {sources.map((s) => (
              <button
                key={s.platform}
                type="button"
                onClick={() =>
                  setPlatform((prev) => (prev === s.platform ? 'All' : s.platform))
                }
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                  platform === s.platform
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:border-white/25'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    s.ok ? 'bg-emerald-400' : 'bg-zinc-500'
                  }`}
                />
                <span>{s.platform}</span>
                <span className="text-zinc-400">({s.count})</span>
              </button>
            ))}
          </div>
        )}

        {/* Search + Category Tabs + Multi-Platform Filters */}
        <section className="rounded-2xl border border-white/10 bg-[#110C0D]/80 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search hackathons, competitions, tech events, platforms, prizes, or cities..."
                className="w-full rounded-xl bg-black/40 border border-white/10 pl-10 pr-9 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Platform, Theme & Sort dropdowns */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <select
                aria-label="Filter by platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as 'All' | EventPlatform)}
                className="rounded-xl bg-[#1A1113] border border-white/10 px-3 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p === 'All' ? 'All Platforms' : p}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by theme"
                value={themeFilter}
                onChange={(e) => setThemeFilter(e.target.value)}
                className="rounded-xl bg-[#1A1113] border border-white/10 px-3 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                {allThemes.map((t) => (
                  <option key={t} value={t}>
                    {t === 'All' ? 'All Themes' : t}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort events"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="rounded-xl bg-[#1A1113] border border-white/10 px-3 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                <option value="urgency">Sort: Urgency &amp; India First</option>
                <option value="title">Sort: A → Z</option>
                <option value="participants">Sort: Most Builders</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-white/[0.06]">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'All', label: 'All Events' },
                  { id: 'Hackathon', label: 'Hackathons' },
                  { id: 'Competition', label: 'Competitions' },
                  { id: 'Tech Event', label: 'Tech Events' },
                  { id: 'Tracked', label: 'My Tracker' },
                ] as Array<{ id: TabFilter; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    tab === item.id
                      ? 'bg-amber-400 text-[#1A0808]'
                      : 'bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08]'
                  }`}
                >
                  {item.label}{' '}
                  <span className="opacity-75 font-mono-tech">({counts[item.id]})</span>
                </button>
              ))}
            </div>

            {/* Quick Mode / Region / Status Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIndiaOnly((v) => !v)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                  indiaOnly
                    ? 'bg-orange-500/20 border-orange-400 text-orange-200'
                    : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:border-white/25'
                }`}
              >
                🇮🇳 India First
              </button>

              {(['Online', 'In-Person', 'Hybrid'] as EventMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModeFilter((prev) => (prev === m ? 'All' : m))}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                    modeFilter === m
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:border-white/25'
                  }`}
                >
                  {m}
                </button>
              ))}

              {(['Live', 'Closing Soon'] as EventStatus[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter((prev) => (prev === st ? 'All' : st))}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                    statusFilter === st
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-white/[0.03] border-white/10 text-zinc-300 hover:border-white/25'
                  }`}
                >
                  {st}
                </button>
              ))}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-red-300 hover:bg-red-500/15 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Sponsored Partner / Google AdSense Banner */}
        <GoogleAdSlot variant="banner" fallbackAd={BANNER_ADS[0]} />

        {/* Error Banner */}
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200 flex items-center justify-between">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => loadFeed(true)}
              className="underline font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Results Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-64 rounded-2xl border border-white/10 bg-white/[0.03] animate-pulse"
              />
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#110C0D]/70 p-12 text-center space-y-3">
            <Filter className="w-8 h-8 text-amber-400 mx-auto opacity-75" />
            <h3 className="text-base font-bold text-white">No matching events on radar</h3>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              Try clearing your search or platform filters, or add a custom hackathon / upload a CSV.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 text-[#1A0808] text-xs font-bold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Show all events</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredEvents.map((ev, index) => {
              const showNativeAd = (index + 1) % 6 === 0;
              const ad = NATIVE_FEED_ADS[Math.floor(index / 6) % NATIVE_FEED_ADS.length];
              return (
                <React.Fragment key={ev.id}>
                  <EventCard
                    event={ev}
                    trackerStatus={tracker[ev.id]?.status}
                    onSetTracker={handleSetTracker}
                    onDeleteCustom={ev.isCustom ? handleDeleteCustom : undefined}
                  />
                  {showNativeAd && <GoogleAdSlot variant="infeed" fallbackAd={ad} />}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </main>

      <AddEventModal
        mode={modalMode}
        onClose={() => setModalMode(null)}
        onAddEvents={handleAddCustomEvents}
      />

      <Footer />
    </div>
  );
};
