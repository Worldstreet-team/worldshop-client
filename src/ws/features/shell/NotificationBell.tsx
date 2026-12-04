"use client";

import Link from "next/link";
import { unreadCount, useMarkAllRead, useNotices, type Notice } from "@ws/features/notifications/store";
import { timeAgo } from "@ws/lib/format";

/** The notices themselves: the bell's panel and the /notifications page share it. */
export function NoticeList({ notices }: { notices: readonly Notice[] }) {
  if (notices.length === 0) return <p className="ws-notices__empty">Nothing yet. New messages from buyers and sellers, and price drops and new matches for things you&apos;ve saved, will show here.</p>;
  return (
    <ul className="ws-notices__list">
      {notices.map((n) => (
        <li key={n.id} data-unread={!n.read || undefined}>
          <Link href={n.href}>
            <span className="ws-notices__item-title">{n.title}</span>
            {n.body && <span className="ws-notices__item-body">{n.body}</span>}
            <span className="ws-notices__item-time">{timeAgo(n.at).short}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** /notifications: the full list, for phones where the header has no bell. */
export function NotificationsPage() {
  const notices = useNotices();
  const unread = unreadCount(notices);
  const markAllRead = useMarkAllRead(notices);
  return (
    <div className="ws-notices-page">
      <header className="ws-flow__head"><div><h1>Notifications</h1>{unread > 0 && <p>{unread} unread</p>}</div>{unread > 0 && <button type="button" className="cx-link" onClick={markAllRead}>Mark all as read</button>}</header>
      <NoticeList notices={notices} />
    </div>
  );
}
