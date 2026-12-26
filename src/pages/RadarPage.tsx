import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Calendar,
  Compass,
  Download,
  Filter,
  LogIn,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  Terminal,
  Trophy,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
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
import { HackRadarLogo } from '@/components/HackRadarLogo';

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

const CHOOSE_CARDS: Array<{
  id: TabFilter;
  slug: string;
  label: string;
  subtitle: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}> = [
  {
    id: 'Hackathon',
    slug: 'hackathons',
    label: 'Hackathons',
    subtitle: '24h–48h builds',
    description: 'Live national & global hackathons from Unstop, Devfolio, Devpost & HackerEarth.',
    icon: Terminal,
    accent: 'text-[#137333] bg-[#E6F4EA] dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  {
    id: 'Competition',
    slug: 'competitions',
    label: 'Competitions',
    subtitle: 'Contests & CTFs',
    description: 'Rated coding rounds, algorithmic challenges, case studies, and CTFs.',
    icon: Trophy,
    accent: 'text-[#C5221F] bg-[#FCE8E6] dark:bg-rose-500/15 dark:text-rose-300',
  },
  {
    id: 'Tech Event',
    slug: 'events',
    label: 'Tech Events',
    subtitle: 'Summits & meetups',
    description: 'Developer conferences, workshops, community days, and tech fests.',
    icon: Calendar,
    accent: 'text-[#7627BB] bg-[#F3E8FD] dark:bg-purple-500/15 dark:text-purple-300',
  },
  {
    id: 'All',
    slug: 'all',
    label: 'All Radar',
    subtitle: 'Everything live',
    description: 'Browse every live hackathon, competition, and tech event in one unified feed.',
    icon: Compass,
    accent: 'text-[#1A73E8] bg-[#E8F0FE] dark:bg-sky-500/15 dark:text-sky-300',
  },
  {
    id: 'Tracked',
    slug: 'tracker',
    label: 'My Tracker',
    subtitle: 'Saved wishlist',
    description: 'Your bookmarked opportunities, application statuses, and custom imports.',
    icon: Bookmark,
    accent: 'text-[#B06000] bg-[#FEF7E0] dark:bg-amber-500/15 dark:text-amber-300',
  },
];

