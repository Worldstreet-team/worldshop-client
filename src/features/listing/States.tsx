import { TagIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/app/skeleton';
import { Button } from '@/components/ui/button';
import { t } from '@/shared/i18n';

export function ListingLoading() {
  return (
    <div role="status" aria-busy="true" aria-label={t('Loading listing')} className="flex flex-col gap-stack-md">
      <Skeleton className="h-5 w-64 max-w-full" />
      <div className="grid items-start gap-x-stack-lg gap-y-stack-xl lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-stack-sm lg:col-span-7">
          <Skeleton className="aspect-4/3 h-auto w-full rounded-card" />
          <div className="flex gap-stack-sm">
            {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="size-16 rounded-panel" />)}
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-stack-xl lg:col-span-5 lg:col-start-8 lg:ps-stack-lg">
          <div className="flex flex-col gap-stack-lg">
            <div className="flex flex-col gap-stack-xs">
              <Skeleton className="h-7 w-5/6" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-2/5" />
            </div>
            <div className="flex flex-col gap-2">
              <Skeleton className="h-10 w-1/2" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-2/5" />
            </div>
            <div className="flex flex-col gap-stack-xs">
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <Skeleton className="h-control-md w-1/2" />
            <Skeleton className="h-control-lg rounded-pill" />
            <Skeleton className="h-10" />
          </div>
          <div className="flex flex-col gap-stack-sm">
            <Skeleton className="h-5 w-32" />
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="grid grid-cols-3 gap-stack-sm">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="col-span-2 h-4 w-32" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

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
