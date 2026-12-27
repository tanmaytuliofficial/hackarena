import { describe, expect, it } from 'vitest';
import { parseCsvToEvents, sanitizeHttpUrl } from '../radarClient';

describe('parseCsvToEvents', () => {
  it('parses CSV rows into categorized RadarEvent objects', () => {
    const csv = [
      'Title,Organizer,Category,Mode,Location,Deadline,Prize,URL,Themes',
      '"HackLab AI Sprint","HackLab","Hackathon","Hybrid","Delhi NCR, India","Dec 25","₹50,000","https://hacklab.scalyth.tech","AI & ML;Cloud & DevOps"',
      '"CodeSprint 2026","Unstop","Competition","Online","India","Dec 30","₹25,000","https://unstop.com","Competitive Programming"',
    ].join('\n');

    const events = parseCsvToEvents(csv);
    expect(events).toHaveLength(2);
    expect(events[0].title).toBe('HackLab AI Sprint');
    expect(events[0].category).toBe('Hackathon');
    expect(events[0].mode).toBe('Hybrid');
    expect(events[0].city).toBe('Delhi NCR');
    expect(events[0].country).toBe('India');
    expect(events[0].indiaFirst).toBe(true);
    expect(events[0].themes).toEqual(['AI & ML', 'Cloud & DevOps']);

    expect(events[1].title).toBe('CodeSprint 2026');
    expect(events[1].category).toBe('Competition');
    expect(events[1].mode).toBe('Online');
  });

  it('unescapes RFC 4180 quotes and sanitizes unsafe URLs', () => {
    const csv = [
      'Title,Organizer,Mode,Location,URL',
      '"Hack ""Pro"" 2026","Club","In-Person","Jaipur, India","javascript:alert(1)"',
    ].join('\n');

    const events = parseCsvToEvents(csv);
    expect(events).toHaveLength(1);
    expect(events[0].title).toBe('Hack "Pro" 2026');
    expect(events[0].city).toBe('Jaipur');
    expect(events[0].indiaFirst).toBe(true);
    expect(events[0].url).toBe('https://hacklab.scalyth.tech');
  });

  it('returns empty array when title column is missing', () => {
    const csv = 'Foo,Bar\n1,2';
    expect(parseCsvToEvents(csv)).toEqual([]);
  });
});

describe('sanitizeHttpUrl', () => {
  it('allows http/https and rejects unsafe protocols', () => {
    expect(sanitizeHttpUrl('https://unstop.com/test')).toBe('https://unstop.com/test');
    expect(sanitizeHttpUrl('javascript:alert(1)', '#')).toBe('#');
    expect(sanitizeHttpUrl('data:text/html,hi', '')).toBe('');
  });
});
