import type { Team } from '../types';
import { Handle, ContestHeading, type Profiles } from './ArchiveDetails';

function Roster({ names, profiles }: { names: string[]; profiles: Profiles }) {
  return (
    <ul className="space-y-2">
      {names.map((name) => (
        <li key={name}>
          {name} <Handle name={name} profiles={profiles} />
        </li>
      ))}
    </ul>
  );
}

export function TeamsList({
  teams,
  profiles,
}: {
  teams: Team[];
  profiles: Profiles;
}) {
  if (!teams.length) return <p>No teams recorded yet.</p>;
  const seasons = new Map<string, Team[]>();
  for (const team of teams) {
    const group = seasons.get(team.season) ?? [];
    group.push(team);
    seasons.set(team.season, group);
  }
  return [...seasons].map(([season, group]) => (
    <section key={season} className="mb-12 wrap-anywhere">
      <h2 className="mb-4 font-heading text-3xl">{season}</h2>
      <table className="w-full table-fixed border-t border-border text-left text-sm max-mobile:block">
        <thead className="text-label tracking-widest text-muted uppercase max-mobile:sr-only">
          <tr>
            <th className="w-1/5 p-4">Team name</th>
            <th className="p-4">Team members</th>
            <th className="w-1/2 p-4">Participation</th>
          </tr>
        </thead>
        <tbody className="max-mobile:block">
          {group.map((team) => (
            <tr
              key={team.team_id}
              className="border-y border-border max-mobile:block max-mobile:py-6"
            >
              <th
                scope="row"
                className="p-4 text-base max-mobile:block max-mobile:p-0"
              >
                {team.team_name}
              </th>
              <td className="p-4 align-top max-mobile:block max-mobile:px-0">
                {team.team_members.length ? (
                  <Roster names={team.team_members} profiles={profiles} />
                ) : (
                  <p className="text-muted">Roster unconfirmed</p>
                )}
                {team.team_coaches.length > 0 ? (
                  <div className="mt-4 pt-3">
                    <p className="mb-2 text-label uppercase tracking-widest text-muted">
                      {team.team_coaches.length === 1 ? 'Coach' : 'Coaches'}
                    </p>
                    <Roster names={team.team_coaches} profiles={profiles} />
                  </div>
                ) : (
                  <p className="mt-2 text-muted">Coach unknown</p>
                )}
              </td>
              <td className="space-y-5 p-4 align-top max-mobile:block max-mobile:p-0">
                {team.icpc_contests.map((result) => (
                  <div key={result.date + result.title}>
                    <ContestHeading {...result} />
                    <p className="mt-1 text-muted">
                      Contest rank {result.contest_rank} of{' '}
                      {result.total_teams_contest}
                      {result.apac_rank && result.apac_rank !== 'NA' && (
                        <>
                          {' · Combined APAC rank '}
                          <strong className="text-foreground">
                            {result.apac_rank}
                            {result.total_teams_apac &&
                              ` of ${result.total_teams_apac}`}
                          </strong>
                        </>
                      )}
                    </p>
                  </div>
                ))}
                {!team.icpc_contests.length &&
                  (team.participation_note ?? 'No results recorded.')}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  ));
}
