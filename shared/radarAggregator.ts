import type {
  EventCategory,
  EventMode,
  EventPlatform,
  EventStatus,
  PlatformHealth,
  RadarEvent,
  RadarFeedResponse,
} from '../src/types/radar.ts';

export const RADAR_TTL_SECONDS = 3600; // 1 hour auto-refresh cadence

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const INDIA_KEYWORDS = [
  'india',
  'bengaluru',
  'bangalore',
  'delhi',
  'ncr',
  'mumbai',
  'hyderabad',
  'pune',
  'chennai',
  'kolkata',
  'noida',
  'gurugram',
  'gurgaon',
  'jaipur',
  'chandigarh',
  'panipat',
  'iit',
  'nit',
  'iiit',
  'bits',
  'btech',
  'inr',
  '₹',
  'sih',
];

function stripHtml(input: string | null | undefined): string {
  if (!input) return '';
  return input
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  return null;
}

function cleanPrize(raw: string | null | undefined): string | null {
  const clean = stripHtml(raw);
  if (!clean) return null;
  if (/^[\$₹€£]?\s*0+(\.0+)?$/i.test(clean)) return null;
  return clean;
}

function detectIndiaFirst(text: string, platform: EventPlatform): boolean {
  if (platform === 'Unstop' || platform === 'Devfolio') return true;
  const lower = text.toLowerCase();
  return INDIA_KEYWORDS.some((kw) => lower.includes(kw));
}

function inferThemes(text: string, extraThemes: string[] = []): string[] {
  const combined = `${text} ${extraThemes.join(' ')}`.toLowerCase();
  const themes = new Set<string>();

  if (/\b(ai|ml|llm|genai|machine learning|deep learning|agent|rag|neural)\b/.test(combined)) {
    themes.add('AI & ML');
  }
  if (/\b(web3|blockchain|crypto|solidity|eth|solana|defi|nft|onchain)\b/.test(combined)) {
    themes.add('Web3 & Blockchain');
  }
  if (/\b(fintech|finance|payments|upi|banking|defi|trading)\b/.test(combined)) {
    themes.add('FinTech');
  }
  if (/\b(cyber|security|ctf|infosec|privacy|zero trust)\b/.test(combined)) {
    themes.add('Cybersecurity');
  }
  if (/\b(cloud|devops|kubernetes|docker|aws|gcp|azure|cloudflare|serverless)\b/.test(combined)) {
    themes.add('Cloud & DevOps');
  }
  if (/\b(open source|oss|foss|linux|git|gsoc)\b/.test(combined)) {
    themes.add('Open Source');
  }
  if (/\b(iot|hardware|robotics|embedded|fpga|arduino|drone)\b/.test(combined)) {
    themes.add('Hardware & IoT');
  }
  if (/\b(dsa|competitive|icpc|codeforces|algorithm|cp|coding contest)\b/.test(combined)) {
    themes.add('Competitive Programming');
  }
  if (/\b(ui|ux|design|figma|product|case study|ideathon)\b/.test(combined)) {
    themes.add('Design & Product');
  }

  for (const t of extraThemes) {
    const clean = t.trim();
    if (clean && themes.size < 4 && clean.length <= 24) {
      themes.add(clean);
    }
  }

  if (themes.size === 0) {
    themes.add('General Tech');
  }

  return Array.from(themes).slice(0, 4);
}

function inferCategory(text: string, defaultCategory: EventCategory): EventCategory {
  const lower = text.toLowerCase();
  if (/\b(summit|conference|meetup|workshop|devfest|symposium|expo|conclave|techfest)\b/.test(lower)) {
    return 'Tech Event';
  }
  if (/\b(olympiad|case study|quiz|coding contest|competitive|challenge|codeforces|ctf)\b/.test(lower)) {
    return 'Competition';
  }
  if (/\b(hackathon|hackfest|buildathon|ideathon|makeathon|hack)\b/.test(lower)) {
    return 'Hackathon';
  }
  return defaultCategory;
}

function inferMode(locationText: string): EventMode {
  const lower = locationText.toLowerCase();
  if (lower.includes('hybrid')) return 'Hybrid';
  if (
    lower.includes('online') ||
    lower.includes('virtual') ||
    lower.includes('remote') ||
    lower.includes('global') ||
    lower.trim() === ''
  ) {
    return 'Online';
  }
  return 'In-Person';
}

