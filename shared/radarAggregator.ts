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

async function fetchJsonWithTimeout<T>(url: string, init?: RequestInit, timeoutMs = 6500): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'User-Agent': 'HackRadar/1.0 (+https://hacklab-5tg.pages.dev)',
        Accept: 'application/json',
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
    'https://devpost.com/api/hackathons?page=1&per_page=18&status[]=open&status[]=upcoming'
  );
  const items = data.hackathons || [];
  return items.map((item) => {
    const loc = item.displayed_location?.location || 'Online';
    const rawThemes = (item.themes || []).map((t) => t.name || '').filter(Boolean);
    const prize = stripHtml(item.prize_amount) || null;
    const title = stripHtml(item.title);
    const org = stripHtml(item.organization_name) || 'Devpost Community';
    const thumb = item.thumbnail_url
      ? item.thumbnail_url.startsWith('//')
        ? `https:${item.thumbnail_url}`
        : item.thumbnail_url
      : null;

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
      deadlineLabel: stripHtml(item.time_left_to_submission) || item.submission_period_dates || 'Open',
      prizePool: prize && prize !== '$0' ? prize : null,
      participantsCount: typeof item.registrations_count === 'number' ? item.registrations_count : null,
      url: item.url,
      thumbnailUrl: thumb,
      description: `${org} hackathon listed on Devpost (${item.submission_period_dates || 'Active'}).`,
    };
  });
}

async function fetchUnstop(): Promise<RadarEvent[]> {
  interface UnstopItem {
    id: number;
    title: string;
    public_url?: string;
    seo_url?: string;
    organisation?: { name?: string };
    start_date?: string;
    end_date?: string;
    regnRequirements?: { end_regn_dt?: string; remain_days?: string };
    prizes?: Array<{ cash?: number; currency?: string }>;
    region?: string;
    filters?: Array<{ name?: string; type?: string }>;
    registerCount?: number;
  }

  const urls = [
    {
      url: 'https://unstop.com/api/public/opportunity/search-result?opportunity=hackathons&per_page=14&page=1&oppstatus=open',
      defaultCategory: 'Hackathon' as EventCategory,
    },
    {
      url: 'https://unstop.com/api/public/opportunity/search-result?opportunity=competitions&per_page=10&page=1&oppstatus=open',
      defaultCategory: 'Competition' as EventCategory,
    },
  ];

  const results: RadarEvent[] = [];

  for (const endpoint of urls) {
    try {
      const payload = await fetchJsonWithTimeout<{ data?: { data?: UnstopItem[] } }>(endpoint.url);
      const list = payload?.data?.data || [];
      for (const item of list) {
        const title = stripHtml(item.title);
        if (!title) continue;
        const org = stripHtml(item.organisation?.name) || 'Unstop Organizer';
        const loc = stripHtml(item.region) || 'India / Online';
        const filterNames = (item.filters || []).map((f) => f.name || '').filter(Boolean);
        const totalCash = (item.prizes || []).reduce((acc, p) => acc + (p.cash || 0), 0);
        const prizePool =
          totalCash > 0 ? `₹${totalCash.toLocaleString('en-IN')}` : null;
        const endIso = item.regnRequirements?.end_regn_dt || item.end_date || null;
        const startIso = item.start_date || null;
        const eventUrl = item.seo_url
          ? item.seo_url.startsWith('http')
            ? item.seo_url
            : `https://unstop.com/${item.seo_url.replace(/^\//, '')}`
          : item.public_url
            ? `https://unstop.com/${item.public_url.replace(/^\//, '')}`
            : 'https://unstop.com/hackathons';

        results.push({
          id: `unstop-${item.id}`,
          title,
          organizer: org,
          platform: 'Unstop',
          category: inferCategory(`${title} ${filterNames.join(' ')}`, endpoint.defaultCategory),
          themes: inferThemes(`${title} ${org}`, filterNames),
          mode: inferMode(loc),
          location: loc,
          indiaFirst: true,
          status: inferStatus(endIso, startIso, 'open'),
          startDate: startIso,
          endDate: endIso,
          deadlineLabel: item.regnRequirements?.remain_days || (endIso ? endIso.slice(0, 10) : 'Open'),
          prizePool,
          participantsCount: typeof item.registerCount === 'number' ? item.registerCount : null,
          url: eventUrl,
          description: `${org} — ${endpoint.defaultCategory.toLowerCase()} on Unstop.`,
        });
      }
    } catch {
      // Continue with remaining endpoints
    }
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
    description?: string;
  }
  const data = await fetchJsonWithTimeout<{ response?: HackerEarthItem[] }>(
    'https://www.hackerearth.com/chrome-extension/events/'
  );
  const list = (data.response || []).slice(0, 16);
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
        participantsCount: null,
        url: item.url,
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
    hackathon_setting?: { site?: string };
  }
  const data = await fetchJsonWithTimeout<{ hits?: { hits?: Array<{ _source?: DevfolioItem }> } }>(
    'https://api.devfolio.co/api/search/hackathons',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'application_open', from: 0, size: 14 }),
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
      return {
        id: `devfolio-${item.uuid || item.slug || idx}`,
        title,
        organizer: 'Devfolio Community',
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
        participantsCount: null,
        url: item.hackathon_setting?.site || `https://${item.slug}.devfolio.co`,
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
    .slice(0, 6);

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
      participantsCount: null,
      url: `https://codeforces.com/contests/${c.id}`,
      description: `${c.type} rated algorithmic programming competition (${Math.round(c.durationSeconds / 60)} mins).`,
    };
  });
}

