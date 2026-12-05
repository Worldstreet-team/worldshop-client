import type { ReactNode } from 'react';
import { PackageIcon, WarningIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/features/marketplace/EmptyState';
import { cn } from '@/lib/utils';
import { errorText } from '@ws/features/sell/live';

export function Thumb({ src }: { src: string }) {
  return src ? (
    <img src={src} alt="" className="size-control-lg shrink-0 rounded-sm object-cover" />
  ) : (
    <span aria-hidden className="grid size-control-lg shrink-0 place-items-center rounded-sm bg-surface-hover">
      <PackageIcon className="size-icon-sm text-fg-muted" />
    </span>
  );
}

export function Failed({ title, error, retry }: { title: string; error: unknown; retry: () => void }) {
  return (
    <div role="alert">
      <EmptyState level="h1" icon={<WarningIcon />} title={title} action={<Button type="button" onClick={retry}>Try again</Button>}>
        {errorText(error, 'Check your connection and try again.')}
      </EmptyState>
    </div>
  );
}

export function Section({ id, title, action, children, className }: { id: string; title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('flex flex-col gap-stack-sm', className)}>
      <div className="flex items-center justify-between gap-stack-md">
        <h2 id={`${id}-title`} className="type-heading-3">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Row({ photo, title, detail, action }: { photo: string; title: string; detail: ReactNode; action: ReactNode }) {
  return (
    <li className="flex items-center gap-stack-sm">
      <Thumb src={photo} />
      <span className="min-w-0 flex-1">
        <span className="block truncate type-label">{title}</span>
        <span className="block truncate type-caption text-fg-muted">{detail}</span>
      </span>
      {action}
    </li>
  );
}
