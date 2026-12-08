"use client";

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@worldstreet/icons";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";
import { t } from '@/shared/i18n';

type GalleryImage = { src: string; alt: string };

function ProductGallery({
  images,
  ratio = 4 / 3,
  onOpen,
  actions,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  images: GalleryImage[];
  ratio?: number;
  /** Makes the large photo a button, e.g. to view it full screen. */
  onOpen?: (index: number) => void;
  /** Sits over the photo's top right corner. */
  actions?: React.ReactNode;
}) {
  const [index, setIndex] = React.useState(0);
  const image = images[index];
  const count = images.length;

  const go = (step: number) => setIndex((i) => (i + step + count) % count);
  const touchX = React.useRef<number | null>(null);
  const swiped = React.useRef(false);
  const photo = (
    <img
      key={image.src}
      src={image.src}
      alt={image.alt}
      className="size-full object-cover transition-opacity duration-slow starting:opacity-0 motion-reduce:transition-none"
    />
  );

  return (
    <div
      data-slot="product-gallery"
      className={cn("@container flex flex-col gap-stack-sm", className)}
      {...props}
    >
      <div className="flex flex-col gap-stack-sm @xl:flex-row-reverse">
        <div
          className="relative min-w-0 flex-1"
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
            swiped.current = false;
          }}
          onTouchEnd={(e) => {
            const moved = e.changedTouches[0].clientX - (touchX.current ?? e.changedTouches[0].clientX);
            if (count < 2 || Math.abs(moved) < 40) return;
            swiped.current = true;
            go(moved < 0 ? 1 : -1);
          }}
        >
          <AspectRatio ratio={ratio} className="overflow-hidden rounded-card">
            {onOpen ? (
              <button
                type="button"
                aria-label={`${t("View full screen")}: ${image.alt}`}
                onClick={() => !swiped.current && onOpen(index)}
                className="block size-full cursor-zoom-in"
              >
                {photo}
              </button>
            ) : (
              photo
            )}
          </AspectRatio>
          {actions && <div className="absolute top-3 right-3 flex gap-stack-xs">{actions}</div>}

          {count > 1 && (
            <>
              <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  aria-label={t("Previous photo")}
                  onClick={() => go(-1)}
                  className="rounded-pill bg-canvas/85 backdrop-blur-sm hover:bg-canvas"
                >
                  <ChevronLeftIcon />
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  aria-label={t("Next photo")}
                  onClick={() => go(1)}
                  className="rounded-pill bg-canvas/85 backdrop-blur-sm hover:bg-canvas"
                >
                  <ChevronRightIcon />
                </Button>
              </div>
              <span
                aria-live="polite"
                className="absolute right-3 bottom-3 rounded-pill bg-canvas/85 px-3 py-1 type-label-sm text-fg tabular-nums backdrop-blur-sm"
              >
                <span className="sr-only">{t("Photo")} </span>
                {index + 1}
                <span aria-hidden> / </span>
                <span className="sr-only"> / </span>
                {count}
              </span>
            </>
          )}
        </div>

        {count > 1 && (
          <ScrollArea orientation="horizontal" className="@xl:shrink-0">
            <ToggleGroup
              type="single"
              variant="tile"
              size="lg"
              value={String(index)}
              onValueChange={(next) => next && setIndex(Number(next))}
              aria-label={t("Product photos")}
              className="flex-nowrap gap-2 p-1 pb-3 @xl:flex-col @xl:p-0"
            >
              {images.map((thumb, i) => (
                <ToggleGroupItem key={thumb.src} value={String(i)} aria-label={`${t("Photo")} ${i + 1}: ${thumb.alt}`}>
                  <img src={thumb.src} alt="" loading="lazy" />
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </ScrollArea>
        )}
      </div>
    </div>
  );
}

export { ProductGallery, type GalleryImage };
