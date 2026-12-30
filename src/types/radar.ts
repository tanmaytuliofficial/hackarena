export type EventCategory = 'Hackathon' | 'Competition' | 'Tech Event';

export type EventPlatform =
  | 'Devpost'
  | 'Unstop'
  | 'Devfolio'
  | 'Hack2Skill'
  | 'Dyso Medias'
  | 'HackerEarth'
  | 'Codeforces'
  | 'CodeChef'
  | 'LeetCode'
  | 'CTFtime'
  | 'MLH'
  | 'Luma'
  | 'Community'
  | 'Custom';

export type EventMode = 'Online' | 'In-Person' | 'Hybrid' | 'Not listed';

export type EventStatus = 'Live' | 'Closing Soon' | 'Upcoming';

export type TrackerStatus = 'Interested' | 'Registered' | 'Building' | 'Submitted';

export interface RadarEvent {
  id: string;
  title: string;
  organizer: string;
  platform: EventPlatform;
  category: EventCategory;
  themes: string[];
  eligibility?: string[];
  mode: EventMode;
  location: string;
  city?: string | null;
  country?: string | null;
  indiaFirst: boolean;
  status: EventStatus;
  startDate: string | null;
  endDate: string | null;
  deadlineLabel: string;
  prizePool: string | null;
  prizeAmount?: number | null;
  prizeCurrency?: string | null;
  prizePoolInr?: number | null;
  registrationFee?: string | null;
  teamSize?: string | null;
  cashVerified?: boolean;
  deadlineVerified?: boolean;
  deadlineExtended?: boolean;
  prizeUpdated?: boolean;
  previousDeadlineLabel?: string;
  participantsCount: number | null;
  url: string;
  thumbnailUrl?: string | null;
  bannerUrl?: string | null;
  description: string;
  isCustom?: boolean;
}

export interface PlatformHealth {
  platform: EventPlatform;
  ok: boolean;
  count: number;
  latencyMs: number;
  error?: string;
  staleFallback?: boolean;
  lastGoodAt?: string;
}

export interface RadarFeedResponse {
  events: RadarEvent[];
  refreshedAt: string;
  nextRefreshAt: string;
  ttlSeconds: number;
  sources: PlatformHealth[];
  cached: boolean;
}

export interface TrackerChecklist {
  team?: boolean;
  idea?: boolean;
  prototype?: boolean;
  submitted?: boolean;
}

export interface TrackedEventEntry {
  eventId: string;
  status: TrackerStatus;
  notes?: string;
  repoUrl?: string;
  deckUrl?: string;
  checklist?: TrackerChecklist;
  updatedAt: string;
}
