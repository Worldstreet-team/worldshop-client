import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusIcon, PackageIcon, PencilIcon, ShopIcon, TrashIcon, XIcon } from '@worldstreet/icons';
import { Alert } from '@/components/app/alert';
import { Field } from '@/components/app/field';
import { CountryField, StateField } from '@/components/app/place-selects';
import { Skeleton } from '@/components/app/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { EmptyState } from '@/features/marketplace/EmptyState';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { mallService, type Substore } from '@/features/malls/api';
import { formatLocation } from '@/shared/utils/locations';
import { toApiError } from '@/shared/lib/api';
import { useUIStore } from '@/shared/store/uiStore';

/**
 * Store management. Creating one is deliberately light — name and an
 * optional location (it defaults to the mall's) — because the real work
 * happens in each store's own listings console, linked per row.
 *
 * "Substore" survives in the types, service methods and API paths; the
 * product calls these plain stores, so only what a user reads says "store".
 */

type Tone = 'secondary' | 'success' | 'warning' | 'destructive';
const STATUS_BADGE: Record<string, { tone: Tone; label: string }> = {
  // DRAFT on a store means owner-archived (it gave its plan slot back).
  DRAFT: { tone: 'secondary', label: 'Archived' },
  ACTIVE: { tone: 'success', label: 'Live' },
  GRACE: { tone: 'warning', label: 'Grace' },
  EXPIRED: { tone: 'destructive', label: 'Expired' },
  SUSPENDED: { tone: 'destructive', label: 'Suspended' },
  BANNED: { tone: 'destructive', label: 'Banned' },
};

/**
 * A store under a mall that has never been paid for is EXPIRED — the same
 * status a lapsed store carries, because visibility cascades from the mall.
 * Showing both as a red "Expired" is what made QA read an unpaid mall as a
 * bug. Before the first payment it is not expired, it is not started yet.
 */
const NOT_ACTIVATED = { tone: 'secondary' as Tone, label: 'Not activated' };

