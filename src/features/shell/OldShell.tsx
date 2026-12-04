import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * The attributes the pre-WorldStreet styles hang off, scoped to whatever has not
 * moved yet so none of it reaches the new shell. `contents` leaves the box out, for
 * overlays that position themselves. Delete with the last of the old screens.
 */
export function OldShell({ enabled = true, contents, children }: { enabled?: boolean; contents?: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(contents ? 'contents' : 'flex flex-1 flex-col', enabled && 'cx-root')}
      data-theme={enabled ? 'dark' : undefined}
      data-brand={enabled ? 'worldstreet' : undefined}
    >
      {children}
    </div>
  );
}
