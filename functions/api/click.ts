import {
  checkRateLimit,
  getClientIp,
  logEvent,
  redisGet,
  redisSet,
  type EdgeEnv,
} from '../_lib/edgeUtils';

export async function onRequestPost(context: { request: Request; env: EdgeEnv }) {
  const ip = getClientIp(context.request);
  const env = context.env || {};

  const rl = await checkRateLimit(env, `click:${ip}`, 120, 60);
  if (!rl.allowed) {
    return new Response(JSON.stringify({ ok: false, error: 'Too many requests' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: { id?: string; platform?: string; category?: string } = {};
  try {
    body = (await context.request.json()) as typeof body;
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const eventId = String(body.id || '').trim().slice(0, 120);
  if (!eventId) {
    return new Response(JSON.stringify({ ok: false, error: 'Missing event id' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let persisted = false;
  const counterKey = `clicks:${eventId}`;
  try {
    const prevRaw =
      (await redisGet(env, counterKey)) ??
      (env.RADAR_KV ? await env.RADAR_KV.get(counterKey) : null);
    const nextCount = (Number.parseInt(prevRaw || '0', 10) || 0) + 1;

    if (await redisSet(env, counterKey, String(nextCount), 60 * 60 * 24 * 90)) {
      persisted = true;
    } else if (env.RADAR_KV) {
      await env.RADAR_KV.put(counterKey, String(nextCount), {
        expirationTtl: 60 * 60 * 24 * 90,
      });
      persisted = true;
    }
  } catch {
    persisted = false;
  }

  logEvent('info', 'radar.outbound_click', {
    eventId,
    platform: String(body.platform || '').slice(0, 40),
    category: String(body.category || '').slice(0, 40),
    persisted,
  });

  return new Response(JSON.stringify({ ok: true, persisted }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
