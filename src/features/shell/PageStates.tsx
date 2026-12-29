import { Skeleton } from '@/components/app/skeleton';
import { ListingCardSkeleton } from '@/features/marketplace/skeletons';
import { Button } from '@/components/ui/button';
import { t } from '@/shared/i18n';

const TILE_GRID = 'grid grid-cols-2 gap-x-stack-grid gap-y-stack-lg md:grid-cols-3 xl:grid-cols-4';

function Tiles({ count, className = TILE_GRID }: { count: number; className?: string }) {
  return (
    <div className={className}>
      {Array.from({ length: count }, (_, i) => <ListingCardSkeleton key={i} />)}
    </div>
  );
}

function Rows({ count }: { count: number }) {
  return (
    <div className="flex flex-col gap-stack-md">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-stack-sm">
          <Skeleton className="size-avatar-md shrink-0 rounded-pill" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-3 w-2/5" />
            <Skeleton className="h-3 w-4/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ResultsLoading() {
  return (
    <div role="status" aria-label={t('Loading results')} className="flex gap-stack-xl">
      <div className="hidden w-64 shrink-0 flex-col gap-stack-xl lg:flex">
        {Array.from({ length: 4 }, (_, group) => (
          <div key={group} className="flex flex-col gap-stack-sm">
            <Skeleton className="h-4 w-28" />
            {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-3 w-40" />)}
          </div>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-stack-lg">
        <div className="flex flex-wrap items-end justify-between gap-stack-md">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-7 w-64 max-w-full" />
            <Skeleton className="h-3 w-40" />
          </div>
          <div className="flex items-center gap-stack-sm">
            <Skeleton className="h-control-md w-24 rounded-pill lg:hidden" />
            <Skeleton className="h-control-md w-32 rounded-pill" />
            <Skeleton className="h-control-md w-20 rounded-pill" />
          </div>
        </div>
        <Tiles count={8} />
      </div>
    </div>
  );
}

export function GridLoading({ label = t('Loading') }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="flex flex-col gap-stack-lg">
      <Skeleton className="h-9 w-56 max-w-full" />
      <div className="flex gap-stack-sm">
        <Skeleton className="h-control-md w-24 rounded-pill" />
        <Skeleton className="h-control-md w-24 rounded-pill" />
      </div>
      <Tiles count={8} />
    </div>
  );
}

export function ListLoading({ label = t('Loading') }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="flex max-w-3xl flex-col gap-stack-lg">
      <Skeleton className="h-9 w-56 max-w-full" />
      <Rows count={6} />
    </div>
  );
}

export function ArticleLoading({ label = t('Loading') }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="flex max-w-3xl flex-col gap-stack-lg">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-9 w-80 max-w-full" />
      <div className="flex flex-col gap-3">
        {['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-3/4', 'w-5/6'].map((width, i) => <Skeleton key={i} className={`h-3 ${width}`} />)}
      </div>
      <div className="flex flex-col gap-stack-sm">
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-control-lg" />)}
      </div>
    </div>
  );
}

export function StoreLoading() {
  return (
    <div role="status" aria-label={t('Loading shop')} className="flex flex-col gap-stack-xl">
      <div className="flex flex-wrap items-center gap-stack-md">
        <Skeleton className="size-avatar-xl shrink-0 rounded-pill" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Skeleton className="h-7 w-56 max-w-full" />
          <Skeleton className="h-5 w-32 rounded-pill" />
          <Skeleton className="h-3 w-64 max-w-full" />
        </div>
        <div className="flex gap-stack-sm max-sm:w-full">
          <Skeleton className="h-control-md w-28 rounded-pill max-sm:flex-1" />
          <Skeleton className="h-control-md w-28 rounded-pill max-sm:flex-1" />
        </div>
      </div>
      <div className="flex flex-col gap-stack-lg">
        <div className="flex gap-stack-md">
          {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-control-md w-24 rounded-pill" />)}
        </div>
        <Tiles count={10} className="grid grid-cols-2 items-start gap-stack-grid md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" />
      </div>
    </div>
  );
}

export function InboxLoading() {
  return (
    <div role="status" aria-label={t('Loading messages')} className="flex min-h-0 flex-1 flex-col gap-stack-md">
      <Skeleton className="h-10 w-48 shrink-0" />
      <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-1 gap-stack-lg overflow-hidden md:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)_17rem]">
        <div className="flex min-h-0 flex-col gap-stack-md">
          <Skeleton className="h-control-md rounded-pill" />
          <Rows count={6} />
        </div>
        <div className="flex min-h-0 flex-col gap-stack-md max-md:hidden">
          <div className="flex items-center gap-stack-sm">
            <Skeleton className="size-avatar-md shrink-0 rounded-pill" />
            <Skeleton className="h-4 w-40" />
          </div>
          <div className="flex flex-1 flex-col justify-end gap-stack-sm">
            <Skeleton className="h-12 w-3/5 rounded-card" />
            <Skeleton className="h-12 w-2/5 self-end rounded-card" />
            <Skeleton className="h-16 w-1/2 rounded-card" />
            <Skeleton className="h-12 w-2/5 self-end rounded-card" />
          </div>
          <Skeleton className="h-control-lg rounded-pill" />
        </div>
        <div className="flex min-h-0 flex-col gap-stack-md max-xl:hidden">
          <Skeleton className="aspect-4/3 h-auto rounded-panel" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-5 w-2/5" />
          <Skeleton className="h-control-md rounded-pill" />
        </div>
      </div>
    </div>
  );
}

export function PageError({ what }: { what: string }) {
  return (
    <div role="alert" className="mx-auto flex w-full max-w-page flex-col items-start gap-stack-sm px-gutter py-section">
      <h1 className="type-heading-2">{t('Couldn’t load {what}', { what })}</h1>
      <p className="type-body text-fg-muted">{t('Check your connection and try again.')}</p>
      <Button type="button" onClick={() => window.location.reload()}>{t('Try again')}</Button>
    </div>
  );
}
