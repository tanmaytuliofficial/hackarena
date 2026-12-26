import { getAggregatedRadarFeed, RADAR_TTL_SECONDS } from '../../shared/radarAggregator';
import type { RadarFeedResponse } from '../../src/types/radar';

interface PagesEnv {
  ASSETS?: { fetch: (input: RequestInfo | URL) => Promise<Response> };
  RADAR_KV?: {
    get: (key: string) => Promise<string | null>;
    put: (key: string, value: string) => Promise<void>;
  };
}

const KV_KEY = 'hackradar_feed_v2';
const FORCE_REFRESH_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes
let lastEdgeRefreshMs = 0;

async function loadSnapshot(request: Request, env: PagesEnv): Promise<RadarFeedResponse | null> {
  if (env.RADAR_KV) {
    try {
      const raw = await env.RADAR_KV.get(KV_KEY);
      if (raw) return JSON.parse(raw) as RadarFeedResponse;
    } catch {
      // fall through to static asset snapshot
    }
  }

  if (env.ASSETS) {
    try {
      const assetUrl = new URL('/data/radar.json', request.url);
      const res = await env.ASSETS.fetch(assetUrl);
      if (res.ok) return (await res.json()) as RadarFeedResponse;
    } catch {
      // ignore if not present
    }
  }

  return null;
}

export async function onRequestGet(context: { request: Request; env: PagesEnv }) {
  const url = new URL(context.request.url);
  const forceRefresh = url.searchParams.get('refresh') === '1';

  const snapshot = await loadSnapshot(context.request, context.env || {});
  const snapshotAgeMs = snapshot?.refreshedAt
    ? Date.now() - new Date(snapshot.refreshedAt).getTime()
    : Number.POSITIVE_INFINITY;

  let data: RadarFeedResponse;

  // Serve pre-synced snapshot instantly when fresh (or during forced refresh cooldown)
  const allowLiveRefresh =
    forceRefresh && Date.now() - lastEdgeRefreshMs >= FORCE_REFRESH_COOLDOWN_MS;

  if (!allowLiveRefresh && snapshot && snapshot.events.length > 0 && (forceRefresh || snapshotAgeMs < 2 * RADAR_TTL_SECONDS * 1000)) {
    data = {
      ...snapshot,
      cached: true,
    };
  } else {
    lastEdgeRefreshMs = Date.now();
    // Refresh live from edge while keeping snapshot as per-source fallback (e.g., if Unstop returns 403 on CF edge)
    data = await getAggregatedRadarFeed(forceRefresh, snapshot);

    if (context.env?.RADAR_KV) {
      try {
        await context.env.RADAR_KV.put(KV_KEY, JSON.stringify(data));
      } catch {
        // ignore KV write errors
      }
    }
  }

  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': forceRefresh
        ? 'no-store'
        : 'public, max-age=60, s-maxage=300, must-revalidate',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