function getCuratedTechEventsAndFallbacks(): RadarEvent[] {
  return [
    {
      id: 'curated-sih-india',
      title: 'Smart India Hackathon — National Innovation Radar',
      organizer: 'Ministry of Education & AICTE',
      platform: 'Community',
      category: 'Hackathon',
      themes: ['AI & ML', 'Hardware & IoT', 'Cloud & DevOps'],
      mode: 'Hybrid',
      location: 'Pan-India (Nodal Centers)',
      indiaFirst: true,
      status: 'Upcoming',
      startDate: null,
      endDate: null,
      deadlineLabel: 'National Cycle',
      prizePool: '₹1,00,000 / Problem Statement',
      participantsCount: 50000,
      url: 'https://www.sih.gov.in/',
      description: 'India’s flagship nationwide student hackathon solving real ministry and industry problem statements.',
    },
    {
      id: 'curated-ethindia',
      title: 'ETHIndia — Asia’s Largest Ethereum Hackathon',
      organizer: 'Devfolio & ETHGlobal',
      platform: 'Devfolio',
      category: 'Hackathon',
      themes: ['Web3 & Blockchain', 'FinTech', 'Open Source'],
      mode: 'In-Person',
      location: 'Bengaluru, India',
      indiaFirst: true,
      status: 'Upcoming',
      startDate: null,
      endDate: null,
      deadlineLabel: 'Bengaluru',
      prizePool: '$150,000+',
      participantsCount: 2500,
      url: 'https://ethindia.co/',
      description: '36-hour flagship Web3 & Ethereum builder hackathon in Bengaluru.',
    },
    {
      id: 'curated-aws-community-india',
      title: 'AWS Community Day India',
      organizer: 'AWS User Groups India',
      platform: 'Community',
      category: 'Tech Event',
      themes: ['Cloud & DevOps', 'AI & ML', 'Cybersecurity'],
      mode: 'In-Person',
      location: 'Bengaluru / Delhi NCR / Mumbai',
      indiaFirst: true,
      status: 'Upcoming',
      startDate: null,
      endDate: null,
      deadlineLabel: 'Community Summit',
      prizePool: null,
      participantsCount: 1800,
      url: 'https://awscommunityday.in/',
      description: 'Developer-led cloud architecture talks, serverless workshops, and AI infrastructure deep dives.',
    },
    {
      id: 'curated-pycon-india',
      title: 'PyCon India — Python & AI Engineering Conference',
      organizer: 'Python Software Society of India',
      platform: 'Community',
      category: 'Tech Event',
      themes: ['Open Source', 'AI & ML'],
      mode: 'In-Person',
      location: 'Hyderabad / Bengaluru, India',
      indiaFirst: true,
      status: 'Upcoming',
      startDate: null,
      endDate: null,
      deadlineLabel: 'Annual Conf',
      prizePool: null,
      participantsCount: 1500,
      url: 'https://in.pycon.org/',
      description: 'India’s premier conference for Python developers, data scientists, and open-source maintainers.',
    },
    {
      id: 'curated-mlh-season',
      title: 'MLH Global Hack Week — AI & Cloud Edition',
      organizer: 'Major League Hacking',
      platform: 'MLH',
      category: 'Hackathon',
      themes: ['AI & ML', 'Cloud & DevOps', 'Open Source'],
      mode: 'Online',
      location: 'Global (Online)',
      indiaFirst: false,
      status: 'Live',
      startDate: null,
      endDate: null,
      deadlineLabel: 'Weekly Challenges',
      prizePool: 'Swag & Grants',
      participantsCount: 4200,
      url: 'https://ghw.mlh.io/',
      description: 'Week-long festival of workshops, mini-hacks, and live developer challenges.',
    },
    {
      id: 'curated-foss-united',
      title: 'FOSS Hack — India Open Source Hackathon',
      organizer: 'FOSS United',
      platform: 'Community',
      category: 'Hackathon',
      themes: ['Open Source', 'Cloud & DevOps'],
      mode: 'Hybrid',
      location: 'Multiple Cities, India & Online',
      indiaFirst: true,
      status: 'Upcoming',
      startDate: null,
      endDate: null,
      deadlineLabel: 'Open Source',
      prizePool: '₹5,00,000',
      participantsCount: 3000,
      url: 'https://fossunited.org/fosshack',
      description: 'Build and ship open-source software across India with local host chapters.',
    },
    {
      id: 'curated-cloudflare-devday',
      title: 'Cloudflare Connect & Workers Builders Meetup',
      organizer: 'Cloudflare Developer Community',
      platform: 'Community',
      category: 'Tech Event',
      themes: ['Cloud & DevOps', 'AI & ML', 'Cybersecurity'],
      mode: 'Hybrid',
      location: 'Global / Delhi NCR',
      indiaFirst: true,
      status: 'Upcoming',
      startDate: null,
      endDate: null,
      deadlineLabel: 'Developer Meetup',
      prizePool: null,
      participantsCount: 650,
      url: 'https://developers.cloudflare.com/',
      description: 'Edge computing, Workers AI, D1, and zero-trust architecture demos for builders.',
    },
    {
      id: 'curated-icpc-india',
      title: 'ICPC Asia West / India Regionals',
      organizer: 'ICPC Foundation',
      platform: 'Community',
      category: 'Competition',
      themes: ['Competitive Programming'],
      mode: 'Hybrid',
      location: 'Amritapuri / Kanpur / Gwalior, India',
      indiaFirst: true,
      status: 'Upcoming',
      startDate: null,
      endDate: null,
      deadlineLabel: 'Team Contests',
      prizePool: 'World Finals Qualification',
      participantsCount: 6000,
      url: 'https://icpc.global/',
      description: 'The oldest, largest, and most prestigious university algorithmic programming competition.',
    },
  ];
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
    { platform: 'Devpost', fn: fetchDevpost },
    { platform: 'Unstop', fn: fetchUnstop },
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

  // Always include curated India-first + Tech Events & MLH coverage
  const curated = getCuratedTechEventsAndFallbacks();
  sources.push({
    platform: 'Community',
    ok: true,
    count: curated.length,
    latencyMs: 1,
  });
  allEvents.push(...curated);

  // Deduplicate by normalized title
  const seen = new Set<string>();
  const deduped: RadarEvent[] = [];
  for (const ev of allEvents) {
    const key = ev.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 48);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduped.push(ev);
  }

  // Sort: Live / Closing Soon first, then India-first, then title
  const statusRank: Record<EventStatus, number> = {
    'Closing Soon': 0,
    Live: 1,
    Upcoming: 2,
  };

  deduped.sort((a, b) => {
    const sDiff = statusRank[a.status] - statusRank[b.status];
    if (sDiff !== 0) return sDiff;
    if (a.indiaFirst !== b.indiaFirst) return a.indiaFirst ? -1 : 1;
    return a.title.localeCompare(b.title);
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
