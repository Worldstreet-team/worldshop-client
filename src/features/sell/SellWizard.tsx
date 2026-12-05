import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftIcon, SearchXIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/app/skeleton';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/features/marketplace/EmptyState';
import type { VendorDashboard } from '@/features/stores/api';
import { dealError, useListingEditor } from '@/features/stores/hooks/useListingEditor';
import { useVendorDashboard } from '@/features/stores/hooks/useVendorDashboard';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import type { Anchor } from '@ws/lib/areas';
import { STEPS, TITLES, stepOf, type Editor, type Errors } from './model';
import { DetailsStep } from './steps/Details';
import { LocationStep } from './steps/Location';
import { PhotosStep } from './steps/Photos';
import { PriceStep } from './steps/Price';
import { ReviewStep } from './steps/Review';
import { TitleStep } from './steps/Title';

/*
 * The listing wizard on the listing API, through the same editor hook the mall console's
 * product pages use, so a listing saves and publishes by one set of rules wherever it is
 * written. /sell/new starts a listing; /sell/:id continues a draft or edits a live one.
 *
 * - There is a Location step and no delivery or returns step: nothing ships through
 *   WorldStore, so what a buyer needs is where the item is.
 * - Item specifics are the category's own attributes from the API, and variants appear
 *   where a category defines per-variant attributes.
 * - Prices are whole naira and can be fixed, a range, or "Contact for price".
 * - A draft is saved to the shop, not the device, so it needs the basics first.
 */

const column = 'mx-auto flex w-full max-w-2xl flex-col gap-stack-lg';

