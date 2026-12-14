import { BellIcon, CategoriesIcon, HeadsetIcon, HomeIcon, MenuIcon, StoreIcon } from '@worldstreet/icons';
import { useLocation } from 'react-router-dom';
import { CategoryDrawer } from '@/components/patterns/category-nav-01/category-drawer';
import { Button } from '@/components/ui/button';
import type { NavCategory } from '@ws/features/shell/categories';
import { t } from '@/shared/i18n';
import { ACCOUNT_PLACES } from '../accountPlaces';
import { CurrencyControl, LanguageControl } from './LocaleControls';
import { NAV_LINKS, SELL_HREF, navItems, useHeaderCounts } from './model';

const withCount = (label: string, n: number) => (n > 0 ? `${label} · ${n > 99 ? '99+' : n}` : label);

export function MobileDrawer({ categories, className }: { categories: readonly NavCategory[]; className?: string }) {
  const { key } = useLocation();
  const { saved, messages } = useHeaderCounts();

  const links = [
    { label: t('Home'), href: '/', icon: <HomeIcon aria-hidden /> },
    { label: t('Sell on WorldStore'), href: SELL_HREF, icon: <StoreIcon aria-hidden /> },
    { label: t('All categories'), href: '/categories', icon: <CategoriesIcon aria-hidden /> },
    ...NAV_LINKS.slice(1),
    { label: t('Help & Contact'), href: '/help', icon: <HeadsetIcon aria-hidden /> },
    { label: t('Notifications'), href: '/notifications', icon: <BellIcon aria-hidden /> },
    ...ACCOUNT_PLACES.map(({ icon: Icon, label, href }) => ({
      href,
      label: href === '/saved' ? withCount(label, saved) : href === '/inbox' ? withCount(label, messages) : label,
      icon: <Icon aria-hidden />,
    })),
  ];

  return (
    <div className={className}>
      <CategoryDrawer
        key={key}
        items={navItems(categories)}
        label={t('Categories')}
        accountLinks={links}
        footer={
          <div className="mt-stack-sm flex flex-col">
            <LanguageControl trigger="row" />
            <CurrencyControl trigger="row" />
          </div>
        }
        trigger={
          <Button type="button" variant="ghost" size="icon-lg" data-header-icon="" aria-label={t('Menu')}>
            <MenuIcon aria-hidden className="size-icon-md" />
          </Button>
        }
      />
    </div>
  );
}
