import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { Alert } from '@/components/app/alert';
import { Skeleton } from '@/components/app/skeleton';
import { cn } from '@/lib/utils';
import type { ConversationSummary } from '@/features/chat/api';
import { listingFromConversation } from '@ws/features/negotiation/live';
import type { Role } from '@ws/features/negotiation/model';
import { counterpart } from './counterpart';
import { shortTime } from './time';

type Props = {
  conversations: ConversationSummary[];
  role: Role;
  mode: 'offers' | 'inbox';
  openId?: string;
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
  hrefFor: (id: string) => string;
};

export function ConversationList({ conversations, role, mode, openId, loading, failed, onRetry, hrefFor }: Props) {
  const [query, setQuery] = useState('');
  const [now] = useState(Date.now);
  const q = query.trim().toLowerCase();
  // With no offers service, an offer is a message that starts "Offer: ".
  const inMode = mode === 'offers' ? conversations.filter((c) => /^Offer: /m.test(c.lastMessage?.body ?? '')) : conversations;
  const rows = inMode.filter((c) => !q || [counterpart(c, role), c.listing?.name, c.lastMessage?.body].some((s) => s?.toLowerCase().includes(q)));
  const none = q
    ? 'No conversations match.'
    : mode === 'offers'
      ? role === 'buyer' ? 'No offers yet. Make one from any listing.' : 'No offers from buyers yet.'
      : role === 'buyer' ? 'No conversations yet. Message a seller from any listing.' : 'No buyers have messaged your shop yet.';

  return (
    <nav aria-label={mode === 'offers' ? 'Offer conversations' : 'Conversations'} className="flex min-h-0 min-w-0 flex-col gap-stack-sm">
      <SearchInput aria-label="Search conversations" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
      {failed && !conversations.length ? (
        <div className="flex flex-col items-start gap-stack-xs">
          <Alert>Your conversations could not be loaded.</Alert>
          <Button type="button" variant="secondary" size="sm" onClick={onRetry}>Try again</Button>
        </div>
      ) : loading ? (
        Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-16" />)
      ) : rows.length === 0 ? (
        <p className="type-body-sm text-fg-muted">{none}</p>
      ) : (
        <ul className="flex min-h-0 flex-col gap-1 overflow-y-auto">
          {rows.map((c) => {
            const at = Date.parse(c.lastMessage?.createdAt ?? c.lastMessageAt);
            const photo = listingFromConversation(c)?.photo?.url ?? c.store.logo ?? undefined;
            const mine = c.lastMessage?.senderRole === (role === 'seller' ? 'VENDOR' : 'BUYER');
            return (
              <li key={c.id}>
                <Link
                  to={hrefFor(c.id)}
                  aria-current={openId === c.id ? 'page' : undefined}
                  className={cn('flex gap-stack-sm rounded-control p-stack-xs hover:bg-surface-hover', openId === c.id && 'bg-surface-hover')}
                >
                  <Avatar size="lg">
                    {photo && <AvatarImage src={photo} alt="" />}
                    <AvatarFallback>{counterpart(c, role).slice(0, 1).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-stack-xs">
                      <span className="truncate type-label">{counterpart(c, role)}</span>
                      <time dateTime={new Date(at).toISOString()} className="shrink-0 type-caption text-fg-muted">{shortTime(at, now)}</time>
                    </span>
                    <span className="block truncate type-caption text-fg-secondary">{c.listing?.name ?? 'Listing no longer available'}</span>
                    <span className="flex items-center gap-stack-xs">
                      <span className={cn('min-w-0 flex-1 truncate type-body-sm', c.unread ? 'font-semibold' : 'text-fg-muted')}>
                        {c.lastMessage ? `${mine ? 'You: ' : ''}${c.lastMessage.body}` : 'No messages yet'}
                      </span>
                      {c.unread > 0 && <Badge className="tabular-nums">{c.unread}<span className="sr-only"> unread</span></Badge>}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </nav>
  );
}
