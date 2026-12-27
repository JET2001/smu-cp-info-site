import { cn } from 'cn';
import { queryOptions, useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { PageHeading } from '../components/PageHeading';
import { pageMeta } from '../seo';

import { loadArchiveMembers, loadCodeforcesRatings } from '../members/logic';
import { archiveDirectory, loadContests, loadTeams } from '../archive/logic';
import { TeamsList } from '../archive/components/TeamsList';
import { ContestsList } from '../archive/components/ContestsList';

const teamsQueryOptions = queryOptions({
  queryKey: ['teams'],
  queryFn: loadTeams,
});

const contestQueryOptions = queryOptions({
  queryKey: ['contests'],
  queryFn: loadContests,
});

const archiveMemberQueryOptions = queryOptions({
  queryKey: ['members-icpc'],
  queryFn: loadArchiveMembers,
});

export const Route = createFileRoute('/archive')({
  validateSearch: (search: Record<string, unknown>): { tab?: 'contests' } =>
    search.tab === 'contests' ? { tab: 'contests' } : {},
  loader: async ({ context: { queryClient } }) => {
    const [teams, contests, members] = await Promise.all([
      queryClient.ensureQueryData(teamsQueryOptions),
      queryClient.ensureQueryData(contestQueryOptions),
      queryClient.ensureQueryData(archiveMemberQueryOptions),
    ]);
    return { teams, contests, ...archiveDirectory(members, teams, contests) };
  },
  pendingComponent: () => (
    <main className="page-container py-24">Loading archive…</main>
  ),
  errorComponent: () => (
    <main className="page-container py-24">
      Could not load the archive.{' '}
      <button className="underline" onClick={() => window.location.reload()}>
        Retry
      </button>
    </main>
  ),
  component: ArchivePage,
  head: () =>
    pageMeta({
      title: 'Archive',
      description: 'Past ICPC Teams and Contests by SMU CP',
      path: '/archive/',
    }),
});

function ArchivePage() {
  const { teams, contests, directory, users } = Route.useLoaderData();
  const { data: ratings, isLoading: isRatingsLoading } = useQuery({
    queryKey: ['archive-ratings', users.map((user) => user.codeforces)],
    queryFn: () => loadCodeforcesRatings(users),
    enabled: users.length > 0,
    staleTime: 300000,
    retry: false,
  });
  const profiles = { directory, ratings, isLoading: isRatingsLoading };
  const activeTab = Route.useSearch().tab ?? 'teams';
  const navigate = Route.useNavigate();
  return (
    <main className="page-container">
      <PageHeading
        title="Archive"
        description="Past ICPC teams and original contests by SMU CP"
      />
      <div className="flex gap-6 border-b border-border mb-6">
        {(['teams', 'contests'] as const).map((tab) => (
          <button
            key={tab}
            aria-pressed={activeTab === tab}
            onClick={() =>
              navigate({
                search: tab === 'contests' ? { tab } : {},
                replace: true,
                resetScroll: false,
              })
            }
            className={cn(
              'cursor-pointer pb-3 max-mobile:flex-1 border-b-2',
              activeTab === tab
                ? 'border-current font-semibold'
                : 'border-transparent opacity-60',
            )}
          >
            {tab === 'teams' ? 'ICPC Teams' : 'Contests'}
          </button>
        ))}
      </div>
      <section className="pb-24">
        {activeTab === 'teams' ? (
          <TeamsList teams={teams} profiles={profiles} />
        ) : (
          <ContestsList contests={contests} profiles={profiles} />
        )}
      </section>
    </main>
  );
}
