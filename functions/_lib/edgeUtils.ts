export interface EdgeEnv {
  ASSETS?: { fetch: (input: RequestInfo | URL) => Promise<Response> };
  RADAR_KV?: {
    get: (key: string) => Promise<string | null>;
    put: (key: string, value: string, options?: { expirationTtl?: number }) => Promise<void>;
  };
  UPSTASH_REDIS_REST_URL?: string;
  UPSTASH_REDIS_REST_TOKEN?: string;
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
}

export type LogLevel = 'info' | 'warn' | 'error';

/** Emit single-line structured JSON logs compatible with Cloudflare Logs / Logpush. */
export function logEvent(
  level: LogLevel,
  event: string,
  meta: Record<string, unknown> = {}
): void {
  const payload = {
    ts: new Date().toISOString(),
    level,
    event,
    ...meta,
  };
  const line = JSON.stringify(payload);
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

/** Run a fetch call with an explicit AbortController timeout. */
export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 5000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function isRedisConfigured(env: EdgeEnv): boolean {
  return Boolean(env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN);
}

/** GET key from Upstash Redis REST API (no-op null when unconfigured). */
export async function redisGet(env: EdgeEnv, key: string): Promise<string | null> {
  if (!isRedisConfigured(env)) return null;
  try {
    const base = env.UPSTASH_REDIS_REST_URL!.replace(/\/$/, '');
    const res = await fetchWithTimeout(
      `${base}/get/${encodeURIComponent(key)}`,
      {
        headers: { Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}` },
      },
      2500
    );
    if (!res.ok) return null;
    const body = (await res.json()) as { result?: string | null };
    return typeof body.result === 'string' ? body.result : null;
  } catch {
    return null;
  }
}

/** SET key with TTL in Upstash Redis REST API (no-op false when unconfigured). */
export async function redisSet(
  env: EdgeEnv,
  key: string,
  value: string,
  ttlSeconds = 3600
): Promise<boolean> {
  if (!isRedisConfigured(env)) return false;
  try {
    const base = env.UPSTASH_REDIS_REST_URL!.replace(/\/$/, '');
    const res = await fetchWithTimeout(
      `${base}/set/${encodeURIComponent(key)}?EX=${Math.max(1, Math.floor(ttlSeconds))}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`,
          'Content-Type': 'text/plain',
        },
        body: value,
      },
      2500
    );
    return res.ok;
  } catch {
    return false;
  }
}

/** Atomically claim an Idempotency-Key (for payment creation / webhooks). */
export async function claimIdempotencyKey(
  env: EdgeEnv,
  idempotencyKey: string,
  ttlSeconds = 86400
): Promise<{ claimed: boolean; existing?: string | null }> {
  const safeKey = `idem:${idempotencyKey.trim().slice(0, 128)}`;
  if (!isRedisConfigured(env)) {
    // Without Redis, fall back to KV check (best-effort)
    if (env.RADAR_KV) {
      const prev = await env.RADAR_KV.get(safeKey);
      if (prev) return { claimed: false, existing: prev };
      await env.RADAR_KV.put(safeKey, JSON.stringify({ claimedAt: Date.now() }), {
        expirationTtl: ttlSeconds,
      });
      return { claimed: true };
    }
    return { claimed: true };
  }

  try {
    const base = env.UPSTASH_REDIS_REST_URL!.replace(/\/$/, '');
    const res = await fetchWithTimeout(
      `${base}/set/${encodeURIComponent(safeKey)}/claimed?NX=true&EX=${ttlSeconds}`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}` },
      },
      2500
    );
    if (!res.ok) return { claimed: false, existing: 'redis_error' };
    const json = (await res.json()) as { result?: string | null };
    return { claimed: json.result === 'OK' };
  } catch {
    // Fail closed when Redis is configured so transient outages cannot double-charge payments
    return { claimed: false, existing: 'redis_unreachable' };
  }
}

// Per-isolate sliding window rate limit fallback (when Upstash Redis is not configured)
const localBuckets = new Map<string, { count: number; resetAt: number }>();
const MAX_LOCAL_BUCKETS = 2000;

/** Check per-IP rate limit (uses Upstash Redis INCR+EXPIRE when configured, else isolate bucket). */
export async function checkRateLimit(
  env: EdgeEnv,
  identifier: string,
  limit = 60,
  windowSeconds = 60
): Promise<{ allowed: boolean; remaining: number; resetInSeconds: number }> {
  const bucketKey = `rl:${identifier}:${Math.floor(Date.now() / (windowSeconds * 1000))}`;

  if (isRedisConfigured(env)) {
    try {
      const base = env.UPSTASH_REDIS_REST_URL!.replace(/\/$/, '');
      const res = await fetchWithTimeout(
        `${base}/pipeline`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify([
            ['INCR', bucketKey],
            ['EXPIRE', bucketKey, windowSeconds],
          ]),
        },
        2000
      );
      if (res.ok) {
        const data = (await res.json()) as Array<{ result?: number }>;
        const count = Number(data?.[0]?.result ?? 1);
        return {
          allowed: count <= limit,
          remaining: Math.max(0, limit - count),
          resetInSeconds: windowSeconds,
        };
      }
    } catch {
      // fall through to local isolate bucket
    }
  }

  const now = Date.now();
  if (localBuckets.size > MAX_LOCAL_BUCKETS) {
    for (const [k, v] of localBuckets) {
      if (now >= v.resetAt) localBuckets.delete(k);
    }
    if (localBuckets.size > MAX_LOCAL_BUCKETS) localBuckets.clear();
  }
  const entry = localBuckets.get(identifier);
  if (!entry || now >= entry.resetAt) {
    localBuckets.set(identifier, { count: 1, resetAt: now + windowSeconds * 1000 });
    return { allowed: true, remaining: limit - 1, resetInSeconds: windowSeconds };
  }
  entry.count += 1;
  return {
    allowed: entry.count <= limit,
    remaining: Math.max(0, limit - entry.count),
    resetInSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
  };
}

export function getClientIp(request: Request): string {
  return (
    request.headers.get('CF-Connecting-IP') ||
    request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

/**
 * RBAC guard for admin/privileged server endpoints.
 * Verifies bearer token directly with Supabase Auth and reads server-controlled `app_metadata.role`.
 */
export async function requireRole(
  request: Request,
  env: EdgeEnv,
  allowedRoles: string[]
): Promise<{ ok: true; userId: string; role: string } | { ok: false; status: number; error: string }> {
  const authHeader = request.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return { ok: false, status: 401, error: 'Missing bearer token' };
  }
  if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
    return { ok: false, status: 503, error: 'Auth verification not configured on server' };
  }
  try {
    const res = await fetchWithTimeout(
      `${env.SUPABASE_URL.replace(/\/$/, '')}/auth/v1/user`,
      {
        headers: {
          Authorization: authHeader,
          apikey: env.SUPABASE_ANON_KEY,
        },
      },
      4000
    );
    if (!res.ok) return { ok: false, status: 401, error: 'Invalid or expired token' };
    const user = (await res.json()) as {
      id?: string;
      app_metadata?: { role?: string };
    };
    const role = user.app_metadata?.role || 'user';
    if (!allowedRoles.includes(role)) {
      return { ok: false, status: 403, error: 'Forbidden: insufficient role' };
    }
    return { ok: true, userId: user.id || '', role };
  } catch {
    return { ok: false, status: 504, error: 'Auth verification timed out' };
  }
}
