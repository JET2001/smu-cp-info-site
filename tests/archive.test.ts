import { readFileSync, existsSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import {
  archiveDirectory,
  loadTeams,
  loadContests,
} from '../src/archive/logic';
import { loadArchiveMembers } from '../src/members/logic';

afterEach(() => vi.unstubAllGlobals());

it('resolves the published rosters, coaches, credits and local resources', async () => {
  vi.stubGlobal(
    'fetch',
    async (path: string) => new Response(readFileSync('public' + path)),
  );
  const teams = await loadTeams();
  const contests = await loadContests();
  const { directory, users } = archiveDirectory(
    await loadArchiveMembers(),
    teams,
    contests,
  );
  for (const team of teams) {
    for (const name of [...team.team_members, ...team.team_coaches])
      expect(directory.get(name), name).toBeDefined();
  }
  for (const contest of contests) {
    for (const name of [...contest.setters, ...contest.testers])
      expect(directory.get(name)?.codeforces, name).toBeTruthy();
    for (const url of Object.values(contest.info))
      if (url?.startsWith('/'))
        expect(existsSync('public' + url), url).toBe(true);
  }
  expect(new Set(users.map((user) => user.codeforces)).size).toBe(users.length);
});

it('keeps older teams without coaches or results and sorts results by date', async () => {
  const teams =
    'team_id$team_name$season$team_members\na$A$2024-2025$Alice\nb$B$2024-2025$Bob';
  const results =
    'team_id$title$date$contest_rank$apac_rank\nb$First$13 December 2024$34$92 (est.)\nb$Second$1 March 2025$64$NA';
  vi.stubGlobal(
    'fetch',
    async (path: string) =>
      new Response(path.endsWith('/teams.csv') ? teams : results),
  );
  const [latest, older] = await loadTeams();
  expect(latest.icpc_contests.map((result) => result.apac_rank)).toEqual([
    'NA',
    '92 (est.)',
  ]);
  expect(older).toMatchObject({
    team_name: 'A',
    team_coaches: [],
    icpc_contests: [],
  });
});
