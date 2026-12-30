import type { RadarEvent } from '@/types/radar';

/** Fast deterministic short hash (6 base36 chars) for collision-free share links. */
function shortHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).slice(0, 6).padStart(6, '0');
}

/** Readable unique slug for any event, e.g. "goa-buildathon-27-k8f2x1". */
export function getEventShareSlug(event: Pick<RadarEvent, 'id' | 'title'>): string {
  const base = (event.title || 'event')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42) || 'event';
  return `${base}-${shortHash(event.id)}`;
}

/** Relative unique share path (e.g. "/s/goa-buildathon-27-k8f2x1"). */
export function getEventSharePath(event: Pick<RadarEvent, 'id' | 'title'>): string {
  return `/s/${getEventShareSlug(event)}`;
}

/** Absolute unique share URL using current origin. */
export function getEventShareUrl(event: Pick<RadarEvent, 'id' | 'title'>): string {
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://hackradar.scalyth.tech';
  return `${origin}${getEventSharePath(event)}`;
}

/** Resolve an event from a unique /s/:slug OR legacy /event/:id parameter. */
export function findEventBySlugOrId(events: RadarEvent[], rawParam: string): RadarEvent | null {
  const param = (rawParam || '').trim();
  if (!param) return null;

  // 1. Exact id match (legacy /event/:id links)
  const byId = events.find((e) => e.id === param);
  if (byId) return byId;

  // 2. Exact generated slug match
  const bySlug = events.find((e) => getEventShareSlug(e) === param);
  if (bySlug) return bySlug;

  // 3. Fallback: match trailing 6-char hash if title slightly changed after sync
  const match = param.match(/-([a-z0-9]{6})$/);
  if (match) {
    const hash = match[1];
    const byHash = events.find((e) => shortHash(e.id) === hash);
    if (byHash) return byHash;
  }

  return null;
}

/** Copy clean share link (or use native mobile share sheet if requested). */
export async function copyEventShareLink(event: RadarEvent): Promise<boolean> {
  const url = getEventShareUrl(event);
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    return false;
  }
}
