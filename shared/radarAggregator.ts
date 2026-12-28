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
const NOT_LISTED = 'Not listed';

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const INR_RATES: Record<string, number> = {
  INR: 1,
  USD: 85,
  EUR: 92,
  GBP: 107,
  CAD: 62,
  AUD: 55,
  SGD: 63,
};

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
  'nagpur',
  'bhopal',
  'indore',
  'ahmedabad',
  'lucknow',
  'kochi',
  'panipat',
  'iit',
  'nit',
  'iiit',
  'bits',
  'vit',
  'srm',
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
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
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

function parsePrizeString(raw: string | null | undefined): {
  label: string | null;
  amount: number | null;
  currency: string | null;
  inr: number | null;
} {
  const clean = stripHtml(raw);
  if (!clean || clean.length > 80) return { label: null, amount: null, currency: null, inr: null };

  let currency: string | null = null;
  if (clean.includes('₹') || /\bINR\b/i.test(clean) || /\bRs\.?\s*\d/i.test(clean)) currency = 'INR';
  else if (clean.includes('€') || /\bEUR\b/i.test(clean)) currency = 'EUR';
  else if (clean.includes('£') || /\bGBP\b/i.test(clean)) currency = 'GBP';
  else if (/\bCAD\b/i.test(clean) || /CA\$/i.test(clean)) currency = 'CAD';
  else if (/\bAUD\b/i.test(clean) || /A\$/i.test(clean)) currency = 'AUD';
  else if (/\bSGD\b/i.test(clean) || /S\$/i.test(clean)) currency = 'SGD';
  else if (clean.includes('$') || /\bUSD\b/i.test(clean)) currency = 'USD';

  // Require an explicit currency marker so text like "1st Place" is never parsed as ₹1
  if (!currency) return { label: null, amount: null, currency: null, inr: null };

  const numMatch = clean.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  const amount = numMatch ? Number.parseFloat(numMatch[1]) : null;
  if (amount === null || amount <= 0) {
    return { label: null, amount: null, currency: null, inr: null };
  }

  const rate = INR_RATES[currency] ?? null;
  const inr = rate ? Math.round(amount * rate) : null;

  return { label: clean, amount, currency, inr };
}

function formatTeamSize(min?: number | null, max?: number | null): string {
  const hasMin = typeof min === 'number' && min > 0;
  const hasMax = typeof max === 'number' && max > 0;
  if (hasMin && hasMax) {
    return min === max ? `${min}` : `${min}-${max}`;
  }
  if (hasMax) return `Up to ${max}`;
  if (hasMin) return `${min}+`;
  return NOT_LISTED;
}

