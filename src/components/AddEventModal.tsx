import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import type { EventCategory, EventMode, RadarEvent } from '@/types/radar';
import { parseCsvToEvents } from '@/lib/radarClient';

interface AddEventModalProps {
  mode: 'add' | 'csv' | null;
  onClose: () => void;
  onAddEvents: (events: RadarEvent[]) => void;
}

export const AddEventModal: React.FC<AddEventModalProps> = ({
  mode,
  onClose,
  onAddEvents,
}) => {
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [category, setCategory] = useState<EventCategory>('Hackathon');
  const [eventMode, setEventMode] = useState<EventMode>('Online');
  const [location, setLocation] = useState('India / Online');
  const [deadline, setDeadline] = useState('');
  const [prizePool, setPrizePool] = useState('');
  const [url, setUrl] = useState('');
  const [themesInput, setThemesInput] = useState('AI & ML');
  const [csvError, setCsvError] = useState<string | null>(null);

  if (!mode) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const themes = themesInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const newEvent: RadarEvent = {
      id: `custom-${Date.now()}`,
      title: title.trim(),
      organizer: organizer.trim() || 'HackLab Custom',
      platform: 'Custom',
      category,
      themes: themes.length > 0 ? themes : ['General Tech'],
      mode: eventMode,
      location: location.trim() || 'Online',
      indiaFirst:
        location.toLowerCase().includes('india') ||
        location.toLowerCase().includes('delhi') ||
        location.toLowerCase().includes('bengaluru'),
      status: 'Upcoming',
      startDate: null,
      endDate: null,
      deadlineLabel: deadline.trim() || 'Custom',
      prizePool: prizePool.trim() || null,
      participantsCount: null,
      url: url.trim() || 'https://hacklab-5tg.pages.dev',
      description: `Added manually to your HackRadar tracker.`,
      isCustom: true,
    };

    onAddEvents([newEvent]);
    onClose();
  };

  const handleCsvFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setCsvError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseCsvToEvents(text);
    if (parsed.length === 0) {
      setCsvError('Could not find a "title" or "name" column with valid rows in this CSV.');
      return;
    }
    onAddEvents(parsed);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl border border-amber-500/25 bg-[#120C0D] p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">
            {mode === 'csv' ? 'Upload CSV to HackRadar' : 'Add Custom Hackathon / Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {mode === 'csv' ? (
          <div className="space-y-4">
            <p className="text-xs text-zinc-400 leading-relaxed">
              Import hackathons, competitions, or college tech events from a CSV file. Include columns like{' '}
              <code className="text-amber-300">title, organizer, category, mode, location, deadline, prize, url, themes</code>.
            </p>
            <label className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-amber-500/35 bg-amber-500/[0.04] p-8 cursor-pointer hover:bg-amber-500/[0.08] transition-colors">
              <Upload className="w-7 h-7 text-amber-400" />
              <span className="text-xs font-semibold text-amber-200">
                Click to choose a .csv file
              </span>
              <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleCsvFile} />
            </label>
            {csvError && <p className="text-xs text-red-400">{csvError}</p>}
          </div>
        ) : (
          <form onSubmit={handleCreate} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-medium text-zinc-300 mb-1">Title *</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. HackLab Buildathon 2026"
                className="w-full rounded-xl bg-white/[0.05] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-zinc-300 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as EventCategory)}
                  className="w-full rounded-xl bg-[#1A1113] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="Hackathon">Hackathon</option>
                  <option value="Competition">Competition</option>
                  <option value="Tech Event">Tech Event</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-300 mb-1">Mode</label>
                <select
                  value={eventMode}
                  onChange={(e) => setEventMode(e.target.value as EventMode)}
                  className="w-full rounded-xl bg-[#1A1113] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="Online">Online</option>
                  <option value="In-Person">In-Person</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-zinc-300 mb-1">Organizer</label>
                <input
                  value={organizer}
                  onChange={(e) => setOrganizer(e.target.value)}
                  placeholder="HackLab / College / Org"
                  className="w-full rounded-xl bg-white/[0.05] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-300 mb-1">Location</label>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Delhi NCR / Online"
                  className="w-full rounded-xl bg-white/[0.05] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-zinc-300 mb-1">Deadline / Date</label>
                <input
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  placeholder="e.g. Dec 28, 2026"
                  className="w-full rounded-xl bg-white/[0.05] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-300 mb-1">Prize Pool</label>
                <input
                  value={prizePool}
                  onChange={(e) => setPrizePool(e.target.value)}
                  placeholder="e.g. ₹1,00,000"
                  className="w-full rounded-xl bg-white/[0.05] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-zinc-300 mb-1">Themes (comma separated)</label>
              <input
                value={themesInput}
                onChange={(e) => setThemesInput(e.target.value)}
                placeholder="AI & ML, Web3 & Blockchain"
                className="w-full rounded-xl bg-white/[0.05] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-zinc-300 mb-1">Event URL</label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl bg-white/[0.05] border border-white/10 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-zinc-200 hover:bg-white/15 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1A0808] text-xs font-bold cursor-pointer"
              >
                Add to Radar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
