import { Link } from 'react-router-dom';
import { PlusCircleIcon, CheckCircleIcon, PencilIcon, CircleIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/app/skeleton';
import { Stat, Stats } from '@/components/app/stat';
import type { VendorDashboard } from '@/features/stores/api';
import { useLocalMoney } from '@/shared/hooks/useLocalMoney';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { photoOf, priceOf, useMyListings, useVendorDashboard, useWaiting } from '@ws/features/sell/live';
import { Alerts } from './Alerts';
import { count, plural, replyTime, when } from './format';
import { Failed, Row, Section } from './parts';
import { Subscription } from './Subscription';

export function SellerHubLoading({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="flex flex-col gap-stack-lg">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-24" />
      <Skeleton className="h-64" />
    </div>
  );
}

function RowsSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="flex flex-col gap-stack-md">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="flex items-center gap-stack-sm">
          <Skeleton className="size-control-lg shrink-0 rounded-sm" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Overview() {
  usePageTitle('Seller Hub');
  const { data, isPending, isError, error, refetch } = useVendorDashboard();
  const listings = useMyListings();
  const waiting = useWaiting();
  if (isPending) return <SellerHubLoading label="Loading your shop" />;
  if (isError || !data) return <Failed title="Seller Hub" error={error} retry={() => void refetch()} />;

  const rows = listings.data ?? [];
  const drafts = rows.filter((l) => l.status === 'DRAFT').sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  const top = rows.filter((l) => l.status === 'PUBLISHED').sort((a, b) => b.viewCount - a.viewCount).slice(0, 5);
  const sub = data.subscription;
  const live = data.store.publiclyVisible;
  const tasks = [
    { done: true, label: 'Open your shop', href: '/vendor/settings' },
    { done: live || sub?.status === 'ACTIVE', label: 'Activate your subscription so buyers can see the shop', href: '#subscription' },
    { done: data.listings.total > 0, label: 'Create your first listing', href: '/sell/new' },
    { done: data.listings.published > 0, label: 'Publish a listing', href: '/vendor/listings?tab=DRAFT' },
  ];
  const reply = replyTime(data.engagement.avgResponseMins);
  const visibility = live
    ? 'Visible to buyers'
    : data.store.status === 'SUSPENDED' || data.store.status === 'BANNED' ? 'Hidden by WorldStore' : sub?.status === 'LAPSED' ? 'Hidden: subscription lapsed' : 'Not visible to buyers yet';

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-col gap-stack-lg">
        <header className="flex flex-wrap items-end justify-between gap-stack-md">
          <div>
            <h1 className="type-heading-1">{data.store.name}</h1>
            <p className="type-body-sm text-fg-muted">
              {visibility}
              {live && <> · <Link to={`/seller/${data.store.slug}`} className="text-brand-text underline">View your shop</Link></>}
            </p>
          </div>
          <Button asChild><Link to="/sell/new"><PlusCircleIcon />Create listing</Link></Button>
        </header>

        <Alerts data={data} />

        <section aria-label="Shop summary">
          <Stats>
            <Stat label="Live listings" value={count(data.listings.published)} note={`${data.listings.draft} ${data.listings.draft === 1 ? 'draft' : 'drafts'}${data.listings.limit != null ? ` · plan allows ${data.listings.limit}` : ''}`} />
            <Stat label="Inquiries" value={count(data.engagement.inquiriesThisPeriod)} note={`Since ${when(data.engagement.since)}`} />
            <Stat label="Unread messages" value={count(data.inbox.unread)} note={reply ? `Usual reply time ${reply}` : `${data.inbox.openThreads} open conversations`} />
            <Wallet data={data} />
          </Stats>
        </section>
      </div>

      {tasks.some((t) => !t.done) && (
        <Section id="tasks" title="Get ready to sell">
          <ol className="flex flex-col gap-stack-sm type-body-sm">
            {tasks.map((t) => (
              <li key={t.label} className="flex gap-icon-gap">
                {t.done
                  ? <CheckCircleIcon aria-hidden className="size-icon-sm shrink-0 text-success-text" />
                  : <CircleIcon aria-hidden className="size-icon-sm shrink-0 text-fg-muted" />}
                {t.done ? (
                  <span className="text-fg-muted">{t.label}<span className="sr-only"> (done)</span></span>
                ) : t.href.startsWith('#') ? (
                  <a href={t.href} className="underline">{t.label}</a>
                ) : (
                  <Link to={t.href} className="underline">{t.label}</Link>
                )}
              </li>
            ))}
          </ol>
        </Section>
      )}

      <div className="grid grid-cols-1 items-start gap-section xl:grid-cols-2 xl:gap-stack-xl">
        {drafts.length > 0 && (
          <Section id="drafts" title={`Drafts (${drafts.length})`}>
            <ul className="flex flex-col gap-stack-md">
              {drafts.slice(0, 5).map((d) => (
                <Row
                  key={d.id}
                  photo={photoOf(d)}
                  title={d.name.trim() || 'Untitled draft'}
                  detail={`Saved ${when(d.updatedAt)}${d.compliance && !d.compliance.compliant && d.compliance.problems[0] ? ` · ${d.compliance.problems[0]}` : ''}`}
                  action={<Button asChild variant="secondary" size="sm"><Link to={`/sell/${d.id}`}>Continue</Link></Button>}
                />
              ))}
            </ul>
            {drafts.length > 5 && <Button asChild variant="link" size="sm" className="self-start"><Link to="/vendor/listings?tab=DRAFT">All {drafts.length} drafts</Link></Button>}
          </Section>
        )}

        <Section id="top" title="Most viewed listings" action={<Button asChild variant="link" size="sm"><Link to="/vendor/listings">All listings</Link></Button>}>
          {top.length ? (
            <ul className="flex flex-col gap-stack-md">
              {top.map((l) => (
                <Row
                  key={l.id}
                  photo={photoOf(l)}
                  title={l.name}
                  detail={`${priceOf(l)} · ${plural(l.viewCount, 'view')} · ${plural(l.inquiryCount, 'inquiry', 'inquiries')}`}
                  action={<Button asChild variant="ghost" size="icon-sm"><Link to={`/sell/${l.id}`} aria-label={`Edit ${l.name}`}><PencilIcon /></Link></Button>}
                />
              ))}
            </ul>
          ) : (
            listings.isPending ? <RowsSkeleton label="Loading listings" /> : <p className="type-body-sm text-fg-muted">Nothing is live yet. Publish a listing and its views show up here.</p>
          )}
        </Section>

        <Section id="waiting" title="Buyers waiting on a reply">
          {(waiting.data ?? []).length ? (
            <ul className="flex flex-col gap-stack-md">
              {waiting.data!.map((c) => (
                <Row
                  key={c.id}
                  photo={c.listing ? photoOf(c.listing) : ''}
                  title={c.listing?.name ?? 'Listing removed'}
                  detail={`${c.buyer?.name ?? 'A buyer'} · ${c.unread} new`}
                  action={<Button asChild variant="secondary" size="sm"><Link to={`/inbox/${c.id}`}>Reply</Link></Button>}
                />
              ))}
            </ul>
          ) : (
            waiting.isPending ? <RowsSkeleton label="Checking your inbox" /> : <p className="type-body-sm text-fg-muted">Nobody is waiting on you. Every conversation has an answer.</p>
          )}
        </Section>

        <Subscription data={data} />
      </div>

      <Section id="trust" title="How buyers see you">
        <Stats>
          <Stat label="Response rate" value={data.engagement.responseRate != null ? `${Math.round(data.engagement.responseRate * 100)}%` : '—'} note="Conversations you answered" />
          <Stat label="Reply time" value={reply ?? '—'} note="Typical first reply" />
          <Stat label="Rating" value={data.reputation.reviewCount > 0 ? data.reputation.avgRating.toFixed(1) : '—'} note={`${count(data.reputation.reviewCount)} ${data.reputation.reviewCount === 1 ? 'review' : 'reviews'}`} />
          <Stat label="Listing views" value={count(data.engagement.views)} note="All live listings" />
        </Stats>
      </Section>
    </div>
  );
}

function Wallet({ data }: { data: VendorDashboard }) {
  const { short, money } = useLocalMoney(data.store.country);
  const wallet = data.wallet;
  const due = wallet?.dueMinor ?? data.subscription?.plan.amountMinor ?? 0;
  return <Stat label="Wallet" value={wallet ? short(wallet.availableMinor) : '—'} note={wallet ? `${money(due)} due at renewal` : 'Wallet unavailable right now'} noteClassName={wallet?.sufficient ? 'text-success-text' : undefined} />;
}
