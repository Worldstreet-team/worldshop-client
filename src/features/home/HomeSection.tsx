import { useEffect, useRef, type ReactNode } from 'react';
import { ArrowRightIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselNext, CarouselPrevious, useCarousel } from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import { t } from '@/shared/i18n';

export type SeeAll = { href: string; label?: string; srLabel: string };

type Tone = 'plain' | 'soft' | 'brand';

const TONES: Record<Tone, string> = {
  plain: '',
  soft: 'rounded-card bg-surface-default p-card-sm md:p-card',
  brand: 'rounded-card bg-brand-bg-subtle p-card-sm md:p-card',
};

type Props = {
  id: string;
  icon: ReactNode;
  title: string;
  subtitle?: string;
  seeAll?: SeeAll;
  actions?: ReactNode;
  carousel?: boolean;
  tone?: Tone;
  className?: string;
  children: ReactNode;
};

export function HomeSection({ id, icon, title, subtitle, seeAll, actions, carousel = false, tone = 'plain', className, children }: Props) {
  const titleId = `home-${id}`;
  const head = (
    <div className="flex flex-wrap items-end justify-between gap-x-stack-md gap-y-stack-sm">
      <div className="flex min-w-0 items-center gap-stack-sm">
        <span aria-hidden className="grid size-control-md shrink-0 place-items-center rounded-control bg-brand-solid text-brand-on-solid [&_svg]:size-icon-sm">
          {icon}
        </span>
        <div className="flex min-w-0 flex-col">
          <h2 id={titleId} className="type-section">{title}</h2>
          {subtitle && <p className="type-body-sm text-fg-muted">{subtitle}</p>}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-stack-xs">
        {actions}
        {seeAll && (
          <Button asChild variant="ghost" size="sm">
            <Link to={seeAll.href}>
              {seeAll.label ?? t('See all')}
              <span className="sr-only"> {seeAll.srLabel}</span>
              <ArrowRightIcon aria-hidden className="rtl:-scale-x-100" />
            </Link>
          </Button>
        )}
        {carousel && (
          <>
            <CarouselPrevious variant="secondary" size="icon-sm" className="max-md:hidden" aria-label={t('Scroll back')} />
            <CarouselNext variant="secondary" size="icon-sm" className="max-md:hidden" aria-label={t('Scroll forward')} />
          </>
        )}
      </div>
    </div>
  );
  const classes = cn('flex scroll-mt-(--shop-header-h) flex-col gap-stack-md', TONES[tone], className);

  if (carousel) {
    return (
      <Carousel id={id} opts={{ align: 'start', slidesToScroll: 'auto', containScroll: 'trimSnaps' }} aria-labelledby={titleId} className={classes}>
        {head}
        {children}
        <ScrollHint />
      </Carousel>
    );
  }
  return (
    <section id={id} aria-labelledby={titleId} className={classes}>
      {head}
      {children}
    </section>
  );
}

function ScrollHint() {
  const { api, canScrollPrev, canScrollNext } = useCarousel();
  const thumb = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!api) return;
    const place = () => {
      const progress = Math.min(1, Math.max(0, api.scrollProgress()));
      if (thumb.current) thumb.current.style.insetInlineStart = `${progress * 60}%`;
    };
    place();
    api.on('scroll', place);
    api.on('reInit', place);
    return () => {
      api.off('scroll', place);
      api.off('reInit', place);
    };
  }, [api]);

  if (!canScrollPrev && !canScrollNext) return null;
  return (
    <span aria-hidden className="relative h-1 w-10 self-center overflow-hidden rounded-pill bg-surface-strong md:hidden">
      <span ref={thumb} className="absolute inset-y-0 w-2/5 rounded-pill bg-fg-muted" />
    </span>
  );
}

export function SectionMessage({ icon, title, children, action }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-stack-sm rounded-card bg-surface-default px-card-sm py-card text-center">
      <span aria-hidden className="text-fg-muted [&_svg]:size-icon-lg">{icon}</span>
      <p className="type-heading-4">{title}</p>
      {children && <p className="max-w-md type-body-sm text-fg-muted">{children}</p>}
      {action && <div className="pt-stack-xs">{action}</div>}
    </div>
  );
}
