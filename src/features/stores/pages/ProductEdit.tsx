import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftIcon, ArrowRightIcon, PlusIcon, PackageIcon, XIcon } from '@worldstreet/icons';
import type { PriceType } from '@/features/stores/api';
import { Alert } from '@/components/app/alert';
import { Dialog } from '@/components/app/dialog';
import { Field } from '@/components/app/field';
import { CountryField, StateField } from '@/components/app/place-selects';
import { Skeleton } from '@/components/app/skeleton';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { PhotosStep } from '@/features/sell/steps/Photos';
import { AttributeInput } from '@/features/sell/steps/AttributeInput';
import { Group, Toggle } from '@/features/sell/parts';
import { Money } from '@/features/stores/components/vendor/Money';
import { fmtNaira, imageSrc } from '@/features/listings/model';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { cn } from '@/lib/utils';
import { dealError, lastDealDay, MAX_DEAL_DAYS, toLocalDate, useListingEditor } from '@/features/stores/hooks/useListingEditor';
import { formatLocation } from '@/shared/utils/locations';

/**
 * The mall console's listing editor, in four steps: Photos, Details, Pricing,
 * Review. A store inside a mall has its own catalogue, so this saves through
 * the same editor hook as the sell wizard, pointed at that store.
 *
 * There are no delivery options, since nothing ships through the platform;
 * location takes that slot, as where the buyer collects. Save as draft is
 * offered on every step, so a draft without photos can still be kept.
 */

const STEPS = ['Photos', 'Details', 'Pricing & location', 'Review'] as const;
const TITLES = ['Add photos', 'Describe the item', 'Price and location', 'Review and publish'];
const CONDITIONS = [
  { value: 'NEW', label: 'New' },
  { value: 'USED', label: 'Used' },
  { value: 'REFURBISHED', label: 'Refurbished' },
];
const PRICING: Array<{ value: PriceType; label: string }> = [
  { value: 'FIXED', label: 'Fixed price' },
  { value: 'RANGE', label: 'Price range' },
  { value: 'ON_REQUEST', label: 'Contact for price' },
];
const MAX_CUSTOM_FIELDS = 30;
const TITLE_MAX = 100;

/** Which step owns a field, so a rejected save opens where the problem is. */
function stepOf(field: string): number {
  if (field === 'images') return 0;
  if (['basePrice', 'maxPrice', 'priceType', 'compareAtPrice', 'dealEndsAt', 'dealEndsOn', 'variants', 'country', 'state', 'city'].includes(field)) return 2;
  return 1;
}

