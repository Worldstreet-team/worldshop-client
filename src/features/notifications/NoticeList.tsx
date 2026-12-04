import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import type { Notice } from '@ws/features/notifications/store';
import { timeAgo } from '@ws/lib/format';

export const NO_NOTICES = "Nothing yet. New messages from buyers and sellers, and price drops and new matches for things you've saved, will show here.";

/** The notices themselves: the bell's panel and the /notifications page share it. */
export function NoticeList({ notices, onOpen }: { notices: readonly Notice[]; onOpen?: () => void }) {
  return (
    <ul className="flex flex-col gap-1">
      {notices.map((n) => (
        <li key={n.id}>
          <Link to={n.href} onClick={onOpen} className="flex flex-col rounded-control px-stack-sm py-stack-xs hover:bg-surface-strong">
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
  );
}
