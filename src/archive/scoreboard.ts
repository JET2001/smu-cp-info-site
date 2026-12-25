import type { Member } from '../members/types';

export type ResultCell = { minutes?: number; attempts: number; first: boolean };
export type Ratings = Record<string, number | null>;

function parseCell(value: string): ResultCell | null {
  if (!value) return null;
  const match = value.match(/^(\d+)?\(([1-9]\d*)\)$/);
  if (!match) throw new Error('Invalid problem result: ' + value);
  return {
    minutes: match[1] === undefined ? undefined : Number(match[1]),
    attempts: Number(match[2]),
    first: false,
  };
}

export function parseScoreboard(csv: string, members: Member[]) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  const [nameField, categoryField, solvesField, penaltyField, ...problems] =
    header.split(',').map((s) => s.trim());
  if (
    nameField !== 'name of participant' ||
    categoryField !== 'category' ||
    solvesField !== 'total solves' ||
    penaltyField !== 'penalty' ||
    !problems.length ||
    !lines.length
  )
    throw new Error('Invalid standings');
  const handles = new Map(members.map((m) => [m.name.trim(), m.codeforces]));
  let selection = 0,
    invited = 0;
  const rows = lines.map((line) => {
    const [name, category, solved, penalty, ...cells] = line
      .split(',')
      .map((s) => s.trim());
    if (
      !name ||
      !['Selection', 'Invited', 'Invited (High School)'].includes(category) ||
      !/^\d+$/.test(solved) ||
      !/^\d+$/.test(penalty) ||
      cells.length !== problems.length
    )
      throw new Error('Invalid participant: ' + name);
    const student = category === 'Selection';
    return {
      name,
      category,
      rank: student ? ++selection : ++invited,
      handle: student ? handles.get(name) : name,
      solved: Number(solved),
      penalty: Number(penalty),
      results: cells.map(parseCell),
    };
  });
  problems.forEach((_, index) => {
    const earliest = Math.min(
      ...rows.map((row) => row.results[index]?.minutes ?? Infinity),
    );
    for (const row of rows) {
      const cell = row.results[index];
      if (cell && cell.minutes === earliest) cell.first = true;
    }
  });
  return { problems, rows };
}
