import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { VendorDashboard } from '@/features/stores/api';
import { billingInterval } from '@/features/stores/model';
import { when } from './format';
import { Section } from './parts';
import { usePay } from './usePay';

export function Subscription({ data }: { data: VendorDashboard }) {
  const pay = usePay(data);
  const sub = data.subscription;
  const { money } = pay;

  const rows = sub
    ? [
        ['Plan', `${sub.plan.name}, ${money(sub.plan.amountMinor)} ${billingInterval(sub.plan)}`],
        [pay.canResume ? 'Ends' : 'Renews', sub.currentPeriodEnd ? when(sub.currentPeriodEnd) : 'Not active yet'],
        ['Auto-renew', sub.autoRenew ? 'On' : 'Off'],
        ...(sub.creditMinor > 0 ? [['Shop credit', money(sub.creditMinor)]] : []),
        ...(sub.lastCharge
          ? [['Last payment', sub.lastCharge.status === 'PAID' ? `$${(sub.lastCharge.amountMinor / 100).toFixed(2)} on ${when(sub.lastCharge.chargedAt)}` : 'Failed']]
          : []),
      ]
    : [];

  return (
    <Section
      id="subscription"
      title="Subscription"
      action={
        sub && (
          <Badge variant={sub.status === 'ACTIVE' ? 'success' : pay.canResume ? 'secondary' : 'warning'}>
            {sub.status === 'ACTIVE' ? 'On schedule' : pay.canResume ? `Ends ${when(sub.currentPeriodEnd)}` : sub.status === 'LAPSED' ? 'Lapsed' : 'Payment due'}
          </Badge>
        )
      }
    >
      {sub ? (
        <>
          <dl className="flex flex-col gap-stack-xs type-body-sm">
            {rows.map(([term, detail]) => (
              <div key={term} className="flex justify-between gap-stack-md">
                <dt className="text-fg-muted">{term}</dt>
                <dd className="text-right tabular-nums">{detail}</dd>
              </div>
            ))}
          </dl>
          <p className="type-caption text-fg-muted">Charged in US dollars from your WorldStreet dollar wallet. Shop credit is used first.</p>
          <div className="flex flex-wrap gap-stack-sm">
            {pay.needsPayment && <Button type="button" size="sm" disabled={pay.busy} onClick={pay.activate}>{pay.busy ? 'Processing…' : `Pay ${pay.dueShort}`}</Button>}
            {sub.status === 'ACTIVE' && sub.autoRenew && <Button type="button" variant="ghost" size="sm" disabled={pay.busy} onClick={pay.cancel}>Stop auto-renewal</Button>}
            {pay.canResume && <Button type="button" variant="secondary" size="sm" disabled={pay.busy} onClick={pay.resume}>Turn auto-renew back on</Button>}
          </div>
        </>
      ) : (
        <p className="type-body-sm text-fg-muted">No subscription yet. Your shop goes live once one is active.</p>
      )}
    </Section>
  );
}
