import { Skeleton } from '@/components/app/skeleton';

export function HomeLoading() {
  return (
    <div role="status" aria-label="Loading listings" className="flex flex-col gap-stack-xl">
      <Skeleton className="h-5 w-64" />
      <div className="grid grid-cols-3 gap-stack-grid sm:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-24" />)}
      </div>
      <div className="grid grid-cols-2 gap-stack-grid md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="aspect-square h-auto" />)}
      </div>
    </div>
  );
}
