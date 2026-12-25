import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { loadContests } from '../archive/logic';
import {
  parseScoreboard,
  type Ratings,
  type ResultCell,
} from '../archive/scoreboard';
import {
  loadArchiveMembers,
  codeforcesUrl,
  ratingClass,
} from '../members/logic';
import { CODEFORCES_BANDS } from '../constants';
import { pageMeta } from '../seo';

async function loadBoard(folder: string) {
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

const back = (
  <a
    href="/archive/?tab=contests"
    className="text-sm text-muted hover:underline"
  >
    ← Contests
  </a>
);

export const Route = createFileRoute('/archive_/$contestFolder/scoreboard')({
  loader: ({ params }) => loadBoard(params.contestFolder),
  component: Scoreboard,
  pendingComponent: () => (
    <main className="page-container py-20">Loading standings…</main>
  ),
  errorComponent: () => (
    <main className="page-container py-20">
      {back}
      <p className="mt-5">Could not load these standings.</p>
    </main>
  ),
  head: ({ loaderData, params }) =>
    pageMeta({
      title: loaderData?.title ?? 'Scoreboard',
      description: 'Final contest standings',
      path:
        '/archive/' + encodeURIComponent(params.contestFolder) + '/scoreboard/',
    }),
});

const backgrounds = {
  Selection: 'bg-background',
  Invited: 'bg-[#f0ffff]',
  'Invited (High School)': 'bg-[#fff0ff]',
};

type Board = Awaited<ReturnType<typeof loadBoard>>;
type Participant = Board['rows'][number];

function Identity({ row, ratings }: { row: Participant; ratings: Ratings }) {
  const handle = row.handle;
  const rating = handle ? ratings?.[handle.toLowerCase()] : undefined;
  const link = handle && (
    <a
      href={codeforcesUrl(handle)}
      className={
        'hover:underline ' + ratingClass(rating ?? undefined, CODEFORCES_BANDS)
      }
      title={typeof rating === 'number' ? 'Rating: ' + rating : undefined}
    >
      {handle}
    </a>
  );

  return (
    <div className="wrap-anywhere">
      {row.category === 'Selection' ? (
        <>
          {row.name}
          {link && <span className="max-mobile:block"> ({link})</span>}
        </>
      ) : (
        link
      )}
      <span className="sr-only">{row.category}</span>
    </div>
  );
}

function describe(cell: ResultCell) {
  const status = cell.first
    ? 'First solve'
    : cell.minutes === undefined
      ? 'Unsolved'
      : 'Solved';
  return (
    status +
    (cell.minutes === undefined ? '' : ' at ' + cell.minutes + ' min') +
    ' · ' +
    cell.attempts +
    (cell.attempts === 1 ? ' try' : ' tries')
  );
}

function Result({ cell }: { cell: ResultCell | null }) {
  if (!cell) return <td className="border border-border" />;
  const color = cell.first
    ? 'bg-green-800 text-white'
    : cell.minutes !== undefined
      ? 'bg-green-200 text-green-950'
      : 'bg-red-200 text-red-900';
  return (
    <td className={'border border-border ' + color} aria-label={describe(cell)}>
      <strong>{cell.minutes}</strong>
      <div className="text-xs">
        {cell.attempts} {cell.attempts === 1 ? 'try' : 'tries'}
      </div>
    </td>
  );
}

function ParticipantCard({
  row,
  ratings,
  problems,
}: {
  row: Participant;
  ratings: Ratings;
  problems: string[];
}) {
  const [detail, setDetail] = useState('');
  return (
    <article className="px-3 pb-3">
      <div
        className={
          '-mx-3 grid grid-cols-[minmax(0,1fr)_5rem] gap-2 p-3 text-sm font-semibold ' +
          backgrounds[row.category as keyof typeof backgrounds]
        }
      >
        <Identity row={row} ratings={ratings} />
        <div className="shrink-0 text-right text-xs tabular-nums">
          <div className="text-base">#{row.rank}</div>
          <div>{row.solved} solved</div>
          <div className="font-normal">Penalty {row.penalty}</div>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(1.5rem,1fr))] gap-y-2 text-center">
        {problems.map((problem, i) => {
          const cell = row.results[i];
          if (!cell)
            return (
              <span key={problem} className="py-1 text-xs text-muted">
                {problem}
                <span className="sr-only"> unattempted</span>
              </span>
            );
          const solved = cell.minutes !== undefined;
          const text = problem + ' · ' + describe(cell);
          const color = cell.first
            ? 'bg-green-800 text-white'
            : solved
              ? 'bg-green-100 text-green-900'
              : 'bg-red-100 text-red-900';
          return (
            <button
              key={problem}
              aria-label={text}
              onFocus={() => setDetail(text)}
              onClick={() => setDetail(text)}
              className="flex flex-col items-center gap-1 py-1 text-xs font-semibold"
            >
              {problem}
              <span
                className={'size-6 rounded-full text-base leading-6 ' + color}
              >
                {solved ? '✓' : '×'}
              </span>
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="text-xs text-muted">
        {detail}
      </p>
    </article>
  );
}

function Scoreboard() {
  const { title, rows, problems, ratings } = Route.useLoaderData();
  const selectionEnd = rows.findIndex(
    (row, i) =>
      i > 0 &&
      row.category !== 'Selection' &&
      rows[i - 1].category === 'Selection',
  );
  return (
    <main className="page-container pt-10 pb-24">
      {back}
      <h1 className="mt-6 font-heading text-4xl tracking-tight mobile:text-5xl">
        {title}
      </h1>
      <h2 className="mt-3 text-muted">Final standings</h2>
      <div className="my-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {(['Invited', 'Invited (High School)'] as const).map((category) => (
          <span key={category} className="inline-flex items-center gap-2">
            <span
              className={
                'size-4 rounded-sm border border-border ' +
                backgrounds[category]
              }
            />
            {category}
          </span>
        ))}
        <span className="font-semibold text-green-800">✓ Solved</span>
        <span className="font-semibold text-green-950">
          <span className="inline-block size-3 rounded-sm bg-green-800" /> First
          solve
        </span>
        <span className="font-semibold text-red-800">× Unsolved</span>
      </div>
      <div className="mobile:hidden">
        {rows.map((row, i) => (
          <div
            key={row.category + row.name}
            className={
              i === selectionEnd
                ? 'border-t-2 border-stone-400'
                : 'border-t border-border'
            }
          >
            <ParticipantCard row={row} problems={problems} ratings={ratings} />
          </div>
        ))}
      </div>
      <div
        className="overflow-x-auto max-mobile:hidden"
        tabIndex={0}
        role="region"
        aria-label="Final standings"
      >
        <table
          aria-label="Final standings"
          className="w-full border-separate border-spacing-0 text-center text-sm tabular-nums"
        >
          <thead className="bg-stone-100 text-xs">
            <tr>
              <th className="p-3">Rank</th>
              <th className="sticky left-0 w-46 min-w-46 max-w-46 bg-stone-100 px-3 text-left">
                Participant
              </th>
              <th className="px-2">Solved</th>
              <th className="px-2">Penalty</th>
              {problems.map((problem) => (
                <th key={problem} className="min-w-15">
                  {problem}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="[&_td]:py-2 [&_th]:py-2">
            {rows.map((row, i) => {
              const background =
                backgrounds[row.category as keyof typeof backgrounds];
              return (
                <tr
                  key={row.category + row.name}
                  className={
                    i === selectionEnd
                      ? '[&>*]:border-t-2 [&>*]:border-t-stone-400'
                      : ''
                  }
                >
                  <td
                    className={'border-b border-border font-bold ' + background}
                  >
                    {row.rank}
                  </td>
                  <th
                    scope="row"
                    className={
                      'sticky left-0 w-46 min-w-46 max-w-46 border-b border-border px-2 text-left text-xs ' +
                      background
                    }
                  >
                    <Identity row={row} ratings={ratings} />
                  </th>
                  <td
                    className={'border-b border-border font-bold ' + background}
                  >
                    {row.solved}
                  </td>
                  <td className={'border-b border-border ' + background}>
                    {row.penalty}
                  </td>
                  {row.results.map((cell, i) => (
                    <Result key={problems[i]} cell={cell} />
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </main>
  );
}
