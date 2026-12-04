import type { ReactNode } from 'react';
import { Label } from '@/components/ui/label';

/** A label, its control, then a hint or the validation message. */
export function Field({ label, htmlFor, hint, error, children, className }: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="flex flex-col gap-stack-xs">
        {htmlFor ? <Label htmlFor={htmlFor}>{label}</Label> : <span className="type-label">{label}</span>}
        {children}
        {hint && <p id={htmlFor && `${htmlFor}-hint`} className="type-caption text-fg-muted">{hint}</p>}
        {error && <p id={htmlFor && `${htmlFor}-error`} role="alert" className="type-caption text-error-text">{error}</p>}
      </div>
    </div>
  );
}
