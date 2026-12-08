import { useState } from 'react';
import { Popover } from 'radix-ui';
import { BellIcon } from '@worldstreet/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { unreadCount, useMarkAllRead, useNotices } from '@ws/features/notifications/store';
import { NoticeList, NO_NOTICES } from '@/features/notifications/NoticeList';
import { cn } from '@/lib/utils';
import { t } from '@/shared/i18n';

/** The badge is the number of unread items in this panel and nothing else. */
export function Notifications({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const notices = useNotices();
  const unread = unreadCount(notices);
  const markAllRead = useMarkAllRead(notices);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button type="button" variant="ghost" size="icon" className={cn('relative', className)} aria-label={unread ? t('Notifications, {n} unread', { n: unread }) : t('Notifications')}>
          <BellIcon className="size-icon-md" data-filled={open} />
          {unread > 0 && <Badge aria-hidden className="absolute -top-1 -end-1 tabular-nums">{unread}</Badge>}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={8} collisionPadding={8} aria-label={t('Notifications')} className="z-popover flex max-h-[min(32rem,70dvh)] w-80 flex-col gap-stack-sm overflow-y-auto rounded-panel bg-popover p-card-sm text-fg shadow-overlay">
          <div className="flex items-center justify-between gap-stack-md">
            <h2 className="type-heading-4">{t('Notifications')}</h2>
            {unread > 0 && <Button type="button" variant="link" size="sm" onClick={markAllRead}>{t('Mark all read')}</Button>}
          </div>
          {notices.length === 0
            ? <p className="type-body-sm text-fg-muted">{t(NO_NOTICES)}</p>
            : <NoticeList notices={notices} onOpen={() => setOpen(false)} />}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
