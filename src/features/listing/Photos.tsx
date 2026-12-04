import { useState, useSyncExternalStore } from 'react';
import { Dialog } from 'radix-ui';
import { Share, X } from 'reicon-react';
import { ProductGallery } from '@/components/patterns/product-gallery-01/product-gallery';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { OldShell } from '@/features/shell/OldShell';
import { PhotoViewer3D } from '@ws/components/three/PhotoViewer3D';
import type { ListingMedia } from '@ws/lib/data/types';
import { judge3D, reportDevice } from '@ws/lib/three/capability';

const noop = () => () => {};
const can3D = () => judge3D(reportDevice()).ok;

type Props = { title: string; media: readonly ListingMedia[]; onShare: () => void };

/** The photos: one large with thumbnails, full screen on tap, and the 3D ring where the device can run it. */
export function Photos({ title, media, onShare }: Props) {
  const [fullAt, setFullAt] = useState<number | null>(null);
  const [threeD, setThreeD] = useState(false);
  const capable = useSyncExternalStore(noop, can3D, () => false);
  const images = media.map((m, i) => ({ src: m.url, alt: m.alt && i === 0 ? m.alt : `${title}, photo ${i + 1} of ${media.length}` }));
  const share = (
    <Button type="button" variant="secondary" size="icon" aria-label="Share" onClick={onShare} className="rounded-pill bg-canvas/85 backdrop-blur-sm hover:bg-canvas">
      <Share />
    </Button>
  );

  if (!images.length) return <div className="flex justify-end">{share}</div>;

  return (
    <section aria-label="Photos" className="flex min-w-0 flex-col items-start gap-stack-sm">
      {threeD ? (
        // The 3D viewer still draws with the old styles.
        <OldShell contents>
          <PhotoViewer3D media={media} />
        </OldShell>
      ) : (
        <ProductGallery images={images} ratio={1} onOpen={setFullAt} actions={share} className="w-full" />
      )}
      {capable && images.length >= 3 && (
        <Button type="button" variant="ghost" size="sm" aria-pressed={threeD} onClick={() => setThreeD((v) => !v)}>
          {threeD ? 'Back to photos' : 'View in 3D'}
        </Button>
      )}

      <Dialog.Root open={fullAt !== null} onOpenChange={(open) => !open && setFullAt(null)}>
        <Dialog.Portal>
          <Dialog.Content aria-describedby={undefined} className="fixed inset-0 z-overlay flex flex-col gap-stack-sm bg-canvas p-gutter text-fg">
            <div className="flex items-center justify-between gap-stack-md">
              <Dialog.Title className="truncate type-label">{title}</Dialog.Title>
              <Dialog.Close asChild>
                <Button type="button" variant="ghost" size="icon" aria-label="Close photos">
                  <X />
                </Button>
              </Dialog.Close>
            </div>
            <Carousel opts={{ startIndex: fullAt ?? 0 }} aria-label="Photos, full screen" className="my-auto flex min-h-0 flex-col items-center gap-stack-sm">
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
