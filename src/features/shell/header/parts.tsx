import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function HeaderTip({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="bottom" className="pointer-coarse:hidden">{label}</TooltipContent>
    </Tooltip>
  );
}

export function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <Badge aria-hidden className="pointer-events-none absolute -end-0.5 top-0.5 h-5 min-w-5 px-1 tabular-nums ring-2 ring-inverse-solid">
      {count > 99 ? '99+' : count}
    </Badge>
  );
}
