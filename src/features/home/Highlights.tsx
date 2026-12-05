import { useEffect, useState, useSyncExternalStore } from 'react';
import { ArrowRightIcon, PauseIcon, PlayIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '@/components/ui/carousel';
import { rules } from '@ws/config/marketplace-rules';
import type { HeroSlide } from '@ws/lib/copy/trust';

/* The highlights carousel (WAI-ARIA APG): the rotation control comes first in the tab
   order; it rotates only when motion is allowed, holds while the pointer or focus is
   inside, and stops once the buyer changes slide themselves. */

const REDUCED = '(prefers-reduced-motion: reduce)';
const useMotionAllowed = () =>
  useSyncExternalStore(
    (onChange) => {
      const query = matchMedia(REDUCED);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => !matchMedia(REDUCED).matches,
  );

export function Highlights({ slides }: { slides: readonly HeroSlide[] }) {
  const count = slides.length;
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const motionAllowed = useMotionAllowed();
  const playing = count > 1 && (choice ?? motionAllowed);
  const rotating = playing && !hovered && !focused;

  useEffect(() => {
    if (!api) return;
    const select = () => setIndex(api.selectedScrollSnap());
    // a swipe means the buyer took over
    const drag = () => setChoice(false);
    api.on('select', select).on('pointerDown', drag);
    return () => {
      api.off('select', select).off('pointerDown', drag);
    };
  }, [api]);

  useEffect(() => {
    if (!rotating || !api) return;
    const timer = setTimeout(() => api.scrollNext(), rules.home.heroAutoplayMs);
    return () => clearTimeout(timer);
  }, [rotating, api, index]);

  if (count === 0) return null;
  return (
    <Carousel
      setApi={setApi}
      opts={{ loop: true }}
      aria-label="Highlights"
      className="flex flex-col gap-stack-sm rounded-card bg-surface-default p-card"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setFocused(false)}
    >
      {count > 1 && (
        <div className="flex items-center justify-end gap-stack-xs">
          <Button type="button" variant="ghost" size="icon-sm" aria-label={playing ? 'Pause slides' : 'Play slides'} onClick={() => setChoice(!playing)}>
            {playing ? <PauseIcon /> : <PlayIcon />}
          </Button>
          <CarouselPrevious variant="ghost" size="icon-sm" onClickCapture={() => setChoice(false)} />
          <span aria-hidden className="type-body-sm text-fg-muted tabular-nums">{index + 1} / {count}</span>
          <CarouselNext variant="ghost" size="icon-sm" onClickCapture={() => setChoice(false)} />
        </div>
      )}
      <div aria-live={rotating ? 'off' : 'polite'}>
        <CarouselContent>
          {slides.map((slide, i) => (
            <CarouselItem key={slide.id} aria-label={`${i + 1} of ${count}`} inert={i !== index}>
              <div className="flex h-full flex-col items-start gap-stack-sm">
                <p className="type-overline text-fg-muted">{slide.eyebrow}</p>
                <h2 className="type-section">{slide.title}</h2>
                <p className="max-w-prose type-body text-fg-secondary">{slide.body}</p>
                <Button asChild variant="inverse" className="mt-auto">
                  <Link to={slide.cta.href} draggable={false}>
                    {slide.cta.label}
                    <ArrowRightIcon />
                  </Link>
                </Button>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </div>
    </Carousel>
  );
}
