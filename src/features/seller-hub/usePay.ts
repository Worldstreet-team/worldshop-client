import type { VendorDashboard } from '@/features/stores/api';
import { billingInterval } from '@/features/stores/model';
import { useLocalMoney } from '@/shared/hooks/useLocalMoney';
import { toApiError } from '@/shared/lib/api';
import { toast } from '@/shared/store/uiStore';
import { errorText, useSubscriptionActions } from '@ws/features/sell/live';
import { when } from './format';

/**
 * Activating charges the seller's real wallet, so the amount is stated and confirmed
 * first. A 402 is an expected answer, "top up", and is worded that way.
 */
export function usePay(data: VendorDashboard) {
  const { money, short } = useLocalMoney(data.store.country);
  const actions = useSubscriptionActions();
  const sub = data.subscription;
  const wallet = data.wallet;
  const due = wallet?.dueMinor ?? sub?.plan.amountMinor ?? 0;
  // A cancelled subscription whose paid period is over needs paying too.
  const needsPayment = sub != null && (['PENDING_PAYMENT', 'GRACE', 'LAPSED'].includes(sub.status) || (sub.status === 'CANCELLED' && !data.store.publiclyVisible));
  const canResume = sub?.status === 'CANCELLED' && data.store.publiclyVisible;
  const until = sub?.currentPeriodEnd ? ` until ${when(sub.currentPeriodEnd)}` : '';

  const activate = () => {
    if (!sub) return;
    if (wallet && !wallet.sufficient) {
      toast.error(`Your wallet has ${money(wallet.availableMinor)} but ${money(due)} is due. Top up ${money(due - wallet.availableMinor)} and try again.`);
      return;
    }
    const balance = wallet ? ` Your balance is ${money(wallet.availableMinor)}.` : '';
    if (!window.confirm(`Charge ${money(due)} from your WorldStreet dollar wallet to keep your shop visible for one billing period (${sub.plan.name}, ${money(sub.plan.amountMinor)} ${billingInterval(sub.plan)})?${balance}`)) return;
    actions.charge.mutate(undefined, {
      onSuccess: (res) => toast.success(res.data.alreadyPaid ? 'This period is already paid for.' : 'Your shop is now visible to buyers.'),
      onError: (err) => toast.error(toApiError(err, '').statusCode === 402 ? 'Not enough balance in your dollar wallet. Top up and try again.' : errorText(err, "Couldn't complete the payment.")),
    });
  };
  // Stopping renewal is not a refund: the shop stays up to the end of the paid period.
  const cancel = () => {
    if (!window.confirm(`Stop auto-renewal? Your shop stays visible${until}, then goes offline. You can turn it back on any time before then.`)) return;
    actions.cancel.mutate(undefined, {
      onSuccess: () => toast.info(`Auto-renewal stopped. Your shop stays visible${until}.`),
      onError: (err) => toast.error(errorText(err, "Couldn't stop auto-renewal.")),
    });
  };
  const resume = () =>
    actions.resume.mutate(undefined, {
      onSuccess: () => toast.success('Auto-renewal is back on. Nothing is charged until your current period ends.'),
      onError: (err) => toast.error(errorText(err, "Couldn't turn auto-renewal back on.")),
    });
  return { needsPayment, canResume, activate, cancel, resume, busy: actions.busy, dueShort: short(due), money };
}
