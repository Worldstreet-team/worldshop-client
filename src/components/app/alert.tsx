import type { ReactNode } from 'react';
import { AlertCircleIcon, InfoIcon } from '@worldstreet/icons';
import { cn } from '@/lib/utils';

export function Alert({ tone = 'error', children }: { tone?: 'error' | 'info'; children: ReactNode }) {
  const Icon = tone === 'error' ? AlertCircleIcon : InfoIcon;
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-icon-gap rounded-control p-card-sm type-body-sm',
        tone === 'error' ? 'bg-error-bg-subtle text-error-text' : 'bg-info-bg-subtle text-info-text',
      )}
    >
      <Icon aria-hidden className="mt-0.5 size-icon-sm shrink-0" />
      <span>{children}</span>
    </div>
  );
}
