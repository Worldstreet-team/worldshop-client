import { Suspense, useState, type ComponentType } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  DashboardIcon, ChevronLeftIcon, ChevronRightIcon, FolderTreeIcon, LogoutIcon, MenuIcon, ShopIcon, TagIcon, TrendingUpIcon, UsersIcon,
} from '@worldstreet/icons';
import { useAdminAuthStore } from '@/features/auth/store/adminAuthStore';
import { PlatformSwitcher } from '@/platform-nav/nav/platform-switcher';
import { PlatformDots } from '@/features/shell/platform-dots';
import { Toasts } from '@/components/app/toasts';
import { Spinner } from '@/components/app/spinner';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

type NavItem = { path: string; label: string; Icon: ComponentType<{ weight?: 'Outline' | 'Filled'; className?: string }> };

const navItems: NavItem[] = [
  // Products, orders, inventory, vendors and withdrawals were ecommerce
  // surfaces — listings belong to stores now, and moderation happens through
  // the report queue. What the platform does charge is the vendor
  // subscription: Pricing sets it, Revenue shows what it brings in.
  { path: '/admin', label: 'Dashboard', Icon: DashboardIcon },
  { path: '/admin/categories', label: 'Categories', Icon: FolderTreeIcon },
  { path: '/admin/users', label: 'Users', Icon: UsersIcon },
  { path: '/admin/pricing', label: 'Pricing', Icon: TagIcon },
  { path: '/admin/revenue', label: 'Revenue', Icon: TrendingUpIcon },
];

function NavItems({ items, collapsed, onNavigate }: { items: NavItem[]; collapsed?: boolean; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1 px-2">
      {items.map(({ path, label, Icon }) => (
        <NavLink
          key={path}
          to={path}
          end={path === '/admin' || path === '/'}
          onClick={onNavigate}
          title={collapsed ? label : undefined}
          className={({ isActive }) => cn(
            'flex h-control-md items-center gap-stack-sm rounded-control px-3 type-label whitespace-nowrap',
            isActive ? 'bg-brand-bg-subtle text-brand-text' : 'text-fg-muted hover:bg-surface-hover hover:text-fg',
            collapsed && 'justify-center px-0',
          )}
        >
          {({ isActive }) => (
            <>
              <Icon aria-hidden data-filled={isActive} className="size-icon-sm shrink-0" />
              {/* hidden from sight only, so a collapsed link keeps its name */}
              <span className={collapsed ? 'sr-only' : undefined}>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

const storeItem: NavItem[] = [{ path: '/', label: 'View Store', Icon: ShopIcon }];

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // The console has its own session, separate from any Clerk session the same
  // browser may hold as a shopper — signing out here leaves that one alone.
  const { admin, logout } = useAdminAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const close = () => setMobileOpen(false);

  return (
    <div className="flex min-h-dvh scheme-light bg-canvas font-sans text-fg">
      <aside
        aria-label="Admin navigation"
        className={cn(
          'sticky top-0 hidden h-dvh shrink-0 flex-col gap-stack-sm overflow-y-auto bg-canvas-subtle py-3 lg:flex',
          collapsed ? 'w-rail' : 'w-sidebar',
        )}
      >
        <div className={cn('flex items-center gap-stack-sm px-4', collapsed ? 'justify-center' : 'justify-between')}>
          <PlatformSwitcher variant="rail" current="shop" name="Admin" homeHref="/" collapsed={collapsed} />
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRightIcon aria-hidden /> : <ChevronLeftIcon aria-hidden />}
          </Button>
        </div>
        <NavItems items={navItems} collapsed={collapsed} />
        <div className="mt-auto">
          <NavItems items={storeItem} collapsed={collapsed} />
        </div>
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" aria-describedby={undefined} className="gap-stack-sm overflow-y-auto pb-3">
          <SheetHeader>
            <SheetTitle>Admin</SheetTitle>
          </SheetHeader>
          <NavItems items={navItems} onNavigate={close} />
          <div className="mt-auto">
            <NavItems items={storeItem} onNavigate={close} />
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-header flex h-header items-center justify-between gap-stack-md bg-canvas px-gutter">
          <div className="flex min-w-0 items-center gap-stack-sm">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Open admin navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <MenuIcon aria-hidden />
            </Button>
            <h1 className="truncate type-heading-3">Admin Panel</h1>
          </div>

          <div className="flex shrink-0 items-center gap-stack-sm">
            <PlatformDots />
            <span className="hidden type-caption text-fg-muted sm:inline">
              {admin?.firstName} {admin?.lastName}
            </span>
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              <LogoutIcon aria-hidden />
              Log out
            </Button>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-gutter py-stack-lg">
          <Suspense fallback={<Spinner label="Loading…" className="py-section" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <Toasts />
    </div>
  );
}
