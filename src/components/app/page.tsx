import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Page({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex w-full max-w-page flex-col gap-stack-lg">{children}</div>;
}

/** The page title, with its actions beside it. */
export function PageHead({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('flex flex-wrap items-center justify-between gap-stack-md', className)}>{children}</div>;
}
