import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export function Money({ unit = '₦', after, className, ...props }: React.ComponentProps<typeof Input> & { unit?: string; after?: boolean }) {
  return (
    <div className="relative">
      <span aria-hidden className={cn('pointer-events-none absolute top-1/2 -translate-y-1/2 type-body-sm text-fg-muted', after ? 'right-control-x' : 'left-control-x')}>{unit}</span>
      <Input type="number" min="0" inputMode="numeric" className={cn('w-full tabular-nums', after ? 'pr-8' : 'pl-8', className)} {...props} />
    </div>
  );
}
