import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** The centred "it worked" / "this link is dead" screen of the admin sign-in pages. */
export function AuthStatus({ icon, title, message, danger, children }: {
  icon: ReactNode;
  title: string;
  message: string;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="grid justify-items-center gap-stack-sm text-center">
      <span className={cn('[&_svg]:size-icon-2xl', danger ? 'text-error-text' : 'text-brand-text')}>{icon}</span>
      <h1 className="type-heading-2">{title}</h1>
      <p className="type-body-sm text-fg-secondary">{message}</p>
      <div className="mt-stack-sm">{children}</div>
    </div>
  );
}
