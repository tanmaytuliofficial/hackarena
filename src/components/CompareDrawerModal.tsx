import React, { useMemo } from 'react';
import { ExternalLink, Trash2, Trophy, X } from 'lucide-react';
import type { RadarEvent } from '@/types/radar';
import { sanitizeHttpUrl } from '@/lib/radarClient';
import { parseDaysLeft } from '@/components/EventCard';

interface CompareDrawerModalProps {
  events: RadarEvent[];
  open: boolean;
  onClose: () => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

interface BuddyEvaluation {
  event: RadarEvent;
  prizeScore: number;
  roiScore: number;
  prepScore: number;
  accessScore: number;
  total: number;
  reasons: string[];
  missing: string[];
}

function evaluateWithBuddy(ev: RadarEvent): BuddyEvaluation {
  const days = parseDaysLeft(ev.endDate, ev.deadlineLabel);
  const prizeInr = ev.prizePoolInr || 0;
  const builders = ev.participantsCount || 0;

  // Transparent data-driven scoring (max 100)
  const prizeScore =
    prizeInr >= 1000000
      ? 35
      : prizeInr >= 500000
        ? 29
        : prizeInr >= 100000
          ? 22
          : prizeInr > 0
            ? 14
            : 8;

  const roiScore =
    prizeInr > 0 && builders > 0
      ? Math.min(25, Math.round(Math.log10(Math.max(10, prizeInr / builders)) * 10))
      : builders > 0 && builders < 500
        ? 18
        : 12;

  const prepScore =
    days === null
      ? 12
      : days < 0
        ? 0
        : days <= 2
          ? 8
          : days <= 10
            ? 16
            : days <= 35
              ? 22
              : 18;

  const feeLower = (ev.registrationFee || '').toLowerCase();
  const isFree = feeLower.includes('free') && !feeLower.includes('not free');
  const isOnline = ev.mode === 'Online' || ev.mode === 'Hybrid';
  const accessScore =
    (isFree ? 8 : ev.registrationFee && ev.registrationFee !== 'Not listed' ? 3 : 5) +
    (isOnline ? 6 : 3) +
    (ev.indiaFirst ? 4 : 2);

  const isClosed = days !== null && days < 0;
  const total = isClosed
    ? Math.min(15, prizeScore + roiScore + accessScore)
    : Math.min(100, prizeScore + roiScore + prepScore + accessScore);

  const reasons: string[] = [];
  const missing: string[] = [];

  if (isClosed) reasons.push('already closed');
  if (prizeInr > 0) reasons.push(`verified prize pool (≈ ₹${prizeInr.toLocaleString('en-IN')})`);
  else missing.push('prize');

  if (isFree) reasons.push('free entry');
  else if (!ev.registrationFee || ev.registrationFee === 'Not listed') missing.push('fee');

  if (days !== null && days >= 7 && days <= 40) reasons.push(`${days}d comfortable build window`);
  else if (days !== null && days >= 0 && days < 3) reasons.push(`urgent (${days}d left — submit fast)`);
  else if (days === null) missing.push('deadline');

  if (builders > 0 && builders < 400) reasons.push(`lower competition (${builders} builders)`);
  else if (builders === 0) missing.push('builder count');

  if (ev.indiaFirst) reasons.push('India-friendly');

  return { event: ev, prizeScore, roiScore, prepScore, accessScore, total, reasons, missing };
}

export const CompareDrawerModal: React.FC<CompareDrawerModalProps> = ({
  events,
  open,
  onClose,
  onRemove,
  onClearAll,
}) => {
  const analysis = useMemo(() => {
    const scored = events.map(evaluateWithBuddy).sort((a, b) => b.total - a.total);
    return {
      winner: scored[0] || null,
      items: scored,
    };
  }, [events]);

  if (!open || events.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Compare hackathons with Buddy"
    >
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} />

      <div className="relative z-10 w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0A0A0A] shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#0A0A0A]/95 backdrop-blur-md px-6 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/hackradar-buddy-peek.svg?v=3"
              alt="HackLab Buddy"
              className="w-11 h-8 object-contain"
            />
            <div>
              <h2 className="font-bricolage text-lg font-bold text-slate-900 dark:text-white">
                Buddy Compares
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                Side-by-side breakdown using live fetched data only — zero guesses.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClearAll}
              className="rounded-xl border border-slate-200 dark:border-white/15 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-neutral-300 hover:text-rose-500 cursor-pointer"
            >
              Clear all
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close compare"
              className="w-9 h-9 rounded-full border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Buddy Verdict Banner */}
          {analysis.winner && (
            <div className="rounded-2xl border border-blue-500/30 bg-gradient-to-br from-[#0A0A0A] via-[#0B1220] to-[#0A0A0A] text-white p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-tech uppercase tracking-widest text-blue-400">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>Buddy&apos;s Pick • Worth Solving First</span>
                </div>
                <h3 className="font-bricolage text-xl sm:text-2xl font-bold text-white">
                  {analysis.winner.event.title}{' '}
                  <span className="text-blue-400">({analysis.winner.total}/100)</span>
                </h3>
                <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  {analysis.winner.reasons.length > 0
                    ? `Leads on ${analysis.winner.reasons.join(', ')}.`
                    : 'Edges out the others based on the details available.'}
                  {analysis.winner.missing.length > 0 && (
                    <span className="text-neutral-400">
                      {' '}
                      Note: {analysis.winner.missing.join(', ')} not listed by the organizer.
                    </span>
                  )}
                </p>
              </div>
              <a
                href={sanitizeHttpUrl(analysis.winner.event.url)}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-white text-black hover:bg-blue-500 hover:text-white px-5 py-2.5 text-xs font-semibold transition-colors"
              >
                <span>Open Winner</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Side-by-side Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-white/10">
            <table className="w-full min-w-[600px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111111]">
                  <th className="p-4 font-mono-tech uppercase tracking-wider text-[10px] text-slate-400 w-36">
                    Metric
                  </th>
                  {events.map((ev) => (
                    <th key={ev.id} className="p-4 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bricolage text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                          {ev.title}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(ev.id)}
                          aria-label={`Remove ${ev.title}`}
                          className="text-slate-400 hover:text-rose-500 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-[11px] font-medium text-blue-600 dark:text-blue-400 mt-0.5">
                        {ev.platform}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.07]">
                <tr>
                  <td className="p-4 font-semibold text-slate-500 dark:text-neutral-400">Buddy Score</td>
                  {events.map((ev) => {
                    const row = analysis.items.find((i) => i.event.id === ev.id);
                    const isBest = analysis.winner?.event.id === ev.id;
                    return (
                      <td key={ev.id} className="p-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 font-mono-tech font-bold ${
                            isBest
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-neutral-200'
                          }`}
                        >
                          {row?.total ?? 0} / 100
                        </span>
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-500 dark:text-neutral-400">Prize (₹)</td>
                  {events.map((ev) => (
                    <td key={ev.id} className="p-4 font-semibold text-slate-900 dark:text-white">
                      {ev.prizePoolInr
                        ? `₹${ev.prizePoolInr.toLocaleString('en-IN')}`
                        : ev.prizePool || 'Not listed'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-500 dark:text-neutral-400">Fee</td>
                  {events.map((ev) => (
                    <td key={ev.id} className="p-4 text-slate-700 dark:text-neutral-200">
                      {ev.registrationFee || 'Not listed'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-500 dark:text-neutral-400">Team Size</td>
                  {events.map((ev) => (
                    <td key={ev.id} className="p-4 text-slate-700 dark:text-neutral-200">
                      {ev.teamSize || 'Not listed'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-500 dark:text-neutral-400">Mode &amp; City</td>
                  {events.map((ev) => (
                    <td key={ev.id} className="p-4 text-slate-700 dark:text-neutral-200">
                      {ev.mode} • {ev.city || ev.location || 'Not listed'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-500 dark:text-neutral-400">Deadline</td>
                  {events.map((ev) => {
                    const d = parseDaysLeft(ev.endDate, ev.deadlineLabel);
                    return (
                      <td key={ev.id} className="p-4 text-slate-700 dark:text-neutral-200">
                        {d === null
                          ? ev.deadlineLabel || 'Not listed'
                          : d < 0
                            ? 'Closed'
                            : d === 0
                              ? 'Closing today'
                              : `${d}d left`}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-500 dark:text-neutral-400">Builders</td>
                  {events.map((ev) => (
                    <td key={ev.id} className="p-4 text-slate-700 dark:text-neutral-200">
                      {ev.participantsCount && ev.participantsCount > 0
                        ? ev.participantsCount.toLocaleString()
                        : 'Not listed'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-500 dark:text-neutral-400">Themes</td>
                  {events.map((ev) => (
                    <td key={ev.id} className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {ev.themes.map((t) => (
                          <span
                            key={t}
                            className="rounded-md bg-slate-100 dark:bg-white/[0.08] px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-neutral-300"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-500 dark:text-neutral-400">Action</td>
                  {events.map((ev) => (
                    <td key={ev.id} className="p-4">
                      <a
                        href={sanitizeHttpUrl(ev.url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-900 dark:bg-white px-3.5 py-2 text-[11px] font-semibold text-white dark:text-black hover:bg-blue-600 dark:hover:bg-blue-500 dark:hover:text-white transition-colors"
                      >
                        <span>Apply</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