const SLUG_TO_TAB: Record<string, TabFilter> = {
  hackathons: 'Hackathon',
  competitions: 'Competition',
  events: 'Tech Event',
  all: 'All',
  tracker: 'Tracked',
};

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
  const { theme, toggleTheme } = useTheme();
  const { section } = useParams<{ section?: string }>();
  const navigate = useNavigate();

  const activeSectionTab: TabFilter | null = section ? (SLUG_TO_TAB[section] ?? 'All') : null;
  const isChooseHub = activeSectionTab === null;

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
  const [platform, setPlatform] = useState<'All' | EventPlatform>('All');
  const [modeFilter, setModeFilter] = useState<'All' | EventMode>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | EventStatus>('All');
  const [themeFilter, setThemeFilter] = useState<string>('All');
  const [indiaOnly, setIndiaOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('urgency');

  const tab: TabFilter = activeSectionTab ?? 'All';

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
    platform !== 'All' ||
    modeFilter !== 'All' ||
    statusFilter !== 'All' ||
    themeFilter !== 'All' ||
    indiaOnly;

  const clearFilters = () => {
    setSearch('');
    setPlatform('All');
    setModeFilter('All');
    setStatusFilter('All');
    setThemeFilter('All');
    setIndiaOnly(false);
  };

  const renderSidebarContent = (collapsed: boolean) => (
    <div className="flex flex-col h-full justify-between p-3">
      <div className="space-y-6">
        {/* Brand + Collapse Toggle */}
        <div className="flex items-center justify-between px-1.5 pt-1">
          {!collapsed && (
            <Link to="/" className="hover:opacity-90 transition-opacity">
              <HackRadarLogo size="sm" tone={theme} />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex p-2 rounded-xl text-[#5F6368] dark:text-zinc-400 hover:bg-[#F1F3F4] dark:hover:bg-white/10 hover:text-[#111315] dark:hover:text-white cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Category Nav */}
        <div className="space-y-1">
          {!collapsed && (
            <div className="px-2.5 pb-1 text-[10px] font-mono-tech uppercase tracking-widest text-[#80868B]">
              Discover
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              navigate('/dashboard');
              setMobileMenuOpen(false);
            }}
            title="Choose Category"
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              isChooseHub
                ? 'bg-[#111315] dark:bg-white text-white dark:text-[#111315]'
                : 'text-[#5F6368] dark:text-zinc-400 hover:bg-[#F1F3F4] dark:hover:bg-white/[0.06] hover:text-[#111315] dark:hover:text-white'
            }`}
          >
            <Compass className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Home</span>}
          </button>
          {CHOOSE_CARDS.map((item) => {
            const Icon = item.icon;
            const active = !isChooseHub && tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  navigate(`/dashboard/${item.slug}`);
                  setMobileMenuOpen(false);
                }}
                title={item.label}
                className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#111315] dark:bg-white text-white dark:text-[#111315]'
                    : 'text-[#5F6368] dark:text-zinc-400 hover:bg-[#F1F3F4] dark:hover:bg-white/[0.06] hover:text-[#111315] dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>
                {!collapsed && (
                  <span className="text-[10px] font-mono-tech opacity-75">
                    {counts[item.id]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick Actions */}
        <div className="space-y-1 pt-2 border-t border-[#E3E5E8] dark:border-white/10">
          {!collapsed && (
            <div className="px-2.5 pb-1 text-[10px] font-mono-tech uppercase tracking-widest text-[#80868B]">
              Tools
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              setModalMode('add');
              setMobileMenuOpen(false);
            }}
            title="New Hackathon"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#5F6368] dark:text-zinc-400 hover:bg-[#F1F3F4] dark:hover:bg-white/[0.06] hover:text-[#111315] dark:hover:text-white cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            {!collapsed && <span>New Hackathon</span>}
          </button>
          <button
            type="button"
            onClick={() => {
              setModalMode('csv');
              setMobileMenuOpen(false);
            }}
            title="Upload CSV"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#5F6368] dark:text-zinc-400 hover:bg-[#F1F3F4] dark:hover:bg-white/[0.06] hover:text-[#111315] dark:hover:text-white cursor-pointer"
          >
            <Upload className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Upload CSV</span>}
          </button>
          <button
            type="button"
            onClick={() => downloadEventsCsv(filteredEvents, tracker)}
            title="Export CSV"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#5F6368] dark:text-zinc-400 hover:bg-[#F1F3F4] dark:hover:bg-white/[0.06] hover:text-[#111315] dark:hover:text-white cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Export CSV</span>}
          </button>
        </div>
      </div>

      {/* Bottom Controls: Theme + HackLab Portal + Auth */}
      <div className="space-y-1.5 pt-3 border-t border-[#E3E5E8] dark:border-white/10">
        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#5F6368] dark:text-zinc-300 hover:bg-[#F1F3F4] dark:hover:bg-white/[0.06] cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400 shrink-0" />
          ) : (
            <Moon className="w-4 h-4 shrink-0" />
          )}
          {!collapsed && (
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          )}
        </button>

        <a
          href="https://hacklab.scalyth.tech/team"
          title="HackLab Portal"
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#5F6368] dark:text-zinc-400 hover:bg-[#F1F3F4] dark:hover:bg-white/[0.06] hover:text-[#111315] dark:hover:text-white"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          {!collapsed && <span>HackLab Portal</span>}
        </a>

        {user ? (
          <button
            type="button"
            onClick={signOut}
            title="Sign out"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#C5221F] dark:text-rose-400 hover:bg-[#FCE8E6] dark:hover:bg-rose-500/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign out</span>}
          </button>
        ) : (
          <Link
            to="/auth"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1A73E8] hover:bg-[#E8F0FE]"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Log In</span>}
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0B0D10] text-[#111315] dark:text-white flex transition-colors duration-200">
      {/* Collapsible Desktop Sidebar */}
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 border-r border-[#E3E5E8] dark:border-white/10 bg-white dark:bg-[#121418] transition-all duration-200 ${
          sidebarOpen ? 'w-64' : 'w-[72px]'
        }`}
      >
        {renderSidebarContent(!sidebarOpen)}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 h-full bg-white dark:bg-[#121418] border-r border-[#E3E5E8] dark:border-white/10">
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[#E3E5E8] dark:border-white/10 bg-white/90 dark:bg-[#121418]/90 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="lg:hidden p-2 rounded-xl border border-[#E3E5E8] dark:border-white/10 text-[#111315] dark:text-white cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2.5">
                <h1 className="text-lg sm:text-xl font-display font-extrabold tracking-tight">
                  Live Radar
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-mono-tech px-2.5 py-1 rounded-full bg-[#E6F4EA] dark:bg-emerald-500/15 text-[#137333] dark:text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1E8E3E] animate-pulse" />
                  SYNC {countdownLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleSignal}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  signalOn
                    ? 'bg-[#1A73E8] text-white border-[#1A73E8]'
                    : 'bg-[#F8F9FA] dark:bg-white/5 text-[#5F6368] dark:text-zinc-300 border-[#E3E5E8] dark:border-white/10'
                }`}
              >
                {signalOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">Signal</span>
              </button>

              <button
                type="button"
                onClick={() => loadFeed(true)}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F8F9FA] dark:bg-white/5 hover:bg-[#F1F3F4] dark:hover:bg-white/10 border border-[#E3E5E8] dark:border-white/10 text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-[#1A73E8] ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Scanning...' : 'Refresh'}</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle dark/light mode"
                className="p-2 rounded-full bg-[#F8F9FA] dark:bg-white/5 hover:bg-[#F1F3F4] dark:hover:bg-white/10 border border-[#E3E5E8] dark:border-white/10 text-[#5F6368] dark:text-amber-400 cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 space-y-6">
          {isChooseHub ? (
            <section className="max-w-4xl mx-auto py-8 sm:py-14 space-y-8">
              <div className="space-y-2 text-center">
                <span className="inline-block text-[11px] font-mono-tech uppercase tracking-[0.18em] text-[#5F6368] dark:text-zinc-400">
                  CHOOSE ONE
                </span>
                <h2 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight">
                  What are you looking for today?
                </h2>
                <p className="text-sm text-[#5F6368] dark:text-zinc-400">
                  Pick a category to open its dedicated radar feed.
                  {refreshedAt && (
                    <span className="ml-2 font-mono-tech text-xs">
                      • Synced{' '}
                      {new Date(refreshedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </p>
              </div>

              {/* Primary 3 Choose-One Cards: Hackathons, Competitions, Tech Events */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {CHOOSE_CARDS.slice(0, 3).map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => navigate(`/dashboard/${card.slug}`)}
                      className="group text-left rounded-[28px] border border-[#E3E5E8] dark:border-white/10 bg-white dark:bg-[#121418] hover:border-[#111315] dark:hover:border-white p-6 flex flex-col justify-between gap-6 hover:-translate-y-1 hover:shadow-[0_18px_40px_-16px_rgba(17,19,21,0.14)] transition-all cursor-pointer"
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span
                            className={`w-11 h-11 rounded-2xl flex items-center justify-center ${card.accent}`}
                          >
                            <Icon className="w-5 h-5" />
                          </span>
                          <span className="text-2xl font-display font-extrabold text-[#111315] dark:text-white">
                            {loading ? '—' : counts[card.id]}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-xl font-display font-bold text-[#111315] dark:text-white">
                            {card.label}
                          </h3>
                          <p className="text-xs text-[#5F6368] dark:text-zinc-400 mt-1.5 leading-relaxed">
                            {card.description}
                          </p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-[#F1F3F4] dark:border-white/10 flex items-center justify-between text-xs font-semibold text-[#111315] dark:text-white">
                        <span>Open {card.label}</span>
                        <ArrowUpRight className="w-4 h-4 text-[#5F6368] group-hover:text-[#1A73E8] transition-colors" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Secondary 2 Cards: All Radar & My Tracker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {CHOOSE_CARDS.slice(3).map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => navigate(`/dashboard/${card.slug}`)}
                      className="group text-left rounded-[22px] border border-[#E3E5E8] dark:border-white/10 bg-white dark:bg-[#121418] hover:border-[#111315] dark:hover:border-white p-5 flex items-center justify-between gap-4 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.accent}`}
                        >
                          <Icon className="w-5 h-5" />
                        </span>
                        <div>
                          <div className="text-sm font-display font-bold text-[#111315] dark:text-white">
                            {card.label}
                          </div>
                          <div className="text-xs text-[#5F6368] dark:text-zinc-400">
                            {card.subtitle}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-display font-extrabold text-[#111315] dark:text-white">
                          {loading ? '—' : counts[card.id]}
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-[#5F6368] group-hover:text-[#1A73E8]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : (
            <>
              {/* Dedicated Section Header + Back to Choose */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#121418] border border-[#E3E5E8] dark:border-white/10 text-xs font-semibold text-[#5F6368] dark:text-zinc-300 hover:text-[#111315] dark:hover:text-white cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>All Categories</span>
                  </button>
                  <h2 className="text-xl sm:text-2xl font-display font-extrabold">
                    {CHOOSE_CARDS.find((c) => c.id === tab)?.label}{' '}
                    <span className="text-sm font-mono-tech font-medium text-[#5F6368] dark:text-zinc-400">
                      ({filteredEvents.length})
                    </span>
                  </h2>
                </div>
              </div>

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
                      ? 'bg-[#111315] dark:bg-white border-[#111315] dark:border-white text-white dark:text-[#111315]'
                      : 'bg-white dark:bg-[#121418] border-[#E3E5E8] dark:border-white/10 text-[#5F6368] dark:text-zinc-300 hover:border-[#C4C7C5]'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      s.ok && s.count > 0 ? 'bg-[#1E8E3E]' : 'bg-[#F59E0B]'
                    }`}
                  />
                  <span>{s.platform}</span>
                  <span className="opacity-70">({s.count})</span>
                </button>
              ))}
            </div>
          )}

          {/* Search + Multi-Platform Filters */}
          <section className="rounded-[24px] border border-[#E3E5E8] dark:border-white/10 bg-white dark:bg-[#121418] p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-col lg:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#80868B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search hackathons, competitions, tech events, platforms, prizes, or cities..."
                  className="w-full rounded-full bg-[#F8F9FA] dark:bg-[#0B0D10] border border-[#E3E5E8] dark:border-white/10 pl-10 pr-9 py-2.5 text-sm text-[#111315] dark:text-white placeholder:text-[#80868B] focus:outline-none focus:border-[#1A73E8]"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#80868B] hover:text-[#111315] dark:hover:text-white cursor-pointer"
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
                  className="rounded-full bg-[#F8F9FA] dark:bg-[#0B0D10] border border-[#E3E5E8] dark:border-white/10 px-3.5 py-2.5 text-xs font-medium text-[#111315] dark:text-white focus:outline-none focus:border-[#1A73E8] cursor-pointer"
                >
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p} className="dark:bg-[#121418]">
                      {p === 'All' ? 'All Platforms' : p}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by theme"
                  value={themeFilter}
                  onChange={(e) => setThemeFilter(e.target.value)}
                  className="rounded-full bg-[#F8F9FA] dark:bg-[#0B0D10] border border-[#E3E5E8] dark:border-white/10 px-3.5 py-2.5 text-xs font-medium text-[#111315] dark:text-white focus:outline-none focus:border-[#1A73E8] cursor-pointer"
                >
                  {allThemes.map((t) => (
                    <option key={t} value={t} className="dark:bg-[#121418]">
                      {t === 'All' ? 'All Themes' : t}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Sort events"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="rounded-full bg-[#F8F9FA] dark:bg-[#0B0D10] border border-[#E3E5E8] dark:border-white/10 px-3.5 py-2.5 text-xs font-medium text-[#111315] dark:text-white focus:outline-none focus:border-[#1A73E8] cursor-pointer"
                >
                  <option value="urgency" className="dark:bg-[#121418]">Sort: Urgency &amp; India First</option>
                  <option value="title" className="dark:bg-[#121418]">Sort: A → Z</option>
                  <option value="participants" className="dark:bg-[#121418]">Sort: Most Builders</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setIndiaOnly((v) => !v)}
                className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                  indiaOnly
                    ? 'bg-[#FEF7E0] border-[#F9AB00] text-[#B06000] dark:bg-amber-500/20 dark:text-amber-300'
                    : 'bg-white dark:bg-white/5 border-[#E3E5E8] dark:border-white/10 text-[#5F6368] dark:text-zinc-300'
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
                      ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#1967D2] dark:bg-sky-500/20 dark:text-sky-300'
                      : 'bg-white dark:bg-white/5 border-[#E3E5E8] dark:border-white/10 text-[#5F6368] dark:text-zinc-300'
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
                      ? 'bg-[#E6F4EA] border-[#1E8E3E] text-[#137333] dark:bg-emerald-500/20 dark:text-emerald-300'
                      : 'bg-white dark:bg-white/5 border-[#E3E5E8] dark:border-white/10 text-[#5F6368] dark:text-zinc-300'
                  }`}
                >
                  {st}
                </button>
              ))}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium text-[#C5221F] dark:text-rose-400 hover:bg-[#FCE8E6] dark:hover:bg-rose-500/10 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </section>

          {/* Error Banner */}
          {error && (
            <div className="rounded-2xl border border-[#F28B82] bg-[#FCE8E6] dark:bg-rose-500/10 px-4 py-3 text-xs text-[#C5221F] dark:text-rose-300 flex items-center justify-between">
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
                  className="h-64 rounded-[24px] border border-[#E3E5E8] dark:border-white/10 bg-white dark:bg-[#121418] animate-pulse"
                />
              ))}
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="rounded-[24px] border border-[#E3E5E8] dark:border-white/10 bg-white dark:bg-[#121418] p-12 text-center space-y-3">
              <Filter className="w-8 h-8 text-[#1A73E8] mx-auto opacity-80" />
              <h3 className="text-base font-display font-bold">
                No matching events on radar
              </h3>
              <p className="text-xs text-[#5F6368] dark:text-zinc-400 max-w-md mx-auto">
                Try clearing your search or platform filters, or add a custom hackathon / upload a CSV.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111315] dark:bg-white text-white dark:text-[#111315] text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Show all events</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredEvents.map((ev) => (
                <EventCard
                  key={ev.id}
                  event={ev}
                  trackerStatus={tracker[ev.id]?.status}
                  onSetTracker={handleSetTracker}
                  onDeleteCustom={ev.isCustom ? handleDeleteCustom : undefined}
                />
              ))}
            </div>
          )}
            </>
          )}
        </main>
      </div>

      <AddEventModal
        mode={modalMode}
        onClose={() => setModalMode(null)}
        onAddEvents={handleAddCustomEvents}
      />
    </div>
  );
};
