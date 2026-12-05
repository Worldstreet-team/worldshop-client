import { useState, useEffect, useId, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { CheckIcon, CopyIcon, ImagePlusIcon, ExternalLinkIcon } from '@worldstreet/icons';
import { Alert } from '@/components/app/alert';
import { Field } from '@/components/app/field';
import { CountryField, StateField } from '@/components/app/place-selects';
import { Skeleton } from '@/components/app/skeleton';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { cn } from '@/lib/utils';
import { storeService, type MyStore } from '@/features/stores/api';
import { DEFAULT_COUNTRY } from '@/shared/utils/locations';
import { useUIStore } from '@/shared/store/uiStore';
import { toApiError } from '@/shared/lib/api';
import { queryKeys } from '@/shared/lib/queryKeys';

/**
 * Shop settings: titled sections of fields, and a sticky bar that says
 * whether anything is unsaved.
 *
 * Everything here is what buyers see: identity, location, contact channels
 * and branding. There is nothing financial on this page; the subscription
 * lives on the Overview. There are no fulfilment defaults or notification toggles: the API stores
 * neither.
 *
 * One rule carried through the whole form: an emptied field is sent as null
 * (clear it), a filled one as its value; the payload is the full form state.
 * The only dangerous control is `regenerateSlug`, so it is opt-in per save and
 * worded as the link-breaking action it is.
 */

const errMessage = (err: unknown, fallback: string) => {
  const e = toApiError(err, fallback);
  const fieldError = e.errors && Object.values(e.errors)[0];
  return fieldError || e.message;
};

/** "" in a text input means the vendor cleared it: send null, not "". */
const orNull = (v: string): string | null => (v.trim() === '' ? null : v.trim());

/** Same pattern Registration enforces when a store is first created, kept in
 * sync so a number rejected there cannot be saved unchecked here later. */
const PHONE_RE = /^\+?[0-9\s-]{7,20}$/;

const BIO_MAX = 1000;

type Form = {
  name: string;
  description: string;
  // The value saved: a bare storage key from a fresh upload, or whatever the
  // server sent back. The preview is held apart, since a presigned URL
  // expires and must never be the saved value when a key is available.
  logo: string | null;
  banner: string | null;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  country: string;
  state: string;
  city: string;
  address: string;
};

const fromStore = (s: MyStore): Form => ({
  name: s.name,
  description: s.description ?? '',
  logo: s.logo ?? null,
  banner: s.banner ?? null,
  phone: s.phone ?? '',
  whatsapp: s.whatsapp ?? '',
  email: s.email ?? '',
  website: s.website ?? '',
  country: s.country ?? DEFAULT_COUNTRY,
  state: s.state ?? '',
  city: s.city ?? '',
  address: s.address ?? '',
});

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-stack-md">
      <div>
        <h2 className="type-heading-3">{title}</h2>
        <p className="type-body-sm text-fg-muted">{description}</p>
      </div>
      <div className="grid grid-cols-1 items-start gap-stack-md sm:grid-cols-2">{children}</div>
    </section>
  );
}

