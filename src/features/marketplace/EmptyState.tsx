import type { ReactNode } from 'react';

type Props = { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode; level?: 'h1' | 'h2' };

/** Nothing here, why, and a way on. */
export function EmptyState({ icon, title, children, action, level: Title = 'h2' }: Props) {
  return (
    <div className="flex flex-col items-center gap-stack-sm py-section text-center">
      <span aria-hidden className="text-fg-muted [&_svg]:size-icon-md">{icon}</span>
      <Title className={Title === 'h1' ? 'type-heading-2' : 'type-heading-4'}>{title}</Title>
      {children && <p className="max-w-md type-body text-fg-muted">{children}</p>}
      {action && <div className="pt-stack-xs">{action}</div>}
    </div>
  );
}
