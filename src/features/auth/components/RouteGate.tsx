import { Link } from 'react-router-dom';
import { ShieldAlertIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { PageSkeleton } from '@/components/app/page-skeleton';
import { cn } from '@/lib/utils';

export function GateLoading() {
  return <PageSkeleton className="min-h-[60dvh]" />;
}

interface GateBlockedProps {
  title: string;
  message: string;
  actionTo?: string;
  actionLabel?: string;
  tone?: 'neutral' | 'danger';
}

export function GateBlocked({ title, message, actionTo, actionLabel, tone = 'neutral' }: GateBlockedProps) {
  return (
    <div className="mx-auto flex min-h-[60dvh] w-full max-w-md flex-col items-center justify-center gap-stack-sm px-gutter py-section text-center">
      <ShieldAlertIcon aria-hidden className={cn('size-icon-md', tone === 'danger' ? 'text-error-text' : 'text-fg-muted')} />
      <h1 className="type-heading-3">{title}</h1>
      <p className="text-fg-muted">{message}</p>
      {actionTo && actionLabel && (
        <Button asChild>
          <Link to={actionTo}>{actionLabel}</Link>
        </Button>
      )}
    </div>
  );
}
