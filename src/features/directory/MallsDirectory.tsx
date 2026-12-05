import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { BuildingIcon } from '@worldstreet/icons';
import { Link } from 'react-router-dom';
import { MINUTE } from '@/app/providers/QueryProvider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { publicMalls } from '@/features/malls/api';
import MallCallout from '@/features/malls/components/MallCallout';
import { sinceLabel } from '@/features/stores/model';
import { useDirectoryFilters } from '@/shared/hooks/useDirectoryFilters';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { queryKeys } from '@/shared/lib/queryKeys';
import { formatLocation } from '@/shared/utils/locations';
import { DirectoryPage } from './DirectoryPage';
import { PlaceCard } from './PlaceCard';

export default function MallsDirectory() {
  const filters = useDirectoryFilters();
  usePageTitle(filters.place ? `Malls in ${filters.place}` : 'Malls');

  const query = useQuery({
    queryKey: queryKeys.malls(filters.query),
    queryFn: () => publicMalls.browse(filters.query),
    placeholderData: keepPreviousData,
    staleTime: 5 * MINUTE,
  });

  return (
    <DirectoryPage
      title="Malls"
      noun={['mall', 'malls']}
      filters={filters}
      items={query.data?.data ?? []}
      total={query.data?.pagination.total ?? 0}
      totalPages={query.data?.pagination.totalPages ?? 1}
      loading={query.isPending}
      failed={query.isError}
      renderItem={(mall) => (
        <PlaceCard
          to={`/malls/${mall.slug}`}
          name={mall.name}
          logo={mall.logo}
          banner={mall.banner}
          badge={<Badge variant="secondary">Mall</Badge>}
          lines={[
            formatLocation([mall.city, mall.state], mall.country),
            [`${mall.substoreCount.toLocaleString('en-NG')} ${mall.substoreCount === 1 ? 'store' : 'stores'}`, sinceLabel(mall.createdAt) && `Opened ${sinceLabel(mall.createdAt)}`].filter(Boolean).join(' · '),
          ]}
          description={mall.description}
        />
      )}
      empty={{
        icon: <BuildingIcon />,
        title: 'No malls yet',
        copy: 'Be the first: a mall gives your storefronts a shared home here.',
        action: <Button asChild><Link to="/mall/register">Create your mall</Link></Button>,
      }}
      onRetry={() => query.refetch()}
    >
      <MallCallout />
    </DirectoryPage>
  );
}
