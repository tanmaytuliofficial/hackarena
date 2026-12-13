import { describe, expect, it } from 'vitest';
import { parseCsvToEvents } from '../radarClient';

describe('parseCsvToEvents', () => {
  it('parses CSV rows into categorized RadarEvent objects', () => {
    const csv = [
      'Title,Organizer,Category,Mode,Location,Deadline,Prize,URL,Themes',
      '"HackLab AI Sprint","HackLab","Hackathon","Hybrid","Delhi NCR, India","Dec 25","₹50,000","https://hacklab-5tg.pages.dev","AI & ML;Cloud & DevOps"',
      '"CodeSprint 2026","Unstop","Competition","Online","India","Dec 30","₹25,000","https://unstop.com","Competitive Programming"',
    ].join('\n');

    const events = parseCsvToEvents(csv);
    expect(events).toHaveLength(2);
    expect(events[0].title).toBe('HackLab AI Sprint');
    expect(events[0].category).toBe('Hackathon');
    expect(events[0].mode).toBe('Hybrid');
    expect(events[0].indiaFirst).toBe(true);
    expect(events[0].themes).toEqual(['AI & ML', 'Cloud & DevOps']);

    expect(events[1].title).toBe('CodeSprint 2026');
    expect(events[1].category).toBe('Competition');
    expect(events[1].mode).toBe('Online');
  });

  it('returns empty array when title column is missing', () => {
    const csv = 'Foo,Bar\n1,2';
    expect(parseCsvToEvents(csv)).toEqual([]);
  });
});
