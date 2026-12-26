import React, { useEffect, useState } from 'react';
import { Bell, Calendar, Check, Copy, Mail, MessageCircle, Send, X } from 'lucide-react';
import type { RadarEvent } from '@/types/radar';

interface AlertPrefs {
  channel: 'email' | 'telegram';
  contact: string;
  remind48h: boolean;
  remind6h: boolean;
}

const ALERT_PREFS_KEY = 'hackradar_alert_prefs_v1';

interface DeadlineAlertsModalProps {
  open: boolean;
  focusEvent: RadarEvent | null;
  trackedEvents: RadarEvent[];
  onClose: () => void;
}

export const DeadlineAlertsModal: React.FC<DeadlineAlertsModalProps> = ({
  open,
  focusEvent,
  trackedEvents,
  onClose,
}) => {
  const [prefs, setPrefs] = useState<AlertPrefs>({
    channel: 'email',
    contact: '',
    remind48h: true,
    remind6h: true,
  });
  const [saved, setSaved] = useState(false);
  const [copiedIcs, setCopiedIcs] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ALERT_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AlertPrefs>;
        setPrefs({
          channel: parsed.channel === 'telegram' ? 'telegram' : 'email',
          contact: parsed.contact || '',
          remind48h: parsed.remind48h ?? true,
          remind6h: parsed.remind6h ?? true,
        });
      }
    } catch {
      // ignore
    }
  }, []);

  if (!open) return null;

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://hackarena.pages.dev';
  const trackedIds = trackedEvents.map((e) => e.id).join(',');
  const icsUrl = trackedIds
    ? `${origin}/api/calendar?ids=${encodeURIComponent(trackedIds)}`
    : `${origin}/api/calendar?india=1`;

  const savePrefs = () => {
    localStorage.setItem(ALERT_PREFS_KEY, JSON.stringify(prefs));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const copyIcsUrl = async () => {
    try {
      await navigator.clipboard.writeText(icsUrl);
      setCopiedIcs(true);
      setTimeout(() => setCopiedIcs(false), 2000);
    } catch {
      // ignore
    }
  };

  const shareText = focusEvent
    ? `Reminder: ${focusEvent.title} (${focusEvent.platform}) closes ${focusEvent.deadlineLabel}. Apply: ${focusEvent.url}`
    : trackedEvents.length > 0
      ? `My HackRadar tracked deadlines (${trackedEvents.length}):\n` +
        trackedEvents
          .slice(0, 5)
          .map((e) => `• ${e.title} — ${e.deadlineLabel} (${e.url})`)
          .join('\n')
      : 'Track live hackathons & deadlines on HackRadar: https://hackarena.pages.dev/dashboard';

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(focusEvent?.url || origin)}&text=${encodeURIComponent(shareText)}`;
  const mailtoUrl = `mailto:${encodeURIComponent(prefs.channel === 'email' ? prefs.contact : '')}?subject=${encodeURIComponent('HackRadar Deadline Reminder')}&body=${encodeURIComponent(shareText)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Deadline Alerts & Live Calendar"
    >
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} />

      <div className="relative z-10 w-full max-w-lg max-h-[90vh] flex flex-col rounded-3xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0A0A0A] shadow-2xl overflow-hidden">
        <div className="shrink-0 flex items-center justify-between border-b border-slate-200 dark:border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Bell className="w-4 h-4 text-blue-500" />
            <h2 className="font-bricolage text-base font-bold text-slate-900 dark:text-white">
              Deadline Alerts &amp; Calendar Sync
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close alerts"
            className="w-8 h-8 rounded-full border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-600 dark:text-neutral-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {focusEvent && (
            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111111] p-3.5 text-xs">
              <div className="text-[10px] font-mono-tech uppercase tracking-wider text-blue-500">
                Alert target
              </div>
              <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                {focusEvent.title}
              </div>
              <div className="text-slate-500 dark:text-neutral-400 mt-0.5">
                {focusEvent.deadlineLabel} • {focusEvent.platform}
              </div>
            </div>
          )}

          {/* Timing Toggles */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-400 dark:text-neutral-500">
              Reminder timing
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, remind48h: !p.remind48h }))}
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                  prefs.remind48h
                    ? 'border-blue-600 bg-blue-600/10 text-blue-700 dark:text-blue-400'
                    : 'border-slate-200 dark:border-white/10 text-slate-500 dark:text-neutral-400'
                }`}
              >
                {prefs.remind48h ? '✓ ' : ''}48h before deadline
              </button>
              <button
                type="button"
                onClick={() => setPrefs((p) => ({ ...p, remind6h: !p.remind6h }))}
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                  prefs.remind6h
                    ? 'border-blue-600 bg-blue-600/10 text-blue-700 dark:text-blue-400'
                    : 'border-slate-200 dark:border-white/10 text-slate-500 dark:text-neutral-400'
                }`}
              >
                {prefs.remind6h ? '✓ ' : ''}6h before deadline
              </button>
            </div>
          </div>

          {/* Preferred Channel (Telegram & Email only — no WhatsApp Business API required) */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-400 dark:text-neutral-500">
              Preferred channel
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['email', 'telegram'] as const).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, channel: ch }))}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold capitalize cursor-pointer transition-colors ${
                    prefs.channel === ch
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-black border-transparent'
                      : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-300'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={prefs.contact}
              onChange={(e) => setPrefs((p) => ({ ...p, contact: e.target.value }))}
              placeholder={prefs.channel === 'email' ? 'you@college.edu' : '@yourhandle'}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#111111] px-3.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={savePrefs}
              className="w-full min-h-[40px] rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              {saved ? 'Saved locally ✓' : 'Save alert preferences'}
            </button>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400">
              Preferences save locally. For automatic reminders today, subscribe to the live <code className="font-mono-tech">.ics</code> feed below in Google Calendar.
            </p>
          </div>

          {/* Instant 1-Click Share Links (no API needed) */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/10">
            <div className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-400 dark:text-neutral-500">
              Quick share reminder (no API needed)
            </div>
            <div className="grid grid-cols-3 gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 py-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-500/30 bg-sky-500/10 py-2 text-[11px] font-semibold text-sky-700 dark:text-sky-400"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Telegram</span>
              </a>
              <a
                href={mailtoUrl}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-100 dark:bg-white/[0.06] py-2 text-[11px] font-semibold text-slate-700 dark:text-neutral-200"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email</span>
              </a>
            </div>
          </div>

          {/* Live .ics Subscription Feed */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/10">
            <div className="flex items-center gap-1.5 text-[11px] font-mono-tech uppercase tracking-wider text-slate-400 dark:text-neutral-500">
              <Calendar className="w-3.5 h-3.5 text-blue-500" />
              <span>Live .ics Calendar Subscription URL</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={icsUrl}
                className="flex-1 min-w-0 h-10 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-[#111111] px-3 text-[11px] font-mono-tech text-slate-600 dark:text-neutral-300"
              />
              <button
                type="button"
                onClick={copyIcsUrl}
                className="h-10 px-3.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                {copiedIcs ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedIcs ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-neutral-400">
              In Google Calendar → Settings → Add calendar → From URL → paste this link.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