export function SellWizard({ anchor }: { anchor: Anchor }) {
  usePageTitle('Create a listing');
  const ed = useListingEditor();
  const dashboard = useVendorDashboard();
  if (ed.loading) {
    return (
      <div className={column} role="status" aria-label="Loading your listing">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }
  if (!ed.isNew && !ed.listing) {
    return (
      <EmptyState level="h1" icon={<SearchXIcon />} title="Listing not found" action={<Button asChild><Link to="/sell/new">Start a new listing</Link></Button>}>
        It may have been deleted, or it belongs to another shop.
      </EmptyState>
    );
  }
  return <Wizard ed={ed} store={dashboard.data?.store} anchor={anchor} />;
}

function Wizard({ ed, store, anchor }: { ed: Editor; store?: VendorDashboard['store']; anchor: Anchor }) {
  const [step, setStep] = useState(1);
  const [reached, setReached] = useState(ed.isNew ? 1 : STEPS.length);
  const [stepErrors, setStepErrors] = useState<Errors>({});
  const [confirmed, setConfirmed] = useState(!ed.isNew);
  const heading = useRef<HTMLHeadingElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const errors: Errors = { ...ed.fieldErrors, ...stepErrors };

  // A country is asked of every listing; start where the shop is.
  const { country, setCountry, state, setState, city, setCity } = ed;
  useEffect(() => {
    if (ed.isNew && store && !country) {
      setCountry(store.country);
      if (!state) setState(store.state);
      if (!city && store.city) setCity(store.city);
    }
  }, [ed.isNew, store, country, state, city, setCountry, setState, setCity]);

  const go = (next: number) => {
    setStepErrors({});
    setStep(next);
    setReached((r) => Math.max(r, next));
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    });
  };

  // A save the hook or the server rejected opens the first step at fault, once per new
  // set of errors (set while rendering, so the step and its errors arrive together).
  const { fieldErrors } = ed;
  const [handled, setHandled] = useState(fieldErrors);
  if (handled !== fieldErrors) {
    setHandled(fieldErrors);
    const fields = Object.keys(fieldErrors);
    if (fields.length) {
      // an earlier step's own checks (the confirm box, say) do not belong on this one
      setStepErrors({});
      setStep(Math.min(...fields.map(stepOf)));
    }
  }
  useEffect(() => {
    if (Object.keys(fieldErrors).length) requestAnimationFrame(() => summary.current?.focus());
  }, [fieldErrors]);

  /** The checks a step must pass before Continue; the server has the last word on Publish. */
  const check = (s: number): Errors => {
    const e: Errors = {};
    if (s === 1 && !ed.images.length) e.images = 'Add at least one photo.';
    if (s === 2) {
      if (!ed.parentId) e.category = 'Choose a category.';
      else if (!ed.categoryId) e.category = 'Choose a subcategory.';
      for (const attr of ed.productAttrs) if (attr.isRequired && !(ed.attributes[attr.name] ?? '').trim()) e[`attr-${attr.name}`] = `Enter the ${attr.name.toLowerCase()}.`;
    }
    if (s === 3) {
      if (ed.name.trim().length < 3) e.name = ed.name.trim() ? 'Use at least 3 characters so buyers can find it.' : 'Write a title.';
      if (ed.description.trim().length < 20) e.description = 'Describe the item in at least 20 characters.';
    }
    if (s === 4) {
      if (ed.priceType !== 'ON_REQUEST' && (ed.basePrice === '' || Number(ed.basePrice) <= 0)) e.basePrice = ed.priceType === 'RANGE' ? 'Enter the lowest price.' : 'Enter a price above ₦0.';
      if (ed.priceType === 'RANGE') {
        if (ed.maxPrice === '') e.maxPrice = 'Enter the highest price.';
        else if (ed.basePrice !== '' && Number(ed.maxPrice) < Number(ed.basePrice)) e.maxPrice = "The highest price can't be below the lowest.";
      }
      const deal = dealError(ed);
      if (deal) e[deal.field] = deal.message;
    }
    if (s === 5 && !ed.country) e.country = 'Choose the country the item is in.';
    if (s === 6 && !confirmed) e.confirm = 'Confirm the listing follows the community guidelines.';
    return e;
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const e = check(step);
    if (Object.keys(e).length) {
      setStepErrors(e);
      requestAnimationFrame(() => summary.current?.focus());
      return;
    }
    if (step < STEPS.length) go(step + 1);
    else void ed.save(true);
  };

  const shown = Object.entries(errors).filter(([field]) => step === 6 || stepOf(field) === step || field === 'confirm');
  const lines = step === 6 && ed.problems?.length ? ed.problems : shown.map(([, m]) => m);
  const live = ed.listing?.status === 'PUBLISHED';

  return (
    <div className={column}>
      <header className="flex flex-wrap items-end justify-between gap-stack-md">
        <div>
          <p className="type-label-sm text-fg-muted">
            {ed.isNew ? 'Create a listing' : live ? 'Edit listing' : 'Finish your draft'} · Step {step} of {STEPS.length}
          </p>
          <h1 ref={heading} tabIndex={-1} className="type-heading-1 outline-none">{TITLES[step - 1]}</h1>
        </div>
        <p role="status" className="type-caption text-fg-muted">
          {ed.saving ? 'Saving…' : ed.isNew ? 'Not saved yet' : live ? 'Live on WorldStore' : 'Draft saved to your shop'}
        </p>
      </header>

      <nav aria-label="Listing steps" className="flex flex-col gap-stack-xs">
        <Progress value={(step / STEPS.length) * 100} aria-label={`Step ${step} of ${STEPS.length}`} />
        <ol className="flex gap-1 overflow-x-auto">
          {STEPS.map((label, i) => {
            const n = i + 1;
            const bad = Object.keys(errors).some((f) => stepOf(f) === n);
            return (
              <li key={label}>
                <Button
                  type="button"
                  variant={step === n ? 'secondary' : 'ghost'}
                  size="sm"
                  aria-current={step === n ? 'step' : undefined}
                  disabled={n > reached}
                  onClick={() => go(n)}
                  className={cn(bad && 'text-error-text')}
                >
                  {label}
                  {bad && <span className="sr-only"> (needs attention)</span>}
                </Button>
              </li>
            );
          })}
        </ol>
      </nav>

      {lines.length > 0 && (
        <div ref={summary} tabIndex={-1} role="alert" className="rounded-control bg-error-bg-subtle p-card-sm type-body-sm text-error-text">
          <p className="type-label">{step === 6 ? 'Fix these before publishing' : 'Check this step'}</p>
          <ul>{lines.map((m) => <li key={m}>{m}</li>)}</ul>
        </div>
      )}

      <form noValidate onSubmit={submit} className="flex flex-col gap-stack-xl">
        {step === 1 && <PhotosStep ed={ed} error={errors.images} />}
        {step === 2 && <DetailsStep ed={ed} errors={errors} />}
        {step === 3 && <TitleStep ed={ed} errors={errors} />}
        {step === 4 && <PriceStep ed={ed} errors={errors} />}
        {step === 5 && <LocationStep ed={ed} errors={errors} />}
        {step === 6 && <ReviewStep ed={ed} store={store} anchor={anchor} confirmed={confirmed} setConfirmed={setConfirmed} error={errors.confirm} />}
        <div className="flex flex-wrap items-center gap-stack-sm">
          {step > 1 && <Button type="button" variant="secondary" onClick={() => go(step - 1)}><ArrowLeftIcon />Back</Button>}
          {!live && <Button type="button" variant="ghost" disabled={ed.saving} onClick={() => void ed.save(false)}>Save draft</Button>}
          <Button type="submit" className="ml-auto" disabled={ed.saving || ed.uploading}>
            {step < STEPS.length ? 'Continue' : ed.saving ? 'Publishing…' : live ? 'Save changes' : 'Publish listing'}
          </Button>
        </div>
      </form>
    </div>
  );
}