export default function MallSubstores() {
  const [substores, setSubstores] = useState<Substore[]>([]);
  // Null means "no cap on this plan"; undefined means not loaded yet.
  const [limit, setLimit] = useState<number | null | undefined>(undefined);
  const [mallNeverPaid, setMallNeverPaid] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());
  const [form, setForm] = useState({ name: '', description: '', country: '', state: '', city: '' });
  const addToast = useUIStore((s) => s.addToast);
  usePageTitle('Stores · Mall');

  const load = useCallback(async () => {
    try {
      // The mall comes along for the plan's store cap: without it the only
      // way to discover the limit is to hit the server's 409.
      const [res, mallRes] = await Promise.all([
        mallService.listSubstores(),
        mallService.getMyMall(),
      ]);
      setSubstores(res.data);
      setLimit(mallRes.data.subscription?.plan?.substoreLimit ?? null);
      setMallNeverPaid(mallRes.data.status === 'DRAFT');
    } catch (err: unknown) {
      addToast({ type: 'error', message: toApiError(err, 'Failed to load stores').message });
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 3) {
      addToast({ type: 'error', message: 'Store name must be at least 3 characters' });
      return;
    }
    if (form.country && !form.state.trim()) {
      addToast({ type: 'error', message: 'Choose a state or region in that country' });
      return;
    }
    setCreating(true);
    try {
      await mallService.createSubstore({
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        country: form.country || undefined,
        state: form.state.trim() || undefined,
        city: form.city.trim() || undefined,
      });
      addToast({ type: 'success', message: 'Store created' });
      setForm({ name: '', description: '', country: '', state: '', city: '' });
      setShowCreate(false);
      await load();
    } catch (err: unknown) {
      addToast({ type: 'error', message: toApiError(err, 'Could not create the store').message });
    } finally {
      setCreating(false);
    }
  };

  const handleRestore = async (s: Substore) => {
    setBusyIds((prev) => new Set(prev).add(s.id));
    try {
      await mallService.restoreSubstore(s.id);
      addToast({ type: 'success', message: 'Store restored — republish its listings when ready' });
      await load();
    } catch (err: unknown) {
      addToast({ type: 'error', message: toApiError(err, 'Could not restore the store').message });
    } finally {
      setBusyIds((prev) => {
        const next = new Set(prev);
        next.delete(s.id);
        return next;
      });
    }
  };

  const handleArchive = async (s: Substore) => {
    if (!window.confirm(`Remove "${s.name}"? An empty store is deleted; one with history is hidden instead.`)) {
      return;
    }
    setBusyIds((prev) => new Set(prev).add(s.id));
    try {
      const res = await mallService.archiveSubstore(s.id);
      addToast({
        type: 'success',
        message: res.data.deleted ? 'Store deleted' : 'Store archived (it had history worth keeping)',
      });
      await load();
    } catch (err: unknown) {
      addToast({ type: 'error', message: toApiError(err, 'Could not remove the store').message });
    } finally {
      setBusyIds((prev) => {
        const next = new Set(prev);
        next.delete(s.id);
        return next;
      });
    }
  };

  // Archived stores gave their slot back, so they do not count — the same
  // rule the server applies via Mall.substoreCount.
  const usedSlots = substores.filter((s) => s.status !== 'DRAFT').length;
  const atCap = limit != null && usedSlots >= limit;

  return (
    <div className="flex max-w-4xl flex-col gap-stack-lg">
      <header className="flex flex-wrap items-center justify-between gap-stack-md">
        <div>
          <h1 className="type-heading-1">Stores</h1>
          <p className="type-body-sm text-fg-muted">
            The stores inside your mall — all covered by one subscription.
            {limit != null && <> <span className="tabular-nums">{usedSlots} of {limit}</span> used.</>}
          </p>
        </div>
        <Button
          size="sm"
          variant={showCreate ? 'secondary' : 'default'}
          onClick={() => setShowCreate((v) => !v)}
          disabled={atCap && !showCreate}
          title={atCap ? `Your plan allows up to ${limit} stores` : undefined}
        >
          {showCreate ? <XIcon aria-hidden /> : <PlusIcon aria-hidden />}
          {showCreate ? 'Close' : 'Add Store'}
        </Button>
      </header>

      {mallNeverPaid && substores.length > 0 && (
        <Alert tone="info">
          None of these stores is visible to buyers yet — your mall subscription has not been activated. Activate it from the{' '}
          <Link to="/mall" className="underline">dashboard</Link> and every store here goes live with it.
        </Alert>
      )}

      {atCap && !showCreate && (
        <Alert tone="info">You have used all {limit} stores on your plan. Remove one to free a slot, or archive a store you are not trading from.</Alert>
      )}

      {showCreate && (
        <form className="grid grid-cols-1 items-start gap-stack-md sm:grid-cols-2" onSubmit={handleCreate}>
          <Field label="Store Name *" htmlFor="ss-name">
            <Input id="ss-name" placeholder="e.g. Gadget Corner" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} autoFocus />
          </Field>
          <Field label="Country" htmlFor="ss-country" hint="Leave blank to use the mall's location.">
            <CountryField id="ss-country" value={form.country} onChange={(v) => setForm((f) => ({ ...f, country: v, state: '' }))} />
          </Field>
          <Field label="State / Region" htmlFor="ss-state">
            <StateField id="ss-state" country={form.country} value={form.state} onChange={(v) => setForm((f) => ({ ...f, state: v }))} />
          </Field>
          <Field label="City / Area" htmlFor="ss-city">
            <Input id="ss-city" placeholder="Optional" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
          </Field>
          <Field label="Description" htmlFor="ss-desc" className="sm:col-span-2">
            <Textarea id="ss-desc" placeholder="What does this store sell?" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </Field>
          <Button type="submit" disabled={creating} className="justify-self-start">{creating ? 'Creating…' : 'Create Store'}</Button>
        </form>
      )}

      {loading ? (
        <div role="status" aria-label="Loading stores"><Skeleton className="h-60" /></div>
      ) : substores.length === 0 ? (
        <EmptyState icon={<ShopIcon />} title="No stores yet" action={<Button size="sm" onClick={() => setShowCreate(true)}><PlusIcon aria-hidden />Add Store</Button>}>
          A store is a full storefront — its own page, catalogue, reviews and messages. Create your first one to start filling your mall.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-stack-lg">
          {substores.map((s) => {
            const badge = mallNeverPaid && s.status === 'EXPIRED' ? NOT_ACTIVATED : STATUS_BADGE[s.status] ?? STATUS_BADGE.DRAFT;
            const busy = busyIds.has(s.id);
            return (
              <li key={s.id} className="flex flex-wrap items-center gap-stack-sm">
                <Avatar size="lg" aria-hidden>
                  {s.logo && <AvatarImage src={s.logo} alt="" />}
                  <AvatarFallback>{s.name.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="min-w-40 flex-1">
                  <p className="type-label">{s.name}</p>
                  <p className="type-caption text-fg-muted">
                    {formatLocation([s.city, s.state], s.country) || '—'}
                    {typeof s.listingCount === 'number' && ` · ${s.listingCount} listing${s.listingCount === 1 ? '' : 's'}`}
                  </p>
                </div>
                <Badge variant={badge.tone}>{badge.label}</Badge>
                <div className="flex flex-wrap items-center gap-stack-xs">
                  {s.status === 'DRAFT' ? (
                    // Archived: its slot is free and its catalogue is locked —
                    // the only action is bringing it back.
                    <Button variant="secondary" size="sm" onClick={() => handleRestore(s)} disabled={busy}>Restore</Button>
                  ) : (
                    <>
                      <Button asChild variant="secondary" size="sm"><Link to={`/mall/stores/${s.id}/products`}><PackageIcon aria-hidden />Listings</Link></Button>
                      <Button asChild variant="secondary" size="sm"><Link to={`/mall/stores/${s.id}/edit`}><PencilIcon aria-hidden />Edit</Link></Button>
                      <Button asChild variant="ghost" size="sm"><Link to={`/stores/${s.slug}`}>View</Link></Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => handleArchive(s)} disabled={busy} aria-label={`Remove ${s.name}`}><TrashIcon aria-hidden /></Button>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
