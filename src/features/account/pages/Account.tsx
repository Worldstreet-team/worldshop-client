import { useEffect, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { AddCircle, Bookmark, ChevronRight, Comment, Shop, User } from 'reicon-react';
import { useAuthStore } from '@/features/auth/store/authStore';
import { storeService, type MyStore } from '@/features/stores/api';
import { savedListings } from '@/features/listings/savedListings';
import { useUnreadCount } from '@/features/chat/hooks/useUnreadCount';
import { usePageTitle } from '@/shared/hooks/usePageTitle';

type Row = { to: string; Icon: typeof User; title: string; detail: string };

export default function AccountPage() {
  usePageTitle('My account');
  const { user, isAuthenticated } = useAuthStore();
  const unread = useUnreadCount(isAuthenticated);
  const saved = useSyncExternalStore(savedListings.subscribe, savedListings.count);

  // Owning a store is what makes someone a seller now: the profile's
  // `isVendor` flag is no longer set for anyone, so it cannot drive this.
  const [store, setStore] = useState<MyStore | null>(null);
  useEffect(() => {
    let cancelled = false;
    storeService
      .getMyStore()
      .then((res) => {
        if (!cancelled) setStore(res.data);
      })
      .catch(() => {
        // 404 = no store yet, which is the common case.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const rows: Row[] = [
    { to: '/inbox', Icon: Comment, title: 'Messages', detail: unread > 0 ? `${unread} unread` : 'Your conversations with sellers' },
    { to: '/saved', Icon: Bookmark, title: 'Saved listings', detail: saved > 0 ? `${saved} saved on this device` : 'Nothing saved yet' },
    { to: '/account/profile', Icon: User, title: 'Profile', detail: 'Your name, phone and details' },
    store
      ? { to: '/vendor', Icon: Shop, title: store.name, detail: store.isPubliclyVisible ? 'Manage your shop' : 'Not visible to buyers yet' }
      : { to: '/vendor/register', Icon: AddCircle, title: 'Open a shop', detail: 'List what you sell and reach buyers' },
  ];

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-stack-lg">
      <header className="flex flex-col gap-stack-xs">
        <h1 className="type-heading-1">{user?.firstName ? `Welcome back, ${user.firstName}` : 'My account'}</h1>
        <p className="text-fg-muted">Your messages, saved listings and profile in one place.</p>
      </header>
      <ul className="flex flex-col gap-1">
        {rows.map(({ to, Icon, title, detail }) => (
          <li key={to}>
            <Link to={to} className="flex items-center gap-stack-md rounded-control p-stack-sm hover:bg-surface-hover">
              <span className="grid size-control-lg shrink-0 place-items-center rounded-pill bg-surface-hover">
                <Icon aria-hidden className="size-icon-sm" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate type-label">{title}</span>
                <span className="block type-body-sm text-fg-muted">{detail}</span>
              </span>
              <ChevronRight aria-hidden className="size-icon-sm shrink-0 text-fg-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