function inferStatus(endIso: string | null, startIso: string | null, rawState?: string): EventStatus {
  const now = Date.now();
  if (rawState) {
    const s = rawState.toLowerCase();
    if (s === 'open' || s === 'live' || s === 'ongoing') {
      if (endIso) {
        const diffDays = (new Date(endIso).getTime() - now) / (1000 * 60 * 60 * 24);
        if (!Number.isNaN(diffDays) && diffDays >= 0 && diffDays <= 5) {
          return 'Closing Soon';
        }
      }
      return 'Live';
    }
  }

  if (endIso) {
    const endMs = new Date(endIso).getTime();
    if (!Number.isNaN(endMs)) {
      const diffDays = (endMs - now) / (1000 * 60 * 60 * 24);
      if (diffDays >= 0 && diffDays <= 4) return 'Closing Soon';
    }
  }

  if (startIso) {
    const startMs = new Date(startIso).getTime();
    if (!Number.isNaN(startMs) && startMs <= now) {
      return 'Live';
    }
  }

  return 'Upcoming';
}

async function fetchJsonWithTimeout<T>(url: string, init?: RequestInit, timeoutMs = 7500): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'application/json, text/plain, */*',
        'Accept-Language': 'en-US,en;q=0.9',
        ...init?.headers,
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchDevpost(): Promise<RadarEvent[]> {
  interface DevpostItem {
    id: number;
    title: string;
    url: string;
    thumbnail_url?: string;
    organization_name?: string;
    time_left_to_submission?: string;
    submission_period_dates?: string;
    displayed_location?: { location?: string };
    open_state?: string;
    prize_amount?: string;
    themes?: Array<{ name?: string }>;
    registrations_count?: number;
  }
  const data = await fetchJsonWithTimeout<{ hackathons?: DevpostItem[] }>(
    'https://devpost.com/api/hackathons?page=1&per_page=24&status[]=open&status[]=upcoming'
  );
  const items = data.hackathons || [];
  return items.map((item) => {
    const loc = item.displayed_location?.location || 'Online';
    const rawThemes = (item.themes || []).map((t) => t.name || '').filter(Boolean);
    const prize = cleanPrize(item.prize_amount);
    const title = stripHtml(item.title);
    const org = stripHtml(item.organization_name) || 'Devpost Community';
    const deadline = stripHtml(item.time_left_to_submission) || item.submission_period_dates || 'Open';

    return {
      id: `devpost-${item.id}`,
      title,
      organizer: org,
      platform: 'Devpost',
      category: inferCategory(`${title} ${rawThemes.join(' ')}`, 'Hackathon'),
      themes: inferThemes(`${title} ${org}`, rawThemes),
      mode: inferMode(loc),
      location: loc,
      indiaFirst: detectIndiaFirst(`${title} ${loc} ${prize || ''}`, 'Devpost'),
      status: item.open_state === 'open' ? 'Live' : 'Upcoming',
      startDate: null,
      endDate: null,
      deadlineLabel: deadline,
      prizePool: prize,
      cashVerified: Boolean(prize),
      deadlineVerified: Boolean(deadline && deadline !== 'Open'),
      registrationFee: 'Free',
      participantsCount: typeof item.registrations_count === 'number' ? item.registrations_count : null,
      url: item.url,
      thumbnailUrl: normalizeImageUrl(item.thumbnail_url),
      description: `${org} — ${item.submission_period_dates || 'Active on Devpost'}.`,
    };
  });
}

