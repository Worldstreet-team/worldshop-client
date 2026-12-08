import { Skeleton } from '@/components/app/skeleton';
import { t } from '@/shared/i18n';

export function HomeLoading() {
  return (
    <div role="status" aria-label={t('Loading listings')} className="flex flex-col gap-stack-xl">
      <Skeleton className="hidden h-104 md:block" />
      <div className="grid grid-cols-2 gap-stack-grid md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="aspect-square h-auto" />)}
      </div>
    </div>
  );
}
