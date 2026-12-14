import { useQuery } from '@tanstack/react-query';
import { publicMalls } from '@/features/malls/api';
import { queryKeys } from '@/shared/lib/queryKeys';
import { MINUTE } from '@/app/providers/QueryProvider';

export function useHasMalls(): boolean {
  const query = useQuery({
    queryKey: queryKeys.malls({ limit: 1 }),
    queryFn: () => publicMalls.browse({ limit: 1 }),
    staleTime: 10 * MINUTE,
  });
  return (query.data?.pagination.total ?? 0) > 0;
}
