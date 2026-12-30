import type { RadarEvent, RadarFeedResponse } from '../../src/types/radar';

export interface OgEnv {
  ASSETS?: { fetch: (input: RequestInfo | URL) => Promise<Response> };
}

function shortHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).slice(0, 6).padStart(6, '0');
}

function getSlug(ev: Pick<RadarEvent, 'id' | 'title'>): string {
  const base =
    (ev.title || 'event')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 42) || 'event';
  return `${base}-${shortHash(ev.id)}`;
}

function findEvent(events: RadarEvent[], rawParam: string): RadarEvent | null {
  const param = decodeURIComponent(rawParam || '').trim();
  if (!param) return null;
  const byId = events.find((e) => e.id === param);
  if (byId) return byId;
  const bySlug = events.find((e) => getSlug(e) === param);
  if (bySlug) return bySlug;
  const m = param.match(/-([a-z0-9]{6})$/);
  if (m) return events.find((e) => shortHash(e.id) === m[1]) || null;
  return null;
}

function escAttr(str: string): string {
  return (str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function safeOgImage(raw: string | null | undefined, origin: string): string {
  if (raw) {
    try {
      const u = new URL(raw.trim());
      if (u.protocol === 'https:') return u.toString();
    } catch {
      // fall through
    }
  }
  return `${origin}/og-default.png`;
}

function buildMetaDescription(ev: RadarEvent): string {
  const parts: string[] = [ev.platform, ev.mode];
  if (ev.city && ev.city !== 'Not listed') parts.push(ev.city);
  else if (ev.location && ev.location !== 'Not listed' && ev.location !== ev.mode) {
    parts.push(ev.location);
  }
  if (ev.prizePool) parts.push(`Prize: ${ev.prizePool}`);
  if (ev.deadlineLabel && ev.deadlineLabel !== 'Not listed') {
    parts.push(`Deadline: ${ev.deadlineLabel}`);
  }
  return `${parts.join(' • ')} — Open on HackRadar by HackLab.`;
}

function replaceMeta(html: string, attrName: 'property' | 'name', key: string, content: string): string {
  const re = new RegExp(`<meta\\s+${attrName}=["']${key}["'][^>]*>`, 'i');
  const tag = `<meta ${attrName}="${key}" content="${escAttr(content)}" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace('</head>', `  ${tag}\n</head>`);
}

export async function renderEventHtmlWithOg(
  request: Request,
  env: OgEnv,
  rawParam: string
): Promise<Response> {
  const url = new URL(request.url);
  const origin = url.origin;

  if (!env.ASSETS) {
    return new Response('Assets unavailable', { status: 500 });
  }

  // Fetch base SPA shell + live radar snapshot in parallel
  const [indexRes, feedRes] = await Promise.all([
    env.ASSETS.fetch(new URL('/', url)),
    env.ASSETS.fetch(new URL('/data/radar.json', url)).catch(() => null),
  ]);

  let html = await indexRes.text();
  let event: RadarEvent | null = null;

  if (feedRes && feedRes.ok) {
    try {
      const feed = (await feedRes.json()) as RadarFeedResponse;
      event = findEvent(feed.events || [], rawParam);
    } catch {
      event = null;
    }
  }

  if (event) {
    const title = event.prizePool
      ? `${event.title} (${event.prizePool}) | HackRadar`
      : `${event.title} | HackRadar by HackLab`;
    const desc = buildMetaDescription(event);
    const image = safeOgImage(event.bannerUrl, origin);
    const canonical = `${origin}/s/${getSlug(event)}`;

    html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escAttr(title)}</title>`);
    html = replaceMeta(html, 'name', 'description', desc);
    html = replaceMeta(html, 'property', 'og:title', title);
    html = replaceMeta(html, 'property', 'og:description', desc);
    html = replaceMeta(html, 'property', 'og:image', image);
    html = replaceMeta(html, 'property', 'og:url', canonical);
    html = replaceMeta(html, 'property', 'og:site_name', 'HackRadar by HackLab');
    html = replaceMeta(html, 'name', 'twitter:title', title);
    html = replaceMeta(html, 'name', 'twitter:description', desc);
    html = replaceMeta(html, 'name', 'twitter:image', image);
    html = replaceMeta(html, 'name', 'twitter:card', 'summary_large_image');
  }

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=900',
    },
  });
}
