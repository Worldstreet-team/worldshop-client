import type { ReactNode } from 'react';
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

export function ShellSkeleton({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <div className="h-10 bg-brand-solid" />
      <div className="mx-auto flex w-full max-w-page flex-col gap-stack-sm px-gutter py-stack-sm">
        <div className="flex items-center gap-stack-md">
          <Skeleton className="size-control-md shrink-0 md:hidden" />
          <Skeleton className="h-control-md w-36 shrink-0" />
          <Skeleton className="h-control-md w-32 shrink-0 max-lg:hidden" />
          <Skeleton className="h-control-lg flex-1 rounded-pill max-md:hidden" />
          <div className="ms-auto flex items-center gap-stack-sm">
            <Skeleton className="h-control-md w-24 rounded-pill max-lg:hidden" />
            {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className={cn('size-control-md rounded-pill', i > 0 && 'max-md:hidden')} />)}
            <Skeleton className="size-control-md rounded-pill" />
          </div>
        </div>
        <Skeleton className="h-control-lg rounded-pill md:hidden" />
        <div className="flex items-center gap-stack-lg max-md:hidden">
          {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-4 w-20" />)}
          <Skeleton className="ms-auto h-control-md w-44 rounded-pill" />
        </div>
      </div>
      <div className="mx-auto w-full max-w-page flex-1 px-gutter py-card-sm">{children}</div>
    </div>
  );
}
