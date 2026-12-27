import { readFileSync } from 'node:fs';
import { expect, it, afterEach, vi } from 'vitest';
import { parseScoreboard } from '../src/archive/scoreboard';
import { parseMembers } from '../src/members/logic';
import { ratingAt } from '../src/api/codeforces';

const folder = 'public/archive/2026-ICPC-Selection-Contest/';
const csv = readFileSync(folder + 'scoreboard.csv', 'utf8');
const members = parseMembers(readFileSync('public/data/members.csv', 'utf8'));
afterEach(() => vi.unstubAllGlobals());

it('matches the archived participants, rankings, results and penalties', () => {
  const { rows, problems } = parseScoreboard(csv, members);
  expect(problems.join('')).toBe('ABCDEFGHIJK');
  expect(rows.map((row) => row.rank)).toEqual([
    1, 2, 3, 4, 5, 6, 7, 8, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
  ]);
  expect(rows.filter((r) => r.category === 'Invited')).toHaveLength(4);
  expect(
    rows.filter((r) => r.category === 'Invited (High School)'),
  ).toHaveLength(6);
  const ratings = JSON.parse(readFileSync(folder + 'ratings.json', 'utf8'));
  for (const row of rows) {
    expect(row.handle).toBeTruthy();
    expect(ratings).toHaveProperty([row.handle!.toLowerCase()]);
    const solved = row.results.filter((cell) => cell?.minutes !== undefined);
    expect(row.solved).toBe(solved.length);
    expect(row.penalty).toBe(
      solved.reduce(
        (total, cell) => total + cell!.minutes! + 20 * (cell!.attempts - 1),
        0,
      ),
    );
  }
  expect(rows[7].results[0]).toEqual({
    attempts: 5,
    first: false,
    minutes: undefined,
  });
  expect(rows[7].results[3]).toBeNull();
});

it('marks simultaneous first solves across categories and rejects incomplete rows', () => {
  const header = csv.split('\n')[0].trim().split(',').slice(0, 5).join(',');
  const { rows } = parseScoreboard(
    header + '\nAlice,Selection,1,6,6(1)\nBob,Invited,1,26,6(2)',
    [],
  );
  expect(rows.map((r) => r.results[0]?.first)).toEqual([true, true]);
  expect(() => parseScoreboard(header + '\nAlice,Selection,1,6', [])).toThrow();
});

it('uses the last rating before Singapore midnight and distinguishes missing history from failure', async () => {
  const cutoff = new Date('2026-07-18T23:59:59.999+08:00');
  const midnight = Date.parse('2026-07-18T16:00:00Z') / 1000;
  const request = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        status: 'OK',
        result: [
          { ratingUpdateTimeSeconds: midnight, newRating: 1400 },
          { ratingUpdateTimeSeconds: midnight - 1, newRating: 1320 },
        ],
      }),
    )
    .mockResolvedValueOnce(Response.json({ status: 'OK', result: [] }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }));
  vi.stubGlobal('fetch', request);
  expect(await ratingAt('example', cutoff)).toBe(1320);
  expect(await ratingAt('example', cutoff)).toBeNull();
  await expect(ratingAt('example', cutoff)).rejects.toThrow('503');
});

it.each([3, 15, 28])(
  'reads %i problem labels and results from the CSV',
  (count) => {
    const labels = Array.from({ length: count }, (_, i) => 'P' + (i + 1));
    const header = csv.split('\n')[0].split(',').slice(0, 4);
    const cells = Array(count).fill('');
    cells[count - 1] = '7(1)';
    const board = parseScoreboard(
      [...header, ...labels].join(',') +
        '\n' +
        ['Alice', 'Selection', 1, 7, ...cells].join(','),
      [],
    );
    expect(board.problems).toEqual(labels);
    expect(board.rows[0].results).toHaveLength(count);
    expect(board.rows[0].results.at(-1)?.minutes).toBe(7);
  },
);
