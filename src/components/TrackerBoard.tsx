import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarPlus,
  Check,
  Clock,
  Compass,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  Kanban,
  LayoutGrid,
  ListOrdered,
  Plus,
  Presentation,
  Share2,
  Trash2,
  Upload,
} from 'lucide-react';
import { copyEventShareLink } from '@/lib/eventSlug';
import type {
  RadarEvent,
  TrackedEventEntry,
  TrackerChecklist,
  TrackerStatus,
} from '@/types/radar';
import {
  TRACKER_STATUSES,
  downloadEventIcs,
  downloadEventsCsv,
  sanitizeHttpUrl,
} from '@/lib/radarClient';
import { parseDaysLeft, trackOutboundClick } from '@/lib/eventSignals';

export type TrackerViewMode = 'board' | 'timeline' | 'cards';

const LANE_META: Record<
  TrackerStatus,
  { label: string; dot: string; headerBg: string; ring: string }
> = {
  Interested: {
    label: 'Interested',
    dot: 'bg-slate-400',
    headerBg: 'bg-slate-100/80 dark:bg-white/[0.04]',
    ring: 'ring-slate-400/50',
  },
  Registered: {
    label: 'Registered',
    dot: 'bg-blue-500',
    headerBg: 'bg-blue-50/80 dark:bg-blue-500/10',
    ring: 'ring-blue-500/50',
  },
  Building: {
    label: 'Building',
    dot: 'bg-amber-500',
    headerBg: 'bg-amber-50/80 dark:bg-amber-500/10',
    ring: 'ring-amber-500/50',
  },
  Submitted: {
    label: 'Submitted',
    dot: 'bg-emerald-500',
    headerBg: 'bg-emerald-50/80 dark:bg-emerald-500/10',
    ring: 'ring-emerald-500/50',
  },
};

export const CHECKLIST_STEPS: Array<{ key: keyof TrackerChecklist; label: string }> = [
  { key: 'team', label: 'Team' },
  { key: 'idea', label: 'Idea' },
  { key: 'prototype', label: 'Build' },
  { key: 'submitted', label: 'Submit' },
];

export function getChecklistDoneCount(checklist?: TrackerChecklist): number {
  if (!checklist) return 0;
  return CHECKLIST_STEPS.filter((s) => Boolean(checklist[s.key])).length;
}

function getUrgencyBadge(ev: RadarEvent): { text: string; tone: string } {
  const days = parseDaysLeft(ev.endDate, ev.deadlineLabel);
  if (days === null) {
    return {
      text: ev.deadlineLabel && ev.deadlineLabel !== 'Not listed' ? ev.deadlineLabel : 'Open',
      tone: 'bg-slate-100 text-slate-600 dark:bg-white/[0.08] dark:text-neutral-300',
    };
  }
  if (days < 0) {
    return {
      text: 'Closed',
      tone: 'bg-slate-200 text-slate-600 dark:bg-white/10 dark:text-neutral-400',
    };
  }
  if (days === 0) {
    return {
      text: 'Due today',
      tone: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30',
    };
  }
  if (days <= 7) {
    return {
      text: `${days}d left`,
      tone: 'bg-[#FF6B35]/15 text-[#FF6B35] border border-[#FF6B35]/30',
    };
  }
  if (days <= 21) {
    return {
      text: `${days}d left`,
      tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    };
  }
  return {
    text: `${days}d left`,
    tone: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  };
}

interface TrackerBoardProps {
  trackedEvents: RadarEvent[];
  tracker: Record<string, TrackedEventEntry>;
  viewMode: TrackerViewMode;
  onViewModeChange: (mode: TrackerViewMode) => void;
  onMoveStatus: (eventId: string, status: TrackerStatus | null) => void;
  onToggleChecklist: (eventId: string, key: keyof TrackerChecklist) => void;
  onOpenDetail: (ev: RadarEvent) => void;
  onOpenAlerts: () => void;
  onOpenAddModal: (mode: 'add' | 'csv') => void;
  onBrowseHackathons: () => void;
}

