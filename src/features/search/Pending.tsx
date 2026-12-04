import type { ReactNode } from 'react';
import { useIsFetching } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

/** While a new sort or filter loads, the current results stay, dimmed and marked busy. */
export function Pending({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation();
  const pending = useIsFetching({ queryKey: ['ws-page', 'search', pathname, search] }) > 0;
  return (
    <div aria-busy={pending || undefined} className={cn('flex flex-col gap-stack-lg', pending && 'opacity-dim')}>
      {children}
    </div>
  );
}
