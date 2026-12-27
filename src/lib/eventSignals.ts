import type { RadarEvent } from '@/types/radar';

export function parseDaysLeft(endDate: string | null, deadlineLabel: string): number | null {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  if (endDate) {
    const ms = new Date(endDate).getTime();
    if (!Number.isNaN(ms)) {
      return Math.ceil((ms - startOfToday) / 86400000);
    }
  }

  const label = (deadlineLabel || '').trim();
  if (!label) return null;

  const lower = label.toLowerCase();
  if (lower.includes('today')) return 0;
  if (lower.includes('expired') || lower.includes('ended') || lower.includes('closed')) return -1;

  const daysMatch = lower.match(/(\d+)\s*day/);
  if (daysMatch) return Number.parseInt(daysMatch[1], 10);

  const hoursMatch = lower.match(/(\d+)\s*hour/);
  if (hoursMatch) return 0;

  const monthMatch = lower.match(/(\d+)\s*month/);
  if (monthMatch) return Number.parseInt(monthMatch[1], 10) * 30;
  if (lower.includes('about 1 month')) return 30;

  const parsedMs = Date.parse(label);
  if (!Number.isNaN(parsedMs)) {
    return Math.ceil((parsedMs - startOfToday) / 86400000);
  }

  return null;
}

/** True when an event lists a free registration fee (excludes "not free"). */
export function isFreeEntry(event: RadarEvent): boolean {
  const fee = (event.registrationFee || '').trim().toLowerCase();
  return fee.includes('free') && !fee.includes('not free');
}

/**
 * True when an event has a real cash prize pool AND fewer than 500 builders
 * (and is not already closed) — useful for spotting high-odds hackathons.
 */
export function isHiddenGem(event: RadarEvent): boolean {
  if (!event.prizePoolInr || event.prizePoolInr <= 0) return false;
  if (!event.participantsCount || event.participantsCount <= 0) return false;
  if (event.participantsCount >= 500) return false;
  const days = parseDaysLeft(event.endDate, event.deadlineLabel);
  if (days !== null && days < 0) return false;
  return true;
}

/** Approximate INR prize pool per registered builder, rounded to nearest rupee. */
export function getPrizePerBuilder(event: RadarEvent): number | null {
  if (!event.prizePoolInr || event.prizePoolInr <= 0) return null;
  if (!event.participantsCount || event.participantsCount <= 0) return null;
  return Math.round(event.prizePoolInr / event.participantsCount);
}
