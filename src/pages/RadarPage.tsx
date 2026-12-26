import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Calendar,
  Clock,
  Compass,
  Download,
  ExternalLink,
  Filter,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Search,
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
import { EventCard, parseDaysLeft } from '@/components/EventCard';
import { AddEventModal } from '@/components/AddEventModal';
import { HackRadarLogo } from '@/components/HackRadarLogo';

type TabFilter = 'All' | EventCategory | 'Tracked';
type SortOption = 'urgency' | 'deadline' | 'prize' | 'title' | 'participants';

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
  heroNoun: string;
  subtitle: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  stickerBg: string;
}> = [
  {
    id: 'Hackathon',
    slug: 'hackathons',
    label: 'Hackathons',
    heroNoun: 'hackathons',
    subtitle: '24h–48h builds',
    description: 'Live national & global hackathons from Unstop, Devfolio, Devpost & HackerEarth.',
    icon: Terminal,
    stickerBg: 'bg-[#D7FF4A]',
  },
  {
    id: 'Competition',
    slug: 'competitions',
    label: 'Competitions',
    heroNoun: 'competitions',
    subtitle: 'Contests & CTFs',
    description: 'Rated coding rounds, algorithmic challenges, case studies, and CTFs.',
    icon: Trophy,
    stickerBg: 'bg-[#FF5A36]',
  },
  {
    id: 'Tech Event',
    slug: 'events',
    label: 'Tech Events',
    heroNoun: 'tech events',
    subtitle: 'Summits & meetups',
    description: 'Developer conferences, workshops, community days, and tech fests.',
    icon: Calendar,
    stickerBg: 'bg-[#FFB8E6]',
  },
  {
    id: 'All',
    slug: 'all',
    label: 'All Radar',
    heroNoun: 'opportunities',
    subtitle: 'Everything live',
    description: 'Browse every live hackathon, competition, and tech event in one unified feed.',
    icon: Compass,
    stickerBg: 'bg-[#D7FF4A]',
  },
  {
    id: 'Tracked',
    slug: 'tracker',
    label: 'My Tracker',
    heroNoun: 'tracked picks',
    subtitle: 'Saved wishlist',
    description: 'Your bookmarked opportunities, application statuses, and custom imports.',
    icon: Bookmark,
    stickerBg: 'bg-[#FFB8E6]',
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
  const [cashOnly, setCashOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(36);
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
      if (cashOnly && !(ev.prizePoolInr && ev.prizePoolInr > 0)) return false;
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
    if (sortBy === 'prize') {
      return [...list].sort(
        (a, b) => (b.prizePoolInr || 0) - (a.prizePoolInr || 0)
      );
    }
    if (sortBy === 'deadline') {
      return [...list].sort((a, b) => {
        const da = parseDaysLeft(a.endDate, a.deadlineLabel);
        const db = parseDaysLeft(b.endDate, b.deadlineLabel);
        const rankA = da === null ? 1 : da < 0 ? 2 : 0;
        const rankB = db === null ? 1 : db < 0 ? 2 : 0;
        if (rankA !== rankB) return rankA - rankB;
        if (rankA === 0 && da !== null && db !== null) return da - db;
        return 0;
      });
    }
    return [...list].sort((a, b) => {
      if (a.indiaFirst !== b.indiaFirst) return a.indiaFirst ? -1 : 1;
      const da = parseDaysLeft(a.endDate, a.deadlineLabel);
      const db = parseDaysLeft(b.endDate, b.deadlineLabel);

      const rankA = da === null ? 1 : da < 0 ? 2 : 0;
      const rankB = db === null ? 1 : db < 0 ? 2 : 0;
      if (rankA !== rankB) return rankA - rankB;

      if (rankA === 0 && da !== null && db !== null && da !== db) {
        return da - db;
      }
      if (rankA === 2 && da !== null && db !== null && da !== db) {
        return db - da;
      }
      return (b.participantsCount || 0) - (a.participantsCount || 0);
    });
  }, [
    allEvents,
    tracker,
    tab,
    platform,
    modeFilter,
    statusFilter,
    indiaOnly,
    cashOnly,
    themeFilter,
    search,
    sortBy,
  ]);

  useEffect(() => {
    setVisibleCount(36);
  }, [tab, platform, modeFilter, statusFilter, themeFilter, indiaOnly, cashOnly, search, sortBy]);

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
    indiaOnly ||
    cashOnly;

  const clearFilters = () => {
    setSearch('');
    setPlatform('All');
    setModeFilter('All');
    setStatusFilter('All');
    setThemeFilter('All');
    setIndiaOnly(false);
    setCashOnly(false);
    setVisibleCount(36);
  };

  const currentCardMeta = CHOOSE_CARDS.find((c) => c.id === tab) ?? CHOOSE_CARDS[0];

  const indiaTotalCount = useMemo(
    () => allEvents.filter((ev) => ev.indiaFirst).length,
    [allEvents]
  );

  const totalPrizePoolInr = useMemo(
    () => allEvents.reduce((sum, ev) => sum + (ev.prizePoolInr || 0), 0),
    [allEvents]
  );

  const formatInrCompact = (amount: number): string => {
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)}Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    return `₹${amount.toLocaleString('en-IN')}`;
  };

  const [failedHomeLogoIds, setFailedHomeLogoIds] = useState<Record<string, boolean>>({});

  const closingSoonEvents = useMemo(() => {
    const withDays = allEvents
      .map((ev) => ({ ev, days: parseDaysLeft(ev.endDate, ev.deadlineLabel) }))
      .filter((x): x is { ev: RadarEvent; days: number } => x.days !== null && x.days >= 0)
      .sort((a, b) => {
        if (a.days !== b.days) return a.days - b.days;
        if (a.ev.indiaFirst !== b.ev.indiaFirst) return a.ev.indiaFirst ? -1 : 1;
        return (b.ev.participantsCount || 0) - (a.ev.participantsCount || 0);
      });
    return withDays.slice(0, 4);
  }, [allEvents]);

  const renderSidebarContent = (collapsed: boolean) => (
    <div className="flex flex-col h-full justify-between p-3.5">
      <div className="space-y-6">
        {/* Brand + Collapse Toggle */}
        <div className="flex items-center justify-between px-1 pt-1">
          {!collapsed && (
            <Link
              to="/"
              className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <HackRadarLogo size="sm" tone={theme} />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex min-w-[40px] min-h-[40px] items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer transition-colors"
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
            <div className="px-3 pb-1 text-[10px] font-mono-tech font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Discover
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              navigate('/dashboard');
              setMobileMenuOpen(false);
            }}
            title="Home"
            className={`w-full min-h-[42px] flex items-center gap-2.5 px-3.5 rounded-xl text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer ${
              isChooseHub
                ? 'bg-slate-900 text-white dark:bg-indigo-500 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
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
                className={`w-full min-h-[42px] flex items-center justify-between gap-2.5 px-3.5 rounded-xl text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-indigo-500 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>
                {!collapsed && (
                  <span
                    className={`text-[11px] font-mono-tech px-1.5 py-0.5 rounded-md ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {counts[item.id]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tools */}
        <div className="space-y-1 pt-3 border-t border-slate-200/80 dark:border-white/10">
          {!collapsed && (
            <div className="px-3 pb-1 text-[10px] font-mono-tech font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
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
            className="w-full min-h-[42px] flex items-center gap-2.5 px-3.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer transition-colors"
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
            className="w-full min-h-[42px] flex items-center gap-2.5 px-3.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer transition-colors"
          >
            <Upload className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Upload CSV</span>}
          </button>
          <button
            type="button"
            onClick={() => downloadEventsCsv(filteredEvents, tracker)}
            title="Export CSV"
            className="w-full min-h-[42px] flex items-center gap-2.5 px-3.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Export CSV</span>}
          </button>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="space-y-1 pt-3 border-t border-slate-200/80 dark:border-white/10">
        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="w-full min-h-[42px] flex items-center gap-2.5 px-3.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer transition-colors"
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
          className="w-full min-h-[42px] flex items-center gap-2.5 px-3.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          {!collapsed && <span>HackLab Portal</span>}
        </a>

        {user ? (
          <button
            type="button"
            onClick={signOut}
            title="Sign out"
            className="w-full min-h-[42px] flex items-center gap-2.5 px-3.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign out</span>}
          </button>
        ) : (
          <Link
            to="/auth"
            className="w-full min-h-[42px] flex items-center gap-2.5 px-3.5 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Log In</span>}
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#080B16] text-slate-900 dark:text-slate-100 flex transition-colors duration-200">
      {/* Sidebar */}
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 border-r border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#0D1122] transition-all duration-200 ${
          sidebarOpen ? 'w-64' : 'w-[80px]'
        }`}
      >
        {renderSidebarContent(!sidebarOpen)}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 h-full bg-white dark:bg-[#0D1122] border-r border-slate-200 dark:border-white/10">
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/90 dark:border-white/10 bg-white/85 dark:bg-[#0D1122]/85 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3">
                <span className="font-bricolage text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  HackRadar
                </span>
                <span className="hidden sm:inline-flex items-center gap-2 text-[11px] font-mono-tech font-medium px-3 py-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  SYNC {countdownLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleSignal}
                className={`min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer ${
                  signalOn
                    ? 'border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162B] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.06]'
                }`}
              >
                {signalOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span className="hidden sm:inline">Signal</span>
              </button>

              <button
                type="button"
                onClick={() => loadFeed(true)}
                disabled={refreshing}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-white dark:bg-[#11162B] hover:bg-slate-50 dark:hover:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer disabled:opacity-60 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Scanning...' : 'Refresh'}</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle dark/light mode"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl bg-white dark:bg-[#11162B] hover:bg-slate-50 dark:hover:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 space-y-7">
          {isChooseHub ? (
            <section className="max-w-5xl mx-auto py-1 sm:py-2 space-y-6">
              {/* Compact Hero (~40% shorter) with faint radar rings & larger mascot */}
              <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-white/10 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white px-5 py-4 sm:px-7 sm:py-5 shadow-lg">
                {/* Faint concentric radar rings */}
                <svg
                  viewBox="0 0 360 360"
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-14 top-1/2 -translate-y-1/2 w-72 h-72 opacity-20"
                >
                  <circle cx="180" cy="180" r="160" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.45" />
                  <circle cx="180" cy="180" r="120" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.4" />
                  <circle cx="180" cy="180" r="80" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.35" />
                  <circle cx="180" cy="180" r="40" fill="none" stroke="#FF6B35" strokeWidth="1" strokeOpacity="0.5" />
                  <line x1="20" y1="180" x2="340" y2="180" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.2" />
                  <line x1="180" y1="20" x2="180" y2="340" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.2" />
                </svg>

                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src="/hackradar-logo.svg?v=7"
                      alt="HackRadar mascot"
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl shrink-0 shadow-lg ring-1 ring-white/15 bg-white/5"
                    />
                    <div className="space-y-1 min-w-0">
                      <h1 className="font-bricolage text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                        Pick your next arena.
                      </h1>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
                        Every live hackathon, coding competition, and tech summit aggregated hourly — India first.
                      </p>
                    </div>
                  </div>

                  {/* Compact Quick Stats */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
                    <div className="rounded-xl bg-white/[0.07] border border-white/10 px-3 py-2">
                      <div className="text-[10px] text-slate-300">Live Radar</div>
                      <div className="font-bricolage text-lg sm:text-xl font-bold text-white leading-tight mt-0.5">
                        {loading ? '--' : counts.All}
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/[0.07] border border-white/10 px-3 py-2" title={`Approx ₹${totalPrizePoolInr.toLocaleString('en-IN')}`}>
                      <div className="text-[10px] text-slate-300">Prize Pool</div>
                      <div className="font-bricolage text-lg sm:text-xl font-bold text-white leading-tight mt-0.5">
                        {loading ? '--' : totalPrizePoolInr > 0 ? formatInrCompact(totalPrizePoolInr) : 'N/A'}
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/[0.07] border border-white/10 px-3 py-2">
                      <div className="text-[10px] text-slate-300">In India</div>
                      <div className="font-bricolage text-lg sm:text-xl font-bold text-white leading-tight mt-0.5">
                        {loading ? '--' : indiaTotalCount}
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/[0.07] border border-white/10 px-3 py-2">
                      <div className="text-[10px] text-slate-300">Tracked</div>
                      <div className="font-bricolage text-lg sm:text-xl font-bold text-white leading-tight mt-0.5">
                        {counts.Tracked}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Closing soon: 4 real events */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-bricolage text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#FF6B35]" />
                    <span>Closing soon</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard/all')}
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#FF6B35] dark:hover:text-[#FF6B35] inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>View all</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {Array.from({ length: 4 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="h-44 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162B] animate-pulse"
                      />
                    ))}
                  </div>
                ) : closingSoonEvents.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {closingSoonEvents.map(({ ev, days }) => {
                      const cityLabel = ev.city || ev.location || ev.mode || 'Not listed';
                      const prizeLabel = ev.prizePool || 'Not listed';
                      const showLogo = Boolean(ev.thumbnailUrl && !failedHomeLogoIds[ev.id]);
                      const initials = ev.title
                        .split(/\s+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((w) => w[0]?.toUpperCase() || '')
                        .join('');

                      return (
                        <article
                          key={ev.id}
                          className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#11162B] p-4 shadow-sm hover:shadow-md transition-shadow"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="w-10 h-10 rounded-xl border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-[#0B0F1E] flex items-center justify-center overflow-hidden shrink-0">
                                {showLogo ? (
                                  <img
                                    src={ev.thumbnailUrl ?? undefined}
                                    alt={`${ev.title} logo`}
                                    referrerPolicy="no-referrer"
                                    onError={() =>
                                      setFailedHomeLogoIds((prev) => ({ ...prev, [ev.id]: true }))
                                    }
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <span className="font-bricolage text-xs font-bold text-slate-600 dark:text-slate-300">
                                    {initials || 'HR'}
                                  </span>
                                )}
                              </div>

                              <span className="inline-flex items-center rounded-full bg-[#FF6B35]/12 text-[#FF6B35] border border-[#FF6B35]/25 px-2.5 py-0.5 text-[11px] font-semibold shrink-0">
                                {days === 0 ? 'Today' : `${days}d left`}
                              </span>
                            </div>

                            <div className="space-y-1">
                              <h3 className="font-bricolage text-sm font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">
                                {ev.title}
                              </h3>
                              <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 min-w-0">
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span className="truncate">{cityLabel}</span>
                              </div>
                              <div className="flex items-center gap-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 min-w-0">
                                <Trophy className="w-3 h-3 shrink-0 text-slate-400" />
                                <span className="truncate">{prizeLabel}</span>
                              </div>
                            </div>
                          </div>

                          <a
                            href={ev.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-full min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#FF6B35] hover:bg-[#E85A26] text-white text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#11162B]"
                          >
                            <span>Apply</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </article>
                      );
                    })}
                  </div>
                ) : null}
              </div>

              {/* One slim row of 3 category cards (name + count, no coloured top stripes) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {CHOOSE_CARDS.slice(0, 3).map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => navigate(`/dashboard/${card.slug}`)}
                      className="group rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#11162B] hover:border-slate-300 dark:hover:border-white/25 px-4 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.07] border border-slate-200/70 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="font-bricolage text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                          {card.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="font-bricolage text-xl font-bold text-slate-900 dark:text-white">
                          {loading ? '--' : counts[card.id]}
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#FF6B35] transition-colors" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* 2 Secondary Slim Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {CHOOSE_CARDS.slice(3).map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => navigate(`/dashboard/${card.slug}`)}
                      className="group rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#11162B] hover:border-slate-300 dark:hover:border-white/25 px-4 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B35]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/[0.07] border border-slate-200/70 dark:border-white/10 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="text-left min-w-0">
                          <div className="font-bricolage text-sm font-bold text-slate-900 dark:text-white truncate">
                            {card.label}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {card.subtitle}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="font-bricolage text-xl font-bold text-slate-900 dark:text-white">
                          {loading ? '--' : counts[card.id]}
                        </span>
                        <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#FF6B35] transition-colors" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : (
            <>
              {/* Premium Gradient Hero Banner + Animated Radar */}
              <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 dark:border-white/10 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
                <div className="pointer-events-none absolute -left-16 -bottom-16 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl" />
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8 space-y-5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => navigate('/dashboard')}
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>All Categories</span>
                      </button>
                      {refreshedAt && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-[11px] font-mono-tech font-medium text-emerald-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          SYNCED{' '}
                          {new Date(refreshedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      )}
                    </div>

                    <div>
                      <h1 className="font-bricolage text-3xl sm:text-5xl font-extrabold leading-[1.03] tracking-tight text-white">
                        {filteredEvents.length} {currentCardMeta.heroNoun}.
                        <span className="text-indigo-300"> Pick your fight.</span>
                      </h1>
                      <p className="mt-2.5 text-sm text-slate-300">
                        India first.
                      </p>
                    </div>

                    {/* Command-style Search Bar */}
                    <div className="relative max-w-2xl">
                      <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search hackathons, platforms, cities, or themes..."
                        className="w-full min-h-[48px] rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md pl-11 pr-11 py-3 text-sm font-medium text-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:bg-white/15 transition-colors"
                      />
                      {search && (
                        <button
                          type="button"
                          onClick={() => setSearch('')}
                          aria-label="Clear search"
                          className="min-w-[40px] min-h-[40px] flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 rounded-xl text-slate-300 hover:bg-white/10 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Right SVG Radar (Hidden on Mobile) */}
                  <div className="hidden lg:flex lg:col-span-4 items-center justify-center">
                    <div className="relative w-48 h-48 flex items-center justify-center">
                      <svg
                        viewBox="0 0 220 220"
                        className="w-full h-full"
                        aria-hidden="true"
                      >
                        <circle
                          cx="110"
                          cy="110"
                          r="98"
                          fill="#0B0F1E"
                          fillOpacity="0.65"
                          stroke="#818CF8"
                          strokeOpacity="0.35"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx="110"
                          cy="110"
                          r="74"
                          fill="none"
                          stroke="#818CF8"
                          strokeOpacity="0.25"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx="110"
                          cy="110"
                          r="48"
                          fill="none"
                          stroke="#818CF8"
                          strokeOpacity="0.25"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx="110"
                          cy="110"
                          r="22"
                          fill="none"
                          stroke="#34D399"
                          strokeOpacity="0.45"
                          strokeWidth="1.5"
                        />
                        <line x1="12" y1="110" x2="208" y2="110" stroke="#818CF8" strokeOpacity="0.15" strokeWidth="1" />
                        <line x1="110" y1="12" x2="110" y2="208" stroke="#818CF8" strokeOpacity="0.15" strokeWidth="1" />

                        <g className="animate-radar-spin" style={{ transformOrigin: '110px 110px' }}>
                          <path
                            d="M110 110 L110 12 A98 98 0 0 1 195 61 Z"
                            fill="#34D399"
                            fillOpacity="0.22"
                          />
                          <line
                            x1="110"
                            y1="110"
                            x2="110"
                            y2="12"
                            stroke="#34D399"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </g>

                        <circle cx="152" cy="64" r="4.5" fill="#34D399" />
                        <circle cx="66" cy="82" r="4" fill="#818CF8" />
                        <circle cx="144" cy="154" r="4" fill="#FB7185" />
                        <circle cx="110" cy="110" r="4.5" fill="#34D399" />
                      </svg>
                    </div>
                  </div>
                </div>
              </section>

              {/* Source Chips & Filters */}
              <section className="space-y-3.5">
                {sources.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono-tech font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1">
                      Sources:
                    </span>
                    {sources.map((s) => {
                      const active = platform === s.platform;
                      return (
                        <button
                          key={s.platform}
                          type="button"
                          onClick={() =>
                            setPlatform((prev) => (prev === s.platform ? 'All' : s.platform))
                          }
                          className={`min-h-[38px] inline-flex items-center gap-2 px-3.5 rounded-full border text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer ${
                            active
                              ? 'border-slate-900 bg-slate-900 text-white dark:border-indigo-500 dark:bg-indigo-500 dark:text-white'
                              : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162B] text-slate-700 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-400/40'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              s.ok && s.count > 0 ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                          <span>{s.platform}</span>
                          <span className="font-mono-tech text-[11px] opacity-75">
                            {s.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Filter Pills + Dropdowns */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIndiaOnly((v) => !v)}
                      className={`min-h-[38px] px-3.5 rounded-full border text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer ${
                        indiaOnly
                          ? 'border-slate-900 bg-slate-900 text-white dark:border-indigo-500 dark:bg-indigo-500'
                          : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162B] text-slate-700 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-400/40'
                      }`}
                    >
                      India First
                    </button>

                    <button
                      type="button"
                      onClick={() => setCashOnly((v) => !v)}
                      className={`min-h-[38px] px-3.5 rounded-full border text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer ${
                        cashOnly
                          ? 'border-amber-600 bg-amber-500 text-slate-950'
                          : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162B] text-slate-700 dark:text-slate-200 hover:border-amber-400/60'
                      }`}
                    >
                      Cash Prize Only
                    </button>

                    {(['Online', 'In-Person', 'Hybrid'] as EventMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setModeFilter((prev) => (prev === m ? 'All' : m))}
                        className={`min-h-[38px] px-3.5 rounded-full border text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer ${
                          modeFilter === m
                            ? 'border-slate-900 bg-slate-900 text-white dark:border-indigo-500 dark:bg-indigo-500'
                            : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162B] text-slate-700 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-400/40'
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
                        className={`min-h-[38px] px-3.5 rounded-full border text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer ${
                          statusFilter === st
                            ? 'border-slate-900 bg-slate-900 text-white dark:border-indigo-500 dark:bg-indigo-500'
                            : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162B] text-slate-700 dark:text-slate-200 hover:border-indigo-300 dark:hover:border-indigo-400/40'
                        }`}
                      >
                        {st}
                      </button>
                    ))}

                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="min-h-[38px] inline-flex items-center gap-1 px-3.5 rounded-full border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Filter by platform"
                      value={platform}
                      onChange={(e) => setPlatform(e.target.value as 'All' | EventPlatform)}
                      className="min-h-[38px] rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162B] px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
                    >
                      {PLATFORMS.map((p) => (
                        <option key={p} value={p} className="bg-white dark:bg-[#11162B]">
                          {p === 'All' ? 'All Platforms' : p}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Filter by theme"
                      value={themeFilter}
                      onChange={(e) => setThemeFilter(e.target.value)}
                      className="min-h-[38px] rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162B] px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
                    >
                      {allThemes.map((t) => (
                        <option key={t} value={t} className="bg-white dark:bg-[#11162B]">
                          {t === 'All' ? 'All Themes' : t}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Sort events"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="min-h-[38px] rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162B] px-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
                    >
                      <option value="urgency" className="bg-white dark:bg-[#11162B]">
                        Sort: Urgency &amp; India First
                      </option>
                      <option value="deadline" className="bg-white dark:bg-[#11162B]">
                        Sort: Deadline
                      </option>
                      <option value="prize" className="bg-white dark:bg-[#11162B]">
                        Sort: Highest Prize (₹)
                      </option>
                      <option value="participants" className="bg-white dark:bg-[#11162B]">
                        Sort: Most Builders
                      </option>
                      <option value="title" className="bg-white dark:bg-[#11162B]">
                        Sort: A to Z
                      </option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Error Banner */}
              {error && (
                <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center justify-between">
                  <span>{error}</span>
                  <button
                    type="button"
                    onClick={() => loadFeed(true)}
                    className="underline font-bold cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Results Grid: 3 cols desktop, 2 tablet, 1 mobile */}
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-64 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162B] animate-pulse"
                    />
                  ))}
                </div>
              ) : filteredEvents.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162B] p-12 text-center space-y-4">
                  <Filter className="w-8 h-8 text-indigo-500 mx-auto" />
                  <h2 className="font-bricolage text-xl font-bold text-slate-900 dark:text-white">
                    No matching events on radar
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    Try clearing your search or platform filters, or add a custom hackathon / upload a CSV.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="min-h-[40px] inline-flex items-center gap-2 px-5 rounded-xl bg-slate-900 dark:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
                  >
                    <span>Show all events</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredEvents.slice(0, visibleCount).map((ev) => (
                      <EventCard
                        key={ev.id}
                        event={ev}
                        trackerStatus={tracker[ev.id]?.status}
                        onSetTracker={handleSetTracker}
                        onDeleteCustom={ev.isCustom ? handleDeleteCustom : undefined}
                      />
                    ))}
                  </div>
                  {filteredEvents.length > visibleCount && (
                    <div className="flex justify-center pt-2">
                      <button
                        type="button"
                        onClick={() => setVisibleCount((prev) => prev + 36)}
                        className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#11162B] px-6 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 shadow-sm transition-colors cursor-pointer"
                      >
                        Load more ({filteredEvents.length - visibleCount} remaining)
                      </button>
                    </div>
                  )}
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
