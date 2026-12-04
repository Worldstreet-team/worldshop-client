import type { ReactNode } from 'react';

export function SectionHead({ id, eyebrow, title, children }: { id: string; eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-stack-md">
      <div className="flex min-w-0 flex-col gap-1">
        {eyebrow && <p className="type-overline text-fg-muted">{eyebrow}</p>}
        <h2 id={id} className="type-section">{title}</h2>
      </div>
      {children && <div className="flex shrink-0 items-center gap-stack-xs">{children}</div>}
    </div>
  );
}
