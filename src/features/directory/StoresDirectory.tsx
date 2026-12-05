import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { ShopIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { MINUTE } from '@/app/providers/QueryProvider';
import { Button } from '@/components/ui/button';
import { publicMarketplace, type PublicStore } from '@/features/stores/api';
import { useDirectoryFilters } from '@/shared/hooks/useDirectoryFilters';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { queryKeys } from '@/shared/lib/queryKeys';
import { DirectoryPage } from './DirectoryPage';
import { StoreCard } from './StoreCard';

const NO_STORES: PublicStore[] = [];

export default function StoresDirectory() {
  const filters = useDirectoryFilters();
  usePageTitle(filters.place ? `Stores in ${filters.place}` : 'Stores');

  const query = useQuery({
    queryKey: queryKeys.stores(filters.query),
    queryFn: () => publicMarketplace.browseStores(filters.query),
    placeholderData: keepPreviousData,
    staleTime: 5 * MINUTE,
  });

  // A store with nothing listed is a dead end for a buyer, so the directory
  // skips it. The API has no filter for this, so it happens per page here, and
  // the total is reduced by what this page dropped: exact while the directory
  // fits on one page, close beyond that.
  const rows = query.data?.data ?? NO_STORES;
  const stores = rows.filter((s) => s.listingCount > 0);
  const total = Math.max(0, (query.data?.pagination.total ?? 0) - (rows.length - stores.length));

  return (
    <DirectoryPage
      title="Stores"
      noun={['store', 'stores']}
      filters={filters}
      items={stores}
      total={total}
      totalPages={query.data?.pagination.totalPages ?? 1}
      loading={query.isPending}
      failed={query.isError}
      renderItem={(s) => <StoreCard store={s} />}
      empty={{
        icon: <ShopIcon />,
        title: 'No stores yet',
        copy: 'Be the first: open a store and start listing today.',
        action: <Button asChild><Link to="/vendor/register">Open a store</Link></Button>,
      }}
      onRetry={() => query.refetch()}
    />
  );
}
