import { Skeleton } from '@/components/app/skeleton';
import { ListingCardSkeleton } from '@/features/marketplace/skeletons';
import { cn } from '@/lib/utils';
import { t } from '@/shared/i18n';

export const CATEGORY_GRID = 'grid grid-cols-4 gap-x-stack-sm gap-y-stack-md md:grid-cols-5 md:gap-stack-grid lg:grid-cols-9';
export const PAIR_BASIS = 'basis-1/2';

export function HeroSkeleton() {
  return (
    <div role="status" aria-label={t('Loading highlights')} className="flex flex-col gap-stack-sm">
      <div className="-mx-gutter flex gap-stack-sm overflow-hidden px-gutter md:hidden">
        <Skeleton className="h-44 w-11/12 shrink-0 rounded-card" />
        <Skeleton className="h-44 w-11/12 shrink-0 rounded-card" />
      </div>
      <div className="flex h-6 items-center justify-center gap-3 md:hidden">
        <Skeleton className="h-2 w-6 rounded-pill" />
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="size-2 rounded-pill" />)}
      </div>
      <Skeleton className="h-104 w-full rounded-card max-md:hidden" />
      <div className="flex h-control-sm items-center justify-between max-md:hidden">
        <div className="flex items-center gap-3">
          <Skeleton className="h-2 w-6 rounded-pill" />
          {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="size-2 rounded-pill" />)}
        </div>
        <div className="flex items-center gap-1">
          {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="size-control-sm rounded-pill" />)}
        </div>
      </div>
    </div>
  );
}

export function CategorySkeleton() {
  return (
    <div role="status" aria-label={t('Loading categories')} className={CATEGORY_GRID}>
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} className={cn('flex min-w-0 flex-col items-center gap-stack-xs md:gap-stack-sm', i >= 9 && 'md:hidden')}>
          <Skeleton className="aspect-square h-auto w-full rounded-card" />
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function TrustSkeleton() {
  return (
    <div className="flex gap-stack-xs overflow-hidden rounded-card bg-surface-default p-stack-sm md:grid md:grid-cols-3 lg:grid-cols-5">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex shrink-0 items-center gap-stack-sm p-stack-sm">
          <Skeleton className="size-icon-lg shrink-0 bg-surface-strong" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3 w-28 bg-surface-strong" />
            <Skeleton className="h-3 w-36 bg-surface-strong" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SectionHeadSkeleton() {
  return (
    <div className="flex items-center gap-stack-sm">
      <Skeleton className="size-control-md shrink-0" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-3 w-56 max-w-full" />
      </div>
    </div>
  );
}

export function ScrollHintSkeleton() {
  return <Skeleton className="h-1 w-10 self-center rounded-pill md:hidden" />;
}

export function HomeLoading() {
  return (
    <div role="status" aria-label={t('Loading')} className="flex flex-col gap-stack-xl">
      <div className="flex flex-col gap-stack-md">
        <HeroSkeleton />
        <TrustSkeleton />
      </div>
      <div className="flex flex-col gap-stack-md">
        <SectionHeadSkeleton />
        <CategorySkeleton />
      </div>
      {Array.from({ length: 2 }, (_, section) => (
        <div key={section} className="flex flex-col gap-stack-md">
          <SectionHeadSkeleton />
          <div className="-ms-stack-grid flex overflow-hidden">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="min-w-0 shrink-0 grow-0 basis-1/2 ps-stack-grid md:basis-1/4 lg:basis-1/5">
                <ListingCardSkeleton />
              </div>
            ))}
          </div>
          <ScrollHintSkeleton />
        </div>
      ))}
    </div>
  );
}
