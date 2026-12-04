import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Pen as PenIcon, Plus as PlusIcon } from 'reicon-react';
import {
  adminBillingService,
  intervalLabel,
  usd,
  type AdminPlan,
  type AdminPlanCreateInput,
  type PlanKind,
} from '@/features/admin/billing';
import { useUIStore } from '@/shared/store/uiStore';
import { toApiError } from '@/shared/lib/api';
import { Alert } from '@/components/app/alert';
import { Dialog } from '@/components/app/dialog';
import { Field } from '@/components/app/field';
import { Page, PageHead } from '@/components/app/page';
import { Skeleton } from '@/components/app/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

/**
 * Subscription pricing: what stores and malls pay to be visible. Vendors see
 * these plans as they are saved here (registration, their dashboard, the
 * renewal charge), so there is no separate publish step.
 *
 * A price change reaches each subscriber at their next renewal. A period
 * already paid, or one being retried in grace, keeps the price it started at.
 */

type Draft = {
  code: string;
  kind: PlanKind;
  name: string;
  price: string; // dollars, as typed
  billing: 'months' | 'days';
  every: string;
  graceDays: string;
  listingLimit: string; // blank = unlimited
  substoreLimit: string; // blank = unlimited
  perks: string; // one per line
  sortOrder: string;
  isActive: boolean;
};

function toDraft(plan?: AdminPlan, kind: PlanKind = 'STORE'): Draft {
  return {
    code: plan?.code ?? '',
    kind: plan?.kind ?? kind,
    name: plan?.name ?? '',
    price: plan ? String(plan.amountMinor / 100) : '',
    billing: !plan || plan.intervalMonths ? 'months' : 'days',
    every: plan ? String(plan.intervalMonths ?? plan.intervalDays) : '1',
    graceDays: plan ? String(plan.graceDays) : '7',
    listingLimit: plan?.listingLimit != null ? String(plan.listingLimit) : '',
    substoreLimit: plan?.substoreLimit != null ? String(plan.substoreLimit) : kind === 'MALL' ? '6' : '',
    perks: plan?.perks.join('\n') ?? '',
    sortOrder: plan ? String(plan.sortOrder) : '0',
    isActive: plan?.isActive ?? true,
  };
}

const int = (v: string) => (v.trim() === '' ? null : Number(v));

/** Returns the payload, or an error message for the first bad field. */
function fromDraft(d: Draft): { input: AdminPlanCreateInput } | { error: string } {
  const amount = Number(d.price);
  if (!d.name.trim()) return { error: 'Give the plan a name.' };
  if (!Number.isFinite(amount) || amount < 0) return { error: 'Enter a price in dollars, for example 100.' };
  const every = int(d.every);
  if (!every || every < 1 || !Number.isInteger(every)) return { error: 'The billing interval must be a whole number of 1 or more.' };
  const grace = int(d.graceDays);
  if (grace == null || grace < 0 || !Number.isInteger(grace)) return { error: 'Grace days must be 0 or more.' };
  const listingLimit = int(d.listingLimit);
  if (listingLimit != null && (!Number.isInteger(listingLimit) || listingLimit < 1)) {
    return { error: 'Listing limit must be a whole number, or blank for unlimited.' };
  }
  const substoreLimit = d.kind === 'MALL' ? int(d.substoreLimit) : null;
  if (substoreLimit != null && (!Number.isInteger(substoreLimit) || substoreLimit < 1)) {
    return { error: 'Substore limit must be a whole number, or blank for unlimited.' };
  }

  return {
    input: {
      code: d.code.trim(),
      kind: d.kind,
      name: d.name.trim(),
      amountMinor: Math.round(amount * 100),
      intervalMonths: d.billing === 'months' ? every : null,
      // The server's day-based fallback; a monthly plan still carries one.
      intervalDays: d.billing === 'days' ? every : 30,
      graceDays: grace,
      listingLimit,
      substoreLimit,
      perks: d.perks.split('\n').map((p) => p.trim()).filter(Boolean),
      sortOrder: int(d.sortOrder) ?? 0,
      isActive: d.isActive,
    },
  };
}

function subscriberCount(plan: AdminPlan): number {
  return plan.subscribers.active + plan.subscribers.grace;
}

