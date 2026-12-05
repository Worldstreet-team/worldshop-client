import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2Icon, ExternalLinkIcon } from '@worldstreet/icons';
import { Alert } from '@/components/app/alert';
import { Skeleton } from '@/components/app/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/features/marketplace/EmptyState';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { mallService, type MyMall } from '@/features/malls/api';
import { toApiError } from '@/shared/lib/api';
import { useUIStore } from '@/shared/store/uiStore';
import { billingInterval } from '@/features/stores/model';
import { useLocalMoney } from '@/shared/hooks/useLocalMoney';

/**
 * Mall owner dashboard: the subscription that keeps the whole mall (and every
 * substore in it) visible, plus a substore overview. One monthly
 * subscription is the only bill — substores never charge separately, which is
 * the value proposition and worth restating where the money is managed.
 */

const formatDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

const STATUS_BADGE: Record<string, { tone: 'secondary' | 'success' | 'warning' | 'destructive'; label: string }> = {
  DRAFT: { tone: 'secondary', label: 'Draft — not visible yet' },
  ACTIVE: { tone: 'success', label: 'Live' },
  GRACE: { tone: 'warning', label: 'Payment overdue — still visible' },
  EXPIRED: { tone: 'destructive', label: 'Expired — hidden from buyers' },
  SUSPENDED: { tone: 'destructive', label: 'Suspended' },
  BANNED: { tone: 'destructive', label: 'Banned' },
};

