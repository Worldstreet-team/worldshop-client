import { Suspense, useState, type ComponentType } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useClerk } from '@clerk/clerk-react';
import {
  Building2Icon, DashboardIcon, ChevronLeftIcon, ChevronRightIcon, CompassIcon, ZapIcon, LogoutIcon, FeaturedIcon, MenuIcon, SettingsIcon, ShopIcon, TeacherIcon, TrendingUpIcon, UsersIcon,
} from '@worldstreet/icons';
import { useAuthStore } from '@/features/auth/store/authStore';
import { Spinner } from '@/components/app/spinner';
import { PlatformSwitcher } from '@/platform-nav/nav/platform-switcher';
import { PlatformDots } from '@/features/shell/platform-dots';
import { Toasts } from '@/components/app/toasts';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

type NavItem = { path: string; label: string; Icon: ComponentType<{ weight?: 'Outline' | 'Filled'; className?: string }> };

const navItems: NavItem[] = [
  { path: '/mall', label: 'Dashboard', Icon: DashboardIcon },
  { path: '/mall/stores', label: 'Stores', Icon: ShopIcon },
  { path: '/mall/featured', label: 'Featured', Icon: FeaturedIcon },
  { path: '/mall/settings', label: 'Settings', Icon: SettingsIcon },
];

const ecosystemLinks: NavItem[] = [
  { path: 'https://dashboard.worldstreetgold.com', label: 'Dashboard', Icon: CompassIcon },
  { path: 'https://academy.worldstreetgold.com', label: 'Academy', Icon: TeacherIcon },
  { path: 'https://social.worldstreetgold.com', label: 'Social', Icon: UsersIcon },
  { path: 'https://xtreme.worldstreetgold.com', label: 'Xstream', Icon: ZapIcon },
  { path: 'https://trader.worldstreetgold.com', label: 'Trader', Icon: TrendingUpIcon },
];

const ITEM = 'flex h-control-md items-center gap-stack-sm rounded-control px-3 type-label whitespace-nowrap';
const IDLE = 'text-fg-muted hover:bg-surface-hover hover:text-fg';

function Nav({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate: () => void }) {
  // hidden from sight only, so a collapsed link keeps its name
  const text = collapsed ? 'sr-only' : undefined;
  const external = (item: NavItem) => (
    <a key={item.path} href={item.path} target="_blank" rel="noopener noreferrer" onClick={onNavigate} title={collapsed ? item.label : undefined} className={cn(ITEM, IDLE, collapsed && 'justify-center px-0')}>
      <item.Icon className="size-icon-sm shrink-0" />
      <span className={text}>{item.label}</span>
    </a>
  );
  const internal = ({ path, label, Icon }: NavItem) => (
    <NavLink
      key={path}
      to={path}
      end={path === '/mall' || path === '/malls'}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      className={({ isActive }) => cn(ITEM, isActive ? 'bg-brand-bg-subtle text-brand-text' : IDLE, collapsed && 'justify-center px-0')}
    >
      {({ isActive }) => (
        <>
          <Icon data-filled={isActive} className="size-icon-sm shrink-0" />
          <span className={text}>{label}</span>
        </>
      )}
    </NavLink>
  );
  return (
    <div className="flex flex-1 flex-col gap-stack-md px-2">
      <nav aria-label="Mall" className="flex flex-col gap-1">{navItems.map(internal)}</nav>
      <nav aria-label="WorldStreet ecosystem" className="flex flex-col gap-1">
        <p className={cn('px-3 type-label-sm text-fg-muted', text)}>WorldStreet Ecosystem</p>
        {ecosystemLinks.map(external)}
      </nav>
      <nav aria-label="Marketplace" className="mt-auto flex flex-col gap-1">{internal({ path: '/malls', label: 'View Malls', Icon: Building2Icon })}</nav>
    </div>
  );
}

/** Mall owner console. */
export default function MallLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const { signOut } = useClerk();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    logout();
    navigate('/');
  };

  const close = () => setMobileOpen(false);

  return (
    <div className="flex min-h-dvh scheme-light bg-canvas font-sans text-fg">
      <aside
        aria-label="Mall navigation"
        className={cn('sticky top-0 hidden h-dvh shrink-0 flex-col gap-stack-sm overflow-y-auto bg-canvas-subtle py-3 lg:flex', collapsed ? 'w-rail' : 'w-sidebar')}
      >
        <div className={cn('flex items-center gap-stack-sm px-4', collapsed ? 'justify-center' : 'justify-between')}>
          <PlatformSwitcher variant="rail" current="shop" name="Mall Portal" homeHref="/" collapsed={collapsed} />
          <Button variant="ghost" size="icon-sm" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? <ChevronRightIcon aria-hidden /> : <ChevronLeftIcon aria-hidden />}
          </Button>
        </div>
        <Nav collapsed={collapsed} onNavigate={close} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" aria-describedby={undefined} className="gap-stack-sm overflow-y-auto pb-3">
          <SheetHeader>
            <SheetTitle>Mall Portal</SheetTitle>
          </SheetHeader>
          <Nav onNavigate={close} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-header flex h-header items-center justify-between gap-stack-md bg-canvas px-gutter">
          <div className="flex min-w-0 items-center gap-stack-sm">
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open mall navigation" aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)}>
              <MenuIcon aria-hidden />
            </Button>
            <p className="truncate type-heading-4">Mall Portal</p>
          </div>
          <div className="flex shrink-0 items-center gap-stack-sm">
            <PlatformDots />
            <span className="hidden type-caption text-fg-muted sm:inline">{user?.firstName} {user?.lastName}</span>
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
