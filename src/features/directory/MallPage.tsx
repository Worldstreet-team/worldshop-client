import { useQuery } from '@tanstack/react-query';
import { BuildingIcon, GlobeIcon, ShieldIcon, CommentIcon } from '@worldstreet/icons';
import { Link, useParams } from 'react-router-dom';
import { MINUTE } from '@/app/providers/QueryProvider';
import { Skeleton } from '@/components/app/skeleton';
import { ProductCard } from '@/components/patterns/product-card-01/product-card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { firstImage, priceLabel, waLink } from '@/features/listings/model';
import { publicMalls } from '@/features/malls/api';
import { EmptyState } from '@/features/marketplace/EmptyState';
import { useSpaLinks } from '@/features/shell/useSpaLinks';
import { sinceLabel } from '@/features/stores/model';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { queryKeys } from '@/shared/lib/queryKeys';
import { formatLocation } from '@/shared/utils/locations';
import { requireAuth } from '@ws/features/auth/session';
import { applySave } from '@ws/features/saved/apply';
import { useIsSaved } from '@ws/features/saved/store';
import { kobo } from '@ws/lib/money';
import { ReportTarget } from './ReportTarget';
import { StoreCard } from './StoreCard';

const grid = 'grid gap-stack-grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

type Mall = NonNullable<Awaited<ReturnType<typeof publicMalls.getMall>>['data']>;

function Featured({ item }: { item: Mall['featuredListings'][number] }) {
  const saved = useIsSaved(item.id);
  return (
    <ProductCard
      layout="medium"
      title={item.name}
      href={`/listings/${item.slug}`}
      image={{ src: firstImage(item) ?? '', alt: '' }}
      price={item.basePrice ?? 0}
      priceText={priceLabel(item)}
      wishlisted={saved}
      wishlistLabel={`Save ${item.name}`}
      onWishlistChange={(wanted) => requireAuth('save listings', () => applySave(item.id, wanted, item.basePrice != null ? kobo(Math.round(item.basePrice * 100)) : undefined))}
    />
  );
}

export default function MallPage() {
  const { slug } = useParams<{ slug: string }>();
  const onLinkClick = useSpaLinks();
  const query = useQuery({
    queryKey: queryKeys.mall(slug ?? ''),
    queryFn: () => publicMalls.getMall(slug as string).then((res) => res.data),
    enabled: Boolean(slug),
    staleTime: 5 * MINUTE,
  });
  const mall = query.data ?? null;
  usePageTitle(query.isError ? 'Mall not found' : mall?.name);

  if (query.isPending) {
    return (
      <div role="status" aria-label="Loading mall" className="flex flex-col gap-stack-lg">
        <Skeleton className="h-40" />
        <Skeleton className="h-8 w-64" />
        <div className={grid}>{Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-56" />)}</div>
      </div>
    );
  }
  if (query.isError || !mall) {
    return (
      <EmptyState level="h1" icon={<BuildingIcon />} title="Mall not found" action={<Button asChild><Link to="/malls">Browse malls</Link></Button>}>
        It may have closed, or the link is wrong.
      </EmptyState>
    );
  }

  const listingCount = mall.substores.reduce((sum, s) => sum + s.listingCount, 0);
  const since = sinceLabel(mall.createdAt);

  return (
    <div className="flex flex-col gap-section">
      <header className="flex flex-col gap-stack-md">
        {mall.banner && <img src={mall.banner} alt="" className="h-40 w-full rounded-card object-cover md:h-64" />}
        <div className="flex flex-wrap items-center gap-stack-md">
          <Avatar size="xl">
            {mall.logo && <AvatarImage src={mall.logo} alt="" />}
            <AvatarFallback>{mall.name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h1 className="type-heading-2">{mall.name}</h1>
            <div className="flex"><Badge variant="secondary">Mall</Badge></div>
            <p className="type-body-sm text-fg-muted">
              {[
                formatLocation([mall.address, mall.city, mall.state], mall.country),
                `${mall.substores.length.toLocaleString('en-NG')} ${mall.substores.length === 1 ? 'store' : 'stores'}`,
                `${listingCount.toLocaleString('en-NG')} live ${listingCount === 1 ? 'listing' : 'listings'}`,
                since && `Opened ${since}`,
              ].filter(Boolean).join(' · ')}
            </p>
          </div>
          <div className="flex flex-wrap gap-stack-sm max-sm:w-full">
            {mall.whatsapp && (
              <Button asChild>
                <a href={waLink(mall.whatsapp, `Hi, I found ${mall.name} on WorldStore.`)} target="_blank" rel="noopener noreferrer"><CommentIcon />WhatsApp</a>
              </Button>
            )}
            {mall.website && (
              <Button asChild variant="secondary">
                <a href={mall.website} target="_blank" rel="noopener noreferrer"><GlobeIcon />Website</a>
              </Button>
            )}
          </div>
        </div>
        {mall.description && <p className="max-w-prose">{mall.description}</p>}
      </header>

      {mall.featuredListings.length > 0 && (
        <section aria-labelledby="mall-featured" className="flex flex-col gap-stack-md">
          <h2 id="mall-featured" className="type-section">Picked by {mall.name}</h2>
          <ul onClick={onLinkClick} className="grid grid-cols-2 items-start gap-stack-grid md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {mall.featuredListings.map((item) => <li key={item.id}><Featured item={item} /></li>)}
          </ul>
        </section>
      )}

      <section aria-labelledby="mall-stores" className="flex flex-col gap-stack-md">
        <h2 id="mall-stores" className="type-section">Stores in {mall.name}</h2>
        {mall.substores.length === 0 ? (
          <EmptyState icon={<BuildingIcon />} title="No stores are open here yet" action={<Button asChild variant="secondary"><Link to="/stores">Browse all stores</Link></Button>}>
            This mall has not opened its storefronts. Browse the rest of the marketplace in the meantime.
          </EmptyState>
        ) : (
          <ul className={grid}>
            {/* "Part of <this mall>" on every card is noise on the mall's own page. */}
            {mall.substores.map((s) => <li key={s.id} className="min-w-0"><StoreCard store={{ ...s, mall: null }} /></li>)}
          </ul>
        )}
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-stack-md">
        <p className="flex items-center gap-icon-gap type-body-sm text-fg-muted">
          <ShieldIcon aria-hidden className="size-icon-sm shrink-0" />
          WorldStore does not handle payment or delivery. Check items before paying.
        </p>
        <ReportTarget targetType="MALL" targetId={mall.id} targetName={mall.name} label="Report this mall" />
      </footer>
    </div>
  );
}
