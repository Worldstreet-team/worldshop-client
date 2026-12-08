import { useState, useSyncExternalStore } from 'react';
import { Dialog } from 'radix-ui';
import { FlagIcon, HeartIcon, ShareIcon, XIcon } from '@worldstreet/icons';
import { ProductGallery } from '@/components/patterns/product-gallery-01/product-gallery';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { PhotoViewer3D } from '@ws/components/three/PhotoViewer3D';
import type { ListingMedia } from '@ws/lib/data/types';
import { judge3D, reportDevice } from '@ws/lib/three/capability';
import { t } from '@/shared/i18n';

const ON_PHOTO = 'rounded-pill bg-canvas/85 backdrop-blur-sm hover:bg-canvas';
const noop = () => () => {};
const can3D = () => judge3D(reportDevice()).ok;

type Props = {
  title: string;
  media: readonly ListingMedia[];
  onShare: () => void;
  onReport: () => void;
  /** Absent once a listing can no longer be saved. */
  save?: { saved: boolean; toggle: () => void };
};

/** The photos: one large with thumbnails, full screen on tap, and the 3D ring where the device can run it. */
export function Photos({ title, media, onShare, onReport, save }: Props) {
  const [fullAt, setFullAt] = useState<number | null>(null);
  const [threeD, setThreeD] = useState(false);
  const capable = useSyncExternalStore(noop, can3D, () => false);
  const images = media.map((m, i) => ({ src: m.url, alt: m.alt && i === 0 ? m.alt : `${title}, ${t('photo {i} of {count}', { i: i + 1, count: media.length })}` }));
  const actions = (
    <>
      {save && (
        <Button type="button" variant="secondary" size="icon" aria-label={t('Save {title}', { title })} aria-pressed={save.saved} onClick={save.toggle} className={ON_PHOTO}>
          <HeartIcon data-filled={save.saved} />
        </Button>
      )}
      <Button type="button" variant="secondary" size="icon" aria-label={t('Share')} onClick={onShare} className={ON_PHOTO}>
        <ShareIcon />
      </Button>
    </>
  );
  const report = (
    <Button type="button" variant="ghost" size="sm" aria-haspopup="dialog" className="ms-auto" onClick={onReport}>
      <FlagIcon />
      {t('Report this listing')}
    </Button>
  );

  if (!images.length) return <div className="flex flex-wrap justify-end gap-stack-xs">{actions}{report}</div>;

  return (
    <section aria-label={t('Photos')} className="flex min-w-0 flex-col items-start gap-stack-sm">
      {threeD ? (
        <PhotoViewer3D media={media} />
      ) : (
        <ProductGallery images={images} ratio={4 / 3} onOpen={setFullAt} actions={actions} className="w-full" />
      )}
      <div className="flex w-full flex-wrap items-center gap-stack-sm">
        {capable && images.length >= 3 && (
          <Button type="button" variant="ghost" size="sm" aria-pressed={threeD} onClick={() => setThreeD((v) => !v)}>
            {threeD ? t('Back to photos') : t('View in 3D')}
          </Button>
        )}
        {report}
      </div>

      <Dialog.Root open={fullAt !== null} onOpenChange={(open) => !open && setFullAt(null)}>
        <Dialog.Portal>
          <Dialog.Content aria-describedby={undefined} className="fixed inset-0 z-overlay flex flex-col gap-stack-sm bg-canvas p-gutter text-fg">
            <div className="flex items-center justify-between gap-stack-md">
              <Dialog.Title className="truncate type-label">{title}</Dialog.Title>
              <Dialog.Close asChild>
                <Button type="button" variant="ghost" size="icon" aria-label={t('Close photos')}>
                  <XIcon />
                </Button>
              </Dialog.Close>
            </div>
            <Carousel opts={{ startIndex: fullAt ?? 0 }} aria-label={t('Photos, full screen')} className="my-auto flex min-h-0 flex-col items-center gap-stack-sm">
              <CarouselContent>
                {images.map((image) => (
                  <CarouselItem key={image.src}>
                    <img src={image.src} alt={image.alt} className="mx-auto h-[75dvh] w-full object-contain" />
                  </CarouselItem>
                ))}
              </CarouselContent>
              {images.length > 1 && (
                <div className="flex gap-stack-sm">
                  <CarouselPrevious variant="secondary" size="icon" />
                  <CarouselNext variant="secondary" size="icon" />
                </div>
              )}
            </Carousel>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
