import { Link } from 'react-router-dom';
import { ShieldAlertIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/app/spinner';
import { cn } from '@/lib/utils';

/**
 * The screens the three route guards share.
 *
 * ProtectedRoute, AdminRoute and VendorRoute each need a "still resolving" and
 * a "you are not allowed in" state, and were carrying three near-identical
 * copies of both. Keeping them here means a change to the gate's look happens
 * once, and the guards stay about the access rules they actually differ on.
 */

/** Clerk is initializing, or a profile/store lookup is still in flight. */
export function GateLoading() {
  return <Spinner label="Loading…" className="min-h-[60dvh] content-center" />;
}

interface GateBlockedProps {
  title: string;
  message: string;
  /** Where the primary action goes. Omit for a dead end (e.g. a ban). */
  actionTo?: string;
  actionLabel?: string;
  /** Danger tone for terminal states like a ban, neutral for a sign-in prompt. */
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
