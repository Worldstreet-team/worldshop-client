import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import type { Anchor } from '@ws/lib/areas';
import type { ListingWithSeller } from '@ws/lib/data/types';
import { useSpaLinks } from '@/features/shell/useSpaLinks';
import { ListingTile } from '@/features/marketplace/ListingTile';
import { SectionHead } from './SectionHead';
import { t } from '@/shared/i18n';

type Props = {
  id: string;
  eyebrow: string;
  title: string;
  seeAll: { href: string; label?: string; srLabel: string };
  listings: readonly ListingWithSeller[];
  anchor: Anchor;
};

/** A row of listings that swipes, with arrows on desktop. */
export function ListingRail({ id, eyebrow, title, seeAll, listings, anchor }: Props) {
  const onLinkClick = useSpaLinks();
  const titleId = `rail-${id}`;
  return (
    <Carousel opts={{ align: 'start', slidesToScroll: 'auto', containScroll: 'trimSnaps' }} aria-labelledby={titleId} onClick={onLinkClick} className="flex flex-col gap-stack-md">
      <SectionHead id={titleId} eyebrow={eyebrow} title={title}>
        <Button asChild variant="ghost" size="sm">
          <Link to={seeAll.href}>
            {seeAll.label ?? t('See all')}
            <span className="sr-only"> {seeAll.srLabel}</span>
          </Link>
        </Button>
        <CarouselPrevious variant="secondary" size="icon-sm" className="max-md:hidden" aria-label={t('Scroll back')} />
        <CarouselNext variant="secondary" size="icon-sm" className="max-md:hidden" aria-label={t('Scroll forward')} />
      </SectionHead>
      <CarouselContent>
        {listings.map((listing) => (
          <CarouselItem key={listing.id} className="basis-[44%] sm:basis-1/3 md:basis-1/4 lg:basis-1/5">
            <ListingTile listing={listing} anchor={anchor} />
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