async function fetchUnstop(): Promise<RadarEvent[]> {
  interface UnstopItem {
    id: number;
    title: string;
    public_url?: string;
    seo_url?: string;
    logoUrl2?: string;
    organisation?: { name?: string; logoUrl?: string; logoUrl2?: string };
    start_date?: string;
    end_date?: string;
    regnRequirements?: {
      end_regn_dt?: string;
      remain_days?: string;
      regn_fee?: number | string | null;
      is_paid?: boolean;
    };
    prizes?: Array<{ cash?: number; currency?: string }>;
    region?: string;
    city?: string;
    state?: string;
    filters?: Array<{ name?: string; type?: string }>;
    registerCount?: number;
  }

  const endpoints = [
    {
      url: 'https://unstop.com/api/public/opportunity/search-result?opportunity=hackathons&per_page=25&page=1&oppstatus=open',
      defaultCategory: 'Hackathon' as EventCategory,
    },
    {
      url: 'https://unstop.com/api/public/opportunity/search-result?opportunity=hackathons&per_page=25&page=2&oppstatus=open',
      defaultCategory: 'Hackathon' as EventCategory,
    },
    {
      url: 'https://unstop.com/api/public/opportunity/search-result?opportunity=competitions&per_page=20&page=1&oppstatus=open',
      defaultCategory: 'Competition' as EventCategory,
    },
  ];

  const results: RadarEvent[] = [];
  let lastError: unknown = null;
  let anySucceeded = false;

  for (const endpoint of endpoints) {
    try {
      const payload = await fetchJsonWithTimeout<{ data?: { data?: UnstopItem[] } }>(
        endpoint.url,
        {
          headers: {
            Referer: 'https://unstop.com/hackathons',
            Origin: 'https://unstop.com',
          },
        }
      );
      anySucceeded = true;
      const list = payload?.data?.data || [];
      for (const item of list) {
        const title = stripHtml(item.title);
        if (!title) continue;
        const org = stripHtml(item.organisation?.name) || 'Unstop Organizer';
        const locParts = [item.city, item.state].filter(Boolean).join(', ');
        const loc = locParts || (item.region === 'offline' ? 'India (In-Person)' : 'Online');
        const filterNames = (item.filters || []).map((f) => f.name || '').filter(Boolean);
        const eligibility = (item.filters || [])
          .filter((f) => f.type === 'eligible' && f.name)
          .map((f) => f.name as string);
        const totalCash = (item.prizes || []).reduce((acc, p) => acc + (p.cash || 0), 0);
        const prizePool =
          totalCash > 0 ? `₹${totalCash.toLocaleString('en-IN')}` : null;
        const endIso = item.regnRequirements?.end_regn_dt || item.end_date || null;
        const startIso = item.start_date || null;
        const rawFee = item.regnRequirements?.regn_fee;
        const registrationFee =
          item.regnRequirements?.is_paid && rawFee
            ? `₹${rawFee}`
            : 'Free';
        const eventUrl = item.seo_url
          ? item.seo_url.startsWith('http')
            ? item.seo_url
            : `https://unstop.com/${item.seo_url.replace(/^\//, '')}`
          : item.public_url
            ? `https://unstop.com/${item.public_url.replace(/^\//, '')}`
            : 'https://unstop.com/hackathons';

        const logo = normalizeImageUrl(
          item.logoUrl2 || item.organisation?.logoUrl2 || item.organisation?.logoUrl
        );

        results.push({
          id: `unstop-${item.id}`,
          title,
          organizer: org,
          platform: 'Unstop',
          category: inferCategory(`${title} ${filterNames.join(' ')}`, endpoint.defaultCategory),
          themes: inferThemes(`${title} ${org}`, filterNames),
          eligibility,
          mode: item.region === 'offline' ? 'In-Person' : inferMode(loc),
          location: loc,
          indiaFirst: true,
          status: inferStatus(endIso, startIso, 'open'),
          startDate: startIso,
          endDate: endIso,
          deadlineLabel: item.regnRequirements?.remain_days || (endIso ? endIso.slice(0, 10) : 'Open'),
          prizePool,
          cashVerified: Boolean(prizePool),
          deadlineVerified: Boolean(endIso),
          registrationFee,
          participantsCount: typeof item.registerCount === 'number' ? item.registerCount : null,
          url: eventUrl,
          thumbnailUrl: logo,
          description: `${org} — ${endpoint.defaultCategory.toLowerCase()} on Unstop.`,
        });
      }
    } catch (err) {
      lastError = err;
    }
  }

  if (!anySucceeded && lastError) {
    throw lastError;
  }

  return results;
}

