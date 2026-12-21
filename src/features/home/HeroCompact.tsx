import { useEffect, useRef, useState } from 'react';
import { ArrowRightIcon } from '@worldstreet/icons';
import { TONE_BUTTON, toneClass, type BannerTone } from '@/components/patterns/hero-banner-01/banner-base';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { t } from '@/shared/i18n';

export type CompactSlide = {
  key: string;
  eyebrow?: string;
  title: string;
  action: { label: string; href: string };
  image: { src: string; alt: string; position?: string };
  fit: 'cover' | 'contain';
  tone?: BannerTone;
};

type Props = { slides: readonly CompactSlide[]; label: string; interval: number; className?: string };

const REDUCED = '(prefers-reduced-motion: reduce)';

export function HeroCompact({ slides, label, interval, className }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [touched, setTouched] = useState(false);
  const count = slides.length;

  const go = (next: number) => {
    const list = track.current;
    const slide = list?.children[(next + count) % count];
    if (!list || !slide) return;
    const box = list.getBoundingClientRect();
    const target = slide.getBoundingClientRect();
    const smooth = !window.matchMedia(REDUCED).matches;
    list.scrollBy({ left: target.left + target.width / 2 - (box.left + box.width / 2), behavior: smooth ? 'smooth' : 'auto' });
  };

  const onScroll = () => {
    const list = track.current;
    if (!list) return;
    const box = list.getBoundingClientRect();
    const middle = box.left + box.width / 2;
    const distances = [...list.children].map((slide) => {
      const rect = slide.getBoundingClientRect();
      return Math.abs(rect.left + rect.width / 2 - middle);
    });
    setIndex(distances.indexOf(Math.min(...distances)));
  };

  useEffect(() => {
    if (touched || count < 2 || window.matchMedia(REDUCED).matches) return;
    const list = track.current;
    if (!list || list.offsetParent === null) return;
    const timer = setTimeout(() => go(index + 1), interval);
    return () => clearTimeout(timer);
  });

  return (
    <section aria-roledescription="carousel" aria-label={label} className={cn('flex flex-col gap-stack-sm', className)}>
      <ul
        ref={track}
        onScroll={onScroll}
        onTouchStart={() => setTouched(true)}
        onFocus={() => setTouched(true)}
        className="no-scrollbar -mx-gutter flex snap-x snap-mandatory gap-stack-sm overflow-x-auto px-gutter"
      >
        {slides.map((slide, i) => (
          <li
            key={slide.key}
            role="group"
            aria-roledescription="slide"
            aria-label={t('{i} of {count}', { i: i + 1, count })}
            className={cn(
              'relative isolate grid h-44 w-11/12 shrink-0 snap-center grid-cols-5 overflow-hidden rounded-card',
              count === 1 && 'w-full',
              slide.tone ? toneClass(slide.tone) : 'bg-surface-default text-fg',
            )}
          >
            <div className="col-span-3 flex min-w-0 flex-col items-start justify-center gap-stack-sm p-card-sm">
              <div className="flex min-w-0 max-w-full flex-col gap-1">
                {slide.eyebrow && <p className="truncate type-label-sm">{slide.eyebrow}</p>}
                <h2 className="line-clamp-2 text-balance type-heading-4">{slide.title}</h2>
              </div>
              <Button asChild size="sm" className={cn('after:absolute after:inset-0', slide.tone && TONE_BUTTON)}>
                <a href={slide.action.href}>
                  {slide.action.label}
                  <ArrowRightIcon className="rtl:-scale-x-100" />
                </a>
              </Button>
            </div>
            <img
              src={slide.image.src}
              alt={slide.image.alt}
              loading={i === 0 ? 'eager' : 'lazy'}
              style={{ objectPosition: slide.image.position }}
              className={cn('col-span-2 size-full min-h-0', slide.fit === 'cover' ? 'object-cover' : 'object-contain p-3')}
            />
          </li>
        ))}
      </ul>
      {count > 1 && (
        <div className="flex items-center justify-center gap-1">
          {slides.map((slide, i) => (
            <button
              key={slide.key}
              type="button"
              aria-label={t('Go to slide {i}', { i: i + 1 })}
              aria-current={i === index || undefined}
              onClick={() => {
                setTouched(true);
                go(i);
              }}
              className="grid h-6 min-w-6 cursor-pointer place-items-center rounded-pill"
            >
              <span className={cn('block h-2 rounded-pill transition-[width,background-color] motion-reduce:transition-none', i === index ? 'w-6 bg-fg' : 'w-2 bg-surface-strong')} />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
