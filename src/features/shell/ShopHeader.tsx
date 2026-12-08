import { useEffect, useRef } from 'react';
import { HeartIcon, MenuIcon } from '@worldstreet/icons';
import { Link, useLocation } from 'react-router-dom';
import { CategoryDrawer } from '@/components/patterns/category-nav-01/category-drawer';
import { CategoryNav, type CategoryNavItem } from '@/components/patterns/category-nav-01/category-nav';
import { Button } from '@/components/ui/button';
import type { NavCategory } from '@ws/features/shell/categories';
import { AccountMenu } from './AccountMenu';
import { ACCOUNT_PLACES } from './accountPlaces';
import { categoryIcon } from './categoryIcons';
import { LocationControl } from './LocationControl';
import { Logo } from './Logo';
import { Notifications } from './Notifications';
import { PreferencesControl } from './PreferencesControl';
import { HeaderSearch } from './SearchBox';
import { useSpaLinks } from './useSpaLinks';
import { t } from '@/shared/i18n';

/* The marketplace's two levels of navigation: the top bar (logo, search, account)
   stays with the page, and the category bar under it scrolls away. On phones the
   second level is behind the menu button. */

type Props = {
  categories: readonly NavCategory[];
  trending: readonly string[];
};

const SERVICE_LINKS = [
  { label: t('Deals'), href: '/search?sort=discount' },
  { label: t('Sell'), href: '/sell/new' },
  { label: t('Help & Contact'), href: '/help' },
];

export function ShopHeader({ categories, trending }: Props) {
  const { pathname, key } = useLocation();
  const onLinkClick = useSpaLinks();
  const bar = useRef<HTMLElement>(null);

  // Sticky bars and scroll targets on other pages sit below the header.
  useEffect(() => {
    const el = bar.current!;
    const size = new ResizeObserver(() => document.documentElement.style.setProperty('--shop-header-h', `${el.offsetHeight}px`));
    size.observe(el);
    return () => size.disconnect();
  }, []);

  const items: CategoryNavItem[] = categories.map((c) => {
    const Icon = categoryIcon(c.id);
    const href = `/search?cat=${c.id}`;
    return {
      label: c.name,
      href,
      icon: <Icon aria-hidden className="size-icon-md" />,
      image: c.photo ? { src: c.photo, alt: '' } : undefined,
      groups: c.listings.length
        ? [{ title: t('New in {name}', { name: c.name }), href, links: c.listings.map((l) => ({ label: `${l.title} · ${l.price}`, href: l.href })) }]
        : undefined,
    };
  });
  const menuLinks = [
    { label: t('Home'), href: '/' },
    { label: t('All categories'), href: '/categories' },
    ...SERVICE_LINKS,
    { label: t('Notifications'), href: '/notifications' },
    // the drawer draws `icon` as it is, so it needs an element, not the component
    ...ACCOUNT_PLACES.map(({ icon: Icon, ...place }) => ({ ...place, icon: <Icon aria-hidden /> })),
  ];

  // Inbox and offers fill the screen with the chat.
  const showCategories = !['/inbox', '/offers'].some((p) => pathname.startsWith(p));

  return (
    <>
      <header ref={bar} className="sticky top-0 z-header bg-canvas" onClick={onLinkClick}>
        <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-stack-xs gap-y-stack-xs px-gutter py-stack-xs md:gap-x-stack-md md:flex-nowrap md:py-stack-sm">
          <div className="md:hidden">
            <CategoryDrawer
              key={key}
              items={items}
              label={t('Categories')}
              accountLinks={menuLinks}
              trigger={<Button type="button" variant="ghost" size="icon-lg" aria-label={t('Menu')}><MenuIcon /></Button>}
            />
          </div>
          <Logo />
          {/* phones have no second bar */}
          <div className="min-w-0 flex-1 md:hidden"><LocationControl /></div>
          <div className="order-last w-full md:order-none md:flex-1">
            <HeaderSearch trending={trending} />
          </div>
          <div className="ml-auto flex items-center gap-1">
            <Button asChild variant="ghost" size="icon-lg">
              <Link to="/saved" aria-label={t('Watchlist')}><HeartIcon className="size-icon-md" data-filled={pathname === '/saved'} /></Link>
            </Button>
            <Notifications className="max-md:hidden" />
            <AccountMenu />
          </div>
        </div>
      </header>
      {showCategories && items.length > 0 && (
        <div className="hidden border-b border-line-subtle bg-canvas md:block" onClick={onLinkClick}>
          <CategoryNav key={key} items={items} links={SERVICE_LINKS} label={t('Categories')} allHref="/categories" end={<PreferencesControl location />} />
        </div>
      )}
    </>
  );
}
