import type { Member } from '../members/types';
import type { Team, ExternalContest, InternalContest } from './types';

async function loadData<T>(file: string): Promise<T[]> {
  const response = await fetch('/data/' + file + '.json');
  if (!response.ok) throw new Error('Could not load ' + file);
  return response.json();
}

function latestFirst(a: { date: string }, b: { date: string }) {
  return Date.parse(b.date) - Date.parse(a.date);
}

export async function loadTeams(): Promise<Team[]> {
  const [teams, results] = await Promise.all([
    loadData<Omit<Team, 'icpc_contests'>>('teams'),
    loadData<ExternalContest>('external-contests'),
  ]);
  const byTeam = new Map<string, ExternalContest[]>();
  for (const result of results) {
    const contests = byTeam.get(result.team_id) ?? [];
    contests.push(result);
    byTeam.set(result.team_id, contests);
  }
  return teams
    .map((team) => ({
      ...team,
      team_coaches: team.team_coaches ?? [],
      icpc_contests: (byTeam.get(team.team_id) ?? []).sort(latestFirst),
    }))
    .sort((a, b) => {
      const seasonOrder = b.season.localeCompare(a.season);
      if (seasonOrder) return seasonOrder;
      const first = a.icpc_contests[0],
        second = b.icpc_contests[0];
      if (first && second) return latestFirst(first, second);
      return b.icpc_contests.length - a.icpc_contests.length;
    });
}

export async function loadContests(): Promise<InternalContest[]> {
  const contests = await loadData<InternalContest & { folder: string }>('internal-contests');
  for (const { folder, info } of contests) {
    for (const key of Object.keys(info) as (keyof typeof info)[]) {
      const file = info[key];
      if (file && !/^https:\/\//i.test(file)) {
        info[key] =
          '/archive/' +
          encodeURIComponent(folder) +
          '/' +
          encodeURIComponent(file);
      }
    }
  }
  return contests.sort(latestFirst);
}

export function archiveDirectory(
  members: Member[],
  teams: Team[],
  contests: InternalContest[],
) {
  const directory = new Map<string, Member | undefined>();
  for (const member of members) {
    const name = member.name.trim();
    directory.set(name, directory.has(name) ? undefined : member);
  }
  const credits = contests.flatMap((c) => [...c.setters, ...c.testers]);
  const participants = teams.flatMap((t) => [
    ...t.team_members,
    ...t.team_coaches,
  ]);
  const handles = new Map<string, Member>();
  for (const name of new Set([...credits, ...participants])) {
    const member = directory.get(name);
    if (member?.codeforces)
      handles.set(member.codeforces.toLowerCase(), member);
    else if (import.meta.env.DEV && (credits.includes(name) || !member))
      console.warn('Check archive member or Codeforces handle:', name);
  }
  return { directory, users: [...handles.values()] };
}
