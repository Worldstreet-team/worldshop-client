import { TagIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/app/skeleton';
import { Button } from '@/components/ui/button';
import { t } from '@/shared/i18n';

export function ListingLoading() {
  return (
    <div role="status" aria-busy="true" aria-label={t('Loading listing')} className="flex flex-col gap-stack-lg">
      <Skeleton className="h-5 w-48" />
      <div className="grid items-start gap-stack-lg lg:grid-cols-12">
        <Skeleton className="aspect-4/3 h-auto lg:col-span-7" />
        <div className="flex flex-col gap-stack-md lg:col-span-5">
          <Skeleton className="h-8 w-5/6" />
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-10 w-2/5" />
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      </div>
    </div>
  );
}

/** Missing, or removed by moderation: either way the buyer gets a way on. */
export function ListingNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-page flex-col items-center gap-stack-sm px-gutter py-section text-center">
      <TagIcon aria-hidden className="size-icon-md text-fg-muted" />
      <h1 className="type-heading-2">{t('This listing isn’t available')}</h1>
      <p className="type-body text-fg-muted">{t('It may have been removed, or the link is wrong. Removed listings can’t be bought or viewed.')}</p>
      <div className="flex flex-wrap justify-center gap-stack-sm">
        <Button asChild><Link to="/search">{t('Search for something similar')}</Link></Button>
        <Button asChild variant="ghost"><Link to="/categories">{t('Browse categories')}</Link></Button>
      </div>
    </div>
  );
}
