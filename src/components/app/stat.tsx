import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

// worldstreet ships no stat figure
export function Stats({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-stack-lg lg:grid-cols-4">{children}</div>;
}

export function Stat({ label, value, note, alert, noteClassName }: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  alert?: boolean;
  noteClassName?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-stack-xs">
      <span className="type-label-sm text-fg-muted">{label}</span>
      <span className={cn('type-heading-1 tabular-nums', alert ? 'text-error-text' : 'text-fg')}>{value}</span>
      {note && <span className={cn('type-caption text-fg-muted', noteClassName)}>{note}</span>}
    </div>
  );
}
