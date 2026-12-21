import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowDownIcon, ArrowUpIcon, ImageIcon, PlusIcon } from '@worldstreet/icons';
import { adminHeroService, DEFAULT_MAX_SLIDES, type AdminHeroSlide, type HeroSlideInput } from '@/features/admin/hero';
import { focusPosition, HERO_IMAGE_FOCUS, type HeroImageFocus } from '@/features/home/heroSlides';
import { useUIStore } from '@/shared/store/uiStore';
import { toApiError } from '@/shared/lib/api';
import { queryKeys } from '@/shared/lib/queryKeys';
import { Alert } from '@/components/app/alert';
import { Dialog } from '@/components/app/dialog';
import { Field } from '@/components/app/field';
import { Page, PageHead } from '@/components/app/page';
import { RowMenu } from '@/components/app/row-menu';
import { Skeleton } from '@/components/app/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

const MAX_PICTURE_BYTES = 5 * 1024 * 1024;
const PICTURE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const PICTURE_REQUIREMENTS = [
  'JPG, PNG or WebP, up to 5 MB.',
  'Landscape, about 3:2 and at least 1600 pixels wide, for example 1600 × 1000.',
  'Keep the subject in the middle or to the right. The left side fades behind the title and button.',
  'No text in the picture. The title and button are placed over it.',
];

const FOCUS_LABEL: Record<HeroImageFocus, string> = {
  center: 'Middle',
  top: 'Top',
  bottom: 'Bottom',
  left: 'Left side',
  right: 'Right side',
};

const errMessage = (err: unknown, fallback: string) => {
  const e = toApiError(err, fallback);
  return (e.errors && Object.values(e.errors)[0]) || e.message;
};

const validLink = (href: string) => /^\/(?!\/)/.test(href) || /^https:\/\/[^\s/]+/i.test(href);

type Draft = {
  title: string;
  eyebrow: string;
  body: string;
  actionLabel: string;
  actionHref: string;
  picture: string;
  imageAlt: string;
  imageFocus: HeroImageFocus;
  isActive: boolean;
};

function toDraft(slide: AdminHeroSlide | null): Draft {
  return {
    title: slide?.title ?? '',
    eyebrow: slide?.eyebrow ?? '',
    body: slide?.body ?? '',
    actionLabel: slide?.actionLabel ?? '',
    actionHref: slide?.actionHref ?? '',
    picture: slide?.image ?? '',
    imageAlt: slide?.imageAlt ?? '',
    imageFocus: slide?.imageFocus ?? 'center',
    isActive: slide?.isActive ?? true,
  };
}

function fromDraft(d: Draft): { input: HeroSlideInput } | { error: string } {
  if (!d.picture) return { error: 'Upload a picture for the slide.' };
  if (!d.title.trim()) return { error: 'Give the slide a title.' };
  if (!d.actionLabel.trim()) return { error: 'Add the text for the button.' };
  if (!validLink(d.actionHref.trim())) {
    return { error: 'The button link must be a page on this site, like /search, or a full https:// address.' };
  }
  return {
    input: {
      title: d.title.trim(),
      eyebrow: d.eyebrow.trim() || null,
      body: d.body.trim() || null,
      actionLabel: d.actionLabel.trim(),
      actionHref: d.actionHref.trim(),
      image: d.picture,
      imageAlt: d.imageAlt.trim(),
      imageFocus: d.imageFocus,
      isActive: d.isActive,
    },
  };
}

