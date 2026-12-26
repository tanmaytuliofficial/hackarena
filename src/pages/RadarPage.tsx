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

  const currentCardMeta = CHOOSE_CARDS.find((c) => c.id === tab) ?? CHOOSE_CARDS[0];

  const renderSidebarContent = (collapsed: boolean) => (
    <div className="flex flex-col h-full justify-between p-3">
      <div className="space-y-6">
        {/* Brand + Collapse Toggle */}
        <div className="flex items-center justify-between px-1 pt-1">
          {!collapsed && (
            <Link
              to="/"
              className="rounded-xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] dark:focus-visible:outline-[#D7FF4A]"
            >
              <HackRadarLogo size="sm" tone={theme} />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] text-[#10102B] dark:text-[#EEF0FF] hover:bg-[#D7FF4A] hover:text-[#10102B] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] dark:focus-visible:outline-[#D7FF4A] cursor-pointer transition-colors"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Category Nav */}
        <div className="space-y-1.5">
          {!collapsed && (
            <div className="px-3 pb-1 text-[10px] font-mono-tech font-bold uppercase tracking-widest text-[#10102B]/60 dark:text-[#EEF0FF]/60">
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
            className={`w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-bold border-2 transition-all focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] dark:focus-visible:outline-[#D7FF4A] cursor-pointer ${
              isChooseHub
                ? 'bg-[#2F35E8] text-white border-[#10102B] dark:border-[#EEF0FF]'
                : 'border-transparent text-[#10102B] dark:text-[#EEF0FF] hover:border-[#10102B] dark:hover:border-[#EEF0FF] hover:bg-[#EEF0FF] dark:hover:bg-[#10102B]'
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
                className={`w-full min-h-[44px] flex items-center justify-between gap-2.5 px-3.5 rounded-full text-xs font-bold border-2 transition-all focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] dark:focus-visible:outline-[#D7FF4A] cursor-pointer ${
                  active
                    ? 'bg-[#2F35E8] text-white border-[#10102B] dark:border-[#EEF0FF]'
                    : 'border-transparent text-[#10102B] dark:text-[#EEF0FF] hover:border-[#10102B] dark:hover:border-[#EEF0FF] hover:bg-[#EEF0FF] dark:hover:bg-[#10102B]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>
                {!collapsed && (
                  <span className="text-[11px] font-mono-tech font-bold">
                    {counts[item.id]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tools */}
        <div className="space-y-1.5 pt-3 border-t-[3px] border-[#10102B]/15 dark:border-[#EEF0FF]/20">
          {!collapsed && (
            <div className="px-3 pb-1 text-[10px] font-mono-tech font-bold uppercase tracking-widest text-[#10102B]/60 dark:text-[#EEF0FF]/60">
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
            className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-semibold text-[#10102B] dark:text-[#EEF0FF] border-2 border-transparent hover:border-[#10102B] dark:hover:border-[#EEF0FF] hover:bg-[#D7FF4A] hover:text-[#10102B] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] cursor-pointer transition-colors"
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
            className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-semibold text-[#10102B] dark:text-[#EEF0FF] border-2 border-transparent hover:border-[#10102B] dark:hover:border-[#EEF0FF] hover:bg-[#FFB8E6] hover:text-[#10102B] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] cursor-pointer transition-colors"
          >
            <Upload className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Upload CSV</span>}
          </button>
          <button
            type="button"
            onClick={() => downloadEventsCsv(filteredEvents, tracker)}
            title="Export CSV"
            className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-semibold text-[#10102B] dark:text-[#EEF0FF] border-2 border-transparent hover:border-[#10102B] dark:hover:border-[#EEF0FF] hover:bg-[#EEF0FF] dark:hover:bg-[#10102B] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Export CSV</span>}
          </button>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="space-y-1.5 pt-3 border-t-[3px] border-[#10102B]/15 dark:border-[#EEF0FF]/20">
        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-semibold text-[#10102B] dark:text-[#EEF0FF] border-2 border-transparent hover:border-[#10102B] dark:hover:border-[#EEF0FF] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-[#D7FF4A] shrink-0" />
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
          className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-semibold text-[#10102B] dark:text-[#EEF0FF] border-2 border-transparent hover:border-[#10102B] dark:hover:border-[#EEF0FF] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8]"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          {!collapsed && <span>HackLab Portal</span>}
        </a>

        {user ? (
          <button
            type="button"
            onClick={signOut}
            title="Sign out"
            className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-bold text-[#FF5A36] border-2 border-transparent hover:border-[#10102B] dark:hover:border-[#EEF0FF] hover:bg-[#FF5A36] hover:text-[#10102B] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign out</span>}
          </button>
        ) : (
          <Link
            to="/auth"
            className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-bold text-[#2F35E8] dark:text-[#D7FF4A]"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Log In</span>}
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#EEF0FF] dark:bg-[#10102B] text-[#10102B] dark:text-[#EEF0FF] flex transition-colors duration-200">
      {/* Sidebar: White, 3px right border */}
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 border-r-[3px] border-[#10102B] dark:border-[#EEF0FF] bg-white dark:bg-[#1B1B40] transition-all duration-200 ${
          sidebarOpen ? 'w-64' : 'w-[80px]'
        }`}
      >
        {renderSidebarContent(!sidebarOpen)}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#10102B]/70"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 h-full bg-white dark:bg-[#1B1B40] border-r-[3px] border-[#10102B] dark:border-[#EEF0FF]">
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b-[3px] border-[#10102B] dark:border-[#EEF0FF] bg-white dark:bg-[#1B1B40]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] text-[#10102B] dark:text-[#EEF0FF] cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2.5">
                <span className="font-bricolage text-lg sm:text-xl tracking-tight">
                  HackRadar
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-mono-tech font-bold px-3 py-1 rounded-full border-2 border-[#10102B] bg-[#D7FF4A] text-[#10102B]">
                  SYNC {countdownLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleSignal}
                className={`min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-full text-xs font-bold border-2 border-[#10102B] dark:border-[#EEF0FF] transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] dark:focus-visible:outline-[#D7FF4A] cursor-pointer ${
                  signalOn
                    ? 'bg-[#D7FF4A] text-[#10102B]'
                    : 'bg-white dark:bg-[#10102B] text-[#10102B] dark:text-[#EEF0FF] hover:bg-[#FFB8E6] hover:text-[#10102B]'
                }`}
              >
                {signalOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span className="hidden sm:inline">Signal</span>
              </button>

              <button
                type="button"
                onClick={() => loadFeed(true)}
                disabled={refreshing}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-full bg-white dark:bg-[#10102B] hover:bg-[#D7FF4A] hover:text-[#10102B] border-2 border-[#10102B] dark:border-[#EEF0FF] text-xs font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] dark:focus-visible:outline-[#D7FF4A] cursor-pointer disabled:opacity-60 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Scanning...' : 'Refresh'}</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle dark/light mode"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white dark:bg-[#10102B] hover:bg-[#D7FF4A] hover:text-[#10102B] border-2 border-[#10102B] dark:border-[#EEF0FF] text-[#10102B] dark:text-[#D7FF4A] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] dark:focus-visible:outline-[#D7FF4A] cursor-pointer transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 space-y-7">
          {isChooseHub ? (
            <section className="max-w-5xl mx-auto py-4 sm:py-10 space-y-8">
              <div className="space-y-2 text-center">
                <span className="inline-block rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] bg-[#D7FF4A] text-[#10102B] px-3.5 py-1 text-[11px] font-mono-tech font-bold uppercase tracking-widest">
                  Choose one
                </span>
                <h1 className="font-bricolage text-3xl sm:text-5xl tracking-tight">
                  What are you looking for today?
                </h1>
                <p className="text-sm font-medium text-[#10102B]/75 dark:text-[#EEF0FF]/75">
                  Pick a category to open its dedicated radar feed.
                  {refreshedAt && (
                    <span className="ml-2 font-mono-tech text-xs">
                      Synced{' '}
                      {new Date(refreshedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {CHOOSE_CARDS.slice(0, 3).map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => navigate(`/dashboard/${card.slug}`)}
                      className="group text-left rounded-[24px] border-[3px] border-[#10102B] dark:border-[#EEF0FF] bg-white dark:bg-[#1B1B40] shadow-[8px_8px_0_#10102B] dark:shadow-[8px_8px_0_#EEF0FF] hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[10px_10px_0_#10102B] dark:hover:shadow-[10px_10px_0_#EEF0FF] motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 overflow-hidden flex flex-col justify-between transition-all cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8]"
                    >
                      <div className={`${card.stickerBg} text-[#10102B] px-5 py-4 border-b-[3px] border-[#10102B] dark:border-[#EEF0FF] flex items-center justify-between`}>
                        <span className="w-10 h-10 rounded-full border-2 border-[#10102B] bg-white flex items-center justify-center">
                          <Icon className="w-5 h-5 text-[#10102B]" />
                        </span>
                        <span className="font-bricolage text-3xl text-[#10102B]">
                          {loading ? '--' : counts[card.id]}
                        </span>
                      </div>
                      <div className="p-5 space-y-4">
                        <div>
                          <h2 className="font-bricolage text-xl">{card.label}</h2>
                          <p className="text-xs text-[#10102B]/75 dark:text-[#EEF0FF]/75 mt-1.5 leading-relaxed">
                            {card.description}
                          </p>
                        </div>
                        <div className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] bg-[#10102B] dark:bg-[#EEF0FF] text-white dark:text-[#10102B] px-4 py-2 text-xs font-bold">
                          <span>Open {card.label}</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {CHOOSE_CARDS.slice(3).map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => navigate(`/dashboard/${card.slug}`)}
                      className="group text-left rounded-[24px] border-[3px] border-[#10102B] dark:border-[#EEF0FF] bg-white dark:bg-[#1B1B40] shadow-[8px_8px_0_#10102B] dark:shadow-[8px_8px_0_#EEF0FF] hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-[10px_10px_0_#10102B] dark:hover:shadow-[10px_10px_0_#EEF0FF] motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 p-5 flex items-center justify-between gap-4 transition-all cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8]"
                    >
                      <div className="flex items-center gap-3.5">
                        <span className={`w-11 h-11 rounded-full border-2 border-[#10102B] ${card.stickerBg} text-[#10102B] flex items-center justify-center shrink-0`}>
                          <Icon className="w-5 h-5" />
                        </span>
                        <div>
                          <div className="font-bricolage text-base">{card.label}</div>
                          <div className="text-xs text-[#10102B]/70 dark:text-[#EEF0FF]/70">
                            {card.subtitle}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bricolage text-2xl">
                          {loading ? '--' : counts[card.id]}
                        </span>
                        <ArrowUpRight className="w-5 h-5" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : (
            <>
              {/* Solid Blue Sticker Hero Band + SVG Radar */}
              <section className="rounded-[24px] border-[3px] border-[#10102B] dark:border-[#EEF0FF] bg-[#2F35E8] text-white shadow-[8px_8px_0_#10102B] dark:shadow-[8px_8px_0_#EEF0FF] p-6 sm:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8 space-y-5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => navigate('/dashboard')}
                        className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border-2 border-[#10102B] bg-white px-4 text-xs font-bold text-[#10102B] hover:bg-[#D7FF4A] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#D7FF4A] transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>All Categories</span>
                      </button>
                      {refreshedAt && (
                        <span className="rounded-full border-2 border-[#10102B] bg-[#D7FF4A] px-3 py-1 text-[11px] font-mono-tech font-bold text-[#10102B]">
                          LIVE • SYNCED{' '}
                          {new Date(refreshedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      )}
                    </div>

                    <div>
                      <h1 className="font-bricolage text-4xl sm:text-5xl lg:text-6xl leading-[0.98] tracking-tight text-white">
                        {filteredEvents.length} {currentCardMeta.heroNoun}.
                        <br />
                        Pick your fight.
                      </h1>
                      <p className="mt-3 text-sm sm:text-base font-medium text-white/90">
                        India first, closing soonest on top.
                      </p>
                    </div>

                    {/* Big Pill Search Bar with Hard Shadow */}
                    <div className="relative max-w-2xl">
                      <Search className="w-5 h-5 text-[#10102B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search hackathons, platforms, cities, or themes..."
                        className="w-full min-h-[52px] rounded-full border-[3px] border-[#10102B] bg-white pl-12 pr-12 py-3 text-sm font-semibold text-[#10102B] placeholder:text-[#10102B]/50 shadow-[6px_6px_0_#10102B] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#D7FF4A]"
                      />
                      {search && (
                        <button
                          type="button"
                          onClick={() => setSearch('')}
                          aria-label="Clear search"
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full text-[#10102B] hover:bg-[#EEF0FF] cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Right SVG Radar (Hidden on Mobile) */}
                  <div className="hidden lg:flex lg:col-span-4 items-center justify-center">
                    <div className="relative w-52 h-52 flex items-center justify-center">
                      <svg
                        viewBox="0 0 220 220"
                        className="w-full h-full"
                        aria-hidden="true"
                      >
                        <circle
                          cx="110"
                          cy="110"
                          r="98"
                          fill="#10102B"
                          stroke="#D7FF4A"
                          strokeWidth="3"
                        />
                        {/* 3 Concentric Rings */}
                        <circle
                          cx="110"
                          cy="110"
                          r="74"
                          fill="none"
                          stroke="#D7FF4A"
                          strokeOpacity="0.45"
                          strokeWidth="2"
                        />
                        <circle
                          cx="110"
                          cy="110"
                          r="48"
                          fill="none"
                          stroke="#D7FF4A"
                          strokeOpacity="0.45"
                          strokeWidth="2"
                        />
                        <circle
                          cx="110"
                          cy="110"
                          r="22"
                          fill="none"
                          stroke="#D7FF4A"
                          strokeOpacity="0.6"
                          strokeWidth="2"
                        />
                        {/* Crosshairs */}
                        <line x1="12" y1="110" x2="208" y2="110" stroke="#D7FF4A" strokeOpacity="0.25" strokeWidth="1.5" />
                        <line x1="110" y1="12" x2="110" y2="208" stroke="#D7FF4A" strokeOpacity="0.25" strokeWidth="1.5" />

                        {/* Lime Sweep Wedge */}
                        <g className="animate-radar-spin" style={{ transformOrigin: '110px 110px' }}>
                          <path
                            d="M110 110 L110 12 A98 98 0 0 1 195 61 Z"
                            fill="#D7FF4A"
                            fillOpacity="0.28"
                          />
                          <line
                            x1="110"
                            y1="110"
                            x2="110"
                            y2="12"
                            stroke="#D7FF4A"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                        </g>

                        {/* Lime Blips */}
                        <circle cx="152" cy="64" r="6" fill="#D7FF4A" />
                        <circle cx="66" cy="82" r="5" fill="#D7FF4A" />
                        <circle cx="144" cy="154" r="5" fill="#D7FF4A" />
                        <circle cx="110" cy="110" r="6" fill="#D7FF4A" />
                      </svg>
                    </div>
                  </div>
                </div>
              </section>

              {/* Source Chips & Filters */}
              <section className="space-y-4">
                {sources.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono-tech font-bold uppercase tracking-wider mr-1">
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
                          className={`min-h-[44px] inline-flex items-center gap-2 px-4 rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] text-xs font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] dark:focus-visible:outline-[#D7FF4A] cursor-pointer ${
                            active
                              ? 'bg-[#10102B] text-white dark:bg-[#EEF0FF] dark:text-[#10102B]'
                              : 'bg-white dark:bg-[#1B1B40] text-[#10102B] dark:text-[#EEF0FF] hover:bg-[#D7FF4A] hover:text-[#10102B]'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full border border-[#10102B] ${
                              s.ok && s.count > 0 ? 'bg-[#D7FF4A]' : 'bg-[#FF5A36]'
                            }`}
                          />
                          <span>{s.platform}</span>
                          <span className="font-mono-tech">({s.count})</span>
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
                      className={`min-h-[44px] px-4 rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] text-xs font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] cursor-pointer ${
                        indiaOnly
                          ? 'bg-[#10102B] text-white dark:bg-[#EEF0FF] dark:text-[#10102B]'
                          : 'bg-white dark:bg-[#1B1B40] text-[#10102B] dark:text-[#EEF0FF] hover:bg-[#FFB8E6] hover:text-[#10102B]'
                      }`}
                    >
                      India First
                    </button>

                    {(['Online', 'In-Person', 'Hybrid'] as EventMode[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setModeFilter((prev) => (prev === m ? 'All' : m))}
                        className={`min-h-[44px] px-4 rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] text-xs font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] cursor-pointer ${
                          modeFilter === m
                            ? 'bg-[#10102B] text-white dark:bg-[#EEF0FF] dark:text-[#10102B]'
                            : 'bg-white dark:bg-[#1B1B40] text-[#10102B] dark:text-[#EEF0FF] hover:bg-[#D7FF4A] hover:text-[#10102B]'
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
                        className={`min-h-[44px] px-4 rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] text-xs font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] cursor-pointer ${
                          statusFilter === st
                            ? 'bg-[#10102B] text-white dark:bg-[#EEF0FF] dark:text-[#10102B]'
                            : 'bg-white dark:bg-[#1B1B40] text-[#10102B] dark:text-[#EEF0FF] hover:bg-[#FF5A36] hover:text-[#10102B]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}

                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="min-h-[44px] inline-flex items-center gap-1 px-4 rounded-full border-2 border-[#10102B] bg-[#FF5A36] text-[#10102B] text-xs font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] cursor-pointer"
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
                      className="min-h-[44px] rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] bg-white dark:bg-[#1B1B40] px-4 text-xs font-bold text-[#10102B] dark:text-[#EEF0FF] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] cursor-pointer"
                    >
                      {PLATFORMS.map((p) => (
                        <option key={p} value={p} className="dark:bg-[#1B1B40]">
                          {p === 'All' ? 'All Platforms' : p}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Filter by theme"
                      value={themeFilter}
                      onChange={(e) => setThemeFilter(e.target.value)}
                      className="min-h-[44px] rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] bg-white dark:bg-[#1B1B40] px-4 text-xs font-bold text-[#10102B] dark:text-[#EEF0FF] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] cursor-pointer"
                    >
                      {allThemes.map((t) => (
                        <option key={t} value={t} className="dark:bg-[#1B1B40]">
                          {t === 'All' ? 'All Themes' : t}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Sort events"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as SortOption)}
                      className="min-h-[44px] rounded-full border-2 border-[#10102B] dark:border-[#EEF0FF] bg-white dark:bg-[#1B1B40] px-4 text-xs font-bold text-[#10102B] dark:text-[#EEF0FF] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2F35E8] cursor-pointer"
                    >
                      <option value="urgency" className="dark:bg-[#1B1B40]">Sort: Urgency &amp; India First</option>
                      <option value="title" className="dark:bg-[#1B1B40]">Sort: A to Z</option>
                      <option value="participants" className="dark:bg-[#1B1B40]">Sort: Most Builders</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Error Banner */}
              {error && (
                <div className="rounded-[24px] border-[3px] border-[#10102B] bg-[#FF5A36] px-5 py-4 text-xs font-bold text-[#10102B] shadow-[6px_6px_0_#10102B] flex items-center justify-between">
                  <span>{error}</span>
                  <button
                    type="button"
                    onClick={() => loadFeed(true)}
                    className="underline font-extrabold cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Results Grid: 3 cols desktop, 2 tablet, 1 mobile */}
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-72 rounded-[24px] border-[3px] border-[#10102B] dark:border-[#EEF0FF] bg-white dark:bg-[#1B1B40] shadow-[8px_8px_0_#10102B] dark:shadow-[8px_8px_0_#EEF0FF] animate-pulse"
                    />
                  ))}
                </div>
              ) : filteredEvents.length === 0 ? (
                <div className="rounded-[24px] border-[3px] border-[#10102B] dark:border-[#EEF0FF] bg-white dark:bg-[#1B1B40] shadow-[8px_8px_0_#10102B] dark:shadow-[8px_8px_0_#EEF0FF] p-12 text-center space-y-4">
                  <Filter className="w-8 h-8 text-[#2F35E8] dark:text-[#D7FF4A] mx-auto" />
                  <h2 className="font-bricolage text-xl">
                    No matching events on radar
                  </h2>
                  <p className="text-xs text-[#10102B]/75 dark:text-[#EEF0FF]/75 max-w-md mx-auto">
                    Try clearing your search or platform filters, or add a custom hackathon / upload a CSV.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full border-2 border-[#10102B] bg-[#D7FF4A] text-[#10102B] text-xs font-bold cursor-pointer"
                  >
                    <span>Show all events</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
