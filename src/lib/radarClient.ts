import type {
  EventCategory,
  EventMode,
  RadarEvent,
  RadarFeedResponse,
  TrackedEventEntry,
  TrackerStatus,
} from '@/types/radar';

const CUSTOM_EVENTS_KEY = 'hackradar_custom_events_v1';
const TRACKER_KEY = 'hackradar_tracker_v1';

/** Allow only safe http(s) URLs; blocks javascript:, data:, vbscript:, etc. */
export function sanitizeHttpUrl(raw: string | null | undefined, fallback = '#'): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export async function fetchRadarFeed(forceRefresh = false): Promise<RadarFeedResponse> {
  const endpoint = forceRefresh
    ? `/api/radar?refresh=1&t=${Date.now()}`
    : '/api/radar';
  try {
    const res = await fetch(endpoint, {
      cache: forceRefresh ? 'no-store' : 'no-cache',
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      return (await res.json()) as RadarFeedResponse;
    }
  } catch {
    // Fall back to static pre-synced snapshot if API route is unavailable
  }

  const fallbackRes = await fetch('/data/radar.json', {
    cache: 'no-cache',
    headers: { Accept: 'application/json' },
  });
  if (!fallbackRes.ok) {
    throw new Error(`Radar API and snapshot unavailable (${fallbackRes.status})`);
  }
  return (await fallbackRes.json()) as RadarFeedResponse;
}

export function loadCustomEvents(): RadarEvent[] {
  try {
    const raw = localStorage.getItem(CUSTOM_EVENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RadarEvent[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomEvents(events: RadarEvent[]): void {
  localStorage.setItem(CUSTOM_EVENTS_KEY, JSON.stringify(events));
}

export function loadTrackerMap(): Record<string, TrackedEventEntry> {
  try {
    const raw = localStorage.getItem(TRACKER_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, TrackedEventEntry>) : {};
  } catch {
    return {};
  }
}

export function saveTrackerMap(map: Record<string, TrackedEventEntry>): void {
  localStorage.setItem(TRACKER_KEY, JSON.stringify(map));
}

export function parseCsvToEvents(csvText: string): RadarEvent[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const splitCsvRow = (row: string): string[] => {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '"') {
        if (inQuotes && row[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  };

  const headers = splitCsvRow(lines[0]).map((h) => h.toLowerCase());
  const idx = (names: string[]) => headers.findIndex((h) => names.some((n) => h.includes(n)));

  const titleIdx = idx(['title', 'name', 'hackathon', 'event']);
  if (titleIdx === -1) return [];

  const orgIdx = idx(['organizer', 'org', 'host']);
  const catIdx = idx(['category', 'type']);
  const modeIdx = idx(['mode', 'format']);
  const locIdx = idx(['location', 'city', 'venue']);
  const deadlineIdx = idx(['deadline', 'date', 'end']);
  const prizeIdx = idx(['prize', 'reward']);
  const urlIdx = idx(['url', 'link', 'website']);
  const themesIdx = idx(['theme', 'tag', 'track']);

  const parsed: RadarEvent[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvRow(lines[i]);
    const title = cols[titleIdx];
    if (!title) continue;

    const rawCat = (catIdx >= 0 ? cols[catIdx] : '').toLowerCase();
    const category: EventCategory = rawCat.includes('comp')
      ? 'Competition'
      : rawCat.includes('tech') || rawCat.includes('conf') || rawCat.includes('summit')
        ? 'Tech Event'
        : 'Hackathon';

    const rawMode = (modeIdx >= 0 ? cols[modeIdx] : '').toLowerCase();
    const mode: EventMode = rawMode.includes('hybrid')
      ? 'Hybrid'
      : rawMode.includes('person') || rawMode.includes('offline')
        ? 'In-Person'
        : 'Online';

    const location = (locIdx >= 0 ? cols[locIdx] : '') || (mode === 'Online' ? 'Online' : 'India');
    const themesRaw = themesIdx >= 0 ? cols[themesIdx] : '';
    const themes = themesRaw
      ? themesRaw.split(/[;|]/).map((t) => t.trim()).filter(Boolean)
      : ['General Tech'];

    const safeUrl = sanitizeHttpUrl(urlIdx >= 0 ? cols[urlIdx] : '', 'https://hacklab.scalyth.tech');
    const isIndia =
      /india|delhi|bengaluru|bangalore|mumbai|pune|hyderabad|chennai|jaipur|noida|gurugram|gurgaon/i.test(
        location
      );

    parsed.push({
      id: `csv-${Date.now()}-${i}`,
      title,
      organizer: (orgIdx >= 0 ? cols[orgIdx] : '') || 'Imported CSV',
      platform: 'Custom',
      category,
      themes,
      mode,
      location,
      city: mode === 'Online' ? null : location.split(',')[0]?.trim() || null,
      country: isIndia ? 'India' : null,
      indiaFirst: isIndia,
      status: 'Upcoming',
      startDate: null,
      endDate: null,
      deadlineLabel: (deadlineIdx >= 0 ? cols[deadlineIdx] : '') || 'Custom',
      prizePool: (prizeIdx >= 0 ? cols[prizeIdx] : '') || null,
      participantsCount: null,
      url: safeUrl,
      description: 'Imported via CSV into your HackRadar tracker.',
      isCustom: true,
    });
  }

  return parsed;
}

function escapeIcsText(text: string): string {
  return (text || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function downloadEventsCsv(events: RadarEvent[], tracker: Record<string, TrackedEventEntry>): void {
  const escape = (val: string) => {
    const safe = val || '';
    // Neutralize spreadsheet formula injection (=, +, -, @, tab, CR)
    const neutralized = /^[=+\-@\t\r]/.test(safe) ? `'${safe}` : safe;
    return `"${neutralized.replace(/"/g, '""')}"`;
  };
  const rows = [
    ['Title', 'Organizer', 'Platform', 'Category', 'Mode', 'Location', 'Deadline', 'Prize', 'Status', 'Tracker', 'URL'].join(','),
    ...events.map((ev) =>
      [
        escape(ev.title),
        escape(ev.organizer),
        escape(ev.platform),
        escape(ev.category),
        escape(ev.mode),
        escape(ev.location),
        escape(ev.deadlineLabel),
        escape(ev.prizePool || ''),
        escape(ev.status),
        escape(tracker[ev.id]?.status || ''),
        escape(sanitizeHttpUrl(ev.url, '')),
      ].join(',')
    ),
  ];

  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hackradar-export-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadEventIcs(ev: RadarEvent): void {
  const rawDate = ev.endDate || ev.startDate;
  const parsedMs = rawDate ? Date.parse(rawDate) : Number.NaN;
  const dt = !Number.isNaN(parsedMs)
    ? new Date(parsedMs).toISOString()
    : new Date(Date.now() + 7 * 86400 * 1000).toISOString();
  const ymd = dt.slice(0, 10).replace(/-/g, '');
  const safeUrl = sanitizeHttpUrl(ev.url, '');
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HackLab//HackRadar//EN',
    'BEGIN:VEVENT',
    `UID:${escapeIcsText(ev.id)}@hackradar.hacklab`,
    `DTSTART;VALUE=DATE:${ymd}`,
    `DTEND;VALUE=DATE:${ymd}`,
    `SUMMARY:${escapeIcsText(`${ev.title} (${ev.platform})`)}`,
    `DESCRIPTION:${escapeIcsText(`${ev.description || ''}${safeUrl ? `\nLink: ${safeUrl}` : ''}`)}`,
    `LOCATION:${escapeIcsText(ev.location || ev.mode)}`,
    ...(safeUrl ? [`URL:${safeUrl}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${ev.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || 'event'}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const TRACKER_STATUSES: TrackerStatus[] = [
  'Interested',
  'Registered',
  'Building',
  'Submitted',
];
