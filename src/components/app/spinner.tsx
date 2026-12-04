import { cn } from '@/lib/utils';

// worldstreet ships no spinner
export function Spinner({ label, className }: { label: string; className?: string }) {
  return (
    <div role="status" className={cn('grid justify-items-center gap-stack-sm', className)}>
      <span
        aria-hidden
        className="size-icon-lg animate-spin rounded-full border-2 border-line border-t-brand-solid motion-reduce:animate-none"
      />
      <p className="type-body-sm text-fg-muted">{label}</p>
    </div>
  );
}
