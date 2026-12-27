import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { ratingAt } from '../src/api/codeforces';
import { parseMembers } from '../src/members/logic';
import { parseScoreboard, type Ratings } from '../src/archive/scoreboard';

const folder = 'public/archive/2026-ICPC-Selection-Contest';
const cutoff = new Date('2026-07-18T23:59:59.999+08:00');
const members = parseMembers(await readFile('public/data/members.csv', 'utf8'));
const { rows } = parseScoreboard(
  await readFile(folder + '/scoreboard.csv', 'utf8'),
  members,
);
const handles = new Set(
  rows.flatMap((row) => (row.handle ? [row.handle.toLowerCase()] : [])),
);
const path = folder + '/ratings.json';
const ratings: Ratings = JSON.parse(
  await readFile(path, 'utf8').catch((error) => {
    if (error.code === 'ENOENT') return '{}';
    throw error;
  }),
);
for (const handle of handles) {
  if (handle in ratings) continue;
  try {
    ratings[handle] = await ratingAt(handle, cutoff);
    console.log(handle, ratings[handle]);
  } catch (error) {
    console.warn(handle, error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
  await delay(2100);
}
await writeFile(path, JSON.stringify(ratings, null, 2) + '\n');
