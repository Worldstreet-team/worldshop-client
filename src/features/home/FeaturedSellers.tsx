import { StoreIcon, TopSellerIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { CarouselContent, CarouselItem } from '@/components/ui/carousel';
import { SellerTile, SellerTileSkeleton } from '@/features/marketplace/SellerTile';
import { t } from '@/shared/i18n';
import type { FeaturedSeller } from '@ws/lib/home';
import { HomeSection, SectionMessage } from './HomeSection';

const BASIS = 'basis-[62%] sm:basis-[40%] md:basis-1/3 xl:basis-1/4';

type Props = { status: 'pending' | 'error' | 'success'; sellers: readonly FeaturedSeller[]; retry: () => void };

export function FeaturedSellers({ status, sellers, retry }: Props) {
  return (
    <HomeSection
      id="sellers"
      icon={<TopSellerIcon />}
      title={t('Featured sellers')}
      subtitle={t('Verified shops with a strong record')}
      seeAll={{ href: '/stores', srLabel: t('sellers') }}
      carousel
    >
      {status === 'pending' && (
        <div role="status" aria-label={t('Loading sellers')} className="flex gap-stack-grid overflow-hidden">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className={`min-w-0 shrink-0 grow-0 ${BASIS}`}><SellerTileSkeleton /></div>
          ))}
        </div>
      )}
      {status === 'error' && (
        <SectionMessage icon={<StoreIcon />} title={t('We couldn’t load sellers')} action={<Button type="button" variant="secondary" onClick={retry}>{t('Try again')}</Button>} />
      )}
      {status === 'success' && sellers.length === 0 && (
        <SectionMessage
          icon={<StoreIcon />}
          title={t('No featured sellers yet')}
          action={<Button asChild variant="secondary"><Link to="/stores">{t('Browse all sellers')}</Link></Button>}
        >
          {t('Verified sellers with active listings will be shown here.')}
        </SectionMessage>
      )}
      {status === 'success' && sellers.length > 0 && (
        <CarouselContent>
          {sellers.map(({ seller, listings }) => (
            <CarouselItem key={seller.id} className={BASIS}>
              <SellerTile seller={seller} listings={listings} />
            </CarouselItem>
          ))}
        </CarouselContent>
      )}
    </HomeSection>
  );
}