export const TrackerBoard: React.FC<TrackerBoardProps> = ({
  trackedEvents,
  tracker,
  viewMode,
  onViewModeChange,
  onMoveStatus,
  onToggleChecklist,
  onOpenDetail,
  onOpenAlerts,
  onOpenAddModal,
  onBrowseHackathons,
}) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<TrackerStatus | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyLink = async (ev: RadarEvent) => {
    const ok = await copyEventShareLink(ev);
    if (ok) {
      setCopiedId(ev.id);
      setTimeout(() => setCopiedId((prev) => (prev === ev.id ? null : prev)), 1800);
    }
  };

  const stats = useMemo(() => {
    const dueSoon = trackedEvents.filter((ev) => {
      const d = parseDaysLeft(ev.endDate, ev.deadlineLabel);
      return d !== null && d >= 0 && d <= 7 && tracker[ev.id]?.status !== 'Submitted';
    }).length;
    const submitted = trackedEvents.filter(
      (ev) => tracker[ev.id]?.status === 'Submitted'
    ).length;

    const upcomingSorted = trackedEvents
      .filter((ev) => tracker[ev.id]?.status !== 'Submitted')
      .map((ev) => ({ ev, days: parseDaysLeft(ev.endDate, ev.deadlineLabel) }))
      .filter((x): x is { ev: RadarEvent; days: number } => x.days !== null && x.days >= 0)
      .sort((a, b) => a.days - b.days);

    const next = upcomingSorted[0] || null;
    return { dueSoon, submitted, next };
  }, [trackedEvents, tracker]);

  const timelineGroups = useMemo(() => {
    const groups: Array<{
      id: string;
      label: string;
      accent: string;
      items: RadarEvent[];
    }> = [
      { id: 'week', label: 'Urgent — Next 7 Days', accent: 'text-[#FF6B35]', items: [] },
      { id: 'later', label: 'Coming Up Later', accent: 'text-blue-500', items: [] },
      { id: 'open', label: 'Open / No Deadline Listed', accent: 'text-slate-500', items: [] },
      { id: 'done', label: 'Closed or Submitted', accent: 'text-emerald-500', items: [] },
    ];

    const sorted = [...trackedEvents].sort((a, b) => {
      const da = parseDaysLeft(a.endDate, a.deadlineLabel);
      const db = parseDaysLeft(b.endDate, b.deadlineLabel);
      if (da === null && db === null) return 0;
      if (da === null) return 1;
      if (db === null) return -1;
      return da - db;
    });

    for (const ev of sorted) {
      const entry = tracker[ev.id];
      const d = parseDaysLeft(ev.endDate, ev.deadlineLabel);
      if (entry?.status === 'Submitted' || (d !== null && d < 0)) groups[3].items.push(ev);
      else if (d === null) groups[2].items.push(ev);
      else if (d <= 7) groups[0].items.push(ev);
      else groups[1].items.push(ev);
    }

    return groups.filter((g) => g.items.length > 0);
  }, [trackedEvents, tracker]);

  if (trackedEvents.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 dark:border-white/15 bg-white dark:bg-[#111111] p-10 sm:p-14 text-center space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto">
          <Kanban className="w-6 h-6" />
        </div>
        <div className="space-y-1.5 max-w-md mx-auto">
          <h2 className="font-bricolage text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
            Your hackathon board is empty
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 leading-relaxed">
            Hit <strong>+ Track</strong> on any hackathon to drag it from Interested → Registered → Building → Submitted, keep checklists, notes, and sync deadlines to Google Calendar.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onBrowseHackathons}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black px-5 text-xs font-semibold hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white transition-colors cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>Browse Hackathons</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenAddModal('add')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/15 px-4 text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:border-blue-500 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenAddModal('csv')}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/15 px-4 text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:border-blue-500 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Import CSV</span>
          </button>
        </div>
      </div>
    );
  }

  const submittedPct = Math.round((stats.submitted / trackedEvents.length) * 100);

  return (
    <div className="space-y-4">
      {/* Command Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#111111] p-4">
          <div className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-400">
            Total Tracked
          </div>
          <div className="font-bricolage text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
            {trackedEvents.length}
          </div>
        </div>

        <button
          type="button"
          onClick={() => stats.next && onOpenDetail(stats.next.ev)}
          className="text-left rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#111111] hover:border-[#FF6B35]/50 p-4 transition-colors cursor-pointer min-w-0"
        >
          <div className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-400">
            Next Deadline
          </div>
          {stats.next ? (
            <>
              <div className="font-bricolage text-lg font-bold text-[#FF6B35] mt-0.5 leading-tight">
                {stats.next.days === 0 ? 'Due today' : `${stats.next.days}d left`}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-neutral-400 truncate mt-0.5">
                {stats.next.ev.title}
              </div>
            </>
          ) : (
            <div className="text-sm font-semibold text-slate-500 mt-1">All clear</div>
          )}
        </button>

        <div className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#111111] p-4">
          <div className="text-[10px] font-mono-tech uppercase tracking-wider text-slate-400">
            Due in 7 Days
          </div>
          <div
            className={`font-bricolage text-2xl font-bold mt-0.5 ${
              stats.dueSoon > 0 ? 'text-[#FF6B35]' : 'text-slate-900 dark:text-white'
            }`}
          >
            {stats.dueSoon}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#111111] p-4">
          <div className="flex items-center justify-between text-[10px] font-mono-tech uppercase tracking-wider text-slate-400">
            <span>Submitted</span>
            <span className="text-emerald-500 font-bold">
              {stats.submitted}/{trackedEvents.length}
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${submittedPct}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 dark:text-neutral-400 mt-1">
            {submittedPct}% completed
          </div>
        </div>
      </div>

      {/* View Switcher + Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#111111] p-3">
        <div
          role="group"
          aria-label="Tracker view"
          className="inline-flex items-center rounded-xl bg-slate-100 dark:bg-white/[0.06] p-1 gap-0.5"
        >
          {(
            [
              { id: 'board', label: 'Board', icon: Kanban },
              { id: 'timeline', label: 'Timeline', icon: ListOrdered },
              { id: 'cards', label: 'Cards', icon: LayoutGrid },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = viewMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onViewModeChange(id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#1F1F1F] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenAlerts}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-blue-500/30 bg-blue-500/10 px-3 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-500/15 cursor-pointer transition-colors"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Sync Calendar</span>
          </button>
          <button
            type="button"
            onClick={() => downloadEventsCsv(trackedEvents, tracker)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 px-3 text-[11px] font-semibold text-slate-700 dark:text-neutral-200 hover:border-slate-400 cursor-pointer transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenAddModal('add')}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black px-3 text-[11px] font-semibold hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenAddModal('csv')}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 px-3 text-[11px] font-semibold text-slate-700 dark:text-neutral-200 hover:border-slate-400 cursor-pointer transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">CSV</span>
          </button>
        </div>
      </div>

      {/* KANBAN BOARD VIEW */}
      {viewMode === 'board' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 items-start">
          {TRACKER_STATUSES.map((status, laneIdx) => {
            const meta = LANE_META[status];
            const items = trackedEvents
              .filter((ev) => tracker[ev.id]?.status === status)
              .sort((a, b) => {
                const da = parseDaysLeft(a.endDate, a.deadlineLabel);
                const db = parseDaysLeft(b.endDate, b.deadlineLabel);
                if (da === null && db === null) return 0;
                if (da === null) return 1;
                if (db === null) return -1;
                return da - db;
              });
            const isOver = dropTarget === status;

            return (
              <section
                key={status}
                aria-label={`${meta.label} lane`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDropTarget(status);
                }}
                onDragLeave={() => setDropTarget(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData('text/plain') || draggingId;
                  if (id && tracker[id]?.status !== status) {
                    onMoveStatus(id, status);
                  }
                  setDraggingId(null);
                  setDropTarget(null);
                }}
                className={`rounded-2xl border bg-slate-50/70 dark:bg-[#0A0A0A] p-2.5 space-y-2.5 min-h-[220px] transition-all ${
                  isOver
                    ? `border-blue-500 ring-2 ${meta.ring}`
                    : 'border-slate-200/90 dark:border-white/10'
                }`}
              >
                <div
                  className={`flex items-center justify-between rounded-xl px-3 py-2 ${meta.headerBg}`}
                >
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
                    <h3 className="font-bricolage text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                      {meta.label}
                    </h3>
                  </div>
                  <span className="font-mono-tech text-[11px] font-bold text-slate-500 dark:text-neutral-300">
                    {items.length}
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 dark:border-white/10 px-3 py-8 text-center text-[11px] text-slate-400 dark:text-neutral-500">
                    Drop a hackathon here
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {items.map((ev) => {
                      const entry = tracker[ev.id];
                      const badge = getUrgencyBadge(ev);
                      const doneCount = getChecklistDoneCount(entry?.checklist);
                      const prevLane = laneIdx > 0 ? TRACKER_STATUSES[laneIdx - 1] : null;
                      const nextLane =
                        laneIdx < TRACKER_STATUSES.length - 1
                          ? TRACKER_STATUSES[laneIdx + 1]
                          : null;

                      return (
                        <article
                          key={ev.id}
                          draggable
                          onDragStart={(e) => {
                            setDraggingId(ev.id);
                            e.dataTransfer.setData('text/plain', ev.id);
                          }}
                          onDragEnd={() => {
                            setDraggingId(null);
                            setDropTarget(null);
                          }}
                          className={`rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111111] p-3 space-y-2.5 shadow-xs hover:border-blue-400/70 transition-all cursor-grab active:cursor-grabbing ${
                            draggingId === ev.id ? 'opacity-50' : ''
                          }`}
                        >
                          {/* Top row: urgency + platform */}
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${badge.tone}`}
                            >
                              <Clock className="w-2.5 h-2.5" />
                              <span>{badge.text}</span>
                            </span>
                            <span className="text-[10px] font-mono-tech text-slate-400 truncate">
                              {ev.platform}
                            </span>
                          </div>

                          {/* Title */}
                          <button
                            type="button"
                            onClick={() => onOpenDetail(ev)}
                            className="block w-full text-left font-bricolage text-[13px] font-bold leading-snug text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 line-clamp-2 cursor-pointer"
                          >
                            {ev.title}
                          </button>

                          {ev.prizePool && (
                            <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-300 truncate">
                              {ev.prizePool}
                            </div>
                          )}

                          {/* Mini Interactive Checklist */}
                          <div className="space-y-1.5 pt-1">
                            <div className="flex items-center justify-between text-[10px] text-slate-400">
                              <span>Prep checklist</span>
                              <span className="font-mono-tech font-bold text-slate-600 dark:text-neutral-300">
                                {doneCount}/{CHECKLIST_STEPS.length}
                              </span>
                            </div>
                            <div className="grid grid-cols-4 gap-1">
                              {CHECKLIST_STEPS.map((step) => {
                                const checked = Boolean(entry?.checklist?.[step.key]);
                                return (
                                  <button
                                    key={step.key}
                                    type="button"
                                    onClick={() => onToggleChecklist(ev.id, step.key)}
                                    title={`Mark ${step.label} ${checked ? 'incomplete' : 'done'}`}
                                    className={`inline-flex items-center justify-center gap-0.5 rounded-md py-1 text-[9px] font-semibold border transition-colors cursor-pointer ${
                                      checked
                                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                        : 'border-slate-200 dark:border-white/10 text-slate-400 hover:border-slate-400'
                                    }`}
                                  >
                                    {checked && <Check className="w-2.5 h-2.5" />}
                                    <span>{step.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Saved Links / Notes Indicator */}
                          {(entry?.notes || entry?.repoUrl || entry?.deckUrl) && (
                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                              {entry.notes && (
                                <button
                                  type="button"
                                  onClick={() => onOpenDetail(ev)}
                                  className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-white/[0.06] px-1.5 py-0.5 text-[10px] text-slate-600 dark:text-neutral-300 cursor-pointer"
                                >
                                  <FileText className="w-2.5 h-2.5" />
                                  <span>Notes</span>
                                </button>
                              )}
                              {entry.repoUrl && (
                                <a
                                  href={sanitizeHttpUrl(entry.repoUrl)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-medium text-blue-600 dark:text-blue-400"
                                >
                                  <FolderGit2 className="w-2.5 h-2.5" />
                                  <span>Repo</span>
                                </a>
                              )}
                              {entry.deckUrl && (
                                <a
                                  href={sanitizeHttpUrl(entry.deckUrl)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-md bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-medium text-violet-600 dark:text-violet-400"
                                >
                                  <Presentation className="w-2.5 h-2.5" />
                                  <span>Deck</span>
                                </a>
                              )}
                            </div>
                          )}

                          {/* Action Footer: move stage + calendar + apply + remove */}
                          <div className="flex items-center justify-between gap-1 pt-2 border-t border-slate-100 dark:border-white/[0.07]">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={!prevLane}
                                onClick={() => prevLane && onMoveStatus(ev.id, prevLane)}
                                title={prevLane ? `Move back to ${prevLane}` : 'First stage'}
                                aria-label={`Move ${ev.title} back`}
                                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-neutral-300 hover:border-blue-500 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowLeft className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={!nextLane}
                                onClick={() => nextLane && onMoveStatus(ev.id, nextLane)}
                                title={nextLane ? `Move forward to ${nextLane}` : 'Final stage'}
                                aria-label={`Move ${ev.title} forward`}
                                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-neutral-300 hover:border-blue-500 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                              >
                                <ArrowRight className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => downloadEventIcs(ev)}
                                title="Add to calendar"
                                aria-label={`Add ${ev.title} to calendar`}
                                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-neutral-300 hover:border-blue-500 cursor-pointer"
                              >
                                <CalendarPlus className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopyLink(ev)}
                                title={copiedId === ev.id ? 'Link copied!' : 'Copy unique share link'}
                                aria-label={`Share ${ev.title}`}
                                className={`w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                                  copiedId === ev.id
                                    ? 'border-emerald-500 bg-emerald-500 text-white'
                                    : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-blue-500'
                                }`}
                              >
                                {copiedId === ev.id ? (
                                  <Check className="w-3 h-3" />
                                ) : (
                                  <Share2 className="w-3 h-3" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => onMoveStatus(ev.id, null)}
                                title="Remove from tracker"
                                aria-label={`Remove ${ev.title} from tracker`}
                                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-400 hover:text-rose-500 hover:border-rose-500/40 cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            <a
                              href={sanitizeHttpUrl(ev.url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => trackOutboundClick(ev)}
                              className="inline-flex h-7 items-center gap-1 rounded-lg bg-slate-900 dark:bg-white px-2.5 text-[10px] font-semibold text-white dark:text-black hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white transition-colors"
                            >
                              <span>Apply</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* TIMELINE VIEW */}
      {viewMode === 'timeline' && (
        <div className="space-y-4">
          {timelineGroups.map((group) => (
            <div key={group.id} className="space-y-2">
              <div className={`text-[11px] font-mono-tech font-bold uppercase tracking-widest ${group.accent}`}>
                {group.label} ({group.items.length})
              </div>
              <div className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#111111] divide-y divide-slate-100 dark:divide-white/[0.07] overflow-hidden">
                {group.items.map((ev) => {
                  const entry = tracker[ev.id];
                  const badge = getUrgencyBadge(ev);
                  const doneCount = getChecklistDoneCount(entry?.checklist);

                  return (
                    <div
                      key={ev.id}
                      className="p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                        <span
                          className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${badge.tone}`}
                        >
                          <Clock className="w-3 h-3" />
                          <span>{badge.text}</span>
                        </span>
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => onOpenDetail(ev)}
                            className="text-left font-bricolage text-sm font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 truncate block w-full cursor-pointer"
                          >
                            {ev.title}
                          </button>
                          <div className="text-[11px] text-slate-500 dark:text-neutral-400 truncate">
                            {ev.platform} • {ev.city || ev.mode}
                            {ev.prizePool ? ` • ${ev.prizePool}` : ''}
                            {` • ${doneCount}/${CHECKLIST_STEPS.length} ready`}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        <select
                          aria-label={`Stage for ${ev.title}`}
                          value={entry?.status || 'Interested'}
                          onChange={(e) => onMoveStatus(ev.id, e.target.value as TrackerStatus)}
                          className="h-9 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0A0A0A] px-2.5 text-xs font-semibold text-slate-800 dark:text-white cursor-pointer"
                        >
                          {TRACKER_STATUSES.map((s) => (
                            <option key={s} value={s} className="bg-white dark:bg-[#111111]">
                              {s}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => downloadEventIcs(ev)}
                          title="Add to calendar"
                          className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-neutral-300 hover:border-blue-500 cursor-pointer"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyLink(ev)}
                          title={copiedId === ev.id ? 'Link copied!' : 'Copy unique share link'}
                          aria-label={`Share ${ev.title}`}
                          className={`w-9 h-9 rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                            copiedId === ev.id
                              ? 'border-emerald-500 bg-emerald-500 text-white'
                              : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300 hover:border-blue-500'
                          }`}
                        >
                          {copiedId === ev.id ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <Share2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <a
                          href={sanitizeHttpUrl(ev.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => trackOutboundClick(ev)}
                          className="inline-flex h-9 items-center gap-1 rounded-xl bg-slate-900 dark:bg-white px-3.5 text-xs font-semibold text-white dark:text-black hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white transition-colors"
                        >
                          <span>Apply</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
