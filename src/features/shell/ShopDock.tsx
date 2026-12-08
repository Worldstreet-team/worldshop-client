import type { ElementType, MouseEvent } from 'react';
import { HomeIcon, InboxIcon, PlusCircleIcon, SearchIcon } from '@worldstreet/icons';
import { Link, useLocation } from 'react-router-dom';
import { WsDock } from '@/platform-nav/nav/dock';
import type { RailLinkProps } from '@/platform-nav/nav/rail';
import { requireAuth, useSession } from '@ws/features/auth/session';
import { t } from '@/shared/i18n';

/* The shared WorldStreet phone dock: Home, Search | Sell, Inbox around the round WorldStreet button.
   Guests get it too; Sell and Inbox ask them to sign in first. Hidden on a listing (the sticky buy bar
   takes its place), in the sell flow and in the Seller Hub. */

/** The kit's dock links by `href`; react-router's Link takes `to`. */
const DockLink: ElementType<RailLinkProps> = ({ href, ...rest }: RailLinkProps) => <Link to={href} {...rest} />;

const starts = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);

export function ShopDock() {
  const { pathname } = useLocation();
  const { signedIn } = useSession();
  if (starts(pathname, '/sell') || starts(pathname, '/vendor') || starts(pathname, '/listing')) return null;

  // a guest's tap on an account-only tab opens the sign-in sheet; signed in, the link just opens
  const gated = (reason: string) => (signedIn ? undefined : (e: MouseEvent) => { e.preventDefault(); requireAuth(reason, () => {}); });
  return (
    <WsDock
      current="shop"
      name="WorldStore"
      linkAs={DockLink}
      items={[
        { href: '/', label: t('Home'), icon: <HomeIcon aria-hidden />, active: pathname === '/' },
        { href: '/search', label: t('Search'), icon: <SearchIcon aria-hidden />, active: starts(pathname, '/search') },
        { href: '/sell/new', label: t('Sell'), icon: <PlusCircleIcon aria-hidden />, onClick: gated('sell an item') },
        { href: '/inbox', label: t('Inbox'), icon: <InboxIcon aria-hidden />, active: starts(pathname, '/inbox'), onClick: gated('see your messages') },
      ]}
    />
  );
}
