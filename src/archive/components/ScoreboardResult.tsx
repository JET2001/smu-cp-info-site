import type { ResultCell } from '../scoreboard';

export function FirstSolveMarker() {
  return <span aria-hidden="true">★</span>;
}

export function describe(cell: ResultCell) {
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