function SlideDialog({ slide, onClose, onSaved }: {
  slide: AdminHeroSlide | null;
  onClose: () => void;
  onSaved: (slide: AdminHeroSlide) => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(slide));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const uploadedKey = useRef<string | null>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const editing = !!slide;

  const discardUpload = () => {
    if (uploadedKey.current) adminHeroService.discardPicture(uploadedKey.current);
    uploadedKey.current = null;
  };

  const close = () => {
    discardUpload();
    onClose();
  };

  const choosePicture = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!PICTURE_TYPES.includes(file.type)) {
      setError('Choose a JPG, PNG or WebP picture.');
      return;
    }
    if (file.size > MAX_PICTURE_BYTES) {
      setError('That picture is larger than 5 MB. Choose a smaller one.');
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const uploaded = await adminHeroService.uploadPicture(file);
      discardUpload();
      uploadedKey.current = uploaded.key;
      set('picture', uploaded.url);
    } catch (err) {
      setError(errMessage(err, 'The picture was not uploaded. Your other changes are still here: try again.'));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = fromDraft(draft);
    if ('error' in parsed) {
      setError(parsed.error);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const changes: Partial<HeroSlideInput> = { ...parsed.input };
      if (editing && draft.picture === slide.image) delete changes.image;
      const saved = editing
        ? await adminHeroService.update(slide.id, changes)
        : await adminHeroService.create(parsed.input);
      uploadedKey.current = null;
      onSaved(saved);
    } catch (err) {
      setError(errMessage(err, 'The slide was not saved. Nothing changed on the home page: try again.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog title={editing ? `Edit ${slide.title}` : 'New slide'} onClose={close}>
      <form className="flex flex-col gap-stack-md" onSubmit={submit}>
        {error && <Alert>{error}</Alert>}

        <Field label="Picture" htmlFor="slidePicture">
          <ul id="slidePicture-hint" className="flex list-disc flex-col gap-1 ps-5 type-caption text-fg-muted">
            {PICTURE_REQUIREMENTS.map((requirement) => (
              <li key={requirement}>{requirement}</li>
            ))}
          </ul>
          {draft.picture && (
            <img
              src={draft.picture}
              alt=""
              style={{ objectPosition: focusPosition(draft.imageFocus) }}
              className="aspect-video w-full rounded-panel object-cover"
            />
          )}
          <Input
            id="slidePicture"
            type="file"
            accept={PICTURE_TYPES.join(',')}
            onChange={choosePicture}
            disabled={uploading || saving}
            aria-describedby="slidePicture-hint"
          />
          {uploading && <p role="status" className="type-caption text-fg-muted">Uploading the picture…</p>}
        </Field>

        <div className="grid gap-stack-md sm:grid-cols-2">
          <Field
            label="Part of the picture to keep in view"
            hint="The slider crops the picture to fit the screen."
          >
            <Select value={draft.imageFocus} onValueChange={(v) => set('imageFocus', v as HeroImageFocus)}>
              <SelectTrigger className="w-full" aria-label="Part of the picture to keep in view">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {HERO_IMAGE_FOCUS.map((focus) => (
                  <SelectItem key={focus} value={focus}>{FOCUS_LABEL[focus]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field
            label="Describe the picture"
            htmlFor="slideAlt"
            hint="Read aloud to people who cannot see it. Leave empty if it is only decoration."
          >
            <Input id="slideAlt" value={draft.imageAlt} maxLength={160} onChange={(e) => set('imageAlt', e.target.value)} />
          </Field>

          <Field label="Title" htmlFor="slideTitle" className="sm:col-span-2">
            <Input
              id="slideTitle"
              value={draft.title}
              maxLength={80}
              onChange={(e) => set('title', e.target.value)}
              placeholder="Find amazing products worldwide"
              required
            />
          </Field>
          <Field label="Label above the title (optional)" htmlFor="slideEyebrow">
            <Input
              id="slideEyebrow"
              value={draft.eyebrow}
              maxLength={40}
              onChange={(e) => set('eyebrow', e.target.value)}
              placeholder="New this week"
            />
          </Field>
          <Field label="Button text" htmlFor="slideAction">
            <Input
              id="slideAction"
              value={draft.actionLabel}
              maxLength={30}
              onChange={(e) => set('actionLabel', e.target.value)}
              placeholder="Explore listings"
              required
            />
          </Field>
          <Field label="Supporting text (optional)" htmlFor="slideBody" className="sm:col-span-2">
            <Textarea
              id="slideBody"
              rows={2}
              value={draft.body}
              maxLength={200}
              onChange={(e) => set('body', e.target.value)}
            />
          </Field>
          <Field
            label="Button link"
            htmlFor="slideHref"
            hint="A page on this site, like /search or /stores, or a full https:// address."
            className="sm:col-span-2"
          >
            <Input
              id="slideHref"
              value={draft.actionHref}
              maxLength={300}
              onChange={(e) => set('actionHref', e.target.value)}
              placeholder="/search"
              aria-describedby="slideHref-hint"
              required
            />
          </Field>

          <Label className="items-start sm:col-span-2">
            <Switch checked={draft.isActive} onCheckedChange={(v) => set('isActive', v)} />
            <span className="flex flex-col gap-1">
              <strong>Show on the home page</strong>
              <span className="type-caption text-fg-muted">Turn this off to keep the slide here without showing it.</span>
            </span>
          </Label>
        </div>

        <div className="flex flex-wrap justify-end gap-stack-sm">
          <Button type="button" variant="secondary" onClick={close}>Cancel</Button>
          <Button type="submit" disabled={saving || uploading}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Add slide'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

function RemoveDialog({ slide, onClose, onRemoved }: {
  slide: AdminHeroSlide;
  onClose: () => void;
  onRemoved: () => void;
}) {
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = async () => {
    setRemoving(true);
    setError(null);
    try {
      await adminHeroService.remove(slide.id);
      onRemoved();
    } catch (err) {
      setError(errMessage(err, 'The slide was not removed. Try again.'));
      setRemoving(false);
    }
  };

  return (
    <Dialog title={`Remove ${slide.title}?`} onClose={onClose}>
      <div className="flex flex-col gap-stack-md">
        {error && <Alert>{error}</Alert>}
        <p className="type-body-sm text-fg-secondary">
          The slide and its picture are deleted and cannot be brought back. To take it off the home page and keep it,
          hide it instead. The built-in slides are not affected.
        </p>
        <div className="flex flex-wrap justify-end gap-stack-sm">
          <Button type="button" variant="secondary" onClick={onClose}>Keep slide</Button>
          <Button type="button" variant="destructive" onClick={remove} disabled={removing}>
            {removing ? 'Removing…' : 'Remove slide'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export default function AdminHeroSlides() {
  const [slides, setSlides] = useState<AdminHeroSlide[]>([]);
  const [max, setMax] = useState(DEFAULT_MAX_SLIDES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<{ slide: AdminHeroSlide | null } | null>(null);
  const [removing, setRemoving] = useState<AdminHeroSlide | null>(null);
  const addToast = useUIStore((s) => s.addToast);
  const queryClient = useQueryClient();

  const refreshHome = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.heroSlides() });
  }, [queryClient]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await adminHeroService.list();
      setSlides(result.slides);
      setMax(result.max);
      setError(null);
    } catch (err) {
      setError(errMessage(err, 'The slides could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const showing = slides.filter((s) => s.isActive && s.image).length;
  const full = slides.length >= max;

  const move = async (index: number, by: -1 | 1) => {
    const target = index + by;
    if (busy || target < 0 || target >= slides.length) return;
    const before = slides;
    const next = [...slides];
    [next[index], next[target]] = [next[target], next[index]];
    setSlides(next);
    setBusy(true);
    try {
      setSlides(await adminHeroService.reorder(next.map((s) => s.id)));
      refreshHome();
    } catch (err) {
      setSlides(before);
      addToast({ type: 'error', message: errMessage(err, 'The order was not saved, so it was put back.') });
    } finally {
      setBusy(false);
    }
  };

  const setShowing = async (slide: AdminHeroSlide, isActive: boolean) => {
    if (busy) return;
    const before = slides;
    setSlides(slides.map((s) => (s.id === slide.id ? { ...s, isActive } : s)));
    setBusy(true);
    try {
      const saved = await adminHeroService.update(slide.id, { isActive });
      setSlides((current) => current.map((s) => (s.id === saved.id ? saved : s)));
      refreshHome();
    } catch (err) {
      setSlides(before);
      addToast({ type: 'error', message: errMessage(err, `"${slide.title}" was not changed.`) });
    } finally {
      setBusy(false);
    }
  };

  const onSaved = (saved: AdminHeroSlide) => {
    const isNew = !slides.some((s) => s.id === saved.id);
    setSlides(isNew ? [...slides, saved] : slides.map((s) => (s.id === saved.id ? saved : s)));
    setEditing(null);
    refreshHome();
    addToast({
      type: 'success',
      message: isNew
        ? saved.isActive ? 'Slide added. It is now on the home page.' : 'Slide added. It stays hidden until you show it.'
        : 'Slide saved.',
    });
  };

  const onRemoved = () => {
    if (!removing) return;
    setSlides(slides.filter((s) => s.id !== removing.id));
    addToast({ type: 'success', message: `"${removing.title}" was removed.` });
    setRemoving(null);
    refreshHome();
  };

  return (
    <Page>
      <PageHead>
        <h1 className="type-heading-1">
          Hero slider{' '}
          {!loading && !error && (
            <span className="type-body-sm text-fg-muted tabular-nums">
              {slides.length} of {max} slides · {showing} showing
            </span>
          )}
        </h1>
        <Button size="sm" onClick={() => setEditing({ slide: null })} disabled={loading || !!error || full}>
          <PlusIcon aria-hidden />
          Add slide
        </Button>
      </PageHead>

      <p className="max-w-prose type-body-sm text-fg-secondary">
        These pictures are added to the slider at the top of the home page. They play first, in this order, followed
        by the home page's built-in slides.
      </p>

      {full && <Alert tone="info">You have added the most slides the slider takes. Remove one to add another.</Alert>}

      {loading ? (
        <div className="flex flex-col gap-stack-md">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-start gap-stack-sm">
          <Alert>{error}</Alert>
          <Button variant="secondary" size="sm" onClick={load}>Try again</Button>
        </div>
      ) : slides.length === 0 ? (
        <div className="grid justify-items-center gap-stack-sm py-section text-center">
          <ImageIcon aria-hidden className="size-icon-2xl text-fg-muted" />
          <h2 className="type-heading-4">No slides yet</h2>
          <p className="type-caption text-fg-muted">The home page is showing only its built-in slides. A slide you add plays ahead of them.</p>
        </div>
      ) : (
        <ol className="flex flex-col gap-stack-md">
          {slides.map((slide, index) => (
            <li key={slide.id} className="flex flex-wrap items-center gap-x-stack-md gap-y-stack-sm">
              <div className="flex min-w-0 flex-1 basis-72 items-center gap-stack-md">
                {slide.image ? (
                  <img
                    src={slide.image}
                    alt=""
                    style={{ objectPosition: focusPosition(slide.imageFocus) }}
                    className={cn('aspect-video w-32 shrink-0 rounded-panel object-cover sm:w-40', !slide.isActive && 'opacity-dim')}
                  />
                ) : (
                  <div className="grid aspect-video w-32 shrink-0 place-items-center rounded-panel bg-surface-hover text-fg-muted sm:w-40">
                    <ImageIcon aria-hidden className="size-icon-md" />
                  </div>
                )}
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="flex flex-wrap items-center gap-stack-sm">
                    <span className="type-label">{slide.title}</span>
                    {!slide.image && <Badge variant="destructive">Picture missing</Badge>}
                  </span>
                  <span className="truncate type-caption text-fg-muted">
                    {slide.actionLabel} · {slide.actionHref}
                  </span>
                  {!slide.image && (
                    <span className="type-caption text-error-text">Edit the slide and upload its picture again.</span>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-stack-sm">
                <Label className="type-caption text-fg-muted">
                  <Switch
                    size="sm"
                    checked={slide.isActive}
                    onCheckedChange={(v) => setShowing(slide, v)}
                    disabled={busy}
                    aria-label={`Show ${slide.title} on the home page`}
                  />
                  <span className="w-14">{slide.isActive ? 'Showing' : 'Hidden'}</span>
                </Label>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Move ${slide.title} up`}
                  onClick={() => move(index, -1)}
                  disabled={busy || index === 0}
                >
                  <ArrowUpIcon aria-hidden />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Move ${slide.title} down`}
                  onClick={() => move(index, 1)}
                  disabled={busy || index === slides.length - 1}
                >
                  <ArrowDownIcon aria-hidden />
                </Button>
                <RowMenu
                  label={`More actions for ${slide.title}`}
                  items={[
                    { label: 'Edit', onSelect: () => setEditing({ slide }) },
                    { label: 'Remove', danger: true, onSelect: () => setRemoving(slide) },
                  ]}
                />
              </div>
            </li>
          ))}
        </ol>
      )}

      {editing && <SlideDialog slide={editing.slide} onClose={() => setEditing(null)} onSaved={onSaved} />}
      {removing && <RemoveDialog slide={removing} onClose={() => setRemoving(null)} onRemoved={onRemoved} />}
    </Page>
  );
}