async function fetchHackerEarth(): Promise<RadarEvent[]> {
  interface HackerEarthItem {
    title: string;
    url: string;
    status?: string;
    start_tz?: string;
    end_tz?: string;
    challenge_type?: string;
    cover_image?: string;
    description?: string;
  }
  const data = await fetchJsonWithTimeout<{ response?: HackerEarthItem[] }>(
    'https://www.hackerearth.com/chrome-extension/events/'
  );
  const list = (data.response || []).slice(0, 20);
  return list
    .filter((item) => item.title && item.url)
    .map((item, idx) => {
      const title = stripHtml(item.title);
      const challengeType = (item.challenge_type || '').toLowerCase();
      const category: EventCategory = challengeType.includes('hack')
        ? 'Hackathon'
        : 'Competition';
      const status: EventStatus =
        item.status?.toUpperCase() === 'ONGOING' ? 'Live' : 'Upcoming';
      return {
        id: `hackerearth-${idx}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}`,
        title,
        organizer: 'HackerEarth',
        platform: 'HackerEarth',
        category,
        themes: inferThemes(`${title} ${item.challenge_type || ''}`),
        mode: 'Online',
        location: 'Online',
        indiaFirst: detectIndiaFirst(title, 'HackerEarth'),
        status,
        startDate: item.start_tz || null,
        endDate: item.end_tz || null,
        deadlineLabel: item.end_tz ? item.end_tz.slice(0, 10) : status,
        prizePool: null,
        deadlineVerified: Boolean(item.end_tz),
        registrationFee: 'Free',
        participantsCount: null,
        url: item.url,
        thumbnailUrl: normalizeImageUrl(item.cover_image),
        description: stripHtml(item.description) || `${item.challenge_type || 'Coding challenge'} hosted on HackerEarth.`,
      };
    });
}

async function fetchDevfolio(): Promise<RadarEvent[]> {
  interface DevfolioItem {
    uuid?: string;
    slug?: string;
    name?: string;
    tagline?: string;
    starts_at?: string;
    ends_at?: string;
    is_online?: boolean;
    city?: string;
    country?: string;
    cover_img?: string;
    participants_count?: number;
    hackathon_setting?: { site?: string; logo?: string; favicon?: string };
  }
  const data = await fetchJsonWithTimeout<{ hits?: { hits?: Array<{ _source?: DevfolioItem }> } }>(
    'https://api.devfolio.co/api/search/hackathons',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'application_open', from: 0, size: 24 }),
    }
  );
  const hits = data?.hits?.hits || [];
  return hits
    .map((h) => h._source)
    .filter((s): s is DevfolioItem => Boolean(s?.name))
    .map((item, idx) => {
      const title = stripHtml(item.name);
      const loc = item.is_online
        ? 'Online'
        : [item.city, item.country].filter(Boolean).join(', ') || 'India';
      const logo = normalizeImageUrl(
        item.hackathon_setting?.logo || item.hackathon_setting?.favicon || item.cover_img
      );
      return {
        id: `devfolio-${item.uuid || item.slug || idx}`,
        title,
        organizer: 'Devfolio',
        platform: 'Devfolio',
        category: inferCategory(`${title} ${item.tagline || ''}`, 'Hackathon'),
        themes: inferThemes(`${title} ${item.tagline || ''}`),
        mode: item.is_online ? 'Online' : 'In-Person',
        location: loc,
        indiaFirst: true,
        status: inferStatus(item.ends_at || null, item.starts_at || null, 'open'),
        startDate: item.starts_at || null,
        endDate: item.ends_at || null,
        deadlineLabel: item.ends_at ? item.ends_at.slice(0, 10) : 'Applications Open',
        prizePool: null,
        deadlineVerified: Boolean(item.ends_at),
        registrationFee: 'Free',
        participantsCount: typeof item.participants_count === 'number' ? item.participants_count : null,
        url: item.hackathon_setting?.site || `https://${item.slug}.devfolio.co`,
        thumbnailUrl: logo,
        description: stripHtml(item.tagline) || 'Hackathon accepting applications on Devfolio.',
      };
    });
}

