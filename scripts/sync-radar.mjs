import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAggregatedRadarFeed } from '../shared/radarAggregator.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outPath = path.join(rootDir, 'public', 'data', 'radar.json');

let existing = null;
if (fs.existsSync(outPath)) {
  try {
    existing = JSON.parse(fs.readFileSync(outPath, 'utf8'));
  } catch {
    existing = null;
  }
}

console.log('Syncing HackRadar feed from all 5 sources with full pagination...');
const feed = await getAggregatedRadarFeed(true, existing);

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(feed), 'utf8');

const sizeKb = Math.round(fs.statSync(outPath).size / 1024);
console.log(`\nSaved ${feed.events.length} deduplicated events to public/data/radar.json (${sizeKb} KB)`);
console.log('Refreshed at:', feed.refreshedAt);
console.log('\n--- Source Health & Counts ---');
for (const s of feed.sources) {
  console.log(
    `${s.platform.padEnd(12)} ok=${String(s.ok).padEnd(5)} count=${String(s.count).padEnd(4)} latency=${s.latencyMs}ms${s.error ? ` err=${s.error}` : ''}`
  );
}

const byCategory = feed.events.reduce((acc, e) => {
  acc[e.category] = (acc[e.category] || 0) + 1;
  return acc;
}, {});
console.log('\n--- By Category ---');
console.log(byCategory);

console.log('\n--- 3 Sample Records Per Source ---');
for (const platform of [
  'Unstop',
  'Devpost',
  'Devfolio',
  'MLH',
  'Luma',
  'Hack2Skill',
  'Dyso Medias',
  'HackerEarth',
  'Codeforces',
  'CodeChef',
  'LeetCode',
  'CTFtime',
]) {
  const items = feed.events.filter((e) => e.platform === platform).slice(0, 3);
  console.log(`\n[${platform}] (${items.length} shown):`);
  for (const e of items) {
    console.log(
      JSON.stringify({
        title: e.title,
        organizer: e.organizer,
        category: e.category,
        mode: e.mode,
        city: e.city ?? 'Not listed',
        country: e.country ?? 'Not listed',
        deadline: e.deadlineLabel,
        prize: e.prizePool ?? 'Not listed',
        prizeInr: e.prizePoolInr ?? null,
        fee: e.registrationFee ?? 'Not listed',
        teamSize: e.teamSize ?? 'Not listed',
        participants: e.participantsCount ?? 'Not listed',
        hasLogo: Boolean(e.thumbnailUrl),
        hasBanner: Boolean(e.bannerUrl),
      })
    );
  }
}
