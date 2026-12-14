import { useState } from 'react';
import { PlusCircleIcon, TrashIcon } from '@worldstreet/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SearchInput } from '@/components/ui/search-input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Field } from '@/components/app/field';
import { Skeleton } from '@/components/app/skeleton';
import type { Editor, Errors } from '../model';
import { Choices, Group } from '../parts';
import { AttributeInput } from './AttributeInput';

const CUSTOM_MAX = 30;
const CONDITIONS = [
  { value: 'NEW', label: 'New', help: 'Unused, unopened, in the original packaging.' },
  { value: 'USED', label: 'Used', help: 'Has been used; may show wear. Say how in the description.' },
  { value: 'REFURBISHED', label: 'Refurbished', help: 'Restored to working order by the maker or a repairer.' },
];

function Picks({ label, value, options, onPick }: { label: string; value: string; options: { id: string; name: string }[]; onPick: (id: string) => void }) {
  return (
    <ToggleGroup type="single" aria-label={label} value={value} onValueChange={(v) => v && onPick(v)} className="flex-wrap justify-start">
      {options.map((o) => <ToggleGroupItem key={o.id} value={o.id}>{o.name}</ToggleGroupItem>)}
    </ToggleGroup>
  );
}

export function DetailsStep({ ed, errors }: { ed: Editor; errors: Errors }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const parents = ed.parents.filter((c) => !q || c.name.toLowerCase().includes(q));
  return (
    <div className="flex flex-col gap-stack-xl">
      <Group title="Category" error={ed.parentId ? undefined : errors.category}>
        <SearchInput placeholder="Find a category" aria-label="Find a category" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Picks label="Category" value={ed.parentId} options={parents} onPick={(id) => { ed.setParentId(id); ed.setCategoryId(''); ed.setAttributes({}); }} />
        {!parents.length && ed.parents.length > 0 && <p className="type-body-sm text-fg-muted">{`No category matches “${query}”.`}</p>}
        {!ed.parents.length && (
          <div role="status" aria-label="Loading categories" className="flex flex-wrap gap-stack-xs">
            {['w-24', 'w-28', 'w-20', 'w-32', 'w-24', 'w-28'].map((width, i) => <Skeleton key={i} className={`h-control-md rounded-pill ${width}`} />)}
          </div>
        )}
      </Group>

      {ed.parentId && (
        <Group title="Subcategory" error={errors.category}>
          <Picks label="Subcategory" value={ed.categoryId} options={ed.children} onPick={(id) => { ed.setCategoryId(id); ed.setAttributes({}); }} />
        </Group>
      )}

      {ed.productAttrs.length > 0 && (
        <Group title="Item specifics" hint="Buyers filter on these, so fill in as many as you can.">
          <div className="grid gap-stack-md sm:grid-cols-2">
            {ed.productAttrs.map((attr, i) => (
              <Field key={attr.name} htmlFor={`attr-${i}`} label={`${attr.name}${attr.isRequired ? '' : ' (optional)'}`} error={errors[`attr-${attr.name}`]}>
                <AttributeInput id={`attr-${i}`} attr={attr} invalid={!!errors[`attr-${attr.name}`]} value={ed.attributes[attr.name] ?? ''} onChange={(v) => ed.setAttributes((a) => ({ ...a, [attr.name]: v }))} />
              </Field>
            ))}
          </div>
        </Group>
      )}

      <Group title="Condition">
        <Choices label="Condition" value={ed.condition} onChange={ed.setCondition} options={CONDITIONS} />
        {ed.condition && (
          <Button type="button" variant="link" size="sm" className="self-start" onClick={() => ed.setCondition('')}>
            Clear condition (for services and property)
          </Button>
        )}
      </Group>

      <CustomFields ed={ed} />
    </div>
  );
}

function CustomFields({ ed }: { ed: Editor }) {
  const set = (i: number, patch: { label?: string; value?: string }) => ed.setCustomFields((all) => all.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  return (
    <Group title="More details (optional)" hint="Anything else buyers ask about: warranty, what's in the box, size of a room.">
      {ed.customFields.map((f, i) => (
        <div key={i} className="flex items-end gap-stack-xs">
          <Field label={`Detail ${i + 1}`} htmlFor={`detail-${i}`} className="min-w-0 flex-1">
            <Input id={`detail-${i}`} placeholder="e.g. Warranty" value={f.label} maxLength={40} onChange={(e) => set(i, { label: e.target.value })} />
          </Field>
          <Field label="Value" htmlFor={`value-${i}`} className="min-w-0 flex-1">
            <Input id={`value-${i}`} placeholder="e.g. 6 months" value={f.value} maxLength={120} onChange={(e) => set(i, { value: e.target.value })} />
          </Field>
          <Button type="button" variant="ghost" size="icon" aria-label={`Remove detail ${i + 1}`} onClick={() => ed.setCustomFields((all) => all.filter((_, j) => j !== i))}><TrashIcon /></Button>
        </div>
      ))}
      {ed.customFields.length < CUSTOM_MAX && (
        <Button type="button" variant="secondary" size="sm" className="self-start" onClick={() => ed.setCustomFields((all) => [...all, { label: '', value: '' }])}>
          <PlusCircleIcon />Add a detail
        </Button>
      )}
    </Group>
  );
}
