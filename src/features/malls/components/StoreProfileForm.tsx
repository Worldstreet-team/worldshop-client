import { useState, type ReactNode } from 'react';
import { ImagePlusIcon } from '@worldstreet/icons';
import { Alert } from '@/components/app/alert';
import { Field } from '@/components/app/field';
import { CountryField, StateField } from '@/components/app/place-selects';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { type UpdateStorePayload, type UploadedImage } from '@/features/stores/api';
import { DEFAULT_COUNTRY } from '@/shared/utils/locations';
import { toApiError } from '@/shared/lib/api';

/**
 * The editable profile of a mall or a substore.
 *
 * Both are the same shape — identity, branding, contact, location — and both
 * PATCH the same field set, so they share one form rather than two near-copies
 * that drift. The personal-store version (vendor/Settings.tsx) is deliberately
 * left alone: it is the older, load-bearing page, and folding it in here would
 * risk it for no benefit to this change.
 *
 * One rule carried through, matching vendor/Settings: an emptied field is sent
 * as null (clear it), a filled one as its value. The payload is the whole form
 * state, so a PATCH always describes the complete profile.
 */

export interface ProfileValues {
  name: string;
  slug: string;
  description?: string | null;
  logo?: string | null;
  banner?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  country?: string;
  state?: string;
  city?: string | null;
  address?: string | null;
}

interface Props {
  /** "Mall" or "Store" — used in labels and the slug warning. */
  noun: string;
  initial: ProfileValues;
  /** Public path prefix for the entity, e.g. "/malls" or "/stores". */
  publicPathPrefix: string;
  onSave: (payload: UpdateStorePayload) => Promise<void>;
  uploadImage: (file: File) => Promise<UploadedImage>;
  /**
   * A substore may inherit its mall's location, so State is not required
   * there; a mall must have one, since buyers browse malls by state.
   */
  requireState?: boolean;
}

/** Field-level errors are more specific than the envelope's "Validation failed". */
const errMessage = (err: unknown, fallback: string) => {
  const e = toApiError(err, fallback);
  const fieldError = e.errors && Object.values(e.errors)[0];
  return fieldError || e.message;
};

/** "" means the owner cleared the field — send null, not "". */
const orNull = (v: string): string | null => (v.trim() === '' ? null : v.trim());

/** Kept in sync with the server's mall.validator contact schema. */
const PHONE_RE = /^\+?[0-9\s-]{7,20}$/;

