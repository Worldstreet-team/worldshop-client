import { cn } from '@/lib/utils';

// worldstreet ships no skeleton
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-control bg-surface-hover motion-reduce:animate-none', className)} />;
}
