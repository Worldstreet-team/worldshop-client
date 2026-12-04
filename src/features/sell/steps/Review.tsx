import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, InfoCircle, Warning } from 'reicon-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ListingTile } from '@/features/marketplace/ListingTile';
import type { VendorDashboard } from '@/features/stores/api';
import type { Anchor } from '@ws/lib/areas';
import { previewCard } from '@ws/lib/data/api';
import type { Editor } from '../model';
import { previewRow } from '../previewRow';

type Props = {
  ed: Editor;
  store?: VendorDashboard['store'];
  anchor: Anchor;
  confirmed: boolean;
  setConfirmed: (confirmed: boolean) => void;
  error?: string;
};

export function ReviewStep({ ed, store, anchor, confirmed, setConfirmed, error }: Props) {
  const [view, setView] = useState<'medium' | 'wide-row'>('medium');
  const [now] = useState(Date.now);
  const category = ed.children.find((c) => c.id === ed.categoryId);
  const checks = [
    { ok: ed.images.length > 0, text: ed.images.length ? `${ed.images.length} photo${ed.images.length > 1 ? 's' : ''}` : 'Add at least one photo' },
    { ok: !!ed.categoryId, text: category ? `In ${category.name}` : 'Choose a category' },
    { ok: ed.name.trim().length >= 3 && ed.description.trim().length >= 20, text: 'Title and description' },
    { ok: ed.priceType === 'ON_REQUEST' || Number(ed.basePrice) > 0, text: ed.priceType === 'ON_REQUEST' ? 'Contact for price' : 'Price set' },
    { ok: !!ed.country, text: [ed.city, ed.state].filter(Boolean).join(', ') || 'Where the item is' },
  ];
  const tips = [
    ...(ed.images.length > 0 && ed.images.length < 4 ? ['Listings with 4 or more photos (front, back, any damage) get more messages.'] : []),
    ...(ed.productAttrs.some((a) => !a.isRequired && !ed.attributes[a.name]) ? ['Some optional item specifics are empty. Buyers filter on them.'] : []),
  ];

  return (
    <div className="flex flex-col gap-stack-xl">
      <section aria-labelledby="preview-title" className="flex flex-col gap-stack-sm">
        <div className="flex items-center justify-between gap-stack-md">
          <h2 id="preview-title" className="type-heading-4">Preview</h2>
          <ToggleGroup type="single" size="sm" aria-label="Preview layout" value={view} onValueChange={(v) => v && setView(v as typeof view)}>
            <ToggleGroupItem value="medium">Card</ToggleGroupItem>
            <ToggleGroupItem value="wide-row">List</ToggleGroupItem>
          </ToggleGroup>
        </div>
        {ed.images.length ? (
          // a picture of the card: nothing in it can be pressed or saved
          <div inert className={view === 'medium' ? 'max-w-64' : undefined}>
            <ListingTile listing={previewCard(previewRow(ed, store, now), category?.name ?? 'Other')} anchor={anchor} layout={view} />
          </div>
        ) : (
          <p className="type-body-sm text-fg-muted">Add a photo to see your card.</p>
        )}
        <p className="type-caption text-fg-muted">This is how buyers see your listing in search.</p>
      </section>

      <section aria-labelledby="check-title" className="flex flex-col gap-stack-sm">
        <h2 id="check-title" className="type-heading-4">Checklist</h2>
        <ul className="flex flex-col gap-stack-xs type-body-sm">
          {checks.map((c) => (
            <li key={c.text} className="flex gap-icon-gap">
              {c.ok
                ? <CheckCircle weight="Filled" aria-label="Done" className="size-icon-sm shrink-0 text-success-text" />
                : <Warning aria-label="Needs attention" className="size-icon-sm shrink-0 text-error-text" />}
              {c.text}
            </li>
          ))}
          {tips.map((t) => (
            <li key={t} className="flex gap-icon-gap text-fg-muted">
              <InfoCircle aria-hidden className="size-icon-sm shrink-0" />
              {t}
            </li>
          ))}
        </ul>
      </section>

      <div className="flex flex-col gap-stack-sm">
        <div className="flex items-start gap-stack-sm">
          <Checkbox id="confirm" checked={confirmed} onCheckedChange={(v) => setConfirmed(v === true)} aria-invalid={!!error} />
          <div>
            <Label htmlFor="confirm">This listing follows the community guidelines</Label>
            <p className="type-caption text-fg-muted">
              No prohibited, counterfeit or stolen goods, and the photos are of the item itself.{' '}
              <Link to="/safety-tips" className="text-brand-text underline">Read the guidelines</Link>
            </p>
          </div>
        </div>
        <p className="type-caption text-fg-muted">Publishing makes it visible to buyers while your shop&apos;s subscription is active. WorldStore checks the listing against your category&apos;s requirements when you publish.</p>
      </div>
    </div>
  );
}
