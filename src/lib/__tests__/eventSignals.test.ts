import { describe, expect, it } from 'vitest';
import { getPrizePerBuilder, isFreeEntry, isHiddenGem } from '../eventSignals';
import type { RadarEvent } from '@/types/radar';

const baseEvent: RadarEvent = {
  id: 'ev-1',
  title: 'Test Hackathon',
  organizer: 'HackLab',
  platform: 'Devfolio',
  category: 'Hackathon',
  themes: ['AI'],
  mode: 'Online',
  location: 'Online',
  indiaFirst: true,
  status: 'Live',
  startDate: null,
  endDate: new Date(Date.now() + 10 * 86400 * 1000).toISOString(),
  deadlineLabel: '10 days left',
  prizePool: '₹1,00,000',
  prizePoolInr: 100000,
  registrationFee: 'Free entry',
  participantsCount: 200,
  url: 'https://devfolio.co',
  description: 'Sample event',
};

describe('eventSignals', () => {
  it('detects free entry accurately', () => {
    expect(isFreeEntry(baseEvent)).toBe(true);
    expect(isFreeEntry({ ...baseEvent, registrationFee: 'Not free (₹199)' })).toBe(false);
    expect(isFreeEntry({ ...baseEvent, registrationFee: '₹500' })).toBe(false);
    expect(isFreeEntry({ ...baseEvent, registrationFee: 'Not listed' })).toBe(false);
  });

  it('flags live cash-prize events with <500 builders as Low Comp gems', () => {
    expect(isHiddenGem(baseEvent)).toBe(true);
    expect(isHiddenGem({ ...baseEvent, participantsCount: 500 })).toBe(false);
    expect(isHiddenGem({ ...baseEvent, prizePoolInr: 0 })).toBe(false);
    expect(
      isHiddenGem({
        ...baseEvent,
        endDate: new Date(Date.now() - 2 * 86400 * 1000).toISOString(),
      })
    ).toBe(false);
  });

  it('computes prize per builder safely', () => {
    expect(getPrizePerBuilder(baseEvent)).toBe(500);
    expect(getPrizePerBuilder({ ...baseEvent, participantsCount: 0 })).toBeNull();
    expect(getPrizePerBuilder({ ...baseEvent, prizePoolInr: null })).toBeNull();
  });
});
