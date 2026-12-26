import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Calendar,
  Compass,
  Download,
  ExternalLink,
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
import { EventCard, getDaysRingInfo, parseDaysLeft } from '@/components/EventCard';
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

  const spotlightEvent = useMemo(() => {
    if (filteredEvents.length === 0) return null;
    let best: RadarEvent | null = null;
    let bestDays = Number.POSITIVE_INFINITY;
    for (const ev of filteredEvents) {
      const d = parseDaysLeft(ev.endDate, ev.deadlineLabel);
      if (d !== null && d >= 0 && d < bestDays) {
        bestDays = d;
        best = ev;
      }
    }
    return best ?? filteredEvents[0];
  }, [filteredEvents]);

  const [failedSpotlightLogoId, setFailedSpotlightLogoId] = useState<string | null>(null);

  const renderSidebarContent = (collapsed: boolean) => (
    <div className="flex flex-col h-full justify-between p-3">
      <div className="space-y-6">
        {/* Brand + Collapse Toggle */}
        <div className="flex items-center justify-between px-1 pt-1">
          {!collapsed && (
            <Link
              to="/"
              className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
            >
              <HackRadarLogo size="sm" tone="dark" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex min-w-[44px] min-h-[44px] items-center justify-center rounded-full border border-white/10 text-[#A3A8D0] hover:bg-white/[0.06] hover:text-[#F4F5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer transition-colors"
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
            <div className="px-3 pb-1 text-[10px] font-mono-tech uppercase tracking-widest text-[#A3A8D0]/70">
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
            className={`w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer ${
              isChooseHub
                ? 'bg-[#161A45] text-[#F4F5FF] border-white/15'
                : 'border-transparent text-[#A3A8D0] hover:text-[#F4F5FF] hover:bg-white/[0.04]'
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
                className={`w-full min-h-[44px] flex items-center justify-between gap-2.5 px-3.5 rounded-full text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer ${
                  active
                    ? 'bg-[#161A45] text-[#F4F5FF] border-white/15'
                    : 'border-transparent text-[#A3A8D0] hover:text-[#F4F5FF] hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>
                {!collapsed && (
                  <span className="text-[11px] font-mono-tech text-[#A3A8D0]">
                    {counts[item.id]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tools */}
        <div className="space-y-1 pt-3 border-t border-white/10">
          {!collapsed && (
            <div className="px-3 pb-1 text-[10px] font-mono-tech uppercase tracking-widest text-[#A3A8D0]/70">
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
            className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-medium text-[#A3A8D0] hover:text-[#F4F5FF] hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer transition-colors"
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
            className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-medium text-[#A3A8D0] hover:text-[#F4F5FF] hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer transition-colors"
          >
            <Upload className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Upload CSV</span>}
          </button>
          <button
            type="button"
            onClick={() => downloadEventsCsv(filteredEvents, tracker)}
            title="Export CSV"
            className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-medium text-[#A3A8D0] hover:text-[#F4F5FF] hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Export CSV</span>}
          </button>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="space-y-1 pt-3 border-t border-white/10">
        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-medium text-[#A3A8D0] hover:text-[#F4F5FF] hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 shrink-0" />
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
          className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-medium text-[#A3A8D0] hover:text-[#F4F5FF] hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] transition-colors"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          {!collapsed && <span>HackLab Portal</span>}
        </a>

        {user ? (
          <button
            type="button"
            onClick={signOut}
            title="Sign out"
            className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-medium text-[#FF6B4A] hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign out</span>}
          </button>
        ) : (
          <Link
            to="/auth"
            className="w-full min-h-[44px] flex items-center gap-2.5 px-3.5 rounded-full text-xs font-medium text-[#F4F5FF] hover:bg-white/[0.04]"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Log In</span>}
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0D1030] text-[#F4F5FF] flex overflow-x-hidden">
      {/* Sidebar: Mission control */}
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 border-r border-white/10 bg-[#0D1030] transition-all duration-200 ${
          sidebarOpen ? 'w-64' : 'w-[80px]'
        }`}
      >
        {renderSidebarContent(!sidebarOpen)}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0D1030]/80 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 h-full bg-[#0D1030] border-r border-white/10">
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0D1030]/95 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-white/10 text-[#F4F5FF] hover:bg-white/[0.06] cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3">
                <span className="font-bricolage text-lg sm:text-xl font-bold tracking-tight text-[#F4F5FF]">
                  HackRadar
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono-tech px-2.5 py-1 rounded-full border border-white/10 bg-[#161A45] text-[#A3A8D0]">
                  SYNC {countdownLabel}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleSignal}
                className={`min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-full text-xs font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer ${
                  signalOn
                    ? 'border-white/25 bg-white/10 text-[#F4F5FF]'
                    : 'border-white/10 bg-[#161A45] text-[#A3A8D0] hover:text-[#F4F5FF] hover:bg-white/[0.06]'
                }`}
              >
                {signalOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span className="hidden sm:inline">Signal</span>
              </button>

              <button
                type="button"
                onClick={() => loadFeed(true)}
                disabled={refreshing}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-4 rounded-full bg-[#161A45] hover:bg-white/[0.08] border border-white/10 text-xs font-medium text-[#F4F5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer disabled:opacity-60 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Scanning...' : 'Refresh'}</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle dark/light mode"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-[#161A45] hover:bg-white/[0.08] border border-white/10 text-[#A3A8D0] hover:text-[#F4F5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-7 space-y-6">
          {isChooseHub ? (
            <section className="max-w-5xl mx-auto py-4 sm:py-10 space-y-8">
              <div className="space-y-2 text-center">
                <span className="inline-block rounded-full border border-white/10 bg-[#161A45] text-[#A3A8D0] px-3.5 py-1 text-[11px] font-mono-tech uppercase tracking-widest">
                  Mission Control
                </span>
                <h1 className="font-bricolage text-3xl sm:text-5xl font-bold tracking-tight text-[#F4F5FF]">
                  What are you looking for today?
                </h1>
                <p className="text-sm text-[#A3A8D0]">
                  Pick a category to open its dedicated radar feed.
                  {refreshedAt && (
                    <span className="ml-2 font-mono-tech text-xs text-[#A3A8D0]/80">
                      Synced{' '}
                      {new Date(refreshedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {CHOOSE_CARDS.slice(0, 3).map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => navigate(`/dashboard/${card.slug}`)}
                      className="group text-left rounded-2xl border border-white/10 bg-[#161A45] hover:bg-white/[0.04] p-5 flex flex-col justify-between gap-6 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="w-10 h-10 rounded-full border border-white/10 bg-[#0D1030] flex items-center justify-center text-[#F4F5FF]">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span className="font-bricolage text-3xl font-bold text-[#F4F5FF]">
                          {loading ? '--' : counts[card.id]}
                        </span>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <h2 className="font-bricolage text-xl font-bold text-[#F4F5FF]">
                            {card.label}
                          </h2>
                          <p className="text-xs text-[#A3A8D0] mt-1.5 leading-relaxed">
                            {card.description}
                          </p>
                        </div>
                        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F4F5FF] group-hover:text-[#FF6B4A] transition-colors">
                          <span>Open {card.label}</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {CHOOSE_CARDS.slice(3).map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => navigate(`/dashboard/${card.slug}`)}
                      className="group text-left rounded-2xl border border-white/10 bg-[#161A45] hover:bg-white/[0.04] p-5 flex items-center justify-between gap-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="w-11 h-11 rounded-full border border-white/10 bg-[#0D1030] text-[#F4F5FF] flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </span>
                        <div>
                          <div className="font-bricolage text-base font-bold text-[#F4F5FF]">
                            {card.label}
                          </div>
                          <div className="text-xs text-[#A3A8D0]">
                            {card.subtitle}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-[#F4F5FF]">
                        <span className="font-bricolage text-2xl font-bold">
                          {loading ? '--' : counts[card.id]}
                        </span>
                        <ArrowUpRight className="w-5 h-5 text-[#A3A8D0] group-hover:text-[#FF6B4A] transition-colors" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : (
            <>
              {/* Top "Closing next" Spotlight */}
              {spotlightEvent && (() => {
                const spotlightRing = getDaysRingInfo(spotlightEvent);
                const showSpotlightLogo = Boolean(
                  spotlightEvent.thumbnailUrl && failedSpotlightLogoId !== spotlightEvent.id
                );
                const spotlightLocation =
                  spotlightEvent.location && spotlightEvent.location.toLowerCase() !== 'online'
                    ? spotlightEvent.location
                    : spotlightEvent.mode;

                return (
                  <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#161A45] p-6 sm:p-8">
                    {/* Faint Radar Rings Behind Spotlight */}
                    <svg
                      viewBox="0 0 400 400"
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-16 -top-16 h-80 w-80 opacity-20"
                    >
                      <circle cx="200" cy="200" r="180" fill="none" stroke="#F4F5FF" strokeWidth="1" strokeOpacity="0.35" />
                      <circle cx="200" cy="200" r="130" fill="none" stroke="#F4F5FF" strokeWidth="1" strokeOpacity="0.35" />
                      <circle cx="200" cy="200" r="80" fill="none" stroke="#F4F5FF" strokeWidth="1" strokeOpacity="0.35" />
                      <circle cx="200" cy="200" r="35" fill="none" stroke="#FF6B4A" strokeWidth="1" strokeOpacity="0.5" />
                      <line x1="20" y1="200" x2="380" y2="200" stroke="#F4F5FF" strokeWidth="1" strokeOpacity="0.2" />
                      <line x1="200" y1="20" x2="200" y2="380" stroke="#F4F5FF" strokeWidth="1" strokeOpacity="0.2" />
                    </svg>

                    <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                      <div className="flex min-w-0 flex-1 items-start gap-4 sm:items-center sm:gap-5">
                        <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#0D1030]">
                          {showSpotlightLogo ? (
                            <img
                              src={spotlightEvent.thumbnailUrl ?? undefined}
                              alt={`${spotlightEvent.title} logo`}
                              referrerPolicy="no-referrer"
                              onError={() => setFailedSpotlightLogoId(spotlightEvent.id)}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="font-bricolage text-xl font-bold text-[#A3A8D0]">
                              {spotlightEvent.title.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span
                              className={`text-[11px] font-mono-tech uppercase tracking-[0.16em] ${
                                spotlightRing.isUrgent ? 'text-[#FF6B4A]' : 'text-[#A3A8D0]'
                              }`}
                            >
                              Closing next
                            </span>
                            <span className="text-white/20">•</span>
                            <span className="text-xs text-[#A3A8D0]">
                              {spotlightEvent.platform}
                            </span>
                            {spotlightEvent.indiaFirst && (
                              <>
                                <span className="text-white/20">•</span>
                                <span className="text-xs text-[#A3A8D0]">India</span>
                              </>
                            )}
                          </div>

                          <h1 className="font-bricolage text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#F4F5FF] truncate">
                            {spotlightEvent.title}
                          </h1>

                          <p className="text-xs sm:text-sm text-[#A3A8D0]">
                            {spotlightLocation}
                            {spotlightEvent.participantsCount !== null && spotlightEvent.participantsCount > 0 && (
                              <span> • {spotlightEvent.participantsCount.toLocaleString()} builders</span>
                            )}
                            {spotlightEvent.deadlineLabel && (
                              <span> • {spotlightEvent.deadlineLabel}</span>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-6 border-t border-white/10 pt-4 md:border-t-0 md:pt-0">
                        <div className="text-left md:text-right">
                          <div
                            className={`font-bricolage text-4xl sm:text-5xl font-extrabold leading-none ${
                              spotlightRing.isUrgent ? 'text-[#FF6B4A]' : 'text-[#F4F5FF]'
                            }`}
                          >
                            {spotlightRing.ringValue}
                          </div>
                          <div className="mt-1 text-[11px] font-mono-tech uppercase tracking-wider text-[#A3A8D0]">
                            {spotlightRing.numericDays === null
                              ? 'Open deadline'
                              : spotlightRing.isExpired
                                ? 'Closed'
                                : spotlightRing.numericDays === 0
                                  ? 'Closing today'
                                  : `${spotlightRing.ringSub} left`}
                          </div>
                        </div>

                        <a
                          href={spotlightEvent.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#FF6B4A] px-6 text-sm font-semibold text-[#0D1030] transition-colors hover:bg-[#FF7F62] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#161A45]"
                        >
                          <span>Apply</span>
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  </section>
                );
              })()}

              {/* Category Bar + Search */}
              <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#161A45] px-4 text-xs font-medium text-[#A3A8D0] hover:text-[#F4F5FF] hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>All</span>
                  </button>
                  <div>
                    <h2 className="font-bricolage text-xl sm:text-2xl font-bold tracking-tight text-[#F4F5FF]">
                      {filteredEvents.length} {currentCardMeta.heroNoun}
                    </h2>
                    <p className="text-xs text-[#A3A8D0]">
                      India first, fewest days left on top
                    </p>
                  </div>
                </div>

                <div className="relative w-full sm:max-w-sm">
                  <Search className="w-4 h-4 text-[#A3A8D0] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search hackathons, cities, themes..."
                    className="w-full min-h-[44px] rounded-full border border-white/10 bg-[#161A45] pl-11 pr-10 text-xs sm:text-sm text-[#F4F5FF] placeholder:text-[#A3A8D0]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A]"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="Clear search"
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center absolute right-0 top-1/2 -translate-y-1/2 rounded-full text-[#A3A8D0] hover:text-[#F4F5FF] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </section>

              {/* Slim Line of Quiet Text Chips + Sort/Selects */}
              <section className="flex flex-col gap-3 border-y border-white/10 py-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIndiaOnly((v) => !v)}
                    className={`min-h-[44px] px-3 rounded-full text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer ${
                      indiaOnly
                        ? 'bg-white/10 text-[#F4F5FF] border border-white/20'
                        : 'text-[#A3A8D0] hover:text-[#F4F5FF] border border-transparent'
                    }`}
                  >
                    India First
                  </button>

                  {(['Online', 'In-Person', 'Hybrid'] as EventMode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setModeFilter((prev) => (prev === m ? 'All' : m))}
                      className={`min-h-[44px] px-3 rounded-full text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer ${
                        modeFilter === m
                          ? 'bg-white/10 text-[#F4F5FF] border border-white/20'
                          : 'text-[#A3A8D0] hover:text-[#F4F5FF] border border-transparent'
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
                      className={`min-h-[44px] px-3 rounded-full text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer ${
                        statusFilter === st
                          ? 'bg-white/10 text-[#F4F5FF] border border-white/20'
                          : 'text-[#A3A8D0] hover:text-[#F4F5FF] border border-transparent'
                      }`}
                    >
                      {st}
                    </button>
                  ))}

                  {sources.map((s) => {
                    const active = platform === s.platform;
                    return (
                      <button
                        key={s.platform}
                        type="button"
                        onClick={() =>
                          setPlatform((prev) => (prev === s.platform ? 'All' : s.platform))
                        }
                        className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 rounded-full text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer ${
                          active
                            ? 'bg-white/10 text-[#F4F5FF] border border-white/20'
                            : 'text-[#A3A8D0] hover:text-[#F4F5FF] border border-transparent'
                        }`}
                      >
                        <span>{s.platform}</span>
                        <span className="font-mono-tech text-[11px] opacity-70">{s.count}</span>
                      </button>
                    );
                  })}

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="min-h-[44px] inline-flex items-center gap-1 px-3 rounded-full text-xs font-medium text-[#FF6B4A] hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    aria-label="Filter by platform"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as 'All' | EventPlatform)}
                    className="min-h-[44px] rounded-full border border-white/10 bg-[#161A45] px-3.5 text-xs font-medium text-[#F4F5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer"
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p} className="bg-[#161A45] text-[#F4F5FF]">
                        {p === 'All' ? 'All Platforms' : p}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by theme"
                    value={themeFilter}
                    onChange={(e) => setThemeFilter(e.target.value)}
                    className="min-h-[44px] rounded-full border border-white/10 bg-[#161A45] px-3.5 text-xs font-medium text-[#F4F5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer"
                  >
                    {allThemes.map((t) => (
                      <option key={t} value={t} className="bg-[#161A45] text-[#F4F5FF]">
                        {t === 'All' ? 'All Themes' : t}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Sort events"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="min-h-[44px] rounded-full border border-white/10 bg-[#161A45] px-3.5 text-xs font-medium text-[#F4F5FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B4A] cursor-pointer"
                  >
                    <option value="urgency" className="bg-[#161A45] text-[#F4F5FF]">
                      Sort: Urgency &amp; India First
                    </option>
                    <option value="title" className="bg-[#161A45] text-[#F4F5FF]">
                      Sort: A to Z
                    </option>
                    <option value="participants" className="bg-[#161A45] text-[#F4F5FF]">
                      Sort: Most Builders
                    </option>
                  </select>
                </div>
              </section>

              {/* Error Banner */}
              {error && (
                <div className="rounded-2xl border border-[#FF6B4A]/40 bg-[#161A45] px-5 py-4 text-xs font-medium text-[#F4F5FF] flex items-center justify-between">
                  <span className="text-[#FF6B4A]">{error}</span>
                  <button
                    type="button"
                    onClick={() => loadFeed(true)}
                    className="underline font-semibold text-[#F4F5FF] cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              {/* Wide Rows List */}
              {loading ? (
                <div className="rounded-2xl border border-white/10 bg-[#161A45] divide-y divide-white/10 overflow-hidden">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div key={idx} className="h-20 animate-pulse bg-white/[0.02]" />
                  ))}
                </div>
              ) : filteredEvents.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#161A45] p-12 text-center space-y-4">
                  <Filter className="w-7 h-7 text-[#A3A8D0] mx-auto" />
                  <h2 className="font-bricolage text-xl font-bold text-[#F4F5FF]">
                    No matching events on radar
                  </h2>
                  <p className="text-xs text-[#A3A8D0] max-w-md mx-auto">
                    Try clearing your search or platform filters, or add a custom hackathon / upload a CSV.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-full border border-white/15 bg-white/10 text-[#F4F5FF] hover:bg-white/15 text-xs font-medium cursor-pointer transition-colors"
                  >
                    <span>Show all events</span>
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-[#161A45] divide-y divide-white/10 overflow-hidden">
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
