import { ArrowRightIcon, StoreIcon } from '@worldstreet/icons';
import { Link, useLocation } from 'react-router-dom';
import { CategoryNav, type CategoryNavItem } from '@/components/patterns/category-nav-01/category-nav';
import { Button } from '@/components/ui/button';
import type { NavCategory } from '@ws/features/shell/categories';
import { t } from '@/shared/i18n';
import { NAV_LINKS, SELL_HREF, navItems, useIsActive } from './model';

const HIDE = [undefined, undefined, undefined, 'max-lg:hidden', 'max-lg:hidden', 'max-xl:hidden', 'max-xl:hidden'];

export function SellButton({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Button asChild size={compact ? 'sm' : 'default'} className={className}>
      <Link to={SELL_HREF}>
        <StoreIcon aria-hidden />
        {compact ? t('Sell') : t('Sell on WorldStore')}
        {!compact && <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />}
      </Link>
    </Button>
  );
}

export function NavMenu({ categories }: { categories: readonly NavCategory[] }) {
  const { key } = useLocation();
  const isActive = useIsActive();
  const items = navItems(categories);
  const menus: CategoryNavItem[] = NAV_LINKS.map((link, i) => ({ ...link, className: HIDE[i] }));

  return (
    <CategoryNav
      key={key}
      items={items}
      menus={menus}
      label={t('All categories')}
      allHref="/categories"
      isActive={isActive}
      end={<SellButton className="my-1 shrink-0" />}
    />
  );
}
