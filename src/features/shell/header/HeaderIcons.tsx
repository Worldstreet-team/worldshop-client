import type { ComponentType, SVGProps } from 'react';
import { HeartIcon, InboxIcon } from '@worldstreet/icons';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { t, tn } from '@/shared/i18n';
import { AccountMenu } from '../AccountMenu';
import { Notifications } from '../Notifications';
import { PlatformDots } from '../platform-dots';
import { CountBadge, HeaderTip } from './parts';
import { useHeaderCounts } from './model';

function IconLink({ href, label, count, countLabel, icon: Icon, className }: {
  href: string;
  label: string;
  count: number;
  countLabel: (n: number) => string;
  icon: ComponentType<SVGProps<SVGSVGElement> & { 'data-filled'?: boolean }>;
  className?: string;
}) {
  const { pathname } = useLocation();
  const here = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <HeaderTip label={label}>
      <Button asChild variant="ghost" size="icon-lg" className={cn('relative', className)}>
        <Link
          to={href}
          data-header-icon=""
          aria-current={here ? 'page' : undefined}
          aria-label={count > 0 ? `${label}, ${countLabel(count)}` : label}
        >
          <Icon aria-hidden className="size-icon-md" data-filled={here} />
          <CountBadge count={count} />
        </Link>
      </Button>
    </HeaderTip>
  );
}

export function HeaderIcons({ className }: { className?: string }) {
  const { saved, messages } = useHeaderCounts();
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <IconLink href="/saved" label={t('Saved')} count={saved} countLabel={(n) => tn(n, '{n} listing', '{n} listings')} icon={HeartIcon} className="max-md:hidden" />
      <IconLink href="/inbox" label={t('Inbox')} count={messages} countLabel={(n) => tn(n, '{n} unread', '{n} unread')} icon={InboxIcon} className="max-md:hidden" />
      <Notifications />
      <PlatformDots className="max-lg:hidden" />
      <AccountMenu />
    </div>
  );
}