/** A single choice from a list. Radix reports "" while syncing a value set from outside; that is not a choice. */
function Pick({ id, value, placeholder, onChange, options, invalid }: {
  id: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  invalid?: boolean;
}) {
  return (
    <Select value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger id={id} aria-invalid={invalid} className="w-full"><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>{options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
    </Select>
  );
}

function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="flex flex-col gap-stack-xs type-body-sm">
      {rows.map(([term, detail]) => (
        <div key={term} className="flex justify-between gap-stack-md">
          <dt className="text-fg-muted">{term}</dt>
          <dd className="min-w-0 text-right break-words">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ListingEdit() {
  const ed = useListingEditor();
  const {
    productsBasePath, navigate, isNew, loading, saving, uploading, listing, problems, fieldErrors,
    setFieldErrors, name, setName, description, setDescription, parentId, setParentId, categoryId,
    setCategoryId, priceType, setPriceType, basePrice, setBasePrice, maxPrice, setMaxPrice,
    isNegotiable, setIsNegotiable, onDeal, setOnDeal, compareAtPrice, setCompareAtPrice, dealEndsOn,
    setDealEndsOn, condition, setCondition, country, setCountry, state, setState,
    city, setCity, tags, setTags, images, attributes, setAttributes, customFields,
    setCustomFields, variants, setVariants, parents, children, productAttrs, variantAttrs,
    save,
  } = ed;

  const formId = useId();
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [confirmed, setConfirmed] = useState(!isNew);
  const [leaving, setLeaving] = useState(false);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const headingRef = useRef<HTMLHeadingElement>(null);
  usePageTitle(ed.isNew ? 'New listing' : 'Edit listing');

  // What was loaded, to tell a changed listing from an untouched one.
  const snapshot = JSON.stringify({ name, description, categoryId, priceType, basePrice, maxPrice, isNegotiable, onDeal, compareAtPrice, dealEndsOn, condition, country, state, city, tags, images, attributes, customFields, variants });
  const initial = useRef<string | null>(null);
  if (!loading && initial.current === null) initial.current = snapshot;
  const dirty = initial.current !== null && initial.current !== snapshot;

  const errors = { ...fieldErrors, ...stepErrors };

  const go = (next: number) => {
    setStepErrors({});
    setStep(next);
    setReached((r) => Math.max(r, next));
  };

  // Focus follows the step, so a keyboard or screen reader user lands on it.
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) headingRef.current?.focus({ preventScroll: true });
    moved.current = true;
  }, [step]);

  // A save the hook or the server rejected opens the first step at fault.
  useEffect(() => {
    const fields = Object.keys(fieldErrors);
    if (fields.length === 0) return;
    const target = Math.min(...fields.map(stepOf));
    setStepErrors({});
    setStep(target);
    setReached((r) => Math.max(r, target));
    // Only when a new set of errors arrives, not as the vendor moves on.
  }, [fieldErrors]);

  /** The checks a step must pass before Next; the rest wait for Save. */
  const check = (s: number): Record<string, string> => {
    const e: Record<string, string> = {};
    if (s === 0 && images.length === 0) e.images = 'Add at least one photo.';
    if (s === 1) {
      if (name.trim().length < 3) e.name = name.trim() ? 'Use at least 3 characters so buyers can find it.' : 'Enter a title.';
      if (!parentId) e.category = 'Choose a category.';
      else if (!categoryId) e.category = 'Choose a subcategory.';
      if (description.trim().length < 20) e.description = 'Describe the item in at least 20 characters.';
    }
    if (s === 2) {
      if (priceType !== 'ON_REQUEST' && (basePrice === '' || Number(basePrice) <= 0)) {
        e.basePrice = priceType === 'RANGE' ? 'Enter the lowest price.' : 'Enter a price above zero.';
      }
      if (priceType === 'RANGE') {
        if (maxPrice === '') e.maxPrice = 'Enter the highest price.';
        else if (basePrice !== '' && Number(maxPrice) < Number(basePrice)) e.maxPrice = 'The highest price cannot be below the lowest.';
      }
      const deal = dealError({ priceType, basePrice, onDeal, compareAtPrice, dealEndsOn });
      if (deal) e[deal.field] = deal.message;
    }
    if (s === 3 && !confirmed) e.confirm = 'Confirm the listing follows the community guidelines.';
    return e;
  };

  const next = (ev?: React.FormEvent) => {
    ev?.preventDefault();
    const e = check(step);
    if (Object.keys(e).length) {
      setStepErrors(e);
      return;
    }
    if (step < STEPS.length - 1) go(step + 1);
    else void save(true);
  };

  const saveDraft = () => {
    setFieldErrors({});
    void save(false);
  };

  const cancel = () => {
    if (dirty && !saving) setLeaving(true);
    else navigate(productsBasePath);
  };

  const set = <T,>(setter: (v: T) => void, key: string) => (v: T) => {
    setter(v);
    if (stepErrors[key]) {
      setStepErrors((prev) => {
        const rest = { ...prev };
        delete rest[key];
        return rest;
      });
    }
  };

  const category = useMemo(() => children.find((c) => c.id === categoryId), [children, categoryId]);
  const parent = useMemo(() => parents.find((c) => c.id === parentId), [parents, parentId]);
  const priceText =
    priceType === 'ON_REQUEST'
      ? 'Contact for price'
      : priceType === 'RANGE'
        ? basePrice && maxPrice ? `${fmtNaira(Number(basePrice))} – ${fmtNaira(Number(maxPrice))}` : 'No price yet'
        : basePrice ? fmtNaira(Number(basePrice)) : 'No price yet';
  const where = formatLocation([city, state], country || undefined) || 'Same as your shop';
  const readOnly = listing?.status === 'REMOVED';
  const label = isNew ? 'New listing' : 'Edit listing';

  if (loading) {
    return (
      <div role="status" aria-label="Loading the listing" className="max-w-2xl">
        <Skeleton className="h-96" />
      </div>
    );
  }

  // ── Steps ──
  const setVariant = (i: number, patch: Partial<(typeof variants)[number]>) =>
    setVariants((all) => all.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  const setDetail = (i: number, patch: Partial<(typeof customFields)[number]>) =>
    setCustomFields((all) => all.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));

  const details = (
    <>
      <Field label="Title *" htmlFor={`${formId}-name`} error={errors.name} hint={`${name.length}/${TITLE_MAX}`}>
        <Input id={`${formId}-name`} value={name} maxLength={TITLE_MAX} placeholder="e.g. iPhone 15 Pro Max 256GB, natural titanium" aria-invalid={!!errors.name} onChange={(e) => set(setName, 'name')(e.target.value)} />
      </Field>

      <div className="grid grid-cols-1 items-start gap-stack-md sm:grid-cols-2">
        <Field label="Category *" htmlFor={`${formId}-parent`} error={!parentId ? errors.category : undefined}>
          <Pick
            id={`${formId}-parent`}
            value={parentId}
            placeholder="Select category"
            invalid={!!errors.category && !parentId}
            options={parents.map((c) => ({ value: c.id, label: c.name }))}
            onChange={(v) => {
              if (v === parentId) return;
              set(setParentId, 'category')(v);
              setCategoryId('');
              setAttributes({});
            }}
          />
        </Field>
        {parentId && (
          <Field label="Subcategory *" htmlFor={`${formId}-cat`} error={errors.category}>
            <Pick
              id={`${formId}-cat`}
              value={categoryId}
              placeholder="Select subcategory"
              invalid={!!errors.category}
              options={children.map((c) => ({ value: c.id, label: c.name }))}
              onChange={(v) => {
                if (v === categoryId) return;
                set(setCategoryId, 'category')(v);
                setAttributes({});
              }}
            />
          </Field>
        )}
      </div>

      <Field label="Condition" hint="Optional. Choose it again to clear it.">
        {/* Choosing the chosen one again reports "", which clears it. */}
        <ToggleGroup type="single" aria-label="Condition" className="self-start" value={condition} onValueChange={setCondition}>
          {CONDITIONS.map((c) => <ToggleGroupItem key={c.value} value={c.value}>{c.label}</ToggleGroupItem>)}
        </ToggleGroup>
      </Field>

      {productAttrs.length > 0 && (
        <Group title={`${category?.name ?? 'Item'} details`} hint="Buyers filter search results by these, so fill in as many as apply.">
          <div className="grid grid-cols-1 items-start gap-stack-md sm:grid-cols-2">
            {productAttrs.map((attr) => {
              const id = `${formId}-attr-${attr.name}`;
              const err = errors[`attr-${attr.name}`];
              return (
                <Field key={attr.name} label={attr.isRequired ? `${attr.name} *` : attr.name} htmlFor={id} error={err}>
                  <AttributeInput id={id} attr={attr} value={attributes[attr.name] ?? ''} invalid={!!err} onChange={(v) => setAttributes((a) => ({ ...a, [attr.name]: v }))} />
                </Field>
              );
            })}
          </div>
        </Group>
      )}

      <Field label="Description *" htmlFor={`${formId}-desc`} error={errors.description} hint={`${description.length}/5000`}>
        <Textarea id={`${formId}-desc`} rows={5} maxLength={5000} value={description} aria-invalid={!!errors.description} placeholder="Tell buyers more: size, fit, flaws, what is in the box." onChange={(e) => set(setDescription, 'description')(e.target.value)} />
      </Field>

      <Field label="Tags" htmlFor={`${formId}-tags`}>
        <Input id={`${formId}-tags`} value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Comma separated. Helps buyers find this in search" />
      </Field>

      <Group title="Additional details" hint="Anything the fields above do not cover. Shown on the listing, not used in filters.">
        {customFields.map((field, i) => (
          <div key={i} className="flex items-center gap-stack-sm">
            <Input placeholder="Label, e.g. Warranty" aria-label={`Detail ${i + 1} label`} value={field.label} onChange={(e) => setDetail(i, { label: e.target.value })} />
            <Input placeholder="Value, e.g. 6 months" aria-label={`Detail ${i + 1} value`} value={field.value} onChange={(e) => setDetail(i, { value: e.target.value })} />
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove detail ${i + 1}`} onClick={() => setCustomFields((f) => f.filter((_, idx) => idx !== i))}>
              <XIcon aria-hidden />
            </Button>
          </div>
        ))}
        {customFields.length < MAX_CUSTOM_FIELDS && (
          <Button type="button" variant="secondary" size="sm" className="self-start" onClick={() => setCustomFields((f) => [...f, { label: '', value: '' }])}>
            <PlusIcon aria-hidden />
            Add detail
          </Button>
        )}
      </Group>
    </>
  );

  const pricing = (
    <>
      <ToggleGroup
        type="single"
        aria-label="Pricing"
        className="max-w-full justify-start self-start overflow-x-auto"
        value={priceType}
        onValueChange={(v) => {
          if (!v) return;
          setPriceType(v as PriceType);
          setStepErrors({});
        }}
      >
        {PRICING.map((p) => <ToggleGroupItem key={p.value} value={p.value}>{p.label}</ToggleGroupItem>)}
      </ToggleGroup>

      {priceType !== 'ON_REQUEST' && (
        <div className="grid grid-cols-1 items-start gap-stack-md sm:grid-cols-2">
          <Field label={priceType === 'RANGE' ? 'From *' : 'Price *'} htmlFor={`${formId}-base`} error={errors.basePrice}>
            <Money id={`${formId}-base`} placeholder="0" value={basePrice} aria-invalid={!!errors.basePrice} onChange={(e) => set(setBasePrice, 'basePrice')(e.target.value)} />
          </Field>
          {priceType === 'RANGE' && (
            <Field label="To *" htmlFor={`${formId}-max`} error={errors.maxPrice}>
              <Money id={`${formId}-max`} placeholder="0" value={maxPrice} aria-invalid={!!errors.maxPrice} onChange={(e) => set(setMaxPrice, 'maxPrice')(e.target.value)} />
            </Field>
          )}
        </div>
      )}

      <Toggle label="Accept offers" help="The price is negotiable, and buyers can propose a lower one." checked={isNegotiable} onChange={setIsNegotiable} />

      {/* A deal is the seller's own: the home page's Deals rail and the
          category "Reduced price" filter show only listings set up here. */}
      {priceType === 'FIXED' && (
        <>
          <Toggle
            label="Put on deal"
            help={`Show your price as a reduction, with an end date. Deals appear in the Deals section for up to ${MAX_DEAL_DAYS} days.`}
            checked={onDeal}
            onChange={(on) => {
              setOnDeal(on);
              setStepErrors({});
              // Default to a week, the length most sales run.
              if (on && !dealEndsOn) setDealEndsOn(toLocalDate(new Date(Date.now() + 7 * 86_400_000)));
            }}
          />
          {onDeal && (
            <div className="grid grid-cols-1 items-start gap-stack-md sm:grid-cols-2">
              <Field
                label="Price before the deal *"
                htmlFor={`${formId}-was`}
                error={errors.compareAtPrice}
                hint={compareAtPrice !== '' && basePrice !== '' && Number(compareAtPrice) > Number(basePrice)
                  ? `${Math.round((1 - Number(basePrice) / Number(compareAtPrice)) * 100)}% off, buyers save ${fmtNaira(Number(compareAtPrice) - Number(basePrice))}`
                  : undefined}
              >
                <Money id={`${formId}-was`} placeholder="0" value={compareAtPrice} aria-invalid={!!errors.compareAtPrice} onChange={(e) => set(setCompareAtPrice, 'compareAtPrice')(e.target.value)} />
              </Field>
              <Field label="Deal ends *" htmlFor={`${formId}-ends`} error={errors.dealEndsOn} hint="Runs to the end of that day.">
                <Input id={`${formId}-ends`} type="date" min={toLocalDate(new Date())} max={lastDealDay()} value={dealEndsOn} aria-invalid={!!errors.dealEndsOn} onChange={(e) => set(setDealEndsOn, 'dealEndsOn')(e.target.value)} />
              </Field>
            </div>
          )}
        </>
      )}

      {variantAttrs.length > 0 && (
        <Group
          title="Variants"
          hint={`A row per ${variantAttrs.map((a) => a.name.toLowerCase()).join(' / ')} you offer. Leave empty if there is only one version.`}
          error={errors.variants}
        >
          {variants.map((variant, i) => (
            <div key={i} className="grid grid-cols-1 items-start gap-stack-sm pb-stack-md sm:grid-cols-2">
              <Field label="Name" htmlFor={`${formId}-v${i}`}>
                <Input id={`${formId}-v${i}`} placeholder="e.g. Red / XL" value={variant.name} onChange={(e) => setVariant(i, { name: e.target.value })} />
              </Field>
              {variantAttrs.map((attr) => (
                <Field key={attr.name} label={attr.isRequired ? `${attr.name} *` : attr.name} htmlFor={`${formId}-v${i}-${attr.name}`}>
                  <AttributeInput
                    id={`${formId}-v${i}-${attr.name}`}
                    attr={attr}
                    value={variant.attributes[attr.name] ?? ''}
                    onChange={(v) => setVariant(i, { attributes: { ...variant.attributes, [attr.name]: v } })}
                  />
                </Field>
              ))}
              <Field label="Price" htmlFor={`${formId}-v${i}-price`}>
                <Money id={`${formId}-v${i}-price`} value={variant.price ?? ''} onChange={(e) => setVariant(i, { price: e.target.value === '' ? undefined : Number(e.target.value) })} />
              </Field>
              <div className="flex items-center justify-between gap-stack-md sm:col-span-2">
                <div className="flex items-center gap-stack-sm">
                  <Checkbox id={`${formId}-v${i}-ok`} checked={variant.isAvailable !== false} onCheckedChange={(v) => setVariant(i, { isAvailable: v === true })} />
                  <Label htmlFor={`${formId}-v${i}-ok`}>Available</Label>
                </div>
                <Button type="button" variant="ghost" size="sm" aria-label={`Remove variant ${i + 1}`} onClick={() => setVariants((v) => v.filter((_, idx) => idx !== i))}>Remove</Button>
              </div>
            </div>
          ))}
          <Button type="button" variant="secondary" size="sm" className="self-start" onClick={() => setVariants((v) => [...v, { name: '', attributes: {}, isAvailable: true }])}>
            <PlusIcon aria-hidden />
            Add variant
          </Button>
        </Group>
      )}

      <Group title="Where the item is" hint="Leave blank to use your shop's location. Buyers browse by it.">
        <div className="grid grid-cols-1 items-start gap-stack-md sm:grid-cols-2">
          <Field label="Country" htmlFor={`${formId}-country`}>
            <CountryField id={`${formId}-country`} value={country} onChange={(v) => { setCountry(v); setState(''); }} />
          </Field>
          <Field label="State / region" htmlFor={`${formId}-state`}>
            <StateField id={`${formId}-state`} country={country} value={state} onChange={setState} />
          </Field>
          <Field label="City / area" htmlFor={`${formId}-city`}>
            <Input id={`${formId}-city`} value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Ikeja" />
          </Field>
        </div>
        {country && (
          <Button type="button" variant="link" size="sm" className="self-start" onClick={() => { setCountry(''); setState(''); }}>
            Use my shop's location
          </Button>
        )}
      </Group>

      <p className="type-body-sm">
        <span className="text-fg-muted">Buyers see: </span>
        {priceText}
        {isNegotiable && priceType !== 'ON_REQUEST' ? ', negotiable' : ''} · {where}
      </p>
    </>
  );

  const section = (title: string, to: number, body: ReactNode) => (
    <section className="flex flex-col gap-stack-sm">
      <div className="flex items-center justify-between gap-stack-md">
        <h3 className="type-heading-4">{title}</h3>
        <Button type="button" variant="link" size="sm" onClick={() => go(to)}>
          Edit<span className="sr-only"> {title.toLowerCase()}</span>
        </Button>
      </div>
      {body}
    </section>
  );

  const cover = images[0] ? imageSrc(images[0]) : null;
  const review = (
    <>
      <div className="flex items-start gap-stack-md">
        {cover ? (
          <img src={cover} alt="Cover photo" className="size-32 shrink-0 rounded-panel object-cover" />
        ) : (
          <span aria-hidden className="grid size-32 shrink-0 place-items-center rounded-panel bg-surface-hover"><PackageIcon className="size-icon-md text-fg-muted" /></span>
        )}
        <div className="min-w-0">
          <p className="type-label break-words">{name || 'Untitled listing'}</p>
          <p className="type-heading-4 tabular-nums">{priceText}</p>
          <p className="type-body-sm text-fg-muted">{where}</p>
          <p className="type-caption text-fg-muted">
            {images.length} {images.length === 1 ? 'photo' : 'photos'}
            {variants.length ? ` · ${variants.length} ${variants.length === 1 ? 'variant' : 'variants'}` : ''}
            {isNegotiable ? ' · Offers on' : ''}
          </p>
        </div>
      </div>

      {section('Photos', 0, images.length ? (
        <div className="flex flex-wrap gap-stack-xs">
          {images.map((img, i) => <img key={i} src={imageSrc(img)} alt="" className="size-control-lg rounded-sm object-cover" />)}
        </div>
      ) : <p className="type-body-sm text-fg-muted">No photos yet. Publishing needs at least one.</p>)}

      {section('Details', 1, (
        <>
          <Facts
            rows={[
              ['Category', [parent?.name, category?.name].filter(Boolean).join(' › ') || '—'],
              ['Condition', CONDITIONS.find((c) => c.value === condition)?.label ?? 'Not specified'],
              ...Object.entries(attributes).filter(([, v]) => v) as [string, string][],
              ...(tags ? [['Tags', tags] as [string, string]] : []),
            ]}
          />
          {description && <p className="type-body-sm text-fg-secondary">{description.length > 100 ? `${description.slice(0, 100)}…` : description}</p>}
        </>
      ))}

      {section('Pricing & location', 2, <Facts rows={[['Price', priceText], ['Offers', isNegotiable ? 'Accepted' : 'Off'], ['Location', where]]} />)}

      <div className="flex flex-col gap-stack-xs">
        <div className="flex items-start gap-stack-sm">
          <Checkbox
            id={`${formId}-ok`}
            checked={confirmed}
            aria-invalid={!!errors.confirm}
            onCheckedChange={(v) => {
              setConfirmed(v === true);
              if (v === true) setStepErrors({});
            }}
          />
          <Label htmlFor={`${formId}-ok`}>This listing follows the WorldStore community guidelines *</Label>
        </div>
        {errors.confirm && <p role="alert" className="type-caption text-error-text">{errors.confirm}</p>}
      </div>
    </>
  );

  const body = [<PhotosStep key="photos" ed={ed} error={images.length ? fieldErrors.images : errors.images} />, details, pricing, review][step];

  return (
    <div className="flex max-w-2xl flex-col gap-stack-lg">
      <Button type="button" variant="ghost" size="sm" className="self-start" onClick={cancel}>
        <ArrowLeftIcon aria-hidden />
        Back to listings
      </Button>

      <div>
        <p className="type-label-sm text-fg-muted">{label} · Step {step + 1} of {STEPS.length} · Drafts are only visible to you</p>
        <h1 ref={headingRef} tabIndex={-1} className="type-heading-1 outline-none">{TITLES[step]}</h1>
      </div>

      <nav aria-label="Listing steps" className="flex flex-col gap-stack-xs">
        <Progress value={((step + 1) / STEPS.length) * 100} aria-label={`Step ${step + 1} of ${STEPS.length}`} />
        <ol className="flex gap-1 overflow-x-auto">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? 'step' : undefined}>
              <Button type="button" variant="ghost" size="sm" className={cn(i === step ? 'text-fg' : 'text-fg-muted')} disabled={i > reached || saving} onClick={() => go(i)}>
                {s}
              </Button>
            </li>
          ))}
        </ol>
      </nav>

      {readOnly && <Alert tone="error">This listing was removed by an administrator and cannot be edited.</Alert>}

      {problems && problems.length > 0 && (
        <Alert tone="error">
          {problems.length === 1 ? problems[0] : (
            <>
              <strong>Fix the following before saving:</strong>
              {problems.map((p, i) => <span key={i} className="block">{p}</span>)}
            </>
          )}
        </Alert>
      )}

      <form id={formId} noValidate onSubmit={next} className="flex flex-col gap-stack-lg">
        <fieldset disabled={readOnly} className="flex min-w-0 flex-col gap-stack-lg" key={step}>
          <legend className="sr-only">{STEPS[step]}</legend>
          {body}
        </fieldset>

        <div className="flex flex-wrap items-center gap-stack-sm">
          {step > 0 ? (
            <Button type="button" variant="secondary" onClick={() => go(step - 1)} disabled={saving}><ArrowLeftIcon aria-hidden />Back</Button>
          ) : (
            <Button type="button" variant="ghost" onClick={cancel}>Cancel</Button>
          )}
          <Button type="button" variant="ghost" className="ml-auto" disabled={saving || readOnly} onClick={saveDraft}>{saving ? 'Saving…' : 'Save as draft'}</Button>
          {/* Keyed, so the click that reaches the last step cannot land on a button that has just become Publish. */}
          {step === STEPS.length - 1 ? (
            <Button key="publish" type="submit" disabled={saving || readOnly}>{saving ? 'Publishing…' : isNew ? 'Publish listing' : 'Update and publish'}</Button>
          ) : (
            <Button key="next" type="submit" disabled={uploading}>Next<ArrowRightIcon aria-hidden /></Button>
          )}
        </div>
      </form>

      {leaving && (
        <Dialog title={isNew ? 'Discard this listing?' : 'Discard your changes?'} onClose={() => setLeaving(false)}>
          <p className="type-body-sm text-fg-secondary">
            {isNew
              ? 'Your photos and details have not been saved. Save it as a draft to finish later.'
              : 'Your edits have not been saved. Save them as a draft to finish later.'}
          </p>
          <div className="flex flex-wrap justify-end gap-stack-sm">
            <Button type="button" variant="ghost" onClick={() => setLeaving(false)}>Keep editing</Button>
            <Button type="button" variant="secondary" onClick={() => { setLeaving(false); saveDraft(); }}>Save as draft</Button>
            <Button asChild variant="destructive"><Link to={productsBasePath}>Discard</Link></Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
