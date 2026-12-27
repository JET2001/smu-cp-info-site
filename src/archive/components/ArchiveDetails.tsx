import { CODEFORCES_BANDS } from '../../constants';
import { RatingHandleLink } from '../../members/components/RatingHandleLink';
import { codeforcesUrl } from '../../members/logic';
import type { Member } from '../../members/types';

export type Profiles = {
  isLoading: boolean;
  directory: Map<string, Member | undefined>;
  ratings?: Map<string, number>;
};

export function Handle({
  name,
  profiles,
}: {
  name: string;
  profiles: Profiles;
}) {
  const handle = profiles.directory.get(name)?.codeforces;
  if (!handle) return null;
  return (
    <RatingHandleLink
      href={codeforcesUrl(handle)}
      rating={profiles.ratings?.get(handle.toLowerCase())}
      bands={CODEFORCES_BANDS}
      isLoading={profiles.isLoading}
      className="hover:underline"
    >
      {handle}
    </RatingHandleLink>
  );
}

export function ContestHeading({
  date,
  title,
}: {
  date: string;
  title: string;
}) {
  return (
    <div>
      <p className="text-label uppercase tracking-widest text-muted">{date}</p>
      <h3 className="mt-1 text-base font-semibold">{title}</h3>
    </div>
  );
}
