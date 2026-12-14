import { cn } from '@/lib/utils';
import { t } from '@/shared/i18n';
import { Skeleton } from './skeleton';

type Props = { label?: string; className?: string };

export function ContentSkeleton({ label = t('Loading'), className }: Props) {
  return (
    <div role="status" aria-label={label} className={cn('flex w-full flex-col gap-stack-lg', className)}>
      <Skeleton className="h-10 w-64 max-w-full" />
      <Skeleton className="h-24" />
      <Skeleton className="h-64" />
    </div>
  );
}

export function PageSkeleton({ label, className }: Props) {
  return (
    <div className={cn('mx-auto w-full max-w-page px-gutter py-stack-lg', className)}>
      <ContentSkeleton label={label} />
    </div>
  );
}

export function FormSkeleton({ label = t('Loading'), className }: Props) {
  return (
    <div role="status" aria-label={label} className={cn('flex w-full flex-col gap-stack-md', className)}>
      <Skeleton className="h-8 w-48 max-w-full" />
      <Skeleton className="h-control-lg" />
      <Skeleton className="h-control-lg" />
      <Skeleton className="h-control-lg w-40 rounded-pill" />
    </div>
  );
}
