import { describe, expect, it } from 'vitest';
import {
  findEventBySlugOrId,
  getEventSharePath,
  getEventShareSlug,
} from '../eventSlug';
import type { RadarEvent } from '@/types/radar';

const sampleEvents: RadarEvent[] = [
  {
    id: 'unstop-123456',
    title: 'Goa Buildathon 27',
    organizer: 'Goa Buildathon',
    platform: 'Unstop',
    category: 'Hackathon',
    themes: ['AI'],
    mode: 'In-Person',
    location: 'Goa, India',
    indiaFirst: true,
    status: 'Live',
    startDate: null,
    endDate: null,
    deadlineLabel: '2 days left',
    prizePool: '₹10,00,000',
    participantsCount: 500,
    url: 'https://unstop.com/goa',
    description: 'Buildathon',
  },
];

describe('eventSlug', () => {
  it('generates clean deterministic unique share paths', () => {
    const slug = getEventShareSlug(sampleEvents[0]);
    expect(slug).toMatch(/^goa-buildathon-27-[a-z0-9]{6}$/);
    expect(getEventShareSlug(sampleEvents[0])).toBe(slug);
    expect(getEventSharePath(sampleEvents[0])).toBe(`/s/${slug}`);
  });

  it('resolves by exact slug, exact id, or trailing hash', () => {
    const slug = getEventShareSlug(sampleEvents[0]);
    const hash = slug.slice(-6);
    expect(findEventBySlugOrId(sampleEvents, slug)?.id).toBe('unstop-123456');
    expect(findEventBySlugOrId(sampleEvents, 'unstop-123456')?.id).toBe('unstop-123456');
    expect(findEventBySlugOrId(sampleEvents, `renamed-event-${hash}`)?.id).toBe('unstop-123456');
    expect(findEventBySlugOrId(sampleEvents, 'nonexistent-000000')).toBeNull();
  });
});
