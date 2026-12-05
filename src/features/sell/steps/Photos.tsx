import { useState } from 'react';
import { ArrowLeftIcon, ArrowRightIcon, CameraIcon, TrashIcon } from '@worldstreet/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { imageSrc, type ImageRef } from '@/features/listings/model';
import type { Editor } from '../model';

const PHOTOS_MAX = 12;

export function PhotosStep({ ed, error }: { ed: Editor; error?: string }) {
  const [over, setOver] = useState(false);
  const room = PHOTOS_MAX - ed.images.length;

  const add = (files: FileList | null) => {
    if (!files?.length) return;
    const take = new DataTransfer();
    [...files].filter((f) => f.type.startsWith('image/')).slice(0, room).forEach((f) => take.items.add(f));
    void ed.handleUpload(take.files);
  };
  const move = (from: number, to: number) =>
    ed.setImages((all) => {
      const next = [...all];
      const [img] = next.splice(from, 1);
      next.splice(to, 0, img);
      return next;
    });

  return (
    <div className="flex flex-col gap-stack-md">
      <p className="text-fg-secondary">Add the front, the back and any damage. The first photo is the cover. Up to {PHOTOS_MAX}; listings with 4 or more get more messages.</p>
      <label
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-stack-xs rounded-panel bg-surface-hover p-section text-center focus-within:outline-2 focus-within:outline-brand-solid hover:bg-surface-strong',
          over && 'bg-surface-strong',
          error && 'bg-error-bg-subtle',
        )}
      >
        <CameraIcon aria-hidden className="size-icon-md" />
        <span className="type-label">{ed.images.length ? 'Add more photos' : 'Add photos'}</span>
        <span className="type-caption text-fg-muted">Take photos or choose from your device · JPEG, PNG or WebP</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={room <= 0 || ed.uploading}
          className="sr-only"
          onChange={(e) => { add(e.target.files); e.target.value = ''; }}
        />
      </label>
      <p role="status" className="type-caption text-fg-muted">{ed.uploading ? 'Uploading…' : `${ed.images.length} of ${PHOTOS_MAX} photos`}</p>
      {error && <p role="alert" className="type-caption text-error-text">{error}</p>}
      {ed.images.length > 0 && (
        <ol className="grid grid-cols-2 gap-stack-md sm:grid-cols-4">
          {(ed.images as ImageRef[]).map((img, i) => (
            <li key={`${imageSrc(img)}-${i}`} className="flex flex-col gap-stack-xs">
              <div className="relative">
                <img src={imageSrc(img)} alt={`Photo ${i + 1}${i === 0 ? ' (cover)' : ''}`} className="aspect-square w-full rounded-control object-cover" />
                {i === 0 && <Badge className="absolute top-stack-xs left-stack-xs">Cover</Badge>}
              </div>
              <div className="flex justify-center gap-1">
                <Button type="button" variant="ghost" size="icon-sm" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move photo ${i + 1} earlier`}><ArrowLeftIcon /></Button>
                <Button type="button" variant="ghost" size="icon-sm" disabled={i === ed.images.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move photo ${i + 1} later`}><ArrowRightIcon /></Button>
                <Button type="button" variant="ghost" size="icon-sm" onClick={() => ed.setImages((all) => all.filter((_, n) => n !== i))} aria-label={`Remove photo ${i + 1}`}><TrashIcon /></Button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
