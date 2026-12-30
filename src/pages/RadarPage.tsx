import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  Bell,
  Bookmark,
  Calendar,
  Compass,
  Download,
  Filter,
  GitCompare,
  LogIn,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  RefreshCw,
  Search,
  Sun,
  Terminal,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import {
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
  TrackerChecklist,
  TrackerStatus,
} from '@/types/radar';
import { TrackerBoard, type TrackerViewMode } from '@/components/TrackerBoard';
import { EventCard, parseDaysLeft } from '@/components/EventCard';
import {
  hasTravelSupport,
  isBeginnerFriendly,
  isFreeEntry,
  isHardwareEvent,
  isHiddenGem,
  isSoloAllowed,
} from '@/lib/eventSignals';
import { AddEventModal } from '@/components/AddEventModal';
import { HackRadarLogo } from '@/components/HackRadarLogo';
import {
  CompetitionsMotionArt,
  HackathonsMotionArt,
  TechEventsMotionArt,
} from '@/components/CategoryMotionArt';
import { RadarControlDock } from '@/components/RadarControlDock';
import { EventDetailDrawer } from '@/components/EventDetailDrawer';
import { CompareDrawerModal } from '@/components/CompareDrawerModal';
import { DeadlineAlertsModal } from '@/components/DeadlineAlertsModal';
import { CommandPalette } from '@/components/CommandPalette';

const CITY_ALIASES: Record<string, string[]> = {
  bengaluru: ['bengaluru', 'bangalore', 'blr'],
  'delhi ncr': ['delhi', 'new delhi', 'noida', 'gurugram', 'gurgaon', 'ghaziabad', 'faridabad', 'ncr'],
  pune: ['pune'],
  hyderabad: ['hyderabad'],
  mumbai: ['mumbai', 'navi mumbai', 'thane'],
  chennai: ['chennai'],
  jaipur: ['jaipur'],
  online: ['online', 'virtual', 'remote'],
};

