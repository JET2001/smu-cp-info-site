import { loadContests } from './logic';
import { parseScoreboard, type Ratings } from './scoreboard';
import { loadArchiveMembers } from '../members/logic';

export async function loadBoard(folder: string) {
  const contest = (await loadContests()).find((c) => c.folder === folder);
  const url = contest?.info.Scoreboard;
  if (!contest || !url?.startsWith('/') || !url.endsWith('.csv'))
    throw new Error('Unknown scoreboard');
  const [response, members, ratings] = await Promise.all([
    fetch(url),
    loadArchiveMembers().catch(() => []),
    fetch(url.slice(0, url.lastIndexOf('/') + 1) + 'ratings.json')
      .then(async (response) =>
        response.ok ? ((await response.json()) as Ratings) : ({} as Ratings),
      )
      .catch(() => ({}) as Ratings),
  ]);
  if (!response.ok) throw new Error('Missing scoreboard');
  return {
    ...parseScoreboard(await response.text(), members),
    ratings,
    title: contest.title,
  };
}

export type Board = Awaited<ReturnType<typeof loadBoard>>;
export type Participant = Board['rows'][number];
