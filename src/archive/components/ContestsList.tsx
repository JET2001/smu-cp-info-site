import { Link } from '@tanstack/react-router';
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
          <nav className="flex flex-wrap items-center gap-x-2 gap-y-1 max-mobile:justify-between mobile:gap-x-6">
            {Object.entries(contest.info).map(([label, url]) => (
              <ContestInfoLink
                key={label}
                label={label}
                url={url}
                folder={contest.folder}
              />
            ))}
          </nav>
          {(['setters', 'testers'] as const).map((role) => (
            <ContestRole
              key={role}
              role={role}
              names={contest[role]}
              profiles={profiles}
            />
          ))}
        </article>
      ))}
    </div>
  );
}

function ContestInfoLink({
  label,
  url,
  folder,
}: {
  label: string;
  url: string | null | undefined;
  folder: string;
}) {
  if (!url) return null;
  const linkClassName =
    'py-2 font-medium underline decoration-foreground/25 underline-offset-4 hover:text-accent hover:decoration-current';
  const scoreboard = label === 'Scoreboard';
  const localCsv = scoreboard && url.startsWith('/') && url.endsWith('.csv');
  if (localCsv) {
    return (
      <Link
        to="/archive/$contestFolder/scoreboard/"
        params={{ contestFolder: folder }}
        className={linkClassName}
      >
        {label}
      </Link>
    );
  }
  return (
    <a
      href={url}
      target={scoreboard ? undefined : '_blank'}
      rel="noopener noreferrer"
      className={linkClassName}
    >
      {label}
      {!scoreboard && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

function ContestRole({
  role,
  names,
  profiles,
}: {
  role: 'setters' | 'testers';
  names: string[];
  profiles: Profiles;
}) {
  const visibleNames = names.filter(
    (name) => profiles.directory.get(name)?.codeforces,
  );
  if (!visibleNames.length) return null;
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
      <span className="text-label uppercase tracking-widest text-muted">
        {role}
      </span>
      {visibleNames.map((name) => (
        <Handle key={name} name={name} profiles={profiles} />
      ))}
    </div>
  );
}