export default function MallDashboard() {
  const [mall, setMall] = useState<MyMall | null>(null);
  // Subscription amounts in the mall's own currency, with the USD charged.
  const { money, short, converted } = useLocalMoney(mall?.country);
  const [loading, setLoading] = useState(true);
  const [charging, setCharging] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const addToast = useUIStore((s) => s.addToast);
  usePageTitle('Mall Dashboard');

  const load = useCallback(async () => {
    try {
      const res = await mallService.getMyMall();
      setMall(res.data);
    } catch (err: unknown) {
      addToast({ type: 'error', message: toApiError(err, 'Failed to load your mall').message });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    load();
  }, [load]);

  /**
   * Charges the owner's real wallet, so, like the store dashboard, the amount
   * is stated and confirmed first, and a short balance is caught before the
   * request rather than reported after it fails.
   */
  const handleCharge = async () => {
    const plan = mall?.subscription?.plan;
    if (!plan) return;
    const price = money(plan.amountMinor);
    const wallet = mall?.wallet;

    if (wallet && wallet.availableMinor < plan.amountMinor) {
      addToast({
        type: 'error',
        message: `Your wallet has ${money(wallet.availableMinor)} but ${price} is due. Top up ${money(plan.amountMinor - wallet.availableMinor)} and try again.`,
      });
      return;
    }

    const balanceNote = wallet ? ` Your balance is ${money(wallet.availableMinor)}.` : '';
    if (!window.confirm(`Charge ${price} from your WorldStreet dollar wallet to keep your mall and every store in it visible for one billing period (${plan.name}, ${price} ${billingInterval(plan)})?${balanceNote}`)) {
      return;
    }

    setCharging(true);
    try {
      const res = await mallService.chargeSubscription();
      addToast({
        type: 'success',
        message: res.data.alreadyPaid
          ? 'This period is already paid for.'
          : 'Subscription active — your mall and its stores are now visible.',
      });
      await load();
    } catch (err: unknown) {
      const e = toApiError(err, 'Could not complete the charge');
      addToast({
        type: 'error',
        message: e.statusCode === 402 ? 'Not enough balance in your dollar wallet. Top up and try again.' : e.message,
      });
    } finally {
      setCharging(false);
    }
  };

  /** Undoes a cancellation inside the paid period. Nothing is charged now. */
  const handleResume = async () => {
    setCancelling(true);
    try {
      await mallService.resumeSubscription();
      addToast({ type: 'success', message: 'Auto-renewal is back on', description: 'Nothing is charged until your current period ends.' });
      await load();
    } catch (err: unknown) {
      addToast({ type: 'error', message: toApiError(err, 'Could not turn auto-renewal back on').message });
    } finally {
      setCancelling(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Stop auto-renewal? Your mall stays visible until the end of the paid period.')) return;
    setCancelling(true);
    try {
      await mallService.cancelSubscription();
      addToast({ type: 'success', message: 'Auto-renewal stopped.' });
      await load();
    } catch (err: unknown) {
      addToast({ type: 'error', message: toApiError(err, 'Could not cancel the subscription').message });
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div role="status" aria-label="Loading your mall" className="flex flex-col gap-stack-lg">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (!mall) {
    return (
      <EmptyState level="h1" icon={<Building2Icon />} title="Could not load your mall" action={<Button onClick={() => { setLoading(true); load(); }}>Try again</Button>} />
    );
  }

  const badge = STATUS_BADGE[mall.status] ?? STATUS_BADGE.DRAFT;
  const sub = mall.subscription;
  const plan = sub?.plan;
  // GRACE genuinely needs payment to stay up. PENDING_PAYMENT only warrants a
  // warning while the mall is actually hidden by it.
  const needsPayment =
    !mall.isPubliclyVisible || sub?.status === 'GRACE';
  // Cancelled but still inside the paid period: turning renewal back on is
  // free. Once the period is over, needsPayment covers the way back.
  const canResume = sub?.status === 'CANCELLED' && mall.isPubliclyVisible;

  const rows: [string, string][] = [
    ['Plan', plan ? `${plan.name}, ${money(plan.amountMinor)} ${billingInterval(plan)}` : '—'],
    ['Status', sub?.status ?? '—'],
    ['Paid until', formatDate(sub?.currentPeriodEnd)],
    ...(sub?.graceEndsAt ? [['Grace ends', formatDate(sub.graceEndsAt)] as [string, string]] : []),
  ];

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-col gap-stack-md">
        <header className="flex flex-wrap items-center justify-between gap-stack-md">
          <div className="flex flex-col items-start gap-stack-xs">
            <h1 className="type-heading-1">{mall.name}</h1>
            <Badge variant={badge.tone}>{badge.label}</Badge>
          </div>
          {mall.isPubliclyVisible && (
            <Button asChild variant="secondary" size="sm">
              <Link to={`/malls/${mall.slug}`}><ExternalLinkIcon aria-hidden />View Mall Page</Link>
            </Button>
          )}
        </header>

        {needsPayment && (
          <Alert tone="info">
            {mall.status === 'DRAFT'
              ? 'Your mall is not visible to buyers yet. Activate the subscription to go live — every store goes live with it.'
              : 'Your subscription needs payment to keep the mall and its stores visible.'}
          </Alert>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-section md:grid-cols-2 xl:grid-cols-3">
        <section aria-labelledby="mall-subscription" className="flex flex-col items-start gap-stack-sm">
          <h2 id="mall-subscription" className="type-heading-3">Subscription</h2>
          <dl className="flex w-full flex-col gap-stack-xs type-body-sm">
            {rows.map(([term, detail]) => (
              <div key={term} className="flex justify-between gap-stack-md">
                <dt className="text-fg-muted">{term}</dt>
                <dd className="text-right tabular-nums">{detail}</dd>
              </div>
            ))}
          </dl>
          <p className="type-caption text-fg-muted">
            One subscription covers your mall and every store in it. Charged from your WorldStreet dollar wallet.
            {converted && " Local amounts use today's rate."}
          </p>
          <div className="flex flex-wrap gap-stack-sm">
            {needsPayment && (
              <Button onClick={handleCharge} disabled={charging}>
                {charging ? 'Charging…' : plan ? `Pay ${short(plan.amountMinor)} & Activate` : 'Activate'}
              </Button>
            )}
            {sub?.autoRenew && sub.status !== 'CANCELLED' && (
              <Button variant="ghost" onClick={handleCancel} disabled={cancelling}>{cancelling ? 'Stopping…' : 'Stop auto-renewal'}</Button>
            )}
            {canResume && (
              <Button variant="secondary" onClick={handleResume} disabled={cancelling}>{cancelling ? 'Saving…' : 'Turn auto-renew back on'}</Button>
            )}
          </div>
        </section>

        <section aria-labelledby="mall-stores" className="flex flex-col items-start gap-stack-sm">
          <h2 id="mall-stores" className="type-heading-3">Stores</h2>
          <p className="type-heading-1 tabular-nums">
            {mall.substoreCount ?? 0}
            {plan?.substoreLimit != null && <span className="type-body-sm text-fg-muted"> / {plan.substoreLimit}</span>}
          </p>
          <p className="type-body-sm text-fg-muted">Each store has its own page, catalogue, reviews and messages — all covered by the mall subscription.</p>
          <Button asChild variant="secondary" size="sm"><Link to="/mall/stores">Manage stores</Link></Button>
        </section>

        <section aria-labelledby="mall-featured" className="flex flex-col items-start gap-stack-sm">
          <h2 id="mall-featured" className="type-heading-3">Featured products</h2>
          <p className="type-heading-1 tabular-nums">
            {mall.featuredListingIds?.length ?? 0}
            <span className="type-body-sm text-fg-muted"> / 12</span>
          </p>
          <p className="type-body-sm text-fg-muted">Hand-picked listings from your stores, shown at the top of your mall page.</p>
          <Button asChild variant="secondary" size="sm"><Link to="/mall/featured">Choose featured</Link></Button>
        </section>
      </div>
    </div>
  );
}
