import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CommentIcon, InfoIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Skeleton } from '@/components/app/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/features/marketplace/EmptyState';
import { replyTime } from '@/features/marketplace/replyTime';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { requireAuth, signIn, useSession } from '@ws/features/auth/session';
import type { DealListing } from '@ws/features/negotiation/data';
import { errorText, listingFromConversation, toThread, useConversations, useMarkRead, useSend, useThread } from '@ws/features/negotiation/live';
import type { Role } from '@ws/features/negotiation/model';
import { formatCurrency, kobo } from '@ws/lib/money';
import { ConversationList } from './ConversationList';
import { counterpart } from './counterpart';
import { DealDetails } from './DealDetails';
import { Thread } from './Thread';

const SIDE_PANEL = '(min-width: 80rem)';

/**
 * Inbox and Offers: conversations, the open thread, and the deal beside it, all over the
 * chat API. What is open lives in the URL (/inbox/:id, ?listing= to ask about a listing
 * with no thread yet, ?as=seller for the shop's side), so links and back work.
 */
export function InboxScreen({ mode, listings }: { mode: 'offers' | 'inbox'; listings: DealListing[] }) {
  const title = mode === 'offers' ? 'Offers' : 'Inbox';
  usePageTitle(title);
  const navigate = useNavigate();
  const { id } = useParams();
  const [params] = useSearchParams();
  const { signedIn, loaded } = useSession();
  const listingId = params.get('listing') ?? undefined;
  const chosen = id ?? params.get('conversation') ?? undefined;
  const asked: Role = params.get('as') === 'seller' ? 'seller' : 'buyer';

  // A thread knows which side the reader is on, whatever the link said.
  const chosenDetail = useThread(chosen, signedIn);
  const role: Role = chosenDetail.data ? (chosenDetail.data.myRole === 'VENDOR' ? 'seller' : 'buyer') : asked;

  const list = useConversations(role, signedIn);
  const conversations = list.data ?? [];
  // Asking about a listing reuses the buyer's thread about it, when there is one.
  const existing = listingId && role === 'buyer' ? conversations.find((c) => c.listing?.id === listingId) : undefined;
  const openId = chosen ?? existing?.id;
  const existingDetail = useThread(chosen ? undefined : existing?.id, signedIn);
  const detail = chosen ? chosenDetail : existingDetail;
  const summary = conversations.find((c) => c.id === openId) ?? detail.data;

  const base = mode === 'offers' ? '/offers' : '/inbox';
  const side = role === 'seller' ? 'as=seller' : '';
  const hrefFor = (conversationId: string) =>
    mode === 'offers'
      ? `/offers?conversation=${conversationId}${side && `&${side}`}`
      : `/inbox/${conversationId}${side && `?${side}`}`;
  const backHref = side ? `${base}?${side}` : base;

  useEffect(() => {
    if (mode === 'inbox' && existing && !id) navigate(`/inbox/${existing.id}`, { replace: true });
  }, [mode, existing, id, navigate]);

  const markRead = useMarkRead();
  const unread = summary?.unread ?? 0;
  useEffect(() => {
    if (openId && unread > 0) markRead.mutate(openId);
    // markRead is a new object each render; the id and count are what matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId, unread]);

  // From the live catalogue where it still is (it has the seller's profile), else from
  // the conversation's own copy.
  const key = summary?.listing?.id ?? listingId;
  const listing = listings.find((l) => l.id === key) ?? (summary ? listingFromConversation(summary) : undefined);

  const send = useSend((conversationId) => navigate(hrefFor(conversationId), { replace: true }));
  const [error, setError] = useState('');
  useEffect(() => setError(''), [openId, listingId, role]);

  const deliver = (body: string, done?: () => void) => {
    if (!listing) return;
    setError('');
    requireAuth(mode === 'offers' ? 'make an offer' : 'send messages', () => {
      send.mutate({ conversationId: openId, listingId: listing.id, body }, { onSuccess: () => done?.(), onError: (e) => setError(errorText(e)) });
    });
  };

  // On Offers, arriving from a listing's "Make offer" opens the form where there is no side panel.
  const [detailsOpen, setDetailsOpen] = useState(() => mode === 'offers' && !!listingId && !window.matchMedia(SIDE_PANEL).matches);

  const offer = (amountMinor: number, note: string) => {
    const ask = listing?.price_minor ?? 0;
    if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0 || (ask > 0 && amountMinor > ask)) {
      setError(ask > 0 ? `Offer up to the asking price of ${formatCurrency(kobo(ask))}.` : 'Enter an amount to offer.');
      setDetailsOpen(false);
      return;
    }
    deliver([`Offer: ${formatCurrency(kobo(amountMinor))}.`, note].filter(Boolean).join('\n'), () => setDetailsOpen(false));
  };

  if (loaded && !signedIn) {
    return (
      <EmptyState level="h1" icon={<CommentIcon />} title="Sign in to see your messages" action={<Button type="button" onClick={signIn}>Sign in</Button>}>
        Conversations with sellers and buyers are kept with your WorldStreet account.
      </EmptyState>
    );
  }

  const active = !!listing || !!openId;
  const closed = detail.data?.status === 'BLOCKED';
  const details = listing && (
    <DealDetails listing={listing} role={role} mode={mode} pending={!!listingId && !openId} closed={closed} busy={send.isPending} onOffer={offer} />
  );

  return (
    <div className="flex flex-col gap-stack-md">
      {/* On a phone an open conversation takes the screen; the list's heading goes with it. */}
      <header className={cn('flex flex-wrap items-center justify-between gap-stack-md', active && 'max-md:sr-only')}>
        <h1 className="type-heading-1">{title}</h1>
        <Tabs value={role} onValueChange={(next) => navigate(next === 'seller' ? `${base}?as=seller` : base)}>
          <TabsList aria-label="Side">
            <TabsTrigger value="buyer">Buying</TabsTrigger>
            <TabsTrigger value="seller">Selling</TabsTrigger>
          </TabsList>
        </Tabs>
      </header>

      <div className="grid h-[calc(100dvh-14rem)] min-h-112 grid-cols-1 grid-rows-1 gap-stack-lg md:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[18rem_minmax(0,1fr)_17rem]">
        <div className={cn('flex min-h-0 min-w-0 flex-col', active && 'max-md:hidden')}>
          <ConversationList
            conversations={conversations}
            role={role}
            mode={mode}
            openId={openId}
            loading={!loaded || (signedIn && list.isPending)}
            failed={list.isError}
            onRetry={() => void list.refetch()}
            hrefFor={hrefFor}
          />
        </div>

        {listing ? (
          <>
            <Thread
              key={`${openId ?? listing.id}:${role}`}
              listing={listing}
              messages={detail.data ? toThread(detail.data).messages : []}
              role={role}
              who={{
                name: summary ? counterpart(summary, role) : listing.shop_name,
                logo: role === 'buyer' ? (summary?.store.logo ?? undefined) : undefined,
                status:
                  role === 'seller'
                    ? `About ${listing.title}`
                    : listing.seller?.reply_hours !== undefined ? `Usually replies ${replyTime(listing.seller.reply_hours)}` : undefined,
              }}
              backHref={backHref}
              loading={!!openId && detail.isPending}
              closed={closed}
              sending={send.isPending}
              error={error}
              onSend={deliver}
              details={
                <Sheet open={detailsOpen} onOpenChange={setDetailsOpen}>
                  <SheetTrigger asChild>
                    <Button type="button" variant="ghost" size="sm" className="xl:hidden">
                      <InfoIcon />{mode === 'offers' && role === 'buyer' ? 'Make offer' : 'Details'}
                    </Button>
                  </SheetTrigger>
                  <SheetContent aria-describedby={undefined} className="overflow-y-auto">
                    <SheetHeader><SheetTitle>Deal details</SheetTitle></SheetHeader>
                    <div className="px-card-sm pb-card-sm">{details}</div>
                  </SheetContent>
                </Sheet>
              }
            />
            <aside aria-label="Deal details" className="hidden min-h-0 overflow-y-auto xl:block">{details}</aside>
          </>
        ) : (
          <section aria-label="No conversation selected" className={cn('flex flex-col items-center justify-center md:col-span-1 xl:col-span-2', !active && 'max-md:hidden')}>
            {openId && detail.isPending ? (
              <Skeleton className="h-full w-full" />
            ) : (
              <EmptyState
                icon={<CommentIcon />}
                title={openId ? "This conversation isn't available" : 'A good deal starts with a conversation'}
                action={<Button asChild variant="secondary"><Link to="/search">Browse listings</Link></Button>}
              >
                {openId ? 'Choose another conversation or browse listings.' : 'Choose a conversation, or find something you like and message the seller.'}
              </EmptyState>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export function InboxLoading() {
  return (
    <div className="flex flex-col gap-stack-md" aria-busy="true">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-96" />
    </div>
  );
}
