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
    for (const result of team.icpc_contests) {
      expect(result.total_teams_contest).toBeGreaterThanOrEqual(
        Number(result.contest_rank),
      );
      if (result.apac_rank && result.apac_rank !== 'NA') {
        expect(result.total_teams_apac).toBeGreaterThanOrEqual(
          parseInt(result.apac_rank, 10),
        );
      } else {
        expect(result.total_teams_apac).toBeNull();
      }
    }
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
  const teams = [
    {
      team_id: 'a',
      team_name: 'A',
      season: '2024-2025',
      team_members: ['Alice'],
    },
    {
      team_id: 'b',
      team_name: "B, $;'",
      season: '2024-2025',
      team_members: ['Bob'],
      team_coaches: [],
    },
  ];
  const results = [
    {
      team_id: 'b',
      title: 'First',
      date: '13 December 2024',
      contest_rank: '34',
      total_teams_contest: 137,
      total_teams_apac: 307,
      apac_rank: '92 (est.)',
    },
    {
      team_id: 'b',
      title: 'Second',
      date: '1 March 2025',
      contest_rank: '64',
      total_teams_contest: 65,
      total_teams_apac: null,
      apac_rank: 'NA',
    },
  ];
  vi.stubGlobal('fetch', async (path: string) =>
    Response.json(path.endsWith('/teams.json') ? teams : results),
  );
  const [latest, older] = await loadTeams();
  expect(latest.team_name).toBe("B, $;'");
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

it('keeps multiple credits and resolves only local resources', async () => {
  const contest = {
    folder: 'A B',
    title: 'Contest',
    date: '18 July 2026',
    setters: ['A', 'B'],
    testers: ['C', 'D'],
    info: { Scoreboard: 'a b.csv', Upsolve: 'https://example.org/gym' },
  };
  vi.stubGlobal('fetch', async () => Response.json([contest]));
  expect(await loadContests()).toEqual([
    {
      ...contest,
      info: { ...contest.info, Scoreboard: '/archive/A%20B/a%20b.csv' },
    },
  ]);
});

it('reports failed archive requests', async () => {
  vi.stubGlobal('fetch', async () => new Response(null, { status: 404 }));
  await expect(loadContests()).rejects.toThrow(
    'Could not load internal-contests',
  );
  await expect(loadTeams()).rejects.toThrow('Could not load teams');
});
