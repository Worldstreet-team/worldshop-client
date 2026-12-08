import { Progress } from '@/components/ui/progress';
import type { ReviewDimensions } from '@ws/lib/data/types';
import { DIMENSIONS } from '@ws/lib/reviews';
import { t, tn } from '@/shared/i18n';

/** The four detailed seller ratings, averaged over `count` of the seller's reviews, out of 5. */
export function DetailedRatings({ dimensions, count }: { dimensions: ReviewDimensions; count: number }) {
  return (
    <div className="flex flex-col gap-stack-sm">
      <h3 className="type-label text-fg">{t('Detailed seller ratings')}</h3>
      <p className="type-caption text-fg-muted">{tn(count, 'Average from {n} review of this seller’s items', 'Average from {n} reviews of this seller’s items')}</p>
      <ul className="grid gap-x-stack-xl gap-y-stack-xs md:grid-cols-2">
        {DIMENSIONS.map(({ key, label }) => (
          <li key={key} className="flex items-center gap-stack-sm type-body-sm">
            <span className="w-32 shrink-0 text-fg-muted">{label}</span>
            <Progress value={dimensions[key]} max={5} aria-hidden className="flex-1" />
            <span className="tabular-nums">
              {dimensions[key].toFixed(1)}
              <span className="sr-only"> {t('out of 5')}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