export default function StoreProfileForm({
  noun,
  initial,
  publicPathPrefix,
  onSave,
  uploadImage,
  requireState = true,
}: Props) {
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<'logo' | 'banner' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(initial.name);
  const [regenerateSlug, setRegenerateSlug] = useState(false);
  const [description, setDescription] = useState(initial.description ?? '');
  // Value/preview pairs: the value is what gets saved (a bare R2 key from a
  // fresh upload, or whatever the server sent back), the preview is always
  // displayable. A presigned URL expires, so it must never be the saved value.
  const [logo, setLogo] = useState<string | null>(initial.logo ?? null);
  const [logoPreview, setLogoPreview] = useState<string | null>(initial.logo ?? null);
  const [banner, setBanner] = useState<string | null>(initial.banner ?? null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(initial.banner ?? null);
  const [phone, setPhone] = useState(initial.phone ?? '');
  const [whatsapp, setWhatsapp] = useState(initial.whatsapp ?? '');
  const [email, setEmail] = useState(initial.email ?? '');
  const [website, setWebsite] = useState(initial.website ?? '');
  // A substore may leave both blank to sit where its mall sits.
  const [country, setCountry] = useState(initial.country ?? (requireState ? DEFAULT_COUNTRY : ''));
  const [state, setState] = useState(initial.state ?? '');
  const [city, setCity] = useState(initial.city ?? '');
  const [address, setAddress] = useState(initial.address ?? '');

  const nameChanged = name.trim() !== initial.name;

  const handleUpload = async (kind: 'logo' | 'banner', files: FileList | null) => {
    if (!files?.[0]) return;
    setUploading(kind);
    try {
      const uploaded = await uploadImage(files[0]);
      const value = String(uploaded.key || uploaded.cloudflareId || uploaded.url || '');
      const preview = String(uploaded.url || uploaded.key || '');
      if (kind === 'logo') {
        setLogo(value);
        setLogoPreview(preview);
      } else {
        setBanner(value);
        setBannerPreview(preview);
      }
    } catch (err: unknown) {
      setError(errMessage(err, 'Image upload failed'));
    } finally {
      setUploading(null);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 3) {
      setError(`${noun} name must be at least 3 characters.`);
      return;
    }
    if (requireState && !country) {
      setError('Choose the country you operate from — buyers browse by it.');
      return;
    }
    if ((requireState || country) && !state.trim()) {
      setError('Choose the state or region you operate from — buyers browse by it.');
      return;
    }
    if (phone.trim() && !PHONE_RE.test(phone.trim())) {
      setError('Enter a valid phone number.');
      return;
    }
    if (whatsapp.trim() && !PHONE_RE.test(whatsapp.trim())) {
      setError('Enter a valid WhatsApp number.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        description: orNull(description),
        logo,
        banner,
        phone: orNull(phone),
        whatsapp: orNull(whatsapp),
        email: orNull(email),
        website: orNull(website),
        // The server rejects an empty state; omit it rather than send "" when
        // a substore is inheriting its mall's location.
        ...(country ? { country } : {}),
        ...(state.trim() ? { state: state.trim() } : {}),
        city: orNull(city),
        address: orNull(address),
        // Only meaningful alongside a rename, and disarmed after every save so
        // it cannot linger into a later edit.
        ...(regenerateSlug && nameChanged ? { regenerateSlug: true } : {}),
      });
      setRegenerateSlug(false);
    } catch (err: unknown) {
      setError(errMessage(err, `Could not save your ${noun.toLowerCase()}`));
    } finally {
      setSaving(false);
    }
  };

  const text = (id: string, value: string, onChange: (v: string) => void) => ({
    id,
    value,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value),
  });
  const images = [
    { kind: 'logo' as const, title: 'Logo', value: logo, preview: logoPreview, clear: () => { setLogo(null); setLogoPreview(null); } },
    { kind: 'banner' as const, title: 'Banner', value: banner, preview: bannerPreview, clear: () => { setBanner(null); setBannerPreview(null); } },
  ];

  return (
    <form onSubmit={submit} className="flex flex-col gap-section">
      <Section title="Identity">
        <Field label={`${noun} Name *`} htmlFor="sp-name" className="sm:col-span-2">
          <Input {...text('sp-name', name, setName)} maxLength={60} />
        </Field>

        {/* The one link-breaking control on the page, armed per save. */}
        {nameChanged && (
          <div className="flex gap-stack-sm sm:col-span-2">
            <Checkbox id="sp-slug" checked={regenerateSlug} onCheckedChange={(v) => setRegenerateSlug(v === true)} />
            <div className="flex flex-col gap-stack-xs">
              <Label htmlFor="sp-slug">Also update the link ({publicPathPrefix}/{initial.slug}) to match the new name.</Label>
              <p className="type-caption text-warning-text">This changes the URL — anywhere the old link was shared will stop working.</p>
            </div>
          </div>
        )}

        <Field label="Description" htmlFor="sp-description" className="sm:col-span-2">
          <Textarea id="sp-description" rows={4} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What is sold here? Why should a buyer get in touch?" />
        </Field>
      </Section>

      <Section title="Branding">
        {images.map((image) => (
          <div key={image.kind} className={cn('flex flex-col items-start gap-stack-xs', image.kind === 'banner' && 'sm:col-span-2')}>
            <span className="type-label">{image.title}</span>
            {image.value ? (
              <>
                <img src={image.preview ?? image.value} alt="" className={cn('object-cover', image.kind === 'logo' ? 'size-24 rounded-pill' : 'h-32 w-full rounded-panel')} />
                <Button type="button" variant="ghost" size="sm" aria-label={`Remove ${image.kind}`} onClick={image.clear}>Remove</Button>
              </>
            ) : (
              <label className="flex h-24 w-full cursor-pointer flex-col items-center justify-center gap-stack-xs rounded-panel bg-surface-hover type-body-sm text-fg-muted hover:bg-surface-strong has-focus-visible:ring-2 has-focus-visible:ring-ring">
                <ImagePlusIcon aria-hidden className="size-icon-sm" />
                <span>{uploading === image.kind ? 'Uploading…' : `Choose a ${image.kind} image`}</span>
                <input type="file" accept="image/*" className="sr-only" disabled={uploading === image.kind} onChange={(e) => handleUpload(image.kind, e.target.files)} />
              </label>
            )}
          </div>
        ))}
      </Section>

      <Section title="Contact" description="Shown on the public page. Buyers message you on WorldStore first; these let them also reach you directly. Clearing a field removes it.">
        <Field label="Phone Number" htmlFor="sp-phone">
          <Input {...text('sp-phone', phone, setPhone)} type="tel" placeholder="e.g. 08031234567" />
        </Field>
        <Field label="WhatsApp Number" htmlFor="sp-whatsapp">
          <Input {...text('sp-whatsapp', whatsapp, setWhatsapp)} type="tel" placeholder="If different from your phone number" />
        </Field>
        <Field label="Contact Email" htmlFor="sp-email">
          <Input {...text('sp-email', email, setEmail)} type="email" />
        </Field>
        <Field label="Website or Social Page" htmlFor="sp-website">
          <Input {...text('sp-website', website, setWebsite)} type="url" placeholder="https://instagram.com/yourstore" />
        </Field>
      </Section>

      <Section title="Location" description={requireState ? undefined : "Leave blank to use the mall's location."}>
        <Field label={requireState ? 'Country *' : 'Country'} htmlFor="sp-country">
          <CountryField id="sp-country" value={country} onChange={(v) => { setCountry(v); setState(''); }} />
        </Field>
        <Field label={requireState ? 'State / Region *' : 'State / Region'} htmlFor="sp-state">
          <StateField id="sp-state" country={country} value={state} onChange={setState} />
        </Field>
        <Field label="City / Area" htmlFor="sp-city">
          <Input {...text('sp-city', city, setCity)} placeholder="e.g. Ikeja" />
        </Field>
        <Field label="Address" htmlFor="sp-address">
          <Input {...text('sp-address', address, setAddress)} placeholder="Shown to buyers if there is a physical shop" />
        </Field>
        {/* A store that sits where its mall sits has no way back otherwise. */}
        {!requireState && country && (
          <Button type="button" variant="link" size="sm" className="justify-self-start" onClick={() => { setCountry(''); setState(''); }}>
            Use the mall's location
          </Button>
        )}
      </Section>

      <div className="flex flex-col items-start gap-stack-sm">
        {error && <Alert tone="error">{error}</Alert>}
        <Button type="submit" disabled={saving || uploading != null}>{saving ? 'Saving…' : 'Save changes'}</Button>
      </div>
    </form>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-stack-md">
      <div>
        <h2 className="type-heading-3">{title}</h2>
        {description && <p className="type-body-sm text-fg-muted">{description}</p>}
      </div>
      <div className="grid grid-cols-1 items-start gap-stack-md sm:grid-cols-2">{children}</div>
    </section>
  );
}
