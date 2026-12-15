import { useOptimistic, useState, useTransition } from 'react';
import { Popover } from 'radix-ui';
import { BellIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { unreadCount, useMarkAllRead, useNotices } from '@ws/features/notifications/store';
import { NoticeList, NO_NOTICES } from '@/features/notifications/NoticeList';
import { cn } from '@/lib/utils';
import { t } from '@/shared/i18n';
import { CountBadge, HeaderTip } from './header/parts';

export function Notifications({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const notices = useNotices();
  const unread = unreadCount(notices);
  const markAllRead = useMarkAllRead(notices);
  const [shownUnread, setShownUnread] = useOptimistic(unread);
  const [marking, startMarking] = useTransition();

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <HeaderTip label={t('Notifications')}>
        <Popover.Trigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            data-header-icon=""
            className={cn('relative', className)}
            aria-label={shownUnread ? t('Notifications, {n} unread', { n: shownUnread }) : t('Notifications')}
          >
            <BellIcon aria-hidden className="size-icon-md" data-filled={open} />
            <CountBadge count={shownUnread} />
          </Button>
        </Popover.Trigger>
      </HeaderTip>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={8} collisionPadding={8} aria-label={t('Notifications')} className="z-popover flex max-h-[min(32rem,70dvh)] w-80 flex-col gap-stack-sm overflow-y-auto overscroll-contain rounded-panel bg-popover p-card-sm text-fg shadow-overlay">
          <div className="flex items-center justify-between gap-stack-md">
            <h2 className="type-heading-4">{t('Notifications')}</h2>
            {shownUnread > 0 && (
              <Button
                type="button"
                variant="link"
                size="sm"
                className="text-fg"
                disabled={marking}
                onClick={() =>
                  startMarking(async () => {
                    setShownUnread(0);
                    await markAllRead();
                  })
                }
              >
                {t('Mark all read')}
              </Button>
            )}
          </div>
          {notices.length === 0
            ? <p className="type-body-sm text-fg-muted">{t(NO_NOTICES)}</p>
            : <NoticeList notices={notices} onOpen={() => setOpen(false)} />}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