function detectIndiaFirst(text: string, country: string | null, platform: EventPlatform): boolean {
  if (country && country.toLowerCase().includes('india')) return true;
  if (platform === 'Unstop') return true;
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
  if (/\b(health|medtech|biotech|healthcare)\b/.test(combined)) {
    themes.add('HealthTech');
  }
  if (/\b(climate|sustainability|green|energy|agritech)\b/.test(combined)) {
    themes.add('Climate & Social');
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
  if (/\b(olympiad|case study|quiz|coding contest|competitive|codeforces|ctf)\b/.test(lower)) {
    return 'Competition';
  }
  if (/\b(hackathon|hackfest|buildathon|ideathon|makeathon)\b/.test(lower)) {
    return 'Hackathon';
  }
  return defaultCategory;
}

function inferMode(locationText: string): EventMode {
  const lower = locationText.toLowerCase();
  if (lower.includes('hybrid')) return 'Hybrid';
  if (lower.includes('online') || lower.includes('virtual') || lower.includes('remote')) {
    return 'Online';
  }
  if (lower.trim() && lower.trim() !== NOT_LISTED.toLowerCase()) {
    return 'In-Person';
  }
  return 'Not listed';
}

function inferStatus(endIso: string | null, startIso: string | null, rawState?: string): EventStatus {
  const now = Date.now();
  if (rawState) {
    const s = rawState.toLowerCase();
    if (s === 'open' || s === 'live' || s === 'ongoing' || s === 'coding') {
      if (endIso) {
        const diffDays = (new Date(endIso).getTime() - now) / 86400000;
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
      const diffDays = (endMs - now) / 86400000;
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

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJsonWithTimeout<T>(url: string, init?: RequestInit, timeoutMs = 10000): Promise<T> {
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

  const perPage = 40;
  const maxPages = 6; // Covers up to 240 live/upcoming Devpost hackathons
  const allItems: DevpostItem[] = [];

  for (let page = 1; page <= maxPages; page++) {
    const data = await fetchJsonWithTimeout<{
      hackathons?: DevpostItem[];
      meta?: { total_count?: number; per_page?: number };
    }>(
      `https://devpost.com/api/hackathons?page=${page}&per_page=${perPage}&status[]=open&status[]=upcoming`
    );
    const items = data.hackathons || [];
    if (items.length === 0) break;
    allItems.push(...items);

    const total = data.meta?.total_count ?? 0;
    if (total > 0 && allItems.length >= total) break;
    if (items.length < perPage) break;
    await sleep(150);
  }

  return allItems.map((item) => {
    const rawLoc = stripHtml(item.displayed_location?.location);
    const loc = rawLoc || NOT_LISTED;
    const isOnline = rawLoc.toLowerCase().includes('online') || rawLoc.toLowerCase().includes('virtual');
    const city = !isOnline && rawLoc ? rawLoc.split(',')[0]?.trim() || null : null;
    const country = !isOnline && rawLoc && rawLoc.includes(',')
      ? rawLoc.split(',').slice(-1)[0]?.trim() || null
      : null;

    const rawThemes = (item.themes || []).map((t) => t.name || '').filter(Boolean);
    const prize = parsePrizeString(item.prize_amount);
    const title = stripHtml(item.title);
    const org = stripHtml(item.organization_name) || NOT_LISTED;
    const deadline = stripHtml(item.time_left_to_submission) || stripHtml(item.submission_period_dates) || NOT_LISTED;

    return {
      id: `devpost-${item.id}`,
      title,
      organizer: org,
      platform: 'Devpost',
      category: inferCategory(`${title} ${rawThemes.join(' ')}`, 'Hackathon'),
      themes: inferThemes(`${title} ${org}`, rawThemes),
      mode: inferMode(rawLoc),
      location: loc,
      city,
      country,
      indiaFirst: detectIndiaFirst(`${title} ${rawLoc} ${prize.label || ''}`, country, 'Devpost'),
      status: item.open_state === 'open' ? 'Live' : 'Upcoming',
      startDate: null,
      endDate: null,
      deadlineLabel: deadline,
      prizePool: prize.label,
      prizeAmount: prize.amount,
      prizeCurrency: prize.currency,
      prizePoolInr: prize.inr,
      cashVerified: Boolean(prize.amount && prize.amount > 0),
      deadlineVerified: deadline !== NOT_LISTED,
      registrationFee: NOT_LISTED,
      teamSize: NOT_LISTED,
      participantsCount: typeof item.registrations_count === 'number' ? item.registrations_count : null,
      url: item.url,
      thumbnailUrl: normalizeImageUrl(item.thumbnail_url),
      bannerUrl: null,
      description: `${org} — ${item.submission_period_dates || 'Active on Devpost'}.`,
    };
  });
}

async function fetchUnstop(): Promise<RadarEvent[]> {
  interface UnstopPrize {
    cash?: number | null;
    currency?: string | null;
    currencyCode?: string | null;
    prize_type?: string | null;
  }
  interface UnstopItem {
    id: number;
    title: string;
    public_url?: string;
    seo_url?: string;
    logoUrl2?: string;
    thumb?: string | null;
    organisation?: { name?: string; logoUrl?: string; logoUrl2?: string };
    start_date?: string;
    end_date?: string;
    isPaid?: boolean;
    payment_services?: Array<{ amount?: number | null; required?: number }>;
    regnRequirements?: {
      start_regn_dt?: string;
      end_regn_dt?: string;
      remain_days?: string;
      min_team_size?: number | null;
      max_team_size?: number | null;
      regn_fee?: number | string | null;
      is_paid?: boolean;
    };
    prizes?: UnstopPrize[];
    region?: string;
    address_with_country_logo?: {
      city?: string | null;
      state?: string | null;
      country?: { name?: string | null } | null;
    } | null;
    filters?: Array<{ name?: string; type?: string }>;
    registerCount?: number;
  }

  const categories: Array<{
    slug: string;
    defaultCategory: EventCategory;
    maxPages: number;
    perPage: number;
  }> = [
    { slug: 'hackathons', defaultCategory: 'Hackathon', maxPages: 4, perPage: 100 }, // All ~273+ open hackathons
    { slug: 'competitions', defaultCategory: 'Competition', maxPages: 4, perPage: 100 }, // Top 400 open competitions
    { slug: 'conferences', defaultCategory: 'Tech Event', maxPages: 2, perPage: 50 }, // All ~28+ open conferences
  ];

  const results: RadarEvent[] = [];
  let lastError: unknown = null;
  let anySucceeded = false;

  for (const cat of categories) {
    for (let page = 1; page <= cat.maxPages; page++) {
      const url = `https://unstop.com/api/public/opportunity/search-result?opportunity=${cat.slug}&per_page=${cat.perPage}&page=${page}&oppstatus=open`;
      try {
        const payload = await fetchJsonWithTimeout<{
          data?: { data?: UnstopItem[]; last_page?: number; total?: number };
        }>(url, {
          headers: {
            Referer: `https://unstop.com/${cat.slug}`,
            Origin: 'https://unstop.com',
          },
        });
        anySucceeded = true;

        const list = payload?.data?.data || [];
        if (list.length === 0) break;

        for (const item of list) {
          const title = stripHtml(item.title);
          if (!title) continue;

          const org = stripHtml(item.organisation?.name) || NOT_LISTED;
          const addr = item.address_with_country_logo;
          const city = stripHtml(addr?.city) || null;
          const state = stripHtml(addr?.state) || null;
          const country = stripHtml(addr?.country?.name) || null;

          const isOffline = item.region === 'offline';
          const isOnline = item.region === 'online';
          const locParts = [city, state, country].filter(Boolean).join(', ');
          const loc = locParts || (isOnline ? 'Online' : isOffline ? 'In-Person' : NOT_LISTED);
          const mode: EventMode =
            item.region === 'hybrid'
              ? 'Hybrid'
              : isOffline
                ? 'In-Person'
                : isOnline
                  ? 'Online'
                  : inferMode(loc);

          const filterNames = (item.filters || []).map((f) => f.name || '').filter(Boolean);
          const eligibility = (item.filters || [])
            .filter((f) => f.type === 'eligible' && f.name)
            .map((f) => f.name as string);

          // Sum cash prizes using real currencyCode
          let totalCash = 0;
          let currencyCode = 'INR';
          for (const p of item.prizes || []) {
            if (typeof p.cash === 'number' && p.cash > 0) {
              totalCash += p.cash;
              if (p.currencyCode) currencyCode = p.currencyCode.toUpperCase();
              else if (p.currency && p.currency.toLowerCase().includes('dollar')) currencyCode = 'USD';
            }
          }
          const rate = INR_RATES[currencyCode] ?? 1;
          const prizePoolInr = totalCash > 0 ? Math.round(totalCash * rate) : null;
          const prizeSymbol = currencyCode === 'USD' ? '$' : currencyCode === 'EUR' ? '€' : '₹';
          const prizePool =
            totalCash > 0
              ? `${prizeSymbol}${totalCash.toLocaleString(currencyCode === 'INR' ? 'en-IN' : 'en-US')}`
              : null;

          const endIso = item.regnRequirements?.end_regn_dt || item.end_date || null;
          const startIso = item.regnRequirements?.start_regn_dt || item.start_date || null;

          const feeAmount = item.payment_services?.[0]?.amount ?? item.regnRequirements?.regn_fee;
          const registrationFee =
            item.isPaid && feeAmount
              ? `₹${feeAmount}`
              : item.isPaid === false
                ? 'Free'
                : NOT_LISTED;

          const teamSize = formatTeamSize(
            item.regnRequirements?.min_team_size,
            item.regnRequirements?.max_team_size
          );

          const eventUrl = item.seo_url
            ? item.seo_url.startsWith('http')
              ? item.seo_url
              : `https://unstop.com/${item.seo_url.replace(/^\//, '')}`
            : item.public_url
              ? `https://unstop.com/${item.public_url.replace(/^\//, '')}`
              : `https://unstop.com/${cat.slug}`;

          const logo = normalizeImageUrl(
            item.logoUrl2 || item.organisation?.logoUrl2 || item.organisation?.logoUrl
          );
          const banner = normalizeImageUrl(item.thumb);

          results.push({
            id: `unstop-${item.id}`,
            title,
            organizer: org,
            platform: 'Unstop',
            category: inferCategory(`${title} ${filterNames.join(' ')}`, cat.defaultCategory),
            themes: inferThemes(`${title} ${org}`, filterNames),
            eligibility,
            mode,
            location: loc,
            city,
            country,
            indiaFirst: detectIndiaFirst(`${title} ${loc}`, country, 'Unstop'),
            status: inferStatus(endIso, startIso, 'open'),
            startDate: startIso,
            endDate: endIso,
            deadlineLabel: item.regnRequirements?.remain_days || (endIso ? endIso.slice(0, 10) : NOT_LISTED),
            prizePool,
            prizeAmount: totalCash > 0 ? totalCash : null,
            prizeCurrency: totalCash > 0 ? currencyCode : null,
            prizePoolInr,
            cashVerified: totalCash > 0,
            deadlineVerified: Boolean(endIso),
            registrationFee,
            teamSize,
            participantsCount: typeof item.registerCount === 'number' ? item.registerCount : null,
            url: eventUrl,
            thumbnailUrl: logo,
            bannerUrl: banner,
            description: `${org} — ${cat.defaultCategory.toLowerCase()} on Unstop.`,
          });
        }

        const lastPage = payload?.data?.last_page ?? page;
        if (page >= lastPage) break;
        await sleep(200);
      } catch (err) {
        lastError = err;
        // Stop paging this category on 403/WAF block immediately
        if (err instanceof Error && err.message.includes('403')) {
          if (!anySucceeded) throw err;
          break;
        }
        break;
      }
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
    start_utc_tz?: string;
    end_utc_tz?: string;
    start_tz?: string;
    end_tz?: string;
    challenge_type?: string;
    cover_image?: string;
    thumbnail?: string;
    description?: string;
  }
  const data = await fetchJsonWithTimeout<{ response?: HackerEarthItem[] }>(
    'https://www.hackerearth.com/chrome-extension/events/'
  );
  const list = data.response || [];
  return list
    .filter((item) => item.title && item.url)
    .map((item, idx) => {
      const title = stripHtml(item.title);
      const challengeType = (item.challenge_type || '').toLowerCase();
      const category: EventCategory =
        challengeType.includes('hack') || item.url.includes('/hackathon/')
          ? 'Hackathon'
          : 'Competition';
      const status: EventStatus =
        item.status?.toUpperCase() === 'ONGOING' ? 'Live' : 'Upcoming';
      const startIso = item.start_utc_tz || item.start_tz || null;
      const endIso = item.end_utc_tz || item.end_tz || null;
      const banner = normalizeImageUrl(item.cover_image);
      const logo = normalizeImageUrl(item.thumbnail) || banner;

      return {
        id: `hackerearth-${idx}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}`,
        title,
        organizer: 'HackerEarth',
        platform: 'HackerEarth',
        category,
        themes: inferThemes(`${title} ${item.challenge_type || ''}`),
        mode: 'Online',
        location: 'Online',
        city: null,
        country: null,
        indiaFirst: detectIndiaFirst(title, null, 'HackerEarth'),
        status,
        startDate: startIso,
        endDate: endIso,
        deadlineLabel: endIso ? endIso.slice(0, 10) : NOT_LISTED,
        prizePool: null,
        prizeAmount: null,
        prizeCurrency: null,
        prizePoolInr: null,
        cashVerified: false,
        deadlineVerified: Boolean(endIso),
        registrationFee: NOT_LISTED,
        teamSize: NOT_LISTED,
        participantsCount: null,
        url: item.url,
        thumbnailUrl: logo,
        bannerUrl: banner,
        description: stripHtml(item.description) || `${item.challenge_type || 'Challenge'} hosted on HackerEarth.`,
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
    city?: string | null;
    state?: string | null;
    country?: string | null;
    cover_img?: string;
    participants_count?: number;
    team_min?: number | null;
    team_max?: number | null;
    team_size?: number | null;
    themes?: Array<{ name?: string } | string>;
    prizes?: Array<{ amount?: number; currency?: string }>;
    hackathon_setting?: {
      site?: string;
      logo?: string;
      favicon?: string;
      reg_starts_at?: string;
      reg_ends_at?: string;
    };
  }

  const allSources: DevfolioItem[] = [];
  const types: Array<'application_open' | 'upcoming'> = ['application_open', 'upcoming'];
  const pageSize = 50;

  for (const type of types) {
    let from = 0;
    for (let page = 0; page < 4; page++) {
      const data = await fetchJsonWithTimeout<{
        hits?: {
          total?: { value?: number } | number;
          hits?: Array<{ _source?: DevfolioItem }>;
        };
      }>('https://api.devfolio.co/api/search/hackathons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, from, size: pageSize }),
      });

      const hits = data?.hits?.hits || [];
      if (hits.length === 0) break;

      for (const h of hits) {
        if (h._source?.name) allSources.push(h._source);
      }

      const rawTotal = data?.hits?.total;
      const total = typeof rawTotal === 'number' ? rawTotal : rawTotal?.value ?? 0;
      from += hits.length;
      if (total > 0 && from >= total) break;
      if (hits.length < pageSize) break;
      await sleep(150);
    }
  }

  return allSources.map((item, idx) => {
    const title = stripHtml(item.name);
    const city = stripHtml(item.city) || null;
    const country = stripHtml(item.country) || null;
    const state = stripHtml(item.state) || null;
    const locParts = [city, state, country].filter(Boolean).join(', ');
    const loc = item.is_online ? 'Online' : locParts || NOT_LISTED;

    const rawThemes = (item.themes || [])
      .map((t) => (typeof t === 'string' ? t : t?.name || ''))
      .filter(Boolean);

    const prizeSum = (item.prizes || []).reduce(
      (sum, p) => sum + (typeof p.amount === 'number' && p.amount > 0 ? p.amount : 0),
      0
    );
    const prizeCurrency = item.prizes?.find((p) => p.currency)?.currency?.toUpperCase() || null;
    const prizeRate = prizeCurrency ? INR_RATES[prizeCurrency] ?? 1 : null;
    const prizePoolInr = prizeSum > 0 && prizeRate ? Math.round(prizeSum * prizeRate) : null;
    const prizePool =
      prizeSum > 0
        ? `${prizeCurrency === 'USD' ? '$' : prizeCurrency === 'INR' ? '₹' : ''}${prizeSum.toLocaleString('en-IN')}`
        : null;

    const endIso = item.hackathon_setting?.reg_ends_at || item.ends_at || null;
    const startIso = item.hackathon_setting?.reg_starts_at || item.starts_at || null;
    const teamSize = formatTeamSize(
      item.team_min,
      item.team_max ?? item.team_size ?? null
    );
    const logo = normalizeImageUrl(item.hackathon_setting?.logo || item.hackathon_setting?.favicon);
    const banner = normalizeImageUrl(item.cover_img);

    return {
      id: `devfolio-${item.uuid || item.slug || idx}`,
      title,
      organizer: 'Devfolio',
      platform: 'Devfolio',
      category: inferCategory(`${title} ${item.tagline || ''}`, 'Hackathon'),
      themes: inferThemes(`${title} ${item.tagline || ''}`, rawThemes),
      mode: item.is_online ? 'Online' : locParts ? 'In-Person' : 'Not listed',
      location: loc,
      city,
      country,
      indiaFirst: detectIndiaFirst(`${title} ${loc} ${item.tagline || ''}`, country, 'Devfolio'),
      status: inferStatus(endIso, startIso, 'open'),
      startDate: startIso,
      endDate: endIso,
      deadlineLabel: endIso ? endIso.slice(0, 10) : NOT_LISTED,
      prizePool,
      prizeAmount: prizeSum > 0 ? prizeSum : null,
      prizeCurrency: prizeSum > 0 ? prizeCurrency : null,
      prizePoolInr,
      cashVerified: prizeSum > 0,
      deadlineVerified: Boolean(endIso),
      registrationFee: NOT_LISTED,
      teamSize,
      participantsCount: typeof item.participants_count === 'number' ? item.participants_count : null,
      url: item.hackathon_setting?.site || `https://${item.slug}.devfolio.co`,
      thumbnailUrl: logo || banner,
      bannerUrl: banner,
      description: stripHtml(item.tagline) || 'Hackathon on Devfolio.',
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

  const active = data.result
    .filter((c) => c.phase === 'BEFORE' || c.phase === 'CODING')
    .sort((a, b) => (a.startTimeSeconds || 0) - (b.startTimeSeconds || 0));

  return active.map((c) => {
    const startIso = c.startTimeSeconds ? new Date(c.startTimeSeconds * 1000).toISOString() : null;
    const endIso =
      c.startTimeSeconds && c.durationSeconds
        ? new Date((c.startTimeSeconds + c.durationSeconds) * 1000).toISOString()
        : null;
    return {
      id: `codeforces-${c.id}`,
      title: c.name,
      organizer: 'Codeforces',
      platform: 'Codeforces',
      category: 'Competition',
      themes: ['Competitive Programming'],
      mode: 'Online',
      location: 'Online (Global)',
      city: null,
      country: null,
      indiaFirst: false,
      status: c.phase === 'CODING' ? 'Live' : 'Upcoming',
      startDate: startIso,
      endDate: endIso,
      deadlineLabel: startIso ? startIso.slice(0, 10) : NOT_LISTED,
      prizePool: null,
      prizeAmount: null,
      prizeCurrency: null,
      prizePoolInr: null,
      cashVerified: false,
      deadlineVerified: Boolean(startIso),
      registrationFee: NOT_LISTED,
      teamSize: '1',
      participantsCount: null,
      url: `https://codeforces.com/contests/${c.id}`,
      thumbnailUrl: 'https://codeforces.org/s/0/favicon-96x96.png',
      bannerUrl: null,
      description: `${c.type} rated algorithmic programming competition (${Math.round(c.durationSeconds / 60)} mins).`,
    };
  });
}

async function fetchHack2Skill(): Promise<RadarEvent[]> {
  interface H2SItem {
    _id: string;
    eventUrl?: string;
    customEventUrl?: string;
    title: string;
    thumbnail?: string;
    registrationStart?: string;
    registrationEnd?: string;
    tags?: {
      mode?: { value?: string };
      ticket?: { value?: string };
      teamSize?: { min?: number; max?: number };
      registrations?: { value?: number };
      technology?: { value?: string[] };
      region?: { value?: string[] };
    };
  }
  const payload = await fetchJsonWithTimeout<{
    data?: { flagshipEvents?: H2SItem[]; communityEvents?: H2SItem[] };
  }>('https://vision.hack2skill.com/api/v1/innovator/public/event/list');

  const raw = [
    ...(payload?.data?.flagshipEvents || []),
    ...(payload?.data?.communityEvents || []),
  ];

  const nowMs = Date.now() - 86400000;
  return raw
    .filter((item) => {
      if (!item.title) return false;
      if (!item.registrationEnd) return false;
      const ms = new Date(item.registrationEnd).getTime();
      return !Number.isNaN(ms) && ms >= nowMs;
    })
    .map((item) => {
      const title = stripHtml(item.title);
      const modeRaw = (item.tags?.mode?.value || '').toUpperCase();
      const mode: EventMode =
        modeRaw === 'HYBRID'
          ? 'Hybrid'
          : modeRaw === 'IN_PERSON' || modeRaw === 'OFFLINE'
            ? 'In-Person'
            : modeRaw === 'ONLINE' || modeRaw === 'VIRTUAL'
              ? 'Online'
              : 'Not listed';
      const regions = (item.tags?.region?.value || []).filter(Boolean);
      const loc = regions.length > 0 ? regions.join(', ') : mode === 'Online' ? 'Online' : NOT_LISTED;
      const ticket = (item.tags?.ticket?.value || '').toUpperCase();
      const fee = ticket === 'FREE' ? 'Free' : ticket === 'PAID' ? 'Paid' : NOT_LISTED;
      const teamSize = formatTeamSize(item.tags?.teamSize?.min, item.tags?.teamSize?.max);
      const url = item.customEventUrl?.startsWith('http')
        ? item.customEventUrl
        : item.eventUrl
          ? `https://vision.hack2skill.com/event/${item.eventUrl}`
          : 'https://hack2skill.com/';
      const techs = (item.tags?.technology?.value || []).filter(Boolean);
      const endIso = item.registrationEnd || null;
      const startIso = item.registrationStart || null;
      const thumb = normalizeImageUrl(item.thumbnail);

      return {
        id: `h2s-${item._id}`,
        title,
        organizer: 'Hack2Skill',
        platform: 'Hack2Skill',
        category: inferCategory(`${title} ${techs.join(' ')}`, 'Hackathon'),
        themes: inferThemes(`${title}`, techs),
        mode,
        location: loc,
        city: regions[0] || null,
        country: 'India',
        indiaFirst: true,
        status: inferStatus(endIso, startIso, 'open'),
        startDate: startIso,
        endDate: endIso,
        deadlineLabel: endIso ? endIso.slice(0, 10) : NOT_LISTED,
        prizePool: null,
        prizeAmount: null,
        prizeCurrency: null,
        prizePoolInr: null,
        cashVerified: false,
        deadlineVerified: Boolean(endIso),
        registrationFee: fee,
        teamSize,
        participantsCount:
          typeof item.tags?.registrations?.value === 'number'
            ? item.tags.registrations.value
            : null,
        url,
        thumbnailUrl: thumb,
        bannerUrl: thumb,
        description: `Live hackathon hosted on Hack2Skill (${mode}).`,
      };
    });
}

async function fetchDysoMedias(): Promise<RadarEvent[]> {
  interface DysoPost {
    id: number;
    date?: string;
    link: string;
    title?: { rendered?: string };
    excerpt?: { rendered?: string };
    _embedded?: {
      'wp:featuredmedia'?: Array<{ source_url?: string }>;
    };
  }
  const posts = await fetchJsonWithTimeout<DysoPost[]>(
    'https://dyso.in/wp-json/wp/v2/posts?_embed=1&per_page=25'
  );
  if (!Array.isArray(posts)) return [];

  const out: RadarEvent[] = [];
  for (const p of posts) {
    if (!p.title?.rendered || !p.link) continue;
    const title = stripHtml(p.title?.rendered);
    const excerpt = stripHtml(p.excerpt?.rendered);
    const img = normalizeImageUrl(p._embedded?.['wp:featuredmedia']?.[0]?.source_url);
    const prize = parsePrizeString(excerpt);
    const isEvent = /\b(hackathon|hackfest|buildathon|ideathon|caddathon|challenge|contest|summit|launchpad|bootcamp|expo|workshop|quiz|ctf|competition)\b/i.test(
      `${title} ${excerpt}`
    );
    if (!isEvent) continue;

    out.push({
      id: `dyso-${p.id}`,
      title,
      organizer: 'Dyso Medias',
      platform: 'Dyso Medias',
      category: inferCategory(`${title} ${excerpt}`, 'Hackathon'),
      themes: inferThemes(`${title} ${excerpt}`),
      mode: inferMode(excerpt),
      location: 'India',
      city: null,
      country: 'India',
      indiaFirst: true,
      status: 'Live',
      startDate: p.date || null,
      endDate: null,
      deadlineLabel: NOT_LISTED,
      prizePool: prize.label,
      prizeAmount: prize.amount,
      prizeCurrency: prize.currency,
      prizePoolInr: prize.inr,
      cashVerified: Boolean(prize.amount && prize.amount > 0),
      deadlineVerified: false,
      registrationFee: NOT_LISTED,
      teamSize: NOT_LISTED,
      participantsCount: null,
      url: p.link,
      thumbnailUrl: img,
      bannerUrl: img,
      description: excerpt.slice(0, 260) || 'Featured opportunity on Dyso Medias.',
    });
  }
  return out;
}

async function fetchCodeChef(): Promise<RadarEvent[]> {
  interface CCContest {
    contest_code: string;
    contest_name: string;
    contest_start_date_iso?: string;
    contest_end_date_iso?: string;
    contest_duration?: string;
    distinct_users?: number;
  }
  const data = await fetchJsonWithTimeout<{
    present_contests?: CCContest[];
    future_contests?: CCContest[];
  }>('https://www.codechef.com/api/list/contests/all?sort_by=START&sorting_order=asc&offset=0&mode=all');

  const items = [
    ...(data.present_contests || []).map((c) => ({ c, live: true })),
    ...(data.future_contests || []).map((c) => ({ c, live: false })),
  ];

  return items.map(({ c, live }) => ({
    id: `codechef-${c.contest_code}`,
    title: stripHtml(c.contest_name),
    organizer: 'CodeChef',
    platform: 'CodeChef',
    category: 'Competition',
    themes: ['Competitive Programming'],
    mode: 'Online',
    location: 'Online',
    city: null,
    country: null,
    indiaFirst: true,
    status: live ? 'Live' : 'Upcoming',
    startDate: c.contest_start_date_iso || null,
    endDate: c.contest_end_date_iso || null,
    deadlineLabel: c.contest_start_date_iso ? c.contest_start_date_iso.slice(0, 10) : NOT_LISTED,
    prizePool: null,
    prizeAmount: null,
    prizeCurrency: null,
    prizePoolInr: null,
    cashVerified: false,
    deadlineVerified: Boolean(c.contest_start_date_iso),
    registrationFee: NOT_LISTED,
    teamSize: '1',
    participantsCount:
      typeof c.distinct_users === 'number' && c.distinct_users > 0 ? c.distinct_users : null,
    url: `https://www.codechef.com/${c.contest_code}`,
    thumbnailUrl: 'https://www.codechef.com/favicon.ico',
    bannerUrl: null,
    description: `Rated coding contest on CodeChef (${c.contest_duration || 'timed'} mins).`,
  }));
}

async function fetchLeetCode(): Promise<RadarEvent[]> {
  interface LCContest {
    title: string;
    titleSlug: string;
    startTime: number;
    duration: number;
  }
  const data = await fetchJsonWithTimeout<{ data?: { topTwoContests?: LCContest[] } }>(
    'https://leetcode.com/graphql',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: '{ topTwoContests { title startTime duration titleSlug } }',
      }),
    }
  );
  const contests = data?.data?.topTwoContests || [];
  return contests.map((c) => {
    const startIso = new Date(c.startTime * 1000).toISOString();
    const endIso = new Date((c.startTime + c.duration) * 1000).toISOString();
    return {
      id: `leetcode-${c.titleSlug}`,
      title: c.title,
      organizer: 'LeetCode',
      platform: 'LeetCode',
      category: 'Competition',
      themes: ['Competitive Programming'],
      mode: 'Online',
      location: 'Online (Global)',
      city: null,
      country: null,
      indiaFirst: false,
      status: 'Upcoming',
      startDate: startIso,
      endDate: endIso,
      deadlineLabel: startIso.slice(0, 10),
      prizePool: null,
      prizeAmount: null,
      prizeCurrency: null,
      prizePoolInr: null,
      cashVerified: false,
      deadlineVerified: true,
      registrationFee: NOT_LISTED,
      teamSize: '1',
      participantsCount: null,
      url: `https://leetcode.com/contest/${c.titleSlug}/`,
      thumbnailUrl: 'https://leetcode.com/favicon-96x96.png',
      bannerUrl: null,
      description: `Global rated algorithmic contest on LeetCode (${Math.round(c.duration / 60)} mins).`,
    };
  });
}

async function fetchCTFtime(): Promise<RadarEvent[]> {
  interface CTFEvent {
    id: number;
    title: string;
    url?: string;
    ctftime_url: string;
    start?: string;
    finish?: string;
    logo?: string;
    participants?: number;
    onsite?: boolean;
    location?: string;
    format?: string;
    prizes?: string;
    organizers?: Array<{ name?: string }>;
  }
  const startSec = Math.floor(Date.now() / 1000);
  const list = await fetchJsonWithTimeout<CTFEvent[]>(
    `https://ctftime.org/api/v1/events/?limit=25&start=${startSec}`
  );
  if (!Array.isArray(list)) return [];

  return list.map((c) => {
    const title = stripHtml(c.title);
    const org = stripHtml(c.organizers?.[0]?.name) || 'CTFtime';
    const rawPrize = stripHtml(c.prizes);
    const prizeParsed = rawPrize && rawPrize.toUpperCase() !== 'TBD' ? parsePrizeString(rawPrize) : { label: null, amount: null, currency: null, inr: null };
    const loc = c.onsite ? stripHtml(c.location) || 'In-Person' : 'Online';

    return {
      id: `ctftime-${c.id}`,
      title,
      organizer: org,
      platform: 'CTFtime',
      category: 'Competition',
      themes: ['Cybersecurity'],
      mode: c.onsite ? 'In-Person' : 'Online',
      location: loc,
      city: c.onsite && c.location ? c.location.split(',')[0]?.trim() || null : null,
      country: null,
      indiaFirst: detectIndiaFirst(`${title} ${loc} ${org}`, null, 'CTFtime'),
      status: inferStatus(c.finish || null, c.start || null),
      startDate: c.start || null,
      endDate: c.finish || null,
      deadlineLabel: c.start ? c.start.slice(0, 10) : NOT_LISTED,
      prizePool: prizeParsed.label,
      prizeAmount: prizeParsed.amount,
      prizeCurrency: prizeParsed.currency,
      prizePoolInr: prizeParsed.inr,
      cashVerified: Boolean(prizeParsed.amount && prizeParsed.amount > 0),
      deadlineVerified: Boolean(c.start),
      registrationFee: NOT_LISTED,
      teamSize: NOT_LISTED,
      participantsCount: typeof c.participants === 'number' && c.participants > 0 ? c.participants : null,
      url: c.url || c.ctftime_url,
      thumbnailUrl: normalizeImageUrl(c.logo),
      bannerUrl: null,
      description: `${c.format || 'Jeopardy'} CTF cybersecurity competition tracked on CTFtime.`,
    };
  });
}

let cachedResponse: RadarFeedResponse | null = null;
let cachedAtMs = 0;

export async function getAggregatedRadarFeed(
  forceRefresh = false,
  fallbackSnapshot: RadarFeedResponse | null = null
): Promise<RadarFeedResponse> {
  const now = Date.now();
  if (!forceRefresh && cachedResponse && now - cachedAtMs < RADAR_TTL_SECONDS * 1000) {
    return {
      ...cachedResponse,
      cached: true,
    };
  }

  const baseline = fallbackSnapshot ?? cachedResponse;
  const sources: PlatformHealth[] = [];
  const allEvents: RadarEvent[] = [];

async function fetchMLH(): Promise<RadarEvent[]> {
  const res = await fetch('https://mlh.io/seasons/2027/events', {
    headers: { 'User-Agent': BROWSER_UA, Accept: 'text/html' },
    signal: AbortSignal.timeout(9000),
  });
  if (!res.ok) throw new Error(`MLH HTTP ${res.status}`);
  const html = await res.text();
  const match = html.match(/<script[^>]*data-page="app"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) return [];

  let parsed: { props?: { upcomingEvents?: Array<Record<string, unknown>> } };
  try {
    parsed = JSON.parse(match[1]);
  } catch {
    return [];
  }

  const upcoming = parsed.props?.upcomingEvents;
  if (!Array.isArray(upcoming)) return [];

  const out: RadarEvent[] = [];
  for (const item of upcoming) {
    const name = stripHtml(String(item.name || ''));
    if (!name) continue;
    const startsAt = typeof item.startsAt === 'string' ? item.startsAt : null;
    const endsAt = typeof item.endsAt === 'string' ? item.endsAt : null;
    const venue = (item.venueAddress || {}) as Record<string, unknown>;
    const city = typeof venue.city === 'string' ? venue.city : null;
    const country = typeof venue.country === 'string' ? venue.country : null;
    const location = stripHtml(String(item.location || '')) || [city, country].filter(Boolean).join(', ') || NOT_LISTED;
    const fmt = String(item.formatType || '').toLowerCase();
    const mode: EventMode =
      fmt === 'virtual' || fmt === 'digital'
        ? 'Online'
        : fmt === 'hybrid'
          ? 'Hybrid'
          : fmt === 'physical'
            ? 'In-Person'
            : 'Not listed';
    const rawUrl =
      (typeof item.websiteUrl === 'string' && item.websiteUrl) ||
      (typeof item.url === 'string' ? `https://mlh.io${item.url}` : 'https://mlh.io/seasons/2027/events');
    const customFields = (item.customFields || {}) as { hackathon_focus?: string[] };
    const focus = Array.isArray(customFields.hackathon_focus) ? customFields.hackathon_focus : [];
    const indiaFirst =
      (country || '').toUpperCase() === 'IN' ||
      INDIA_KEYWORDS.some((kw) => `${name} ${location}`.toLowerCase().includes(kw));

    out.push({
      id: `mlh-${String(item.slug || item.id || name)}`,
      title: name,
      organizer: typeof item.organizationName === 'string' && item.organizationName ? item.organizationName : 'MLH Member Event',
      platform: 'MLH',
      category: 'Hackathon',
      themes: focus.length > 0 ? focus.slice(0, 4) : ['MLH Official'],
      mode,
      location,
      city,
      country,
      indiaFirst,
      status: startsAt && new Date(startsAt).getTime() <= Date.now() ? 'Live' : 'Upcoming',
      startDate: startsAt,
      endDate: endsAt,
      deadlineLabel: typeof item.dateRange === 'string' && item.dateRange ? item.dateRange : NOT_LISTED,
      prizePool: null,
      prizeAmount: null,
      prizeCurrency: null,
      prizePoolInr: null,
      cashVerified: false,
      deadlineVerified: Boolean(endsAt || startsAt),
      registrationFee: 'Free',
      teamSize: NOT_LISTED,
      participantsCount: null,
      url: rawUrl,
      thumbnailUrl: normalizeImageUrl(typeof item.logoUrl === 'string' ? item.logoUrl : null),
      bannerUrl: normalizeImageUrl(typeof item.backgroundUrl === 'string' ? item.backgroundUrl : null),
      description: `Official Major League Hacking (MLH) 2027 season hackathon${location !== NOT_LISTED ? ` in ${location}` : ''}.`,
    });
  }
  return out;
}

async function fetchLuma(): Promise<RadarEvent[]> {
  const cities = ['bengaluru', 'mumbai', 'new-delhi', 'hyderabad'];
  const out: RadarEvent[] = [];

  await Promise.all(
    cities.map(async (slug) => {
      try {
        const res = await fetch(`https://lu.ma/${slug}`, {
          headers: { 'User-Agent': BROWSER_UA, Accept: 'text/html' },
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return;
        const html = await res.text();
        const nd = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
        if (!nd) return;
        const data = JSON.parse(nd[1]);
        const entries = data?.props?.pageProps?.initialData?.data?.events;
        if (!Array.isArray(entries)) return;

        for (const entry of entries) {
          const ev = entry?.event;
          if (!ev || !ev.name || !ev.url) continue;
          const title = stripHtml(String(ev.name));
          const lower = title.toLowerCase();
          // Keep relevant builder/tech/founder/hackathon/AI events only
          if (
            !/hack|tech|ai|ml|llm|dev|code|build|startup|founder|product|design|cloud|web3|crypto|data|python|js|react|robotics|iot|demo|summit|meetup|workshop|open.?source|cyber|sec/.test(
              lower
            )
          ) {
            continue;
          }
          const startAt = typeof ev.start_at === 'string' ? ev.start_at : null;
          const endAt = typeof ev.end_at === 'string' ? ev.end_at : null;
          if (endAt && Date.parse(endAt) < Date.now() - 86400000) continue;

          const geo = ev.geo_address_info || {};
          const city = typeof geo.city === 'string' ? geo.city : slug.replace('-', ' ');
          const country = typeof geo.country === 'string' ? geo.country : 'India';
          const isOnline = ev.location_type === 'online';
          const category: EventCategory = /hack|buildathon|ideathon/.test(lower)
            ? 'Hackathon'
            : /contest|competition|ctf|challenge/.test(lower)
              ? 'Competition'
              : 'Tech Event';

          out.push({
            id: `luma-${String(ev.api_id || ev.url)}`,
            title,
            organizer: 'Luma Community',
            platform: 'Luma',
            category,
            themes: [city, category].filter(Boolean),
            mode: isOnline ? 'Online' : 'In-Person',
            location: isOnline ? 'Online' : `${city}, ${country}`,
            city: isOnline ? null : city,
            country,
            indiaFirst: true,
            status: 'Upcoming',
            startDate: startAt,
            endDate: endAt || startAt,
            deadlineLabel: startAt ? new Date(startAt).toISOString().slice(0, 10) : NOT_LISTED,
            prizePool: null,
            prizeAmount: null,
            prizeCurrency: null,
            prizePoolInr: null,
            cashVerified: false,
            deadlineVerified: Boolean(startAt),
            registrationFee: NOT_LISTED,
            teamSize: NOT_LISTED,
            participantsCount: null,
            url: `https://lu.ma/${String(ev.url).replace(/^\/+/, '')}`,
            thumbnailUrl: normalizeImageUrl(typeof ev.cover_url === 'string' ? ev.cover_url : null),
            bannerUrl: normalizeImageUrl(typeof ev.cover_url === 'string' ? ev.cover_url : null),
            description: `Community ${category.toLowerCase()} hosted on Luma in ${city}, ${country}.`,
          });
        }
      } catch {
        // skip failing city without failing the whole Luma source
      }
    })
  );

  return out;
}

  const fetchers: Array<{ platform: EventPlatform; fn: () => Promise<RadarEvent[]> }> = [
    { platform: 'Unstop', fn: fetchUnstop },
    { platform: 'Devpost', fn: fetchDevpost },
    { platform: 'Devfolio', fn: fetchDevfolio },
    { platform: 'MLH', fn: fetchMLH },
    { platform: 'Luma', fn: fetchLuma },
    { platform: 'Hack2Skill', fn: fetchHack2Skill },
    { platform: 'Dyso Medias', fn: fetchDysoMedias },
    { platform: 'HackerEarth', fn: fetchHackerEarth },
    { platform: 'Codeforces', fn: fetchCodeforces },
    { platform: 'CodeChef', fn: fetchCodeChef },
    { platform: 'LeetCode', fn: fetchLeetCode },
    { platform: 'CTFtime', fn: fetchCTFtime },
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
    if (res.ok && res.items.length > 0) {
      sources.push({
        platform: res.platform,
        ok: true,
        count: res.items.length,
        latencyMs: res.latencyMs,
        lastGoodAt: new Date(now).toISOString(),
      });
      allEvents.push(...res.items);
    } else {
      // Preserve last good events from fallback snapshot if this source failed or returned 0
      const lastGoodItems = baseline
        ? baseline.events.filter((e) => e.platform === res.platform)
        : [];
      const prevHealth = baseline?.sources.find((s) => s.platform === res.platform);

      if (lastGoodItems.length > 0) {
        sources.push({
          platform: res.platform,
          ok: true,
          count: lastGoodItems.length,
          latencyMs: res.latencyMs,
          staleFallback: true,
          lastGoodAt: prevHealth?.lastGoodAt || baseline?.refreshedAt,
          error: res.error ? `${res.error} (showing last synced)` : 'Showing last synced snapshot',
        });
        allEvents.push(...lastGoodItems);
      } else {
        sources.push({
          platform: res.platform,
          ok: res.ok,
          count: res.items.length,
          latencyMs: res.latencyMs,
          error: res.error,
        });
      }
    }
  }

  // Deduplicate by normalized title + platform OR normalized URL
  const seenKeys = new Set<string>();
  const deduped: RadarEvent[] = [];
  for (const ev of allEvents) {
    const titleKey = `${ev.platform}:${ev.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 48)}`;
    const urlKey = ev.url.toLowerCase().replace(/\/+$/, '');
    if (!ev.title || seenKeys.has(titleKey) || seenKeys.has(urlKey)) continue;
    seenKeys.add(titleKey);
    seenKeys.add(urlKey);
    deduped.push(ev);
  }

  // Detect deadline extensions and prize pool increases compared to previous snapshot
  if (baseline?.events?.length) {
    const prevById = new Map(baseline.events.map((e) => [e.id, e]));
    for (const ev of deduped) {
      const prev = prevById.get(ev.id);
      if (!prev) continue;
      if (prev.endDate && ev.endDate) {
        const prevMs = Date.parse(prev.endDate);
        const currMs = Date.parse(ev.endDate);
        if (!Number.isNaN(prevMs) && !Number.isNaN(currMs) && currMs - prevMs >= 12 * 3600 * 1000) {
          ev.deadlineExtended = true;
          ev.previousDeadlineLabel = prev.deadlineLabel;
        }
      }
      if (prev.prizePoolInr && ev.prizePoolInr && ev.prizePoolInr > prev.prizePoolInr * 1.02) {
        ev.prizeUpdated = true;
      }
    }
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
