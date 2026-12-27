import { cn } from 'cn';
import type { Board } from '../loadBoard';
import { backgrounds } from './ScoreboardIdentity';
import { Link } from '@tanstack/react-router';
import { ParticipantCard } from './ParticipantCard';
import { ScoreboardTable } from './ScoreboardTable';
import { FirstSolveMarker } from './ScoreboardResult';

export function BackToContests() {
  return (
    <Link
      to="/archive/"
      search={{ tab: 'contests' }}
      className="text-sm text-muted hover:underline"
    >
      ← Contests
    </Link>
  );
}

export function ScoreboardPage({ title, rows, problems, ratings }: Board) {
  const selectionEnd = rows.findIndex(
    (row, i) =>
      i > 0 &&
      row.category !== 'Selection' &&
      rows[i - 1].category === 'Selection',
  );
  return (
    <main className="page-container pt-10 pb-24">
      <BackToContests />
      <h1 className="mt-6 font-heading text-4xl tracking-tight mobile:text-5xl">
        {title}
      </h1>
      <h2 className="mt-3 text-muted">Final standings</h2>
      <div className="my-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {(['Invited', 'Invited (High School)'] as const).map((category) => (
          <span key={category} className="inline-flex items-center gap-2">
            <span
              className={cn(
                'size-4 rounded-sm border border-border',
                backgrounds[category],
              )}
            />
            {category}
          </span>
        ))}
        <span className="font-semibold text-green-800">✓ Solved</span>
        <span className="font-semibold text-green-950">
          <FirstSolveMarker /> First solve
        </span>
        <span className="font-semibold text-red-800">× Unsolved</span>
      </div>
      <div className="mobile:hidden">
        {rows.map((row, i) => (
          <div
            key={row.category + row.name}
            className={cn(
              i === selectionEnd
                ? 'border-t-2 border-stone-400'
                : 'border-t border-border',
            )}
          >
            <ParticipantCard row={row} problems={problems} ratings={ratings} />
          </div>
        ))}
      </div>
      <ScoreboardTable
        rows={rows}
        problems={problems}
        ratings={ratings}
        selectionEnd={selectionEnd}
      />
    </main>
  );
}
