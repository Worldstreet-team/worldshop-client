import { useLocation } from 'react-router-dom';
import type { CategoryNavItem } from '@/components/patterns/category-nav-01/category-nav';
import { useUnreadCount } from '@/features/chat/hooks/useUnreadCount';
import { useSession } from '@ws/features/auth/session';
import type { NavCategory } from '@ws/features/shell/categories';
import { useSavedIds } from '@ws/features/saved/store';
import { t } from '@/shared/i18n';
import { categoryIcon } from '../categoryIcons';
import { sectionImage } from '../sectionArt';
import type { SearchOption } from './SearchSuggestions';

export function useHeaderCounts() {
  const { signedIn } = useSession();
  return { saved: useSavedIds().length, messages: useUnreadCount(signedIn) };
}


export const SELL_HREF = '/sell/new';

export const NAV_LINKS = [
  { label: t('Home'), href: '/' },
  { label: t('Near you'), href: '/search?sort=nearest' },
  { label: t('Deals'), href: '/search?sort=discount&show=deal' },
  { label: t('New arrivals'), href: '/search?sort=newest' },
  { label: t('Trending'), href: '/search?sort=popular' },
  { label: t('International'), href: '/search?show=international' },
  { label: t('Sellers'), href: '/stores' },
];


export function navItems(categories: readonly NavCategory[]): CategoryNavItem[] {
  return categories.map((c) => {
    const Icon = categoryIcon(c.id);
    const href = `/search?cat=${c.id}`;
    return {
      label: c.name,
      href,
      icon: <Icon aria-hidden className="size-icon-md" />,
      image: c.photo ? { src: c.photo, alt: '' } : undefined,
      tiles: c.sections.map((s) => ({ label: s.name, href: `${href}&q=${encodeURIComponent(s.name)}`, image: sectionImage(s.id, s.image), icon: <Icon aria-hidden className="size-icon-lg text-fg-muted" /> })),
      groups: c.listings.length
        ? [{ title: t('New in {name}', { name: c.name }), href, links: c.listings.map((l) => ({ label: `${l.title} · ${l.price}`, href: l.href })) }]
        : undefined,
    };
  });
}

export function useIsActive() {
  const { pathname, search } = useLocation();
  const here = new URLSearchParams(search);
  return (href: string) => {
    const url = new URL(href, 'http://local');
    const section = url.pathname.split('/').slice(0, 2).join('/');
    const sameSection = pathname === url.pathname || (!url.search && section !== '' && pathname.startsWith(`${section}/`));
    return sameSection && [...url.searchParams].every(([k, v]) => here.get(k) === v);
  };
}


export const optionKey = (o: SearchOption) => `${o.kind}:${o.term}:${'cat' in o ? o.cat : ''}`;

