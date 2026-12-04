import { useEffect, useRef, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AddCircle, Category, Comment, Shop, Star, Tag } from 'reicon-react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/vendor', label: 'Overview', Icon: Category },
  { href: '/vendor/listings', label: 'Listings', Icon: Tag },
  { href: '/inbox?as=seller', label: 'Messages', Icon: Comment },
  { href: '/vendor/reviews', label: 'Reviews', Icon: Star },
  { href: '/sell/new', label: 'Create listing', Icon: AddCircle },
  { href: '/vendor/settings', label: 'Shop settings', Icon: Shop },
];

/** The Seller Hub's sidebar on desktop, a scrolling row on phones. */
export function SellerShell({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const activeLink = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    activeLink.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [pathname]);

  return (
    <div className="flex flex-col gap-stack-lg lg:flex-row lg:items-start">
      <nav aria-label="Seller Hub" className="flex min-w-0 flex-col gap-stack-sm lg:w-52 lg:shrink-0">
        <p className="type-label-sm text-fg-muted max-lg:sr-only">Seller Hub</p>
        <ul className="flex gap-1 overflow-x-auto lg:flex-col">
          {NAV.map(({ href, label, Icon }) => {
            const current = pathname === href.split('?')[0];
            return (
              <li key={href} className="shrink-0">
                <Link
                  ref={current ? activeLink : undefined}
                  to={href}
                  aria-current={current ? 'page' : undefined}
                  className={cn(
                    'flex h-control-md items-center gap-icon-gap rounded-pill px-control-x type-label whitespace-nowrap hover:bg-surface-hover lg:rounded-control',
                    current ? 'bg-surface-hover text-fg' : 'text-fg-secondary',
                  )}
                >
                  <Icon aria-hidden weight={current ? 'Filled' : 'Outline'} className="size-icon-sm" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
