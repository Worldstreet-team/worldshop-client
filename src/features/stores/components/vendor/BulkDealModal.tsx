import { useId, useMemo, useState } from 'react';
import { Alert } from '@/components/app/alert';
import { Dialog } from '@/components/app/dialog';
import { Field } from '@/components/app/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Money } from '@/features/stores/components/vendor/Money';
import type { Listing } from '@/features/stores/api';
import { useListingApi } from '@/features/stores/context/ListingApiContext';
import { dealError, endOfDay, lastDealDay, liveDeal, MAX_DEAL_DAYS, toLocalDate } from '@/features/stores/hooks/useListingEditor';
import { fmtNaira } from '@/features/listings/model';
import { useUIStore } from '@/shared/store/uiStore';

interface BulkDealModalProps {
  listings: Listing[];
  onClose: () => void;
  /** Called once the run is over, whatever its outcome, so the list reloads. */
  onDone: () => void;
}

/**
 * Puts several listings on deal at once. They carry different prices, so the
 * vendor gives a percentage rather than amounts: each listing's price before
 * the deal stays what buyers were paying, and its deal price is cut from that.
 */
export default function BulkDealModal({ listings, onClose, onDone }: BulkDealModalProps) {
  const { api: listingService } = useListingApi();
  const addToast = useUIStore((s) => s.addToast);
  const formId = useId();

  const [percent, setPercent] = useState('10');
  const [endsOn, setEndsOn] = useState(() => toLocalDate(new Date(Date.now() + 7 * 86_400_000)));
  const [error, setError] = useState('');
  const [running, setRunning] = useState(false);

  // A range or "contact for price" has no single price to cut. A listing
  // already on deal is re-priced from its original price, so a second deal
  // replaces the first instead of stacking on top of it.
  const plan = useMemo(() => {
    const pct = Number(percent);
    return listings
      .filter((l) => l.priceType === 'FIXED' && l.basePrice != null)
      .map((l) => {
        const was = liveDeal(l) ? l.compareAtPrice! : l.basePrice!;
        return { listing: l, was, price: Math.round(was * (1 - pct / 100)) };
      });
  }, [listings, percent]);
  const skipped = listings.length - plan.length;
  const anyLive = listings.some(liveDeal);

  const start = async () => {
    const pct = Number(percent);
    if (!Number.isFinite(pct) || pct < 1 || pct > 90) {
      setError('Enter a discount between 1% and 90%.');
      return;
    }
    // Only the date can be wrong here; the prices are derived and always cut.
    const dateProblem = dealError({ priceType: 'FIXED', basePrice: '1', onDeal: true, compareAtPrice: '2', dealEndsOn: endsOn });
    if (dateProblem) {
      setError(dateProblem.message);
      return;
    }

    setRunning(true);
    const dealEndsAt = endOfDay(endsOn).toISOString();
    let failed = 0;
    for (const { listing, was, price } of plan) {
      try {
        await listingService.update(listing.id, { basePrice: price, compareAtPrice: was, dealEndsAt });
      } catch {
        failed += 1;
      }
    }
    setRunning(false);

    const done = plan.length - failed;
    addToast({
      type: failed ? 'error' : 'success',
      message: failed
        ? `${done} of ${plan.length} put on deal. Open the others to see why.`
        : `${done} ${done === 1 ? 'listing' : 'listings'} on deal at ${pct}% off.`,
    });
    onDone();
  };

  const endAll = async () => {
    const live = listings.filter(liveDeal);
    if (!window.confirm(`End the deal on ${live.length} ${live.length === 1 ? 'listing' : 'listings'}? Each stays listed at its deal price.`)) return;
    setRunning(true);
    let failed = 0;
    for (const l of live) {
      try {
        await listingService.update(l.id, { compareAtPrice: null, dealEndsAt: null });
      } catch {
        failed += 1;
      }
    }
    setRunning(false);
    addToast({
      type: failed ? 'error' : 'success',
      message: failed ? `${live.length - failed} of ${live.length} deals ended.` : `${live.length} ${live.length === 1 ? 'deal' : 'deals'} ended.`,
    });
    onDone();
  };

  return (
    <Dialog title={`Put ${listings.length} listings on deal`} onClose={() => !running && onClose()}>
      <form
        noValidate
        className="flex flex-col gap-stack-md"
        onSubmit={(ev) => {
          ev.preventDefault();
          void start();
        }}
      >
        {error && <Alert tone="error">{error}</Alert>}

        <div className="grid grid-cols-1 items-start gap-stack-md sm:grid-cols-2">
          <Field label="Discount" htmlFor={`${formId}-pct`}>
            <Money id={`${formId}-pct`} unit="%" after min="1" max="90" value={percent} onChange={(e) => { setPercent(e.target.value); setError(''); }} autoFocus />
          </Field>
          <Field label="Deal ends" htmlFor={`${formId}-ends`}>
            <Input
              id={`${formId}-ends`}
              type="date"
              min={toLocalDate(new Date())}
              max={lastDealDay()}
              value={endsOn}
              onChange={(e) => { setEndsOn(e.target.value); setError(''); }}
            />
          </Field>
        </div>
        <p className="type-caption text-fg-muted">
          Runs to the end of that day, for up to {MAX_DEAL_DAYS} days. A listing already on deal is re-priced from its
          original price, not cut again.
        </p>

        <ul className="flex flex-col gap-stack-xs type-body-sm">
          {plan.map(({ listing, was, price }) => (
            <li key={listing.id} className="flex justify-between gap-stack-md">
              <span className="min-w-0 truncate">{listing.name}</span>
              <span className="shrink-0 tabular-nums">
                <s className="text-fg-muted">{fmtNaira(was)}</s> {Number(percent) > 0 && Number(percent) < 100 ? fmtNaira(price) : '—'}
              </span>
            </li>
          ))}
        </ul>
        {skipped > 0 && (
          <p className="type-caption text-fg-muted">
            {skipped} {skipped === 1 ? 'listing is' : 'listings are'} skipped: only a fixed price can go on deal.
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-stack-sm">
          {anyLive && <Button type="button" variant="destructive" className="mr-auto" onClick={endAll} disabled={running}>End deals</Button>}
          <Button type="button" variant="ghost" onClick={onClose} disabled={running}>Cancel</Button>
          <Button type="submit" disabled={running || plan.length === 0}>
            {running ? 'Saving…' : `Start ${plan.length} ${plan.length === 1 ? 'deal' : 'deals'}`}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
