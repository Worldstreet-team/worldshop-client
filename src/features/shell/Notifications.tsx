import { useState } from 'react';
import { Popover } from 'radix-ui';
import { Bell } from 'reicon-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { unreadCount, useMarkAllRead, useNotices } from '@ws/features/notifications/store';
import { timeAgo } from '@ws/lib/format';
import { cn } from '@/lib/utils';

/** The badge is the number of unread items in this panel and nothing else. */
export function Notifications({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const notices = useNotices();
  const unread = unreadCount(notices);
  const markAllRead = useMarkAllRead(notices);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button type="button" variant="ghost" size="icon" className={cn('relative', className)} aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}>
          <Bell weight={open ? 'Filled' : 'Outline'} />
          {unread > 0 && <Badge aria-hidden className="absolute -top-1 -right-1 tabular-nums">{unread}</Badge>}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={8} collisionPadding={8} aria-label="Notifications" className="z-popover flex max-h-[min(32rem,70dvh)] w-80 flex-col gap-stack-sm overflow-y-auto rounded-panel bg-popover p-card-sm text-fg shadow-overlay">
          <div className="flex items-center justify-between gap-stack-md">
            <h2 className="type-heading-4">Notifications</h2>
            {unread > 0 && <Button type="button" variant="link" size="sm" onClick={markAllRead}>Mark all read</Button>}
          </div>
          {notices.length === 0 ? (
            <p className="type-body-sm text-fg-muted">
              Nothing yet. New messages from buyers and sellers, and price drops and new matches for things you&apos;ve saved, will show here.
            </p>
          ) : (
            <ul className="flex flex-col gap-1">
              {notices.map((n) => (
                <li key={n.id}>
                  <Link to={n.href} onClick={() => setOpen(false)} className="flex flex-col rounded-control px-stack-sm py-stack-xs hover:bg-surface-strong">
                    <span className={cn('type-body-sm text-fg', !n.read && 'font-semibold')}>
                      {n.title}
                      {!n.read && <span className="sr-only"> (unread)</span>}
                    </span>
                    {n.body && <span className="type-body-sm text-fg-muted">{n.body}</span>}
                    <span className="type-caption text-fg-muted">{timeAgo(n.at).short}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
