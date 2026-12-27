import { cn } from 'cn';
import { Identity, backgrounds } from './ScoreboardIdentity';
import { useState } from 'react';
import type { Participant } from '../loadBoard';
import type { Ratings } from '../scoreboard';
import { describe, FirstSolveMarker } from './ScoreboardResult';

export function ParticipantCard({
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
        className={cn(
          '-mx-3 grid grid-cols-[minmax(0,1fr)_5rem] gap-2 p-3 text-sm font-semibold ',
          backgrounds[row.category as keyof typeof backgrounds],
        )}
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
                className={cn('size-6 rounded-full text-base leading-6', color)}
              >
                {cell.first ? <FirstSolveMarker /> : solved ? '✓' : '×'}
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
