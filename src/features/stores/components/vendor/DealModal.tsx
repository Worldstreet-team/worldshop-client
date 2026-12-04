import { useId, useState } from 'react';
import { Alert } from '@/components/app/alert';
import { Dialog } from '@/components/app/dialog';
import { Field } from '@/components/app/field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Money } from '@/features/stores/components/vendor/Money';
import type { Listing } from '@/features/stores/api';
import { useListingApi } from '@/features/stores/context/ListingApiContext';
import { dealError, lastDealDay, liveDeal, MAX_DEAL_DAYS, toLocalDate, endOfDay } from '@/features/stores/hooks/useListingEditor';
import { fmtNaira } from '@/features/listings/model';
import { toApiError } from '@/shared/lib/api';
import { useUIStore } from '@/shared/store/uiStore';

interface DealModalProps {
  listing: Listing;
  onClose: () => void;
  /** Called after a save or an end, so the list can reload. */
  onSaved: () => void;
}

/**
 * Sets, changes or ends a deal straight from the products list, without the
 * four-step editor. It sends only the price and the two deal fields; the
 * server checks them against the rest of the listing as stored.
 */
export default function DealModal({ listing, onClose, onSaved }: DealModalProps) {
  const { api: listingService } = useListingApi();
  const addToast = useUIStore((s) => s.addToast);
  const formId = useId();
  const live = liveDeal(listing);

  const [price, setPrice] = useState(listing.basePrice != null ? String(listing.basePrice) : '');
  // A new deal starts from the current price as the "before" price, which is
  // the usual case: the vendor is cutting what they charge today.
  const [was, setWas] = useState(
    live ? String(listing.compareAtPrice) : listing.basePrice != null ? String(listing.basePrice) : '',
  );
  const [endsOn, setEndsOn] = useState(
    live ? toLocalDate(new Date(listing.dealEndsAt!)) : toLocalDate(new Date(Date.now() + 7 * 86_400_000)),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const e: Record<string, string> = {};
    if (price === '' || Number(price) <= 0) e.basePrice = 'Enter the deal price.';
    const deal = dealError({ priceType: 'FIXED', basePrice: price, onDeal: true, compareAtPrice: was, dealEndsOn: endsOn });
    if (deal) e[deal.field] = deal.message;
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }

    setSaving(true);
    try {
      await listingService.update(listing.id, {
        basePrice: Number(price),
        compareAtPrice: Number(was),
        dealEndsAt: endOfDay(endsOn).toISOString(),
      });
      addToast({ type: 'success', message: live ? 'Deal updated' : 'Listing is on deal' });
      onSaved();
    } catch (err: unknown) {
      setErrors({ form: toApiError(err, 'Could not save this deal').message });
    } finally {
      setSaving(false);
    }
  };

  const end = async () => {
    if (!window.confirm(`End the deal on "${listing.name}"? It stays listed at ${fmtNaira(listing.basePrice ?? 0)}.`)) return;
    setSaving(true);
    try {
      await listingService.update(listing.id, { compareAtPrice: null, dealEndsAt: null });
      addToast({ type: 'success', message: 'Deal ended' });
      onSaved();
    } catch (err: unknown) {
      setErrors({ form: toApiError(err, 'Could not end this deal').message });
    } finally {
      setSaving(false);
    }
  };

  const cut = Number(was) - Number(price);
  const showSaving = price !== '' && was !== '' && cut > 0;

  return (
    <Dialog title={live ? 'Edit deal' : 'Put on deal'} onClose={() => !saving && onClose()}>
      <form
        noValidate
        className="flex flex-col gap-stack-md"
        onSubmit={(ev) => {
          ev.preventDefault();
          void save();
        }}
      >
        <p className="type-body-sm text-fg-muted">
          <strong className="text-fg">{listing.name}</strong>. Deals show in the home page's Deals section, soonest ending first, for up
          to {MAX_DEAL_DAYS} days.
        </p>

        {errors.form && <Alert tone="error">{errors.form}</Alert>}

        <Field label="Price before the deal" htmlFor={`${formId}-was`} error={errors.compareAtPrice}>
          <Money id={`${formId}-was`} value={was} aria-invalid={!!errors.compareAtPrice} onChange={(e) => { setWas(e.target.value); setErrors({}); }} />
        </Field>

        <Field
          label="Deal price"
          htmlFor={`${formId}-price`}
          error={errors.basePrice}
          hint={showSaving ? `${Math.round((cut / Number(was)) * 100)}% off, buyers save ${fmtNaira(cut)}` : undefined}
        >
          <Money id={`${formId}-price`} value={price} aria-invalid={!!errors.basePrice} onChange={(e) => { setPrice(e.target.value); setErrors({}); }} autoFocus />
        </Field>

        <Field label="Deal ends" htmlFor={`${formId}-ends`} error={errors.dealEndsOn} hint="Runs to the end of that day.">
          <Input
            id={`${formId}-ends`}
            type="date"
            min={toLocalDate(new Date())}
            max={lastDealDay()}
            value={endsOn}
            aria-invalid={!!errors.dealEndsOn}
            onChange={(e) => { setEndsOn(e.target.value); setErrors({}); }}
          />
        </Field>

        <div className="flex flex-wrap justify-end gap-stack-sm">
          {live && <Button type="button" variant="destructive" className="mr-auto" onClick={end} disabled={saving}>End deal</Button>}
          <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? 'Saving…' : live ? 'Save deal' : 'Start deal'}</Button>
        </div>
      </form>
    </Dialog>
  );
}
