import type { InternalContest } from '../types';
import { Handle, ContestHeading, type Profiles } from './ArchiveDetails';

export function ContestsList({
  contests,
  profiles,
}: {
  contests: InternalContest[];
  profiles: Profiles;
}) {
  if (!contests.length) return <p>No contests recorded yet.</p>;
  return (
    <div className="border-t border-border">
      {contests.map((contest) => (
        <article
          key={contest.title + contest.date}
          className="space-y-5 border-b border-border py-6 text-sm wrap-anywhere"
        >
          <ContestHeading {...contest} />
          <div className="grid grid-cols-2 gap-3 mobile:flex mobile:flex-wrap">
            {Object.entries(contest.info).map(([label, url]) => {
              if (!url) return null;
              const scoreboard = label === 'Scoreboard';
              const localCsv =
                scoreboard && url.startsWith('/') && url.endsWith('.csv');
              return (
                <a
                  key={label}
                  href={
                    localCsv
                      ? '/archive/' +
                        encodeURIComponent(contest.folder) +
                        '/scoreboard/'
                      : url
                  }
                  target={scoreboard ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  className="rounded border border-border px-4 py-3 text-center font-semibold hover:text-accent"
                >
                  {label}
                  {!scoreboard && ' ↗'}
                </a>
              );
            })}
          </div>
          {(['setters', 'testers'] as const).map((role) => {
            const names = contest[role].filter(
              (name) => profiles.directory.get(name)?.codeforces,
            );
            return (
              names.length > 0 && (
                <div
                  key={role}
                  className="flex flex-wrap items-baseline gap-x-4 gap-y-2"
                >
                  <span className="text-label uppercase tracking-widest text-muted">
                    {role}
                  </span>
                  {names.map((name) => (
                    <Handle key={name} name={name} profiles={profiles} />
                  ))}
                </div>
              )
            );
          })}
        </article>
      ))}
    </div>
  );
}
