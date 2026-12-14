import { Skeleton } from '@/components/app/skeleton';
import { cn } from '@/lib/utils';

type Layout = 'card' | 'row';

function Line({ box, bar = 'h-3', width }: { box: string; bar?: string; width: string }) {
  return (
    <div className={cn('flex items-center', box)}>
      <Skeleton className={cn(bar, width)} />
    </div>
  );
}

export function ListingCardSkeleton({ layout = 'card', extraLine = false }: { layout?: Layout; extraLine?: boolean }) {
  if (layout === 'row') {
    return (
      <div className="flex items-start">
        <Skeleton className="aspect-square h-auto w-32 shrink-0 rounded-panel" />
        <div className="flex min-w-0 flex-1 flex-col gap-2 pl-card-sm">
          <Line box="h-5" width="w-1/3" />
          <Line box="h-6" bar="h-4" width="w-5/6" />
          <Line box="h-6" bar="h-4" width="w-2/5" />
          <Line box="h-4" width="w-3/5" />
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col">
      <Skeleton className="aspect-square h-auto w-full rounded-panel" />
      <div className="flex flex-col gap-2 pt-stack-sm">
        <Line box="h-5" width="w-1/3" />
        <Line box="h-6" bar="h-4" width="w-4/5" />
        <Line box="h-6" bar="h-4" width="w-2/5" />
        <div className="flex flex-col gap-1">
          {extraLine && <Line box="h-4" width="w-1/4" />}
          <Line box="h-4" width="w-3/5" />
        </div>
      </div>
    </div>
  );
}

export function SellerTileSkeleton() {
  return (
    <div className="flex h-full flex-col items-center gap-stack-sm rounded-card bg-surface-default p-card-sm">
      <Skeleton className="size-avatar-xl rounded-pill bg-surface-strong" />
      <div className="flex w-full flex-col items-center gap-1">
        <Line box="h-5 w-full justify-center" bar="h-3 bg-surface-strong" width="w-2/3" />
        <Line box="h-5 w-full justify-center" bar="h-3 bg-surface-strong" width="w-1/3" />
        <Line box="h-4 w-full justify-center" bar="h-3 bg-surface-strong" width="w-1/2" />
        <Line box="h-4 w-full justify-center" bar="h-3 bg-surface-strong" width="w-1/3" />
      </div>
      <Skeleton className="mt-auto h-control-sm w-full rounded-pill bg-surface-strong" />
    </div>
  );
}
