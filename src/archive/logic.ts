import type { Member } from '../members/types';
import type { Team, ExternalContest, InternalContest } from './types';

async function rows(file: string, delimiter: string) {
  const response = await fetch('/data/' + file + '.csv');
  if (!response.ok) throw new Error('Could not load ' + file);
  const [header, ...lines] = (await response.text()).trim().split(/\r?\n/);
  const fields = header.split(delimiter);
  return lines
    .filter((line) => line.trim())
    .map((line) => {
      const values = line.split(delimiter);
      return Object.fromEntries(
        fields.map((field, i) => [field.trim(), values[i]?.trim() ?? '']),
      );
    });
}

function names(value = ''): string[] {
  return value
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);
}

function latestFirst(a: { date: string }, b: { date: string }) {
  return Date.parse(b.date) - Date.parse(a.date);
}

export async function loadTeams(): Promise<Team[]> {
  const [teams, results] = await Promise.all([
    rows('teams', '$'),
    rows('external-contests', '$'),
  ]);
  const byTeam = new Map<string, ExternalContest[]>();
  for (const { team_id, title, date, contest_rank, apac_rank } of results) {
    const contests = byTeam.get(team_id) ?? [];
    contests.push({ team_id, title, date, contest_rank, apac_rank });
    byTeam.set(team_id, contests);
  }
  return teams
    .map(({ team_id, team_name, season, team_members, team_coaches }) => ({
      team_id,
      team_name,
      season,
      team_members: names(team_members),
      team_coaches: names(team_coaches),
      icpc_contests: (byTeam.get(team_id) ?? []).sort(latestFirst),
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
  const contests = await rows('internal-contests', ';');
  return contests
    .map((row) => {
      function resource(file: string) {
        if (!file || /^https:\/\//i.test(file)) return file || undefined;
        return (
          '/archive/' +
          encodeURIComponent(row.Folder) +
          '/' +
          encodeURIComponent(file)
        );
      }
      return {
        folder: row.Folder,
        title: row.Title,
        date: row.Date,
        setters: names(row.Setters),
        testers: names(row.Testers),
        info: {
          Scoreboard: resource(row.Scoreboard),
          Problemset: resource(row.Problemset),
          Upsolve: resource(row.Upsolve),
          Editorial: resource(row.Editorial),
        },
      };
    })
    .sort(latestFirst);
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
