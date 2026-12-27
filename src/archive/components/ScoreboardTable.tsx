import { cn } from 'cn';
import type { Board } from '../loadBoard';
import { Identity, backgrounds } from './ScoreboardIdentity';
import type { ResultCell } from '../scoreboard';
import { describe, FirstSolveMarker } from './ScoreboardResult';

function Result({ cell }: { cell: ResultCell | null }) {
  if (!cell) return <td className="border border-border" />;
  const color = cell.first
    ? 'bg-green-800 text-white'
    : cell.minutes !== undefined
      ? 'bg-green-200 text-green-950'
      : 'bg-red-200 text-red-900';
  return (
    <td
      className={cn('border border-border', color)}
      aria-label={describe(cell)}
    >
      <strong>
        {cell.first && <FirstSolveMarker />}
        {cell.minutes}
      </strong>
      <div className="text-xs">
        {cell.attempts} {cell.attempts === 1 ? 'try' : 'tries'}
      </div>
    </td>
  );
}

export function ScoreboardTable({
  rows,
  problems,
  ratings,
  selectionEnd,
}: Pick<Board, 'rows' | 'problems' | 'ratings'> & { selectionEnd: number }) {
  return (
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
                className={cn(
                  i === selectionEnd &&
                    '[&>*]:border-t-2 [&>*]:border-t-stone-400',
                )}
              >
                <td
                  className={cn(
                    'border-b border-border font-bold ',
                    background,
                  )}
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
                  className={cn(
                    'border-b border-border font-bold ',
                    background,
                  )}
                >
                  {row.solved}
                </td>
                <td className={cn('border-b border-border ', background)}>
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
  );
}
