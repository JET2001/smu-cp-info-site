import { cn } from 'cn';
import type { Participant } from '../loadBoard';
import type { Ratings } from '../scoreboard';
import { codeforcesUrl, ratingClass } from '../../members/logic';
import { CODEFORCES_BANDS } from '../../constants';

export const backgrounds = {
  Selection: 'bg-background',
  Invited: 'bg-[#f0ffff]',
  'Invited (High School)': 'bg-[#fff0ff]',
};

export function Identity({
  row,
  ratings,
}: {
  row: Participant;
  ratings: Ratings;
}) {
  const handle = row.handle;
  const rating = handle ? ratings?.[handle.toLowerCase()] : undefined;
  const link = handle && (
    <a
      href={codeforcesUrl(handle)}
      className={cn(
        'hover:underline',
        ratingClass(rating ?? undefined, CODEFORCES_BANDS),
      )}
      title={typeof rating === 'number' ? 'Rating: ' + rating : undefined}
    >
      {handle}
    </a>
  );

  return (
    <div className="wrap-anywhere">
      {row.category === 'Selection' ? (
        <>
          {row.name}
          {link && <span className="max-mobile:block"> ({link})</span>}
        </>
      ) : (
        link
      )}
      <span className="block text-xs font-normal text-stone-700">
        {row.category}
      </span>
    </div>
  );
}
