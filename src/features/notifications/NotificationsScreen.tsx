import { BellIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/features/marketplace/EmptyState';
import { unreadCount, useMarkAllRead, useNotices } from '@ws/features/notifications/store';
import { NoticeList, NO_NOTICES } from './NoticeList';

/** /notifications: the full list, for phones where the header has no bell. */
export function NotificationsScreen() {
  const notices = useNotices();
  const unread = unreadCount(notices);
  const markAllRead = useMarkAllRead(notices);
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-stack-lg">
      <header className="flex flex-wrap items-end justify-between gap-stack-md">
        <div>
          <h1 className="type-heading-1">Notifications</h1>
          {unread > 0 && <p className="type-body-sm text-fg-muted">{unread} unread</p>}
        </div>
        {unread > 0 && <Button type="button" variant="link" onClick={markAllRead}>Mark all as read</Button>}
      </header>
      {notices.length === 0
        ? <EmptyState icon={<BellIcon />} title="No notifications">{NO_NOTICES}</EmptyState>
        : <NoticeList notices={notices} />}
    </div>
  );
}
