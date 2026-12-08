import { useEffect, useState } from 'react';
import { FlagIcon, ShareIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { t } from '@/shared/i18n';

type Props = {
  price: string;
  total?: string;
  action: { label: string; href: string };
  onShare: () => void;
  onReport: () => void;
};

/** On phones, once the buy box's buttons scroll away, the price and the main action stay at the bottom. */
export function StickyBar({ price, total, action, onShare, onReport }: Props) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // Scroll position, not an IntersectionObserver: a fling from below the fold to past it never "intersects".
    const check = () => {
      const target = document.getElementById('buybox-actions')?.querySelector('a, button');
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--shop-header-h')) || 0;
      if (target) setShown(target.getBoundingClientRect().bottom < header);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);

  return (
    <div
      inert={!shown}
      aria-hidden={!shown}
      className={cn(
        'fixed inset-x-0 bottom-0 z-sticky flex items-center gap-stack-xs border-t border-line-subtle bg-canvas px-gutter py-stack-sm pb-[max(var(--spacing-stack-sm),env(safe-area-inset-bottom))] transition-transform motion-reduce:transition-none md:hidden',
        !shown && 'translate-y-full',
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate type-label tabular-nums">{price}</span>
        {total && <span className="truncate type-caption text-fg-muted">{total}</span>}
      </div>
      <Button type="button" variant="ghost" size="icon" aria-label={t('Share')} onClick={onShare}><ShareIcon /></Button>
      <Button type="button" variant="ghost" size="icon" aria-label={t('Report this listing')} onClick={onReport}><FlagIcon /></Button>
      <Button asChild>
        {action.href.startsWith('#') ? <a href={action.href}>{action.label}</a> : <Link to={action.href}>{action.label}</Link>}
      </Button>
    </div>
  );
}