async function fetchCodeforces(): Promise<RadarEvent[]> {
  interface CFContest {
    id: number;
    name: string;
    type: string;
    phase: string;
    durationSeconds: number;
    startTimeSeconds?: number;
  }
  const data = await fetchJsonWithTimeout<{ status?: string; result?: CFContest[] }>(
    'https://codeforces.com/api/contest.list?gym=false'
  );
  if (data.status !== 'OK' || !data.result) return [];
  const upcoming = data.result
    .filter((c) => c.phase === 'BEFORE')
    .sort((a, b) => (a.startTimeSeconds || 0) - (b.startTimeSeconds || 0))
    .slice(0, 8);

  return upcoming.map((c) => {
    const startIso = c.startTimeSeconds ? new Date(c.startTimeSeconds * 1000).toISOString() : null;
    return {
      id: `codeforces-${c.id}`,
      title: c.name,
      organizer: 'Codeforces',
      platform: 'Codeforces',
      category: 'Competition',
      themes: ['Competitive Programming'],
      mode: 'Online',
      location: 'Online (Global)',
      indiaFirst: false,
      status: 'Upcoming',
      startDate: startIso,
      endDate: null,
      deadlineLabel: startIso ? startIso.slice(0, 10) : 'Upcoming',
      prizePool: 'Rated Contest',
      deadlineVerified: Boolean(startIso),
      registrationFee: 'Free',
      participantsCount: null,
      url: `https://codeforces.com/contests/${c.id}`,
      thumbnailUrl: 'https://codeforces.org/s/0/favicon-96x96.png',
      description: `${c.type} rated algorithmic programming competition (${Math.round(c.durationSeconds / 60)} mins).`,
    };
  });
}

let cachedResponse: RadarFeedResponse | null = null;
let cachedAtMs = 0;

export async function getAggregatedRadarFeed(forceRefresh = false): Promise<RadarFeedResponse> {
  const now = Date.now();
  if (!forceRefresh && cachedResponse && now - cachedAtMs < RADAR_TTL_SECONDS * 1000) {
    return {
      ...cachedResponse,
      cached: true,
    };
  }

  const sources: PlatformHealth[] = [];
  const allEvents: RadarEvent[] = [];

  const fetchers: Array<{ platform: EventPlatform; fn: () => Promise<RadarEvent[]> }> = [
    { platform: 'Unstop', fn: fetchUnstop },
    { platform: 'Devpost', fn: fetchDevpost },
    { platform: 'Devfolio', fn: fetchDevfolio },
    { platform: 'HackerEarth', fn: fetchHackerEarth },
    { platform: 'Codeforces', fn: fetchCodeforces },
  ];

  const settled = await Promise.all(
    fetchers.map(async ({ platform, fn }) => {
      const start = Date.now();
      try {
        const items = await fn();
        return {
          platform,
          ok: true,
          items,
          latencyMs: Date.now() - start,
        };
      } catch (err) {
        return {
          platform,
          ok: false,
          items: [] as RadarEvent[],
          latencyMs: Date.now() - start,
          error: err instanceof Error ? err.message : 'Fetch failed',
        };
      }
    })
  );

  for (const res of settled) {
    sources.push({
      platform: res.platform,
      ok: res.ok,
      count: res.items.length,
      latencyMs: res.latencyMs,
      error: res.error,
    });
    allEvents.push(...res.items);
  }

  // Deduplicate by normalized title
  const seen = new Set<string>();
  const deduped: RadarEvent[] = [];
  for (const ev of allEvents) {
    const key = ev.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 48);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduped.push(ev);
  }

  // Sort: Closing Soon / Live first, then India-first, then participants
  const statusRank: Record<EventStatus, number> = {
    'Closing Soon': 0,
    Live: 1,
    Upcoming: 2,
  };

  deduped.sort((a, b) => {
    const sDiff = statusRank[a.status] - statusRank[b.status];
    if (sDiff !== 0) return sDiff;
    if (a.indiaFirst !== b.indiaFirst) return a.indiaFirst ? -1 : 1;
    return (b.participantsCount || 0) - (a.participantsCount || 0);
  });

  const refreshedAt = new Date(now).toISOString();
  const nextRefreshAt = new Date(now + RADAR_TTL_SECONDS * 1000).toISOString();

  const response: RadarFeedResponse = {
    events: deduped,
    refreshedAt,
    nextRefreshAt,
    ttlSeconds: RADAR_TTL_SECONDS,
    sources,
    cached: false,
  };

  cachedResponse = response;
  cachedAtMs = now;
  return response;
}