export default function VendorSettings() {
  const addToast = useUIStore((s) => s.addToast);
  const client = useQueryClient();
  const id = useId();

  const [store, setStore] = useState<MyStore | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [previews, setPreviews] = useState<{ logo: string | null; banner: string | null }>({ logo: null, banner: null });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState<'logo' | 'banner' | null>(null);
  const [copied, setCopied] = useState(false);
  const [regenerateSlug, setRegenerateSlug] = useState(false);
  const [error, setError] = useState<string | null>(null);
  usePageTitle('Shop settings');

  useEffect(() => {
    let cancelled = false;

    storeService
      .getMyStore()
      .then((res) => {
        if (cancelled) return;
        setStore(res.data);
        setForm(fromStore(res.data));
        // The server signs stored keys into display URLs on read; use them for
        // both value and preview. It collapses URLs back to keys on save.
        setPreviews({ logo: res.data.logo ?? null, banner: res.data.banner ?? null });
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(errMessage(err, 'Could not load your store'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setSaved(false);
    setForm((f) => (f ? { ...f, [key]: value } : f));
  };

  const publicUrl = store ? `${window.location.origin}/stores/${store.slug}` : '';
  const nameChanged = store != null && form != null && form.name.trim() !== store.name;
  const dirty = store != null && form != null && JSON.stringify(form) !== JSON.stringify(fromStore(store));

  const copyUrl = () => {
    if (!publicUrl) return;
    navigator.clipboard.writeText(publicUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const uploadImage = async (kind: 'logo' | 'banner', files: FileList | null) => {
    if (!files?.[0]) return;
    setUploading(kind);
    try {
      const res = await storeService.uploadBranding(files[0]);
      const uploaded = res.data[0];
      // Persist the stable key; show the signed URL (falls back to the key
      // for old servers that only returned one of the two).
      const value = String(uploaded.key || uploaded.cloudflareId || uploaded.url || '');
      const preview = String(uploaded.url || uploaded.key || '');
      set(kind, value);
      setPreviews((p) => ({ ...p, [kind]: preview }));
    } catch (err: unknown) {
      addToast({ type: 'error', message: errMessage(err, 'Image upload failed') });
    } finally {
      setUploading(null);
    }
  };

  const discard = () => {
    if (!store) return;
    setForm(fromStore(store));
    setPreviews({ logo: store.logo ?? null, banner: store.banner ?? null });
    setRegenerateSlug(false);
    setError(null);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setError(null);

    if (form.name.trim().length < 3) return setError('Store name must be at least 3 characters.');
    if (!form.country) return setError('Choose the country you operate from. Buyers browse by it.');
    if (!form.state.trim()) return setError('Choose the state or region you operate from. Buyers browse by it.');
    if (form.phone.trim() && !PHONE_RE.test(form.phone.trim())) return setError('Enter a valid phone number.');
    if (form.whatsapp.trim() && !PHONE_RE.test(form.whatsapp.trim())) return setError('Enter a valid WhatsApp number.');

    setSaving(true);
    try {
      const res = await storeService.updateStore({
        name: form.name.trim(),
        description: orNull(form.description),
        logo: form.logo,
        banner: form.banner,
        phone: orNull(form.phone),
        whatsapp: orNull(form.whatsapp),
        email: orNull(form.email),
        website: orNull(form.website),
        country: form.country,
        state: form.state.trim(),
        city: orNull(form.city),
        address: orNull(form.address),
        // Only meaningful alongside a rename, and disarmed after every save so
        // it cannot linger across later edits.
        ...(regenerateSlug && nameChanged ? { regenerateSlug: true } : {}),
      });
      setStore(res.data);
      setForm(fromStore(res.data));
      setRegenerateSlug(false);
      setSaved(true);
      client.invalidateQueries({ queryKey: queryKeys.vendorDashboard() });
      addToast({ type: 'success', message: 'Store profile saved' });
    } catch (err: unknown) {
      setError(errMessage(err, 'Could not save your store profile'));
    } finally {
      setSaving(false);
    }
  };

  const head = (
    <header>
      <h1 className="type-heading-1">Shop settings</h1>
      <p className="type-body-sm text-fg-muted">
        Control the public details buyers see and how they reach you. Your subscription is managed from the{' '}
        <Link to="/vendor" className="text-brand-text underline">Overview</Link>.
      </p>
    </header>
  );

  if (loading) {
    return (
      <div className="flex max-w-3xl flex-col gap-stack-lg">
        {head}
        <div role="status" aria-label="Loading your shop settings">
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!store || !form) {
    return (
      <div className="flex max-w-3xl flex-col gap-stack-lg">
        {head}
        <Alert tone="error">{error ?? 'Could not load your store.'}</Alert>
      </div>
    );
  }

  const f = (name: string) => `${id}-${name}`;
  const text = (key: 'name' | 'city' | 'address' | 'phone' | 'whatsapp' | 'email' | 'website', htmlId: string) => ({
    id: htmlId,
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => set(key, e.target.value),
  });

  return (
    <div className="flex max-w-3xl flex-col gap-stack-lg">
      {head}

      <form onSubmit={save} className="flex flex-col gap-section">
        <Section title="Public shop profile" description="These details appear on your shop and listing pages.">
          <Field label="Shop name *" htmlFor={f('name')} className="sm:col-span-2">
            <Input {...text('name', f('name'))} maxLength={60} required />
          </Field>

          {/* The one link-breaking control on the page, armed per save. */}
          {nameChanged && (
            <div className="flex gap-stack-sm sm:col-span-2">
              <Checkbox id={f('slug')} checked={regenerateSlug} onCheckedChange={(v) => setRegenerateSlug(v === true)} />
              <div className="flex flex-col gap-stack-xs">
                <Label htmlFor={f('slug')}>Also update my shop link to match the new name.</Label>
                <p className="type-caption text-warning-text">This changes your URL. Anywhere you have shared the old link will stop working.</p>
              </div>
            </div>
          )}

          <Field label="Shop bio" htmlFor={f('bio')} hint={`${form.description.length} / ${BIO_MAX}`} className="sm:col-span-2">
            <Textarea
              id={f('bio')}
              rows={4}
              maxLength={BIO_MAX}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="What do you sell? Why should a buyer contact you?"
            />
          </Field>
        </Section>

        <Section title="Location" description="Buyers browse by it, so it decides who finds you.">
          <Field label="Country *" htmlFor={f('country')}>
            <CountryField
              id={f('country')}
              value={form.country}
              onChange={(v) => {
                set('country', v);
                set('state', '');
              }}
            />
          </Field>
          <Field label="State / region *" htmlFor={f('state')}>
            <StateField id={f('state')} country={form.country} value={form.state} onChange={(v) => set('state', v)} />
          </Field>
          <Field label="City / area" htmlFor={f('city')}>
            <Input {...text('city', f('city'))} placeholder="e.g. Ikeja" />
          </Field>
          <Field label="Shop address" htmlFor={f('address')}>
            <Input {...text('address', f('address'))} placeholder="Shown to buyers if you have a physical shop" />
          </Field>
        </Section>

        <Section title="Contact" description="Buyers message you on WorldStore first; these let them reach you directly too. Clearing a field removes it from your shop.">
          <Field label="Phone number" htmlFor={f('phone')}>
            <Input {...text('phone', f('phone'))} type="tel" placeholder="e.g. 08031234567" />
          </Field>
          <Field label="WhatsApp number" htmlFor={f('wa')}>
            <Input {...text('whatsapp', f('wa'))} type="tel" placeholder="If different from your phone number" />
          </Field>
          <Field label="Contact email" htmlFor={f('email')}>
            <Input {...text('email', f('email'))} type="email" />
          </Field>
          <Field label="Website or social page" htmlFor={f('web')}>
            <Input {...text('website', f('web'))} type="url" placeholder="https://instagram.com/yourstore" />
          </Field>
        </Section>

        <Section title="Branding" description="Your logo sits on every listing; the banner heads your shop page.">
          {(['logo', 'banner'] as const).map((kind) => {
            const value = form[kind];
            const preview = previews[kind] ?? value;
            return (
              <div key={kind} className={cn('flex flex-col items-start gap-stack-xs', kind === 'banner' && 'sm:col-span-2')}>
                <span className="type-label">{kind === 'logo' ? 'Logo' : 'Banner'}</span>
                {value && preview ? (
                  <>
                    <img src={preview} alt="" className={cn('object-cover', kind === 'logo' ? 'size-24 rounded-pill' : 'h-32 w-full rounded-panel')} />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove ${kind}`}
                      onClick={() => {
                        set(kind, null);
                        setPreviews((p) => ({ ...p, [kind]: null }));
                      }}
                    >
                      Remove
                    </Button>
                  </>
                ) : (
                  <label className="flex h-24 w-full cursor-pointer flex-col items-center justify-center gap-stack-xs rounded-panel bg-surface-hover type-body-sm text-fg-muted hover:bg-surface-strong has-focus-visible:ring-2 has-focus-visible:ring-ring">
                    <ImagePlusIcon aria-hidden className="size-icon-sm" />
                    <span>{uploading === kind ? 'Uploading…' : `Choose a ${kind} image`}</span>
                    <input type="file" accept="image/*" className="sr-only" disabled={uploading === kind} onChange={(e) => uploadImage(kind, e.target.files)} />
                  </label>
                )}
              </div>
            );
          })}
        </Section>

        <section className="flex flex-col gap-stack-sm">
          <div>
            <h2 className="type-heading-3">Shop link</h2>
            <p className="type-body-sm text-fg-muted">Where buyers land when you share your shop.</p>
          </div>
          <code className="type-body-sm break-all">{publicUrl}</code>
          <div className="flex flex-wrap items-center gap-stack-sm">
            <Button type="button" variant="secondary" size="sm" onClick={copyUrl}>
              {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
            {store.isPubliclyVisible ? (
              <Button asChild variant="ghost" size="sm">
                <Link to={`/stores/${store.slug}`}>
                  View public page
                  <ExternalLinkIcon aria-hidden />
                </Link>
              </Button>
            ) : (
              <span className="type-caption text-warning-text">Not visible to buyers yet. Activate from the Overview.</span>
            )}
          </div>
        </section>

        <div className="sticky bottom-0 z-sticky flex flex-col gap-stack-xs bg-canvas py-stack-sm">
          {/* Beside the Save button, so a rejected save is seen where it was pressed. */}
          {error && <Alert tone="error">{error}</Alert>}
          <div className="flex flex-wrap items-center justify-end gap-stack-sm">
            <span className={cn('mr-auto type-body-sm', saved && !dirty ? 'text-success-text' : 'text-fg-muted')} aria-live="polite">
              {saved && !dirty ? 'Settings saved' : dirty ? 'You have unsaved changes' : 'Everything is up to date'}
            </span>
            <Button type="button" variant="ghost" size="sm" disabled={!dirty || saving} onClick={discard}>Discard</Button>
            <Button type="submit" size="sm" disabled={!dirty || saving || uploading != null}>{saving ? 'Saving…' : 'Save changes'}</Button>
          </div>
        </div>
      </form>
    </div>
  );
}