type TabFilter = 'All' | EventCategory | 'Tracked';
type SortOption = 'urgency' | 'deadline' | 'prize' | 'title' | 'participants';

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
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signalOn, setSignalOn] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'csv' | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // 200ms search debounce so typing across 800+ events stays silky-smooth
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 200);
    return () => clearTimeout(timer);
  }, [search]);
  const [platform, setPlatform] = useState<'All' | EventPlatform>('All');
  const [modeFilter, setModeFilter] = useState<'All' | EventMode>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | EventStatus>('All');
  const [themeFilter, setThemeFilter] = useState<string>('All');
  const PINNED_CITY_KEY = 'hackradar_pinned_city_v1';
  const RECENT_KEY = 'hackradar_recent_events_v1';
  const [indiaOnly, setIndiaOnly] = useState(false);
  const [cashOnly, setCashOnly] = useState(false);
  const [freeOnly, setFreeOnly] = useState(false);
  const [lowCompOnly, setLowCompOnly] = useState(false);
  const [soloOnly, setSoloOnly] = useState(false);
  const [beginnerOnly, setBeginnerOnly] = useState(false);
  const [hardwareOnly, setHardwareOnly] = useState(false);
  const [travelOnly, setTravelOnly] = useState(false);
  const [recentIds, setRecentIds] = useState<string[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
    } catch {
      return [];
    }
  });
  const [installPrompt, setInstallPrompt] = useState<{ prompt: () => Promise<void> } | null>(null);
  const [pinnedCity, setPinnedCity] = useState<string | null>(() => {
    try {
      return localStorage.getItem(PINNED_CITY_KEY) || null;
    } catch {
      return null;
    }
  });
  const [cityFilter, setCityFilter] = useState<string>(() => {
    try {
      return localStorage.getItem(PINNED_CITY_KEY) || 'All';
    } catch {
      return 'All';
    }
  });
  const TRACKER_VIEW_KEY = 'hackradar_tracker_view_v1';
  const [trackerStage, setTrackerStage] = useState<'All' | TrackerStatus>('All');
  const [trackerViewMode, setTrackerViewMode] = useState<TrackerViewMode>(() => {
    try {
      const saved = localStorage.getItem(TRACKER_VIEW_KEY);
      if (saved === 'board' || saved === 'timeline' || saved === 'cards') return saved;
    } catch {
      // ignore
    }
    return 'board';
  });
  const [visibleCount, setVisibleCount] = useState(36);
  const [sortBy, setSortBy] = useState<SortOption>('urgency');

  // Interactive drawers & tools
  const [selectedEvent, setSelectedEvent] = useState<RadarEvent | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [alertFocusEvent, setAlertFocusEvent] = useState<RadarEvent | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette + Escape to close active overlay
  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as unknown as { prompt: () => Promise<void> });
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (paletteOpen) setPaletteOpen(false);
        else if (compareOpen) setCompareOpen(false);
        else if (alertsOpen) setAlertsOpen(false);
        else if (selectedEvent) setSelectedEvent(null);
        else if (mobileMenuOpen) setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paletteOpen, compareOpen, alertsOpen, selectedEvent, mobileMenuOpen]);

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
      const minNextMs = Date.now() + 10 * 60 * 1000;
      // Never leave nextRefreshAt in the past or we trigger an auto-refresh loop
      setNextRefreshAt(Number.isNaN(nextMs) ? Date.now() + 3600 * 1000 : Math.max(nextMs, minNextMs));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach radar feed.');
      setNextRefreshAt(Date.now() + 10 * 60 * 1000);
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
      if (!loading && !refreshing && nextRefreshAt - Date.now() <= 0) {
        loadFeed(true);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [nextRefreshAt, loadFeed, loading, refreshing]);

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
    const q = debouncedSearch.trim().toLowerCase();
    const list = allEvents.filter((ev) => {
      if (tab === 'Tracked') {
        const entry = tracker[ev.id];
        if (!entry) return false;
        if (trackerStage !== 'All' && entry.status !== trackerStage) return false;
      }
      if (tab !== 'All' && tab !== 'Tracked' && ev.category !== tab) return false;
      if (platform !== 'All' && ev.platform !== platform) return false;
      if (modeFilter !== 'All' && ev.mode !== modeFilter) return false;
      if (statusFilter !== 'All' && ev.status !== statusFilter) return false;
      if (indiaOnly && !ev.indiaFirst) return false;
      if (cashOnly && !(ev.prizePoolInr && ev.prizePoolInr > 0)) return false;
      if (freeOnly && !isFreeEntry(ev)) return false;
      if (lowCompOnly && !isHiddenGem(ev)) return false;
      if (soloOnly && !isSoloAllowed(ev)) return false;
      if (beginnerOnly && !isBeginnerFriendly(ev)) return false;
      if (hardwareOnly && !isHardwareEvent(ev)) return false;
      if (travelOnly && !hasTravelSupport(ev)) return false;
      if (cityFilter !== 'All') {
        const key = cityFilter.toLowerCase();
        const hay = `${ev.city || ''} ${ev.location || ''} ${ev.mode}`.toLowerCase();
        if (key === 'online') {
          if (ev.mode !== 'Online' && !hay.includes('online') && !hay.includes('virtual')) {
            return false;
          }
        } else {
          const aliases = CITY_ALIASES[key] || [key];
          if (!aliases.some((alias) => hay.includes(alias))) return false;
        }
      }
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
    freeOnly,
    lowCompOnly,
    soloOnly,
    beginnerOnly,
    hardwareOnly,
    travelOnly,
    trackerStage,
    cityFilter,
    themeFilter,
    debouncedSearch,
    sortBy,
  ]);

  useEffect(() => {
    setVisibleCount(36);
  }, [tab, platform, modeFilter, statusFilter, themeFilter, indiaOnly, cashOnly, freeOnly, lowCompOnly, soloOnly, beginnerOnly, hardwareOnly, travelOnly, trackerStage, cityFilter, search, sortBy]);

  const compareEvents = useMemo(
    () => allEvents.filter((ev) => compareIds.includes(ev.id)),
    [allEvents, compareIds]
  );

  const trackedEvents = useMemo(
    () => allEvents.filter((ev) => Boolean(tracker[ev.id])),
    [allEvents, tracker]
  );

  const closingThisWeekTracked = useMemo(
    () =>
      trackedEvents.filter((ev) => {
        const d = parseDaysLeft(ev.endDate, ev.deadlineLabel);
        return d !== null && d >= 0 && d <= 7;
      }),
    [trackedEvents]
  );

  const recentEvents = useMemo(
    () =>
      recentIds
        .map((id) => allEvents.find((ev) => ev.id === id))
        .filter((ev): ev is RadarEvent => Boolean(ev)),
    [recentIds, allEvents]
  );

  const handleOpenDetail = (ev: RadarEvent) => {
    setSelectedEvent(ev);
    setRecentIds((prev) => {
      const next = [ev.id, ...prev.filter((id) => id !== ev.id)].slice(0, 5);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleToggleCompare = (eventId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(eventId)) return prev.filter((id) => id !== eventId);
      if (prev.length >= 3) return [...prev.slice(1), eventId];
      return [...prev, eventId];
    });
  };

  const handleSetTracker = (eventId: string, status: TrackerStatus | null) => {
    setTracker((prev) => {
      const next = { ...prev };
      if (!status) {
        delete next[eventId];
      } else {
        const existing = next[eventId];
        next[eventId] = {
          ...existing,
          eventId,
          status,
          checklist:
            status === 'Submitted'
              ? { ...existing?.checklist, submitted: true }
              : existing?.checklist,
          updatedAt: new Date().toISOString(),
        };
      }
      saveTrackerMap(next);
      return next;
    });
  };

  const handleToggleChecklist = (eventId: string, key: keyof TrackerChecklist) => {
    setTracker((prev) => {
      const existing = prev[eventId];
      if (!existing) return prev;
      const nextChecklist: TrackerChecklist = {
        ...existing.checklist,
        [key]: !existing.checklist?.[key],
      };
      const next = {
        ...prev,
        [eventId]: {
          ...existing,
          checklist: nextChecklist,
          updatedAt: new Date().toISOString(),
        },
      };
      saveTrackerMap(next);
      return next;
    });
  };

  const handleTrackerViewChange = (mode: TrackerViewMode) => {
    setTrackerViewMode(mode);
    try {
      localStorage.setItem(TRACKER_VIEW_KEY, mode);
    } catch {
      // ignore
    }
  };

  const handleUpdateTrackerMeta = (
    eventId: string,
    patch: Partial<Pick<TrackedEventEntry, 'notes' | 'repoUrl' | 'deckUrl'>>
  ) => {
    setTracker((prev) => {
      const existing = prev[eventId];
      if (!existing) return prev;
      const next = {
        ...prev,
        [eventId]: {
          ...existing,
          ...patch,
          updatedAt: new Date().toISOString(),
        },
      };
      saveTrackerMap(next);
      return next;
    });
  };

  const handlePinCity = (city: string | null) => {
    setPinnedCity(city);
    try {
      if (city) localStorage.setItem(PINNED_CITY_KEY, city);
      else localStorage.removeItem(PINNED_CITY_KEY);
    } catch {
      // ignore storage errors
    }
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
    setCompareIds((prev) => prev.filter((id) => id !== eventId));
    setSelectedEvent((prev) => (prev?.id === eventId ? null : prev));
    setTracker((prev) => {
      if (!prev[eventId]) return prev;
      const next = { ...prev };
      delete next[eventId];
      saveTrackerMap(next);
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
    cityFilter !== 'All' ||
    indiaOnly ||
    cashOnly ||
    freeOnly ||
    lowCompOnly ||
    soloOnly ||
    beginnerOnly ||
    hardwareOnly ||
    travelOnly;

  const clearFilters = () => {
    setSearch('');
    setPlatform('All');
    setModeFilter('All');
    setStatusFilter('All');
    setThemeFilter('All');
    setCityFilter('All');
    setIndiaOnly(false);
    setCashOnly(false);
    setFreeOnly(false);
    setLowCompOnly(false);
    setSoloOnly(false);
    setBeginnerOnly(false);
    setHardwareOnly(false);
    setTravelOnly(false);
    setTrackerStage('All');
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

  const renderSidebarContent = (collapsed: boolean) => (
    <div className="flex flex-col h-full justify-between p-3.5">
      <div className="space-y-6">
        {/* Brand + Collapse Toggle */}
        <div className="flex items-center justify-between px-1 pt-1">
          {!collapsed && (
            <Link
              to="/"
              className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <HackRadarLogo size="sm" tone={theme} />
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex min-w-[40px] min-h-[40px] items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer transition-colors"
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
            className={`w-full min-h-[42px] flex items-center gap-2.5 px-3.5 rounded-xl text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer ${
              isChooseHub
                ? 'bg-slate-900 text-white dark:bg-white dark:text-black shadow-sm'
                : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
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
                className={`w-full min-h-[42px] flex items-center justify-between gap-2.5 px-3.5 rounded-xl text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-black shadow-sm'
                    : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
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
      </div>

      {/* Bottom Controls */}
      <div className="space-y-1 pt-3 border-t border-slate-200/80 dark:border-white/10">
        {installPrompt && (
          <button
            type="button"
            onClick={async () => {
              await installPrompt.prompt();
              setInstallPrompt(null);
            }}
            title="Install HackRadar App"
            className="w-full min-h-[42px] flex items-center gap-2.5 px-3.5 rounded-xl text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 cursor-pointer transition-colors"
          >
            <Download className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Install App</span>}
          </button>
        )}

        <Link
          to="/submit"
          title="Submit Event"
          className="w-full min-h-[42px] flex items-center gap-2.5 px-3.5 rounded-xl text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
        >
          <PlusCircle className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Submit Event</span>}
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="w-full min-h-[42px] flex items-center gap-2.5 px-3.5 rounded-xl text-xs font-medium text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer transition-colors"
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
          className="w-full min-h-[42px] flex items-center gap-2.5 px-3.5 rounded-xl text-xs font-medium text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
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
            className="w-full min-h-[42px] flex items-center gap-2.5 px-3.5 rounded-xl text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Log In</span>}
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#F8FAFC] dark:bg-[#000000] text-slate-900 dark:text-neutral-100 flex transition-colors duration-200">
      {/* Sidebar */}
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 border-r border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#0A0A0A] transition-all duration-200 ${
          sidebarOpen ? 'w-64' : 'w-[80px]'
        }`}
      >
        {renderSidebarContent(!sidebarOpen)}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[85vw] h-full bg-white dark:bg-[#0A0A0A] border-r border-slate-200 dark:border-white/10">
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/90 dark:border-white/10 bg-white/85 dark:bg-[#0A0A0A]/85 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="lg:hidden shrink-0 min-w-[36px] min-h-[36px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-200 cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                {/* Avoid duplicate brand name when expanded sidebar already shows HackRadar */}
                <span className="font-bricolage text-base sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white truncate lg:hidden">
                  HackRadar
                </span>
                {sidebarOpen ? (
                  <span className="hidden lg:inline font-bricolage text-base font-semibold tracking-tight text-slate-700 dark:text-neutral-200">
                    {isChooseHub ? 'Home' : currentCardMeta.label}
                  </span>
                ) : (
                  <span className="hidden lg:inline font-bricolage text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    HackRadar
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                title="Command Palette (⌘K)"
                className="min-h-[40px] hidden sm:inline-flex items-center gap-2 px-3 rounded-xl bg-white dark:bg-[#111111] hover:bg-slate-50 dark:hover:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-500 dark:text-neutral-400 cursor-pointer transition-colors"
              >
                <Search className="w-3.5 h-3.5" />
                <span className="font-mono-tech text-[10px] rounded border border-slate-200 dark:border-white/15 px-1.5 py-0.5">
                  ⌘K
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAlertFocusEvent(null);
                  setAlertsOpen(true);
                }}
                aria-label="Deadline Alerts & Calendar"
                title="Reminders & Calendar"
                className="min-w-[36px] min-h-[36px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center rounded-xl bg-white dark:bg-[#111111] hover:bg-slate-50 dark:hover:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer transition-colors"
              >
                <Bell className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleToggleSignal}
                aria-label={signalOn ? 'Mute signal sound' : 'Unmute signal sound'}
                className={`min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-[40px] inline-flex items-center justify-center gap-1.5 px-2 sm:px-3.5 rounded-xl text-xs font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer ${
                  signalOn
                    ? 'border-blue-500/40 bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400'
                    : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-white/[0.06]'
                }`}
              >
                {signalOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span className="hidden sm:inline">Signal</span>
              </button>

              <button
                type="button"
                onClick={() => loadFeed(true)}
                disabled={refreshing}
                aria-label={refreshing ? 'Scanning events' : 'Refresh events'}
                className="min-w-[36px] min-h-[36px] sm:min-w-0 sm:min-h-[40px] inline-flex items-center justify-center gap-1.5 px-2 sm:px-3.5 rounded-xl bg-white dark:bg-[#111111] hover:bg-slate-50 dark:hover:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer disabled:opacity-60 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">{refreshing ? 'Scanning...' : 'Refresh'}</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle dark/light mode"
                className="min-w-[36px] min-h-[36px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center rounded-xl bg-white dark:bg-[#111111] hover:bg-slate-50 dark:hover:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        <main
          key={isChooseHub ? 'hub' : tab}
          className="animate-page-enter flex-1 max-w-7xl mx-auto w-full px-3 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-7 min-w-0"
        >
          {isChooseHub ? (
            <section className="max-w-5xl mx-auto py-1 sm:py-2 space-y-5 sm:space-y-6 min-w-0">
              {/* Taller Hero with faint radar rings, peeking thumbs-up buddy & 2x2 stats */}
              <div className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-white/12 bg-gradient-to-br from-[#0A0A0A] via-[#0B1220] to-[#0A0A0A] text-white px-4 py-5 sm:px-8 sm:py-9 min-h-[180px] sm:min-h-[214px] flex items-center shadow-lg">
                {/* Faint concentric radar rings */}
                <svg
                  viewBox="0 0 360 360"
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-14 top-1/2 -translate-y-1/2 w-80 h-80 opacity-20"
                >
                  <circle cx="180" cy="180" r="160" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.45" />
                  <circle cx="180" cy="180" r="120" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.4" />
                  <circle cx="180" cy="180" r="80" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.35" />
                  <circle cx="180" cy="180" r="40" fill="none" stroke="#FF6B35" strokeWidth="1" strokeOpacity="0.5" />
                  <line x1="20" y1="180" x2="340" y2="180" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.2" />
                  <line x1="180" y1="20" x2="180" y2="340" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.2" />
                </svg>

                {/* Peeking HackRadar Buddy giving thumbs up from bottom edge */}
                <img
                  src="/hackradar-buddy-peek.svg?v=3"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none select-none hidden md:block absolute bottom-0 left-[55%] lg:left-[54%] -translate-x-1/2 w-36 lg:w-44 translate-y-2 group-hover:translate-y-0 motion-reduce:translate-y-0 transition-transform duration-300 z-20 drop-shadow-[0_6px_16px_rgba(34,211,238,0.3)]"
                />

                <div className="relative z-10 w-full flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                  <div className="space-y-2 min-w-0 max-w-md">
                    <h1 className="font-bricolage text-[28px] sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.1] text-white">
                      Pick your next arena.
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-sm">
                      India&apos;s First Live Hackathon, Coding Competition &amp; Tech Summit Hub — refreshed hourly.
                    </p>
                  </div>

                  {/* 2x2 Quick Stats Grid */}
                  <div className="grid grid-cols-2 gap-2 sm:gap-3 shrink-0 w-full md:w-[272px] lg:w-[296px] min-w-0">
                    <div className="min-w-0 rounded-xl bg-white/[0.07] border border-white/10 px-3 py-2.5 sm:px-3.5 sm:py-3">
                      <div className="text-[10px] sm:text-[11px] text-slate-300 truncate">Live Radar</div>
                      <div className="font-bricolage text-lg sm:text-2xl font-bold text-white leading-tight mt-0.5 truncate">
                        {loading ? '--' : counts.All}
                      </div>
                    </div>
                    <div className="min-w-0 rounded-xl bg-white/[0.07] border border-white/10 px-3 py-2.5 sm:px-3.5 sm:py-3" title={`Approx ₹${totalPrizePoolInr.toLocaleString('en-IN')}`}>
                      <div className="text-[10px] sm:text-[11px] text-slate-300 truncate">Prize Pool</div>
                      <div className="font-bricolage text-lg sm:text-2xl font-bold text-white leading-tight mt-0.5 truncate">
                        {loading ? '--' : totalPrizePoolInr > 0 ? formatInrCompact(totalPrizePoolInr) : 'N/A'}
                      </div>
                    </div>
                    <div className="min-w-0 rounded-xl bg-white/[0.07] border border-white/10 px-3 py-2.5 sm:px-3.5 sm:py-3">
                      <div className="text-[10px] sm:text-[11px] text-slate-300 truncate">In India</div>
                      <div className="font-bricolage text-lg sm:text-2xl font-bold text-white leading-tight mt-0.5 truncate">
                        {loading ? '--' : indiaTotalCount}
                      </div>
                    </div>
                    <div className="min-w-0 rounded-xl bg-white/[0.07] border border-white/10 px-3 py-2.5 sm:px-3.5 sm:py-3">
                      <div className="text-[10px] sm:text-[11px] text-slate-300 truncate">Tracked</div>
                      <div className="font-bricolage text-lg sm:text-2xl font-bold text-white leading-tight mt-0.5 truncate">
                        {counts.Tracked}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 3 Expanded Visual Category Cards with custom motion graphics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  {
                    card: CHOOSE_CARDS[0],
                    art: <HackathonsMotionArt />,
                  },
                  {
                    card: CHOOSE_CARDS[1],
                    art: <CompetitionsMotionArt />,
                  },
                  {
                    card: CHOOSE_CARDS[2],
                    art: <TechEventsMotionArt />,
                  },
                ].map(({ card, art }) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => navigate(`/dashboard/${card.slug}`)}
                      className="group text-left rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#111111] shadow-sm hover:shadow-xl hover:shadow-slate-900/10 dark:hover:shadow-black/50 hover:border-slate-300 dark:hover:border-white/25 overflow-hidden flex flex-col justify-between transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      {/* Animated Motion Graphics Stage */}
                      <div className="relative w-full overflow-hidden border-b border-slate-100 dark:border-white/[0.06]">
                        {art}
                        <span className="absolute top-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 px-2.5 py-1 text-xs font-mono-tech font-bold text-white shadow-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          {loading ? '--' : `${counts[card.id]} live`}
                        </span>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 sm:p-6 space-y-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-white/[0.07] border border-slate-200/70 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-200 shrink-0">
                              <Icon className="w-4 h-4" />
                            </span>
                            <h2 className="font-bricolage text-xl font-bold text-slate-900 dark:text-white">
                              {card.label}
                            </h2>
                          </div>
                          <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 leading-relaxed">
                            {card.description}
                          </p>
                        </div>

                        <div className="pt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white group-hover:text-[#FF6B35] transition-colors">
                          <span>Explore {card.label}</span>
                          <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              {/* Tracked Closing This Week + Recently Viewed Strips */}
              {closingThisWeekTracked.length > 0 && (
                <div className="rounded-2xl border border-[#FF6B35]/30 bg-[#FF6B35]/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    <strong>{closingThisWeekTracked.length}</strong> tracked{' '}
                    {closingThisWeekTracked.length === 1 ? 'event closes' : 'events close'} in the next 7 days.
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard/tracker')}
                    className="text-xs font-semibold text-[#FF6B35] hover:underline cursor-pointer"
                  >
                    Open Tracker →
                  </button>
                </div>
              )}

              {recentEvents.length > 0 && (
                <div className="space-y-2.5">
                  <div className="text-[11px] font-mono-tech uppercase tracking-widest text-slate-400">
                    Recently Viewed
                  </div>
                  <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                    {recentEvents.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => handleOpenDetail(ev)}
                        className="shrink-0 max-w-[240px] rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] px-3.5 py-2.5 text-left hover:border-blue-500 transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {ev.title}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-neutral-400 truncate mt-0.5">
                          {ev.platform} • {ev.deadlineLabel}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          ) : (
            <>
              {/* Premium Gradient Hero Banner + Animated Radar */}
              <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-white/12 bg-gradient-to-br from-[#0A0A0A] via-[#0B1220] to-[#0A0A0A] text-white p-4 sm:p-8 shadow-xl">
                <div className="pointer-events-none absolute -left-16 -bottom-16 w-72 h-72 rounded-full bg-blue-500/15 blur-3xl" />
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
                  <div className="lg:col-span-8 space-y-4 sm:space-y-5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => navigate('/dashboard')}
                        className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 text-xs font-semibold text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>All Categories</span>
                      </button>
                      {refreshedAt && (
                        <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-mono-tech font-medium text-neutral-300">
                          UPDATED{' '}
                          {new Date(refreshedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      )}
                    </div>

                    <div>
                      <h1 className="font-bricolage text-[26px] sm:text-5xl font-extrabold leading-[1.06] tracking-tight text-white break-words">
                        {filteredEvents.length} {currentCardMeta.heroNoun}.
                        <span className="text-blue-400"> Pick your fight.</span>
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
                        className="w-full min-h-[48px] rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md pl-11 pr-11 py-3 text-sm font-medium text-white placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:bg-white/15 transition-colors"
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
                          fill="#0A0A0A"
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

              {/* Tracker Command Board (Kanban + Timeline + Cards) */}
              {tab === 'Tracked' && (
                <TrackerBoard
                  trackedEvents={trackedEvents}
                  tracker={tracker}
                  viewMode={trackerViewMode}
                  onViewModeChange={handleTrackerViewChange}
                  onMoveStatus={handleSetTracker}
                  onToggleChecklist={handleToggleChecklist}
                  onOpenDetail={handleOpenDetail}
                  onOpenAlerts={() => {
                    setAlertFocusEvent(null);
                    setAlertsOpen(true);
                  }}
                  onOpenAddModal={(m) => setModalMode(m)}
                  onBrowseHackathons={() => navigate('/dashboard/hackathons')}
                />
              )}

              {/* Show Filters + Results Grid on category tabs OR when Tracker is in 'cards' view */}
              {(tab !== 'Tracked' || (trackerViewMode === 'cards' && trackedEvents.length > 0)) && (
                <>
              {/* Tracker Stage Filter Bar (Cards view only) */}
              {tab === 'Tracked' && trackerViewMode === 'cards' && (
                <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#111111] p-3">
                  {(['All', 'Interested', 'Registered', 'Building', 'Submitted'] as const).map(
                    (stage) => {
                      const stageCount =
                        stage === 'All'
                          ? trackedEvents.length
                          : trackedEvents.filter((e) => tracker[e.id]?.status === stage).length;
                      const active = trackerStage === stage;
                      return (
                        <button
                          key={stage}
                          type="button"
                          onClick={() => setTrackerStage(stage)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-slate-900 text-white dark:bg-white dark:text-black'
                              : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-neutral-300 hover:bg-slate-200 dark:hover:bg-white/10'
                          }`}
                        >
                          <span>{stage}</span>
                          <span className="font-mono-tech text-[10px] opacity-75">{stageCount}</span>
                        </button>
                      );
                    }
                  )}
                </div>
              )}

              {/* Unique Radar Control Dock (Live Source Meter + Segmented Filters) */}
              <RadarControlDock
                sources={sources}
                platform={platform}
                onPlatformChange={setPlatform}
                indiaOnly={indiaOnly}
                onToggleIndia={() => setIndiaOnly((v) => !v)}
                cashOnly={cashOnly}
                onToggleCash={() => setCashOnly((v) => !v)}
                freeOnly={freeOnly}
                onToggleFree={() => setFreeOnly((v) => !v)}
                lowCompOnly={lowCompOnly}
                onToggleLowComp={() => setLowCompOnly((v) => !v)}
                soloOnly={soloOnly}
                onToggleSolo={() => setSoloOnly((v) => !v)}
                beginnerOnly={beginnerOnly}
                onToggleBeginner={() => setBeginnerOnly((v) => !v)}
                hardwareOnly={hardwareOnly}
                onToggleHardware={() => setHardwareOnly((v) => !v)}
                travelOnly={travelOnly}
                onToggleTravel={() => setTravelOnly((v) => !v)}
                cityFilter={cityFilter}
                pinnedCity={pinnedCity}
                onPinCity={handlePinCity}
                onCityChange={setCityFilter}
                modeFilter={modeFilter}
                onModeChange={setModeFilter}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                themeFilter={themeFilter}
                allThemes={allThemes}
                onThemeChange={setThemeFilter}
                sortBy={sortBy}
                onSortChange={setSortBy}
                hasActiveFilters={hasActiveFilters}
                onClearFilters={clearFilters}
              />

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
                      className="h-[296px] rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] p-5 flex flex-col justify-between animate-pulse"
                    >
                      <div className="space-y-4">
                        <div className="flex justify-between">
                          <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-white/10" />
                          <div className="h-5 w-16 rounded-full bg-slate-200 dark:bg-white/10" />
                        </div>
                        <div className="flex gap-3">
                          <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-white/10 shrink-0" />
                          <div className="flex-1 space-y-2">
                            <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-white/10" />
                            <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-white/10" />
                          </div>
                        </div>
                        <div className="h-20 rounded-xl bg-slate-100 dark:bg-white/[0.05]" />
                      </div>
                      <div className="h-9 rounded-xl bg-slate-200 dark:bg-white/10" />
                    </div>
                  ))}
                </div>
              ) : filteredEvents.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] p-12 text-center space-y-4">
                  <Filter className="w-8 h-8 text-blue-500 mx-auto" />
                  <h2 className="font-bricolage text-xl font-bold text-slate-900 dark:text-white">
                    No matching events on radar
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    Try clearing your search or platform filters, or add a custom hackathon / upload a CSV.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="min-h-[40px] inline-flex items-center gap-2 px-5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-semibold cursor-pointer"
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
                        isCompared={compareIds.includes(ev.id)}
                        onOpenDetail={handleOpenDetail}
                        onToggleCompare={handleToggleCompare}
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
                        className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] px-6 text-xs font-semibold text-slate-800 dark:text-neutral-100 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 shadow-sm transition-colors cursor-pointer"
                      >
                        Load more ({filteredEvents.length - visibleCount} remaining)
                      </button>
                    </div>
                  )}
                </div>
              )}
                </>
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

      <EventDetailDrawer
        event={selectedEvent}
        trackerEntry={selectedEvent ? tracker[selectedEvent.id] : undefined}
        isCompared={selectedEvent ? compareIds.includes(selectedEvent.id) : false}
        onClose={() => setSelectedEvent(null)}
        onSetTracker={handleSetTracker}
        onUpdateTrackerMeta={handleUpdateTrackerMeta}
        onToggleChecklist={handleToggleChecklist}
        onToggleCompare={handleToggleCompare}
        onOpenAlerts={(ev) => {
          setAlertFocusEvent(ev);
          setAlertsOpen(true);
        }}
      />

      <CompareDrawerModal
        events={compareEvents}
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
        onClearAll={() => {
          setCompareIds([]);
          setCompareOpen(false);
        }}
      />

      <DeadlineAlertsModal
        open={alertsOpen}
        focusEvent={alertFocusEvent}
        trackedEvents={trackedEvents}
        onClose={() => setAlertsOpen(false)}
      />

      <CommandPalette
        open={paletteOpen}
        events={allEvents}
        themes={allThemes}
        onClose={() => setPaletteOpen(false)}
        onSelectEvent={(ev) => handleOpenDetail(ev)}
        onNavigate={(path) => navigate(path)}
        onSelectCity={(city) => {
          setCityFilter(city);
          if (isChooseHub) navigate('/dashboard/hackathons');
        }}
        onSelectTheme={(themeName) => {
          setThemeFilter(themeName);
          if (isChooseHub) navigate('/dashboard/hackathons');
        }}
        onToggleTheme={toggleTheme}
        onOpenAlerts={() => {
          setAlertFocusEvent(null);
          setAlertsOpen(true);
        }}
      />

      {/* Floating Bottom Compare Dock */}
      {compareIds.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] sm:w-auto max-w-md flex items-center justify-between sm:justify-center gap-2 sm:gap-3 rounded-2xl border border-white/15 bg-[#0A0A0A] text-white px-3 sm:px-4 py-2.5 shadow-2xl">
          <div className="flex items-center gap-2 min-w-0">
            <GitCompare className="w-4 h-4 text-blue-400 shrink-0" />
            <span className="text-xs font-semibold whitespace-nowrap">
              {compareIds.length}/3 selected
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="rounded-xl bg-blue-600 hover:bg-blue-500 px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-white whitespace-nowrap cursor-pointer transition-colors"
            >
              Compare
            </button>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              aria-label="Clear compare selection"
              className="text-xs text-neutral-400 hover:text-white cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
