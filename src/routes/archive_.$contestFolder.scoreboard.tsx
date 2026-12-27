import { createFileRoute } from '@tanstack/react-router';
import { loadBoard } from '../archive/loadBoard';
import {
  ScoreboardPage,
  BackToContests,
} from '../archive/components/ScoreboardPage';
import { pageMeta } from '../seo';

export const Route = createFileRoute('/archive_/$contestFolder/scoreboard')({
  loader: ({ params }) => loadBoard(params.contestFolder),
  component: Scoreboard,
  pendingComponent: () => (
    <main className="page-container py-20">Loading standings…</main>
  ),
  errorComponent: () => (
    <main className="page-container py-20">
      <BackToContests />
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

function Scoreboard() {
  return <ScoreboardPage {...Route.useLoaderData()} />;
}
