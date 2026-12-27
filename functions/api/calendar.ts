import type { RadarEvent, RadarFeedResponse } from '../../src/types/radar';

interface PagesEnv {
  ASSETS?: { fetch: (input: RequestInfo | URL) => Promise<Response> };
}

function escapeIcs(text: string): string {
  return (text || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsDate(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function buildIcsFeed(events: RadarEvent[], calName: string): string {
  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HackLab//HackRadar Live Feed//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcs(calName)}`,
    'X-WR-TIMEZONE:Asia/Kolkata',
    'REFRESH-INTERVAL;VALUE=DURATION:PT1H',
    'X-PUBLISHED-TTL:PT1H',
  ];

  for (const ev of events) {
    const targetIso = ev.endDate || ev.startDate;
    const dtStart = toIcsDate(targetIso);
    if (!dtStart) continue;
    const endDateObj = new Date(new Date(targetIso!).getTime() + 60 * 60 * 1000);
    const dtEnd = endDateObj.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');

    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${escapeIcs(ev.id)}@hackradar.hacklab`);
    lines.push(`DTSTAMP:${nowStamp}`);
    lines.push(`DTSTART:${dtStart}`);
    lines.push(`DTEND:${dtEnd}`);
    lines.push(`SUMMARY:${escapeIcs(`[${ev.platform}] ${ev.title}`)}`);
    lines.push(
      `DESCRIPTION:${escapeIcs(
        `Organizer: ${ev.organizer}\nMode: ${ev.mode}\nPrize: ${ev.prizePool || 'Not listed'}\nApply: ${ev.url}`
      )}`
    );
    lines.push(`LOCATION:${escapeIcs(ev.location || ev.mode)}`);
    try {
      const parsed = new URL(ev.url);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        lines.push(`URL:${parsed.toString()}`);
      }
    } catch {
      // omit invalid URL
    }
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export async function onRequestGet(context: { request: Request; env: PagesEnv }) {
  const url = new URL(context.request.url);
  const idsParam = url.searchParams.get('ids');
  const categoryParam = url.searchParams.get('category');
  const indiaOnly = url.searchParams.get('india') === '1';

  let events: RadarEvent[] = [];
  if (context.env?.ASSETS) {
    try {
      const res = await context.env.ASSETS.fetch(new URL('/data/radar.json', url));
      if (res.ok) {
        const feed = (await res.json()) as RadarFeedResponse;
        events = feed.events || [];
      }
    } catch {
      events = [];
    }
  }

  const nowMs = Date.now() - 86400000;
  let filtered = events.filter((e) => {
    const dt = e.endDate || e.startDate;
    if (!dt) return false;
    const ms = new Date(dt).getTime();
    return !Number.isNaN(ms) && ms >= nowMs;
  });

  if (idsParam) {
    const idSet = new Set(
      idsParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    );
    filtered = filtered.filter((e) => idSet.has(e.id));
  }
  if (categoryParam && categoryParam !== 'All') {
    filtered = filtered.filter((e) => e.category.toLowerCase() === categoryParam.toLowerCase());
  }
  if (indiaOnly) {
    filtered = filtered.filter((e) => e.indiaFirst);
  }

  filtered = filtered.slice(0, 150);
  const calName = idsParam
    ? 'HackRadar — My Tracked Deadlines'
    : categoryParam
      ? `HackRadar — ${categoryParam}`
      : 'HackRadar — Live Hackathons & Events';

  const body = buildIcsFeed(filtered, calName);
  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="hackradar.ics"',
      'Cache-Control': 'public, max-age=1800',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
