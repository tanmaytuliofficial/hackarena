import { getAggregatedRadarFeed, RADAR_TTL_SECONDS } from '../../shared/radarAggregator';
import type { RadarFeedResponse } from '../../src/types/radar';
import {
  checkRateLimit,
  getClientIp,
  logEvent,
  redisGet,
  redisSet,
  type EdgeEnv,
} from '../_lib/edgeUtils';

const CACHE_KEY = 'hackradar_feed_v2';
const FORCE_REFRESH_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes
let lastEdgeRefreshMs = 0;

async function loadSnapshot(
  request: Request,
  env: EdgeEnv
): Promise<{ data: RadarFeedResponse | null; source: string }> {
  // 1. Upstash Redis (when UPSTASH_REDIS_REST_URL/TOKEN secrets are configured)
  const redisRaw = await redisGet(env, CACHE_KEY);
  if (redisRaw) {
    try {
      return { data: JSON.parse(redisRaw) as RadarFeedResponse, source: 'redis' };
    } catch {
      // fall through
    }
  }

  // 2. Cloudflare KV (when RADAR_KV binding is attached)
  if (env.RADAR_KV) {
    try {
      const raw = await env.RADAR_KV.get(CACHE_KEY);
      if (raw) return { data: JSON.parse(raw) as RadarFeedResponse, source: 'kv' };
    } catch {
      // fall through
    }
  }

  // 3. Pre-synced static asset snapshot (generated hourly by GitHub Actions)
  if (env.ASSETS) {
    try {
      const assetUrl = new URL('/data/radar.json', request.url);
      const res = await env.ASSETS.fetch(assetUrl);
      if (res.ok) return { data: (await res.json()) as RadarFeedResponse, source: 'asset' };
    } catch {
      // ignore if missing
    }
  }

  return { data: null, source: 'none' };
}

export async function onRequestGet(context: { request: Request; env: EdgeEnv }) {
  const startedAt = Date.now();
  const requestId = crypto.randomUUID();
  const ip = getClientIp(context.request);
  const url = new URL(context.request.url);
  const forceRefresh = url.searchParams.get('refresh') === '1';

  // Rate limit: 60 req/min per IP (stricter on forced refresh)
  const rl = await checkRateLimit(context.env || {}, `radar:${ip}`, 60, 60);
  if (!rl.allowed) {
    logEvent('warn', 'radar.rate_limited', { requestId, ip });
    return new Response(JSON.stringify({ error: 'Too many requests. Please try again shortly.' }), {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': String(rl.resetInSeconds),
      },
    });
  }

  const { data: snapshot, source } = await loadSnapshot(context.request, context.env || {});
  const snapshotAgeMs = snapshot?.refreshedAt
    ? Date.now() - new Date(snapshot.refreshedAt).getTime()
    : Number.POSITIVE_INFINITY;

  const allowLiveRefresh =
    forceRefresh && Date.now() - lastEdgeRefreshMs >= FORCE_REFRESH_COOLDOWN_MS;

  let data: RadarFeedResponse;
  let cacheStatus = source;

  if (
    !allowLiveRefresh &&
    snapshot &&
    snapshot.events.length > 0 &&
    (forceRefresh || snapshotAgeMs < 2 * RADAR_TTL_SECONDS * 1000)
  ) {
    data = { ...snapshot, cached: true };
  } else {
    lastEdgeRefreshMs = Date.now();
    cacheStatus = 'live-refresh';
    data = await getAggregatedRadarFeed(forceRefresh, snapshot);

    const serialized = JSON.stringify(data);
    await Promise.all([
      redisSet(context.env || {}, CACHE_KEY, serialized, RADAR_TTL_SECONDS),
      context.env?.RADAR_KV
        ? context.env.RADAR_KV.put(CACHE_KEY, serialized, {
            expirationTtl: RADAR_TTL_SECONDS,
          }).catch(() => {})
        : Promise.resolve(),
    ]);
  }

  logEvent('info', 'radar.served', {
    requestId,
    cacheStatus,
    forceRefresh,
    count: data.events.length,
    durationMs: Date.now() - startedAt,
  });

  return new Response(JSON.stringify(data), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': forceRefresh
        ? 'no-store'
        : 'public, max-age=60, s-maxage=300, must-revalidate',
      'X-Request-Id': requestId,
      'X-Cache-Source': cacheStatus,
      'Access-Control-Allow-Origin': '*',
    },
  });
}