function PlanDialog({
  plan,
  kind,
  onClose,
  onSaved,
}: {
  plan: AdminPlan | null;
  kind: PlanKind;
  onClose: () => void;
  onSaved: (plan: AdminPlan) => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(plan ?? undefined, kind));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const editing = !!plan;
  const priceChanged = editing && Math.round(Number(draft.price) * 100) !== plan.amountMinor;
  const affected = plan ? subscriberCount(plan) : 0;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = fromDraft(draft);
    if ('error' in parsed) {
      setError(parsed.error);
      return;
    }
    if (!editing && !/^[a-z0-9-]{2,40}$/.test(parsed.input.code)) {
      setError('The code must be 2 to 40 lowercase letters, numbers or hyphens.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      // Code and kind are fixed once a plan exists, so an edit sends neither.
      const changes: Partial<AdminPlanCreateInput> = { ...parsed.input };
      delete changes.code;
      delete changes.kind;
      const saved = editing
        ? await adminBillingService.updatePlan(plan.id, changes)
        : await adminBillingService.createPlan(parsed.input);
      onSaved(saved);
    } catch (err) {
      const e2 = toApiError(err, 'Could not save the plan');
      setError((e2.errors && Object.values(e2.errors)[0]) || e2.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog title={editing ? `Edit ${plan.name}` : `New ${draft.kind === 'MALL' ? 'mall' : 'store'} plan`} onClose={onClose}>
      <form className="flex flex-col gap-stack-md" onSubmit={submit}>
        {error && <Alert>{error}</Alert>}

        <div className="grid gap-stack-md sm:grid-cols-2">
          <Field label="Name" htmlFor="planName">
            <Input id="planName" value={draft.name} onChange={(e) => set('name', e.target.value)} placeholder="Standard" required />
          </Field>
          <Field label="Code" htmlFor="planCode" hint={editing ? 'Fixed once created.' : 'Lowercase, for example "premium".'}>
            <Input
              id="planCode"
              value={draft.code}
              onChange={(e) => set('code', e.target.value.toLowerCase())}
              placeholder="standard"
              disabled={editing}
              required
            />
          </Field>

          <Field label="Price (USD)" htmlFor="planPrice">
            <Input id="planPrice" className="tabular-nums" inputMode="decimal" value={draft.price} onChange={(e) => set('price', e.target.value)} placeholder="100" required />
          </Field>
          <Field label="Billed every">
            <div className="flex gap-stack-sm">
              <Input
                className="w-24 tabular-nums"
                inputMode="numeric"
                aria-label="Billing interval"
                value={draft.every}
                onChange={(e) => set('every', e.target.value)}
              />
              <Select value={draft.billing} onValueChange={(v) => set('billing', v as Draft['billing'])}>
                <SelectTrigger className="flex-1" aria-label="Interval unit">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="months">month(s)</SelectItem>
                  <SelectItem value="days">day(s)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Field>

          <Field label="Grace days" htmlFor="planGrace" hint="How long a vendor stays visible after a failed renewal.">
            <Input id="planGrace" className="tabular-nums" inputMode="numeric" value={draft.graceDays} onChange={(e) => set('graceDays', e.target.value)} />
          </Field>
          <Field label="Listing limit" htmlFor="planListings">
            <Input id="planListings" className="tabular-nums" inputMode="numeric" value={draft.listingLimit} onChange={(e) => set('listingLimit', e.target.value)} placeholder="Unlimited" />
          </Field>

          {draft.kind === 'MALL' && (
            <Field label="Substore limit" htmlFor="planSubstores">
              <Input id="planSubstores" className="tabular-nums" inputMode="numeric" value={draft.substoreLimit} onChange={(e) => set('substoreLimit', e.target.value)} placeholder="Unlimited" />
            </Field>
          )}
          <Field label="Display order" htmlFor="planOrder" hint="Lower shows first.">
            <Input id="planOrder" className="tabular-nums" inputMode="numeric" value={draft.sortOrder} onChange={(e) => set('sortOrder', e.target.value)} />
          </Field>

          <Field label="Perks" htmlFor="planPerks" className="sm:col-span-2">
            <Textarea
              id="planPerks"
              rows={4}
              value={draft.perks}
              onChange={(e) => set('perks', e.target.value)}
              placeholder={'One per line\nUnlimited listings\nBuyer chat'}
            />
          </Field>

          <Label className="items-start sm:col-span-2">
            <Switch
              checked={draft.isActive}
              onCheckedChange={(v) => set('isActive', v)}
              disabled={editing && plan.isDefault && plan.isActive}
            />
            <span className="flex flex-col gap-1">
              <strong>Available to vendors</strong>
              <span className="type-caption text-fg-muted">
                {editing && plan.isDefault
                  ? 'This is the plan new signups are put on, so it stays available.'
                  : 'Turning this off hides the plan from new signups. Existing subscribers keep it.'}
              </span>
            </span>
          </Label>
        </div>

        {priceChanged && affected > 0 && (
          <Alert tone="info">
            {affected} subscriber{affected === 1 ? '' : 's'} on this plan will be charged{' '}
            <strong className="tabular-nums">{usd(Math.round(Number(draft.price) * 100))}</strong> from their next renewal.
            Periods already paid keep the old price.
          </Alert>
        )}

        <div className="flex flex-wrap justify-end gap-stack-sm">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Create plan'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function PlanCard({ plan, onEdit }: { plan: AdminPlan; onEdit: () => void }) {
  const subs = subscriberCount(plan);
  return (
    // a hidden plan still bills its subscribers, so it stays legible; the badge says it is hidden
    <Card className="gap-stack-sm p-card-sm">
      <header className="flex items-start justify-between gap-stack-sm">
        <div>
          <h3 className="type-heading-4">{plan.name}</h3>
          <span className="type-caption text-fg-muted">{plan.code}</span>
        </div>
        <div className="flex flex-wrap justify-end gap-1">
          {plan.isDefault && <Badge>Default</Badge>}
          {!plan.isActive && <Badge variant="secondary">Hidden</Badge>}
        </div>
      </header>

      <p>
        <span className="type-heading-1 tabular-nums">{usd(plan.amountMinor)}</span>
        <span className="type-body-sm text-fg-muted"> {intervalLabel(plan)}</span>
      </p>

      <dl className="flex flex-col gap-1 type-body-sm [&>div]:flex [&>div]:justify-between [&>div]:gap-stack-sm [&_dt]:text-fg-muted">
        <div><dt>Grace</dt><dd className="tabular-nums">{plan.graceDays} day{plan.graceDays === 1 ? '' : 's'}</dd></div>
        <div><dt>Listings</dt><dd className="tabular-nums">{plan.listingLimit ?? 'Unlimited'}</dd></div>
        {plan.kind === 'MALL' && (
          <div><dt>Substores</dt><dd className="tabular-nums">{plan.substoreLimit ?? 'Unlimited'}</dd></div>
        )}
        <div>
          <dt>Subscribers</dt>
          <dd className="tabular-nums">
            {subs}
            {plan.subscribers.grace > 0 && <span className="text-fg-muted"> ({plan.subscribers.grace} in grace)</span>}
          </dd>
        </div>
      </dl>

      {plan.perks.length > 0 && (
        <ul className="list-disc pl-4 type-body-sm text-fg-secondary">
          {plan.perks.map((p) => <li key={p}>{p}</li>)}
        </ul>
      )}

      <Button
        type="button"
        variant="secondary"
        size="sm"
        // the card is a surface already, so the tonal button steps up one inside it
        className="mt-auto self-start bg-surface-strong"
        onClick={onEdit}
      >
        <PenIcon aria-hidden />
        Edit
      </Button>
    </Card>
  );
}

export default function AdminPricing() {
  const [plans, setPlans] = useState<AdminPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<{ plan: AdminPlan | null; kind: PlanKind } | null>(null);
  const addToast = useUIStore((s) => s.addToast);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setPlans(await adminBillingService.getPlans());
      setError(null);
    } catch (err) {
      setError(toApiError(err, 'Could not load plans').message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onSaved = (saved: AdminPlan) => {
    setDialog(null);
    addToast({
      type: 'success',
      message: dialog?.plan ? `${saved.name} updated` : `${saved.name} created`,
      description: dialog?.plan ? 'A new price applies to each subscriber from their next renewal.' : undefined,
    });
    // Reload rather than patch in place: subscriber counts and the default
    // flag are computed by the server.
    load();
  };

  const groups: { kind: PlanKind; title: string; blurb: string }[] = [
    { kind: 'STORE', title: 'Store plans', blurb: 'What a seller pays to keep their store visible.' },
    { kind: 'MALL', title: 'Mall plans', blurb: 'What a mall owner pays; it covers every substore in the mall.' },
  ];

  return (
    <Page>
      <PageHead>
        <div className="flex flex-col gap-stack-xs">
          <h1 className="type-heading-1">Pricing</h1>
          <p className="type-body-sm text-fg-muted">
            Prices are in US dollars and charged to the vendor's WorldStreet wallet. Changes reach each subscriber at their next renewal.
          </p>
        </div>
      </PageHead>

      {error ? (
        <Alert>{error}</Alert>
      ) : (
        <div className="flex flex-col gap-stack-xl">
          {groups.map((g) => {
            const list = plans.filter((p) => p.kind === g.kind);
            return (
              <section key={g.kind}>
                <div className="mb-stack-md flex flex-wrap items-center justify-between gap-stack-sm">
                  <div>
                    <h2 className="type-heading-3">{g.title}</h2>
                    <p className="type-caption text-fg-muted">{g.blurb}</p>
                  </div>
                  <Button type="button" variant="secondary" size="sm" onClick={() => setDialog({ plan: null, kind: g.kind })}>
                    <PlusIcon aria-hidden />
                    New plan
                  </Button>
                </div>
                <div className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-stack-grid">
                  {loading && plans.length === 0
                    ? [0, 1].map((i) => <Skeleton key={i} className="h-56 rounded-card" />)
                    : list.length === 0
                      ? <p className="type-body-sm text-fg-muted">No {g.kind === 'MALL' ? 'mall' : 'store'} plans yet.</p>
                      : list.map((plan) => (
                          <PlanCard key={plan.id} plan={plan} onEdit={() => setDialog({ plan, kind: plan.kind })} />
                        ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {dialog && (
        <PlanDialog
          plan={dialog.plan}
          kind={dialog.kind}
          onClose={() => setDialog(null)}
          onSaved={onSaved}
        />
      )}
    </Page>
  );
}
