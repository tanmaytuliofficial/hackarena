import React, { useEffect, useState } from 'react';
import {
  Bell,
  CalendarPlus,
  Check,
  Copy,
  ExternalLink,
  Gem,
  GitCompare,
  Globe,
  MapPin,
  Share2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import type {
  RadarEvent,
  TrackedEventEntry,
  TrackerChecklist,
  TrackerStatus,
} from '@/types/radar';
import { CHECKLIST_STEPS } from '@/components/TrackerBoard';
import { TRACKER_STATUSES, downloadEventIcs, sanitizeHttpUrl } from '@/lib/radarClient';
import {
  getPrizePerBuilder,
  isHiddenGem,
  parseDaysLeft,
  trackOutboundClick,
} from '@/lib/eventSignals';
import { shareOrDownloadEventCard } from '@/lib/shareCard';

interface EventDetailDrawerProps {
  event: RadarEvent | null;
  trackerEntry?: TrackedEventEntry;
  isCompared: boolean;
  onClose: () => void;
  onSetTracker: (eventId: string, status: TrackerStatus | null) => void;
  onUpdateTrackerMeta: (
    eventId: string,
    patch: Partial<Pick<TrackedEventEntry, 'notes' | 'repoUrl' | 'deckUrl'>>
  ) => void;
  onToggleChecklist?: (eventId: string, key: keyof TrackerChecklist) => void;
  onToggleCompare: (eventId: string) => void;
  onOpenAlerts: (event: RadarEvent) => void;
}

export const EventDetailDrawer: React.FC<EventDetailDrawerProps> = ({
  event,
  trackerEntry,
  isCompared,
  onClose,
  onSetTracker,
  onUpdateTrackerMeta,
  onToggleChecklist,
  onToggleCompare,
  onOpenAlerts,
}) => {
  const [imgError, setImgError] = useState(false);
  const [bannerError, setBannerError] = useState(false);
  const [shareState, setShareState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [linkCopied, setLinkCopied] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');
  const [repoDraft, setRepoDraft] = useState('');
  const [deckDraft, setDeckDraft] = useState('');
  const [workspaceSaved, setWorkspaceSaved] = useState(false);

  const trackerStatus = trackerEntry?.status;

  useEffect(() => {
    setImgError(false);
    setBannerError(false);
    setShareState('idle');
    setNotesDraft(trackerEntry?.notes || '');
    setRepoDraft(trackerEntry?.repoUrl || '');
    setDeckDraft(trackerEntry?.deckUrl || '');
    setWorkspaceSaved(false);
  }, [event?.id, trackerEntry?.notes, trackerEntry?.repoUrl, trackerEntry?.deckUrl]);

  useEffect(() => {
    if (!event) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [event, onClose]);

  if (!event) return null;

  const days = parseDaysLeft(event.endDate, event.deadlineLabel);
  const deadlineText =
    days === null
      ? event.deadlineLabel || 'Not listed'
      : days < 0
        ? 'Closed'
        : days === 0
          ? 'Closing today'
          : `${days} days left (${event.endDate ? event.endDate.slice(0, 10) : event.deadlineLabel})`;

  const initials = event.title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  const prizePerBuilder = getPrizePerBuilder(event);
  const hiddenGem = isHiddenGem(event);

  const handleCopyEventLink = async () => {
    try {
      const shareUrl = `${window.location.origin}/event/${encodeURIComponent(event.id)}`;
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleShareCard = async () => {
    setShareState('busy');
    const result = await shareOrDownloadEventCard(event);
    setShareState(result === 'failed' ? 'idle' : 'done');
    if (result !== 'failed') setTimeout(() => setShareState('idle'), 2000);
  };

  const handleSaveWorkspace = () => {
    onUpdateTrackerMeta(event.id, {
      notes: notesDraft.trim() || undefined,
      repoUrl: repoDraft.trim() ? sanitizeHttpUrl(repoDraft, '') || undefined : undefined,
      deckUrl: deckDraft.trim() ? sanitizeHttpUrl(deckDraft, '') || undefined : undefined,
    });
    setWorkspaceSaved(true);
    setTimeout(() => setWorkspaceSaved(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white dark:bg-[#0A0A0A] border-l border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden">
        {/* Banner Header */}
        <div className="relative h-44 sm:h-52 w-full shrink-0 bg-gradient-to-br from-[#0A0A0A] via-[#0B1220] to-[#111827] overflow-hidden">
          {event.bannerUrl && !bannerError ? (
            <img
              src={event.bannerUrl}
              alt={`${event.title} banner`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setBannerError(true)}
              className="w-full h-full object-cover opacity-85"
            />
          ) : (
            <div
              className="absolute inset-0 opacity-25"
              style={{
                backgroundImage: 'radial-gradient(#3B82F6 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 border border-white/15 text-white flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 left-5 right-5 flex items-end gap-3.5">
            <div className="w-14 h-14 rounded-2xl border border-white/20 bg-[#111111] flex items-center justify-center overflow-hidden shrink-0 shadow-lg">
              {event.thumbnailUrl && !imgError ? (
                <img
                  src={event.thumbnailUrl}
                  alt={`${event.title} logo`}
                  width={56}
                  height={56}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="font-bricolage text-base font-bold text-blue-400">
                  {initials || 'HR'}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span className="rounded-full bg-white/15 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-mono-tech font-semibold text-white">
                  {event.platform}
                </span>
                <span className="rounded-full bg-blue-600/90 px-2.5 py-0.5 text-[10px] font-mono-tech font-semibold text-white">
                  {event.category}
                </span>
                {event.indiaFirst && (
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-black">
                    India
                  </span>
                )}
              </div>
              <h2 className="font-bricolage text-lg sm:text-xl font-bold text-white leading-tight line-clamp-2">
                {event.title}
              </h2>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Organizer + Deadline */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-white/10">
            <div>
              <div className="text-[10px] font-mono-tech uppercase tracking-widest text-slate-400 dark:text-neutral-500">
                Organizer
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                {event.organizer}
              </div>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold border ${
                days !== null && days >= 0 && days < 14
                  ? 'bg-[#FF6B35]/12 text-[#FF6B35] border-[#FF6B35]/30'
                  : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-white/10'
              }`}
            >
              {deadlineText}
            </span>
          </div>

          {/* Structured Info Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#111111] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-neutral-400">
                <Trophy className="w-3.5 h-3.5 text-amber-500" />
                <span>Prize Pool</span>
              </div>
              <div className="font-bricolage text-base font-bold text-slate-900 dark:text-white mt-1">
                {event.prizePool || 'Not listed'}
              </div>
              {event.prizePoolInr && event.prizeCurrency && event.prizeCurrency !== 'INR' && (
                <div className="text-[11px] text-slate-400 dark:text-neutral-500 mt-0.5">
                  ≈ ₹{event.prizePoolInr.toLocaleString('en-IN')}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#111111] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-neutral-400">
                <Users className="w-3.5 h-3.5 text-blue-500" />
                <span>Builders</span>
              </div>
              <div className="font-bricolage text-base font-bold text-slate-900 dark:text-white mt-1">
                {event.participantsCount !== null && event.participantsCount > 0
                  ? event.participantsCount.toLocaleString()
                  : 'Not listed'}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#111111] p-3.5">
              <div className="text-[11px] text-slate-500 dark:text-neutral-400">Registration Fee</div>
              <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                {event.registrationFee || 'Not listed'}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#111111] p-3.5">
              <div className="text-[11px] text-slate-500 dark:text-neutral-400">Team Size</div>
              <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                {event.teamSize || 'Not listed'}
              </div>
            </div>

            <div className="col-span-2 rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/70 dark:bg-[#111111] p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] text-slate-500 dark:text-neutral-400">Format &amp; Location</div>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                  {event.mode === 'Online' ? (
                    <Globe className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  ) : (
                    <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  )}
                  <span className="truncate">
                    {event.mode} • {event.location || 'Not listed'}
                  </span>
                </div>
              </div>
              {event.country && (
                <span className="shrink-0 rounded-full bg-slate-200/70 dark:bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-neutral-200">
                  {event.country}
                </span>
              )}
            </div>
          </div>

          {/* Dates */}
          {(event.startDate || event.endDate) && (
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200/70 dark:border-white/10 p-3">
                <div className="text-slate-400 dark:text-neutral-500">Starts</div>
                <div className="font-mono-tech font-semibold text-slate-800 dark:text-neutral-200 mt-0.5">
                  {event.startDate ? event.startDate.slice(0, 10) : 'Not listed'}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200/70 dark:border-white/10 p-3">
                <div className="text-slate-400 dark:text-neutral-500">Deadline / Ends</div>
                <div className="font-mono-tech font-semibold text-slate-800 dark:text-neutral-200 mt-0.5">
                  {event.endDate ? event.endDate.slice(0, 10) : 'Not listed'}
                </div>
              </div>
            </div>
          )}

          {/* Themes & Eligibility */}
          {(event.themes.length > 0 || (event.eligibility && event.eligibility.length > 0)) && (
            <div className="space-y-3">
              {event.themes.length > 0 && (
                <div>
                  <div className="text-[10px] font-mono-tech uppercase tracking-widest text-slate-400 dark:text-neutral-500 mb-2">
                    Themes
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {event.themes.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-slate-100 dark:bg-white/[0.08] px-3 py-1 text-xs font-medium text-slate-700 dark:text-neutral-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {event.eligibility && event.eligibility.length > 0 && (
                <div>
                  <div className="text-[10px] font-mono-tech uppercase tracking-widest text-slate-400 dark:text-neutral-500 mb-2">
                    Eligibility
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {event.eligibility.map((el) => (
                      <span
                        key={el}
                        className="rounded-full border border-slate-200 dark:border-white/15 px-3 py-1 text-xs text-slate-600 dark:text-neutral-300"
                      >
                        {el}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Description */}
          <div>
            <div className="text-[10px] font-mono-tech uppercase tracking-widest text-slate-400 dark:text-neutral-500 mb-1.5">
              About
            </div>
            <p className="text-sm text-slate-600 dark:text-neutral-300 leading-relaxed">
              {event.description || 'Not listed'}
            </p>
          </div>

          {/* Low Competition / Prize-per-builder signal */}
          {prizePerBuilder !== null && hiddenGem && (
            <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 flex items-start gap-2.5">
              <Gem className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
                <strong className="font-semibold">Low Competition Pick:</strong> Real prize pool with only{' '}
                <strong>{event.participantsCount?.toLocaleString()}</strong> builders so far (~₹
                {prizePerBuilder.toLocaleString('en-IN')} prize pool per builder).
              </div>
            </div>
          )}

          {/* Personal Workspace (when tracked) */}
          {trackerStatus && (
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-[#111111] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono-tech uppercase tracking-widest text-blue-600 dark:text-blue-400 font-bold">
                  My Notes &amp; Submission Links
                </span>
                <span className="text-[10px] font-semibold text-slate-400">
                  Saved on this device
                </span>
              </div>
              {onToggleChecklist && (
                <div className="grid grid-cols-4 gap-1.5">
                  {CHECKLIST_STEPS.map((step) => {
                    const checked = Boolean(trackerEntry?.checklist?.[step.key]);
                    return (
                      <button
                        key={step.key}
                        type="button"
                        onClick={() => onToggleChecklist(event.id, step.key)}
                        className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold border transition-colors cursor-pointer ${
                          checked
                            ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0A0A0A] text-slate-500 dark:text-neutral-400 hover:border-slate-400'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                        <span>{step.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
              <textarea
                rows={2}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Idea notes, team tasks, or submission checklist..."
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0A0A0A] px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="url"
                  value={repoDraft}
                  onChange={(e) => setRepoDraft(e.target.value)}
                  placeholder="GitHub link (https://...)"
                  className="h-9 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0A0A0A] px-3 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="url"
                  value={deckDraft}
                  onChange={(e) => setDeckDraft(e.target.value)}
                  placeholder="Pitch deck link (https://...)"
                  className="h-9 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0A0A0A] px-3 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveWorkspace}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-2 text-xs font-semibold cursor-pointer transition-colors"
              >
                {workspaceSaved && <Check className="w-3.5 h-3.5" />}
                <span>{workspaceSaved ? 'Saved' : 'Save notes'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Sticky Footer Actions */}
        <div className="shrink-0 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#0A0A0A] px-4 sm:px-5 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
            <select
              aria-label="Track status"
              value={trackerStatus ?? ''}
              onChange={(e) =>
                onSetTracker(
                  event.id,
                  (e.target.value || null) as TrackerStatus | null
                )
              }
              className="min-h-[42px] rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#111111] px-3 text-xs font-semibold text-slate-800 dark:text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="" className="bg-white dark:bg-[#111111]">
                + Track
              </option>
              {TRACKER_STATUSES.map((s) => (
                <option key={s} value={s} className="bg-white dark:bg-[#111111]">
                  {s}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => downloadEventIcs(event)}
              title="Add to calendar"
              className="min-h-[42px] min-w-[42px] rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#111111] text-slate-700 dark:text-neutral-200 hover:border-blue-500 flex items-center justify-center cursor-pointer transition-colors"
            >
              <CalendarPlus className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onToggleCompare(event.id)}
              title={isCompared ? 'Remove from compare' : 'Add to compare'}
              className={`min-h-[42px] min-w-[42px] rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                isCompared
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 dark:border-white/15 bg-white dark:bg-[#111111] text-slate-700 dark:text-neutral-200 hover:border-blue-500'
              }`}
            >
              <GitCompare className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleShareCard}
              disabled={shareState === 'busy'}
              title="Share / download event card image"
              aria-label={`Share ${event.title} card`}
              className={`min-h-[42px] min-w-[42px] rounded-xl border flex items-center justify-center cursor-pointer transition-colors disabled:opacity-60 ${
                shareState === 'done'
                  ? 'border-emerald-500 bg-emerald-500 text-white'
                  : 'border-slate-200 dark:border-white/15 bg-white dark:bg-[#111111] text-slate-700 dark:text-neutral-200 hover:border-blue-500'
              }`}
            >
              {shareState === 'done' ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handleCopyEventLink}
              title="Copy shareable event link"
              aria-label={`Copy link for ${event.title}`}
              className={`min-h-[42px] min-w-[42px] rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
                linkCopied
                  ? 'border-emerald-500 bg-emerald-500 text-white'
                  : 'border-slate-200 dark:border-white/15 bg-white dark:bg-[#111111] text-slate-700 dark:text-neutral-200 hover:border-blue-500'
              }`}
            >
              {linkCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => onOpenAlerts(event)}
              title="Set deadline alert"
              className="min-h-[42px] min-w-[42px] rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#111111] text-slate-700 dark:text-neutral-200 hover:border-blue-500 flex items-center justify-center cursor-pointer transition-colors"
            >
              <Bell className="w-4 h-4" />
            </button>
          </div>

          <a
            href={sanitizeHttpUrl(event.url)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackOutboundClick(event)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-slate-900 dark:bg-white px-5 text-xs font-semibold text-white dark:text-black hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white transition-colors"
          >
            <span>Apply now</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </aside>
    </div>
  );
};
