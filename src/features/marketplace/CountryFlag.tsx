import { EarthIcon } from '@worldstreet/icons';
import { FLAGS, type Region } from '@/components/ui/flags';
import { cn } from '@/lib/utils';

export function CountryFlag({ code, className }: { code: string; className?: string }) {
  const Flag = code in FLAGS ? FLAGS[code as Region] : null;
  if (!Flag) return <EarthIcon aria-hidden className={cn('size-glyph-sm shrink-0', className)} />;
  return <Flag aria-hidden className={cn('h-3 w-auto shrink-0 rounded-xs', className)} />;
}
