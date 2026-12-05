import { PlusCircleIcon, TrashIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/app/field';
import type { PriceType } from '@/features/stores/api';
import { lastDealDay, toLocalDate } from '@/features/stores/hooks/useListingEditor';
import { digits, type Editor, type Errors } from '../model';
import { Choices, Group, Toggle } from '../parts';
import { AttributeInput } from './AttributeInput';

const PRICING: { value: PriceType; label: string; help: string }[] = [
  { value: 'FIXED', label: 'Fixed price', help: 'One price. Buyers can still make an offer if you accept them.' },
  { value: 'RANGE', label: 'Price range', help: 'For items that vary, like sizes or bundles.' },
  { value: 'ON_REQUEST', label: 'Contact for price', help: 'Buyers message you for a quote.' },
];

function Money({ id, label, value, onChange, error }: { id: string; label: string; value: string; onChange: (value: string) => void; error?: string }) {
  return (
    <Field label={label} htmlFor={id} error={error}>
      <Input id={id} inputMode="numeric" value={value} onChange={(e) => onChange(digits(e.target.value))} aria-describedby={error ? `${id}-error` : undefined} aria-invalid={!!error} autoComplete="off" />
    </Field>
  );
}

export function PriceStep({ ed, errors }: { ed: Editor; errors: Errors }) {
  return (
    <div className="flex flex-col gap-stack-xl">
      <Group title="Pricing">
        <Choices label="Pricing" value={ed.priceType} onChange={(v) => ed.setPriceType(v as PriceType)} options={PRICING} />
        {ed.priceType !== 'ON_REQUEST' && (
          <div className="grid gap-stack-md sm:grid-cols-2">
            <Money id="base-price" label={ed.priceType === 'RANGE' ? 'Lowest price (₦)' : 'Price (₦)'} value={ed.basePrice} onChange={ed.setBasePrice} error={errors.basePrice} />
            {ed.priceType === 'RANGE' && <Money id="max-price" label="Highest price (₦)" value={ed.maxPrice} onChange={ed.setMaxPrice} error={errors.maxPrice} />}
          </div>
        )}
      </Group>

      <Group title="Offers">
        <Toggle label="Accept offers" help="Buyers can make an offer in chat. You accept, counter or decline there." checked={ed.isNegotiable} onChange={ed.setIsNegotiable} />
      </Group>

      {ed.priceType === 'FIXED' && (
        <Group title="Deal">
          <Toggle label="Run a deal" help="Shows your earlier price crossed out until the deal ends, at most 30 days." checked={ed.onDeal} onChange={ed.setOnDeal} />
          {ed.onDeal && (
            <div className="grid gap-stack-md sm:grid-cols-2">
              <Money id="was-price" label="Price before the deal (₦)" value={ed.compareAtPrice} onChange={ed.setCompareAtPrice} error={errors.compareAtPrice} />
              <Field label="Deal ends on" htmlFor="deal-ends" error={errors.dealEndsOn}>
                <Input id="deal-ends" type="date" min={toLocalDate(new Date())} max={lastDealDay()} value={ed.dealEndsOn} onChange={(e) => ed.setDealEndsOn(e.target.value)} aria-invalid={!!errors.dealEndsOn} />
              </Field>
            </div>
          )}
        </Group>
      )}

      {ed.variantAttrs.length > 0 && <Variants ed={ed} error={errors.variants} />}
    </div>
  );
}

/** Per-variant attributes the category defines (sizes, colours), each with its own price if it differs. */
function Variants({ ed, error }: { ed: Editor; error?: string }) {
  const set = (i: number, patch: Partial<Editor['variants'][number]>) => ed.setVariants((all) => all.map((v, j) => (j === i ? { ...v, ...patch } : v)));
  return (
    <Group title="Variants (optional)" hint={`Add one for each ${ed.variantAttrs.map((a) => a.name.toLowerCase()).join(' and ')} you have.`} error={error}>
      {ed.variants.map((v, i) => (
        <div key={i} className="flex flex-col gap-stack-sm rounded-panel bg-surface-elevated p-card-sm">
          <div className="flex items-center justify-between gap-stack-md">
            <h3 className="type-label">Variant {i + 1}</h3>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove variant ${i + 1}`} onClick={() => ed.setVariants((all) => all.filter((_, j) => j !== i))}><TrashIcon /></Button>
          </div>
          <div className="grid gap-stack-md sm:grid-cols-2">
            {ed.variantAttrs.map((attr, a) => (
              <Field key={attr.name} htmlFor={`variant-${i}-${a}`} label={`${attr.name}${attr.isRequired ? '' : ' (optional)'}`}>
                <AttributeInput
                  id={`variant-${i}-${a}`}
                  attr={attr}
                  value={v.attributes[attr.name] ?? ''}
                  onChange={(value) => {
                    const attributes = { ...v.attributes, [attr.name]: value };
                    set(i, { attributes, name: Object.values(attributes).filter(Boolean).join(' / ') });
                  }}
                />
              </Field>
            ))}
            <Money id={`variant-${i}-price`} label="Price if different (₦)" value={v.price != null ? String(v.price) : ''} onChange={(text) => set(i, { price: text ? Number(text) : undefined })} />
          </div>
        </div>
      ))}
      <Button type="button" variant="secondary" size="sm" className="self-start" onClick={() => ed.setVariants((all) => [...all, { name: '', attributes: {}, isAvailable: true }])}>
        <PlusCircleIcon />Add a variant
      </Button>
    </Group>
  );
}
