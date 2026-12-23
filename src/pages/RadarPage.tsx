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
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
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
    <div className="min-h-screen bg-[#F8F9FA] text-[#111315] flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#E3E5E8] bg-white/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="hover:opacity-90 transition-opacity">
            <HackRadarLogo size="sm" tone="light" />
          </Link>

          <div className="flex items-center gap-2.5">
            <a
              href="https://hacklab-5tg.pages.dev/team"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F8F9FA] hover:bg-[#F1F3F4] border border-[#E3E5E8] text-xs font-medium text-[#5F6368] hover:text-[#111315] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>HackLab Portal</span>
            </a>

            <button
              type="button"
              onClick={() => downloadEventsCsv(filteredEvents, tracker)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F8F9FA] hover:bg-[#F1F3F4] border border-[#E3E5E8] text-xs font-medium text-[#111315] transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#1A73E8]" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline text-xs text-[#5F6368] truncate max-w-[160px]">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-xs font-semibold text-white cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white text-xs font-semibold transition-all"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Log In</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 space-y-6">
        {/* Compact Dashboard Header + Actions */}
        <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight text-[#111315]">
                Live Radar
              </h1>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-tech px-2.5 py-1 rounded-full bg-[#E6F4EA] text-[#137333]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#1E8E3E] animate-pulse" />
                NEXT SYNC {countdownLabel}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#5F6368] mt-1">
              Find Your Next Big opportunity with Hackradar — refreshed every hour across all platforms.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSignal}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                signalOn
                  ? 'bg-[#1A73E8] text-white border-[#1A73E8]'
                  : 'bg-white text-[#5F6368] border-[#DADCE0] hover:bg-[#F1F3F4] hover:text-[#111315]'
              }`}
            >
              {signalOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>Signal</span>
            </button>

            <button
              type="button"
              onClick={() => loadFeed(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-[#F1F3F4] border border-[#DADCE0] text-xs font-semibold text-[#111315] transition-all cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#1A73E8] ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Scanning...' : 'Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={() => setModalMode('csv')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-[#F1F3F4] border border-[#DADCE0] text-xs font-semibold text-[#111315] transition-all cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#5F6368]" />
              <span>Upload CSV</span>
            </button>

            <button
              type="button"
              onClick={() => setModalMode('add')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111315] hover:bg-[#2B2F33] text-white text-xs font-semibold transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Hackathon</span>
            </button>
          </div>
        </section>

        {/* Live KPI Grid */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-[20px] border border-[#E3E5E8] bg-white p-4 sm:p-5">
            <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#80868B]">
              ON THE GRID
            </div>
            <div className="text-3xl font-display font-extrabold text-[#111315] mt-1">
              {allEvents.length}
            </div>
          </div>
          <div className="rounded-[20px] border border-[#E3E5E8] bg-white p-4 sm:p-5">
            <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#80868B]">
              IN INDIA
            </div>
            <div className="text-3xl font-display font-extrabold text-[#1A73E8] mt-1">
              {allEvents.filter((e) => e.indiaFirst).length}
            </div>
          </div>
          <div className="rounded-[20px] border border-[#E3E5E8] bg-white p-4 sm:p-5">
            <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#80868B]">
              WITH PRIZE POOL
            </div>
            <div className="text-3xl font-display font-extrabold text-[#137333] mt-1">
              {allEvents.filter((e) => Boolean(e.prizePool)).length}
            </div>
          </div>
          <div className="rounded-[20px] border border-[#E3E5E8] bg-white p-4 sm:p-5">
            <div className="text-[10px] font-mono-tech uppercase tracking-widest text-[#80868B]">
              LAST SYNCED
            </div>
            <div className="text-lg sm:text-xl font-mono-tech font-bold text-[#111315] mt-2 truncate">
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
            <span className="text-[#80868B] mr-1">SOURCES:</span>
            {sources.map((s) => (
              <button
                key={s.platform}
                type="button"
                onClick={() =>
                  setPlatform((prev) => (prev === s.platform ? 'All' : s.platform))
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border transition-colors cursor-pointer ${
                  platform === s.platform
                    ? 'bg-[#111315] border-[#111315] text-white'
                    : 'bg-white border-[#E3E5E8] text-[#5F6368] hover:border-[#C4C7C5] hover:text-[#111315]'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    s.ok ? 'bg-[#1E8E3E]' : 'bg-[#BDC1C6]'
                  }`}
                />
                <span>{s.platform}</span>
                <span className="opacity-70">({s.count})</span>
              </button>
            ))}
          </div>
        )}

        {/* Search + Category Tabs + Multi-Platform Filters */}
        <section className="rounded-[24px] border border-[#E3E5E8] bg-white p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#80868B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search hackathons, competitions, tech events, platforms, prizes, or cities..."
                className="w-full rounded-full bg-[#F8F9FA] border border-[#E3E5E8] pl-10 pr-9 py-2.5 text-sm text-[#111315] placeholder:text-[#80868B] focus:outline-none focus:border-[#1A73E8] focus:bg-white transition-colors"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#80868B] hover:text-[#111315] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
              <select
                aria-label="Filter by platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as 'All' | EventPlatform)}
                className="rounded-full bg-[#F8F9FA] border border-[#E3E5E8] px-3.5 py-2.5 text-xs font-medium text-[#111315] focus:outline-none focus:border-[#1A73E8] cursor-pointer"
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
                className="rounded-full bg-[#F8F9FA] border border-[#E3E5E8] px-3.5 py-2.5 text-xs font-medium text-[#111315] focus:outline-none focus:border-[#1A73E8] cursor-pointer"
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
                className="rounded-full bg-[#F8F9FA] border border-[#E3E5E8] px-3.5 py-2.5 text-xs font-medium text-[#111315] focus:outline-none focus:border-[#1A73E8] cursor-pointer"
              >
                <option value="urgency">Sort: Urgency &amp; India First</option>
                <option value="title">Sort: A → Z</option>
                <option value="participants">Sort: Most Builders</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F1F3F4]">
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
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    tab === item.id
                      ? 'bg-[#111315] text-white'
                      : 'bg-[#F1F3F4] text-[#5F6368] hover:text-[#111315]'
                  }`}
                >
                  {item.label}{' '}
                  <span className="opacity-70 font-mono-tech">({counts[item.id]})</span>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIndiaOnly((v) => !v)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                  indiaOnly
                    ? 'bg-[#FEF7E0] border-[#F9AB00] text-[#B06000]'
                    : 'bg-white border-[#E3E5E8] text-[#5F6368] hover:border-[#C4C7C5]'
                }`}
              >
                India First
              </button>

              {(['Online', 'In-Person', 'Hybrid'] as EventMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModeFilter((prev) => (prev === m ? 'All' : m))}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                    modeFilter === m
                      ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#1967D2]'
                      : 'bg-white border-[#E3E5E8] text-[#5F6368] hover:border-[#C4C7C5]'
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
                  className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#E6F4EA] border-[#1E8E3E] text-[#137333]'
                      : 'bg-white border-[#E3E5E8] text-[#5F6368] hover:border-[#C4C7C5]'
                  }`}
                >
                  {st}
                </button>
              ))}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium text-[#C5221F] hover:bg-[#FCE8E6] cursor-pointer"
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
          <div className="rounded-2xl border border-[#F28B82] bg-[#FCE8E6] px-4 py-3 text-xs text-[#C5221F] flex items-center justify-between">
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
                className="h-64 rounded-[24px] border border-[#E3E5E8] bg-white animate-pulse"
              />
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="rounded-[24px] border border-[#E3E5E8] bg-white p-12 text-center space-y-3">
            <Filter className="w-8 h-8 text-[#1A73E8] mx-auto opacity-80" />
            <h3 className="text-base font-display font-bold text-[#111315]">
              No matching events on radar
            </h3>
            <p className="text-xs text-[#5F6368] max-w-md mx-auto">
              Try clearing your search or platform filters, or add a custom hackathon / upload a CSV.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111315] text-white text-xs font-semibold cursor-pointer"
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
