import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Compass, MapPin, Moon, PlusCircle, Search, Tag, X } from 'lucide-react';
import type { RadarEvent } from '@/types/radar';

const QUICK_CITIES = [
  'Bengaluru',
  'Delhi NCR',
  'Pune',
  'Hyderabad',
  'Mumbai',
  'Chennai',
  'Jaipur',
  'Online',
];

interface CommandPaletteProps {
  open: boolean;
  events: RadarEvent[];
  themes: string[];
  onClose: () => void;
  onSelectEvent: (ev: RadarEvent) => void;
  onNavigate: (path: string) => void;
  onSelectCity: (city: string) => void;
  onSelectTheme: (theme: string) => void;
  onToggleTheme: () => void;
  onOpenAlerts: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  events,
  themes,
  onClose,
  onSelectEvent,
  onNavigate,
  onSelectCity,
  onSelectTheme,
  onToggleTheme,
  onOpenAlerts,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedEvents = q
      ? events
          .filter((e) =>
            `${e.title} ${e.organizer} ${e.platform} ${e.location} ${e.city || ''} ${e.themes.join(' ')}`
              .toLowerCase()
              .includes(q)
          )
          .slice(0, 6)
      : events.slice(0, 4);

    const matchedCities = QUICK_CITIES.filter((c) => !q || c.toLowerCase().includes(q)).slice(0, 5);
    const matchedThemes = themes
      .filter((t) => t !== 'All' && (!q || t.toLowerCase().includes(q)))
      .slice(0, 5);

    return { matchedEvents, matchedCities, matchedThemes };
  }, [query, events, themes]);

  if (!open) return null;

  const run = (fn: () => void) => {
    fn();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={onClose} />

      <div className="relative z-10 w-full max-w-xl rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0A0A0A] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 border-b border-slate-200 dark:border-white/10 px-4 h-14">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to hackathons, cities, themes, or actions..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-3 text-xs">
          {/* Events */}
          {results.matchedEvents.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-mono-tech uppercase tracking-widest text-slate-400">
                Events
              </div>
              {results.matchedEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => run(() => onSelectEvent(ev))}
                  className="w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 dark:text-white truncate">
                      {ev.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-neutral-400 truncate">
                      {ev.platform} • {ev.city || ev.location}
                    </div>
                  </div>
                  <span className="shrink-0 text-[10px] font-mono-tech text-blue-500">
                    {ev.prizePool || ev.category}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Quick Jump Categories & Actions */}
          <div>
            <div className="px-3 py-1 text-[10px] font-mono-tech uppercase tracking-widest text-slate-400">
              Jump &amp; Actions
            </div>
            <div className="grid grid-cols-2 gap-1">
              {[
                { label: 'Hackathons', icon: Compass, action: () => onNavigate('/dashboard/hackathons') },
                { label: 'Competitions', icon: Compass, action: () => onNavigate('/dashboard/competitions') },
                { label: 'Tech Events', icon: Compass, action: () => onNavigate('/dashboard/events') },
                { label: 'Submit Event', icon: PlusCircle, action: () => onNavigate('/submit') },
                { label: 'Deadline Alerts & .ics', icon: Bell, action: onOpenAlerts },
                { label: 'Toggle Dark / Light', icon: Moon, action: onToggleTheme },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => run(item.action)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-slate-700 dark:text-neutral-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                  >
                    <Icon className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span className="truncate font-medium">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cities */}
          {results.matchedCities.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-mono-tech uppercase tracking-widest text-slate-400">
                Cities
              </div>
              <div className="flex flex-wrap gap-1.5 px-2 pb-1">
                {results.matchedCities.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => run(() => onSelectCity(c))}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-white/10 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 dark:text-neutral-200 hover:border-blue-500 cursor-pointer"
                  >
                    <MapPin className="w-3 h-3 text-blue-500" />
                    <span>{c}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Themes */}
          {results.matchedThemes.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[10px] font-mono-tech uppercase tracking-widest text-slate-400">
                Themes
              </div>
              <div className="flex flex-wrap gap-1.5 px-2 pb-1">
                {results.matchedThemes.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => run(() => onSelectTheme(t))}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-medium text-slate-700 dark:text-neutral-200 hover:bg-blue-600 hover:text-white cursor-pointer transition-colors"
                  >
                    <Tag className="w-3 h-3" />
                    <span>{t}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
