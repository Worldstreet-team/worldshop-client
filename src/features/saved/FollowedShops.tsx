import { useQuery } from '@tanstack/react-query';
import { ShopIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/app/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/features/marketplace/EmptyState';
import { FollowButton } from '@/features/stores/components/FollowButton';
import { useFollowedIds } from '@/features/stores/followedStores';
import { repos } from '@ws/lib/data';

export function FollowedShops() {
  const ids = useFollowedIds();
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['followed-shops', ids],
    queryFn: async () => (await Promise.all(ids.map((id) => repos.sellers.get(id)))).filter((s) => !!s),
    enabled: ids.length > 0,
  });

  if (ids.length > 0 && isPending) return <Skeleton className="h-16 w-full" />;
  if (isError) {
    return (
      <EmptyState icon={<ShopIcon />} title="We couldn't load your shops" action={<Button type="button" onClick={() => refetch()}>Try again</Button>}>
        Check your connection and try again.
      </EmptyState>
    );
  }
  if (!data?.length) {
    return (
      <EmptyState icon={<ShopIcon />} title="No shops followed yet" action={<Button asChild><Link to="/stores">Browse shops</Link></Button>}>
        Follow a shop from its page to find it here.
      </EmptyState>
    );
  }
  return (
    <ul aria-label="Shops you follow" className="flex max-w-3xl flex-col gap-stack-md">
      {data.map((shop) => (
        <li key={shop.id} className="flex items-center gap-stack-sm">
          <Avatar>
            {shop.logo && <AvatarImage src={shop.logo} alt="" />}
            <AvatarFallback>{shop.shop_name.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
          <Link to={`/seller/${shop.handle}`} className="min-w-0 flex-1 truncate hover:underline">{shop.shop_name}</Link>
          <FollowButton storeId={shop.id} storeName={shop.shop_name} />
        </li>
      ))}
    </ul>
  );
}
