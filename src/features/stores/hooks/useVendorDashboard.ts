import { useQuery } from '@tanstack/react-query';
import { storeService } from '@/features/stores/api';
import { queryKeys } from '@/shared/lib/queryKeys';
import { MINUTE } from '@/app/providers/QueryProvider';

export function useVendorDashboard() {
  return useQuery({
    queryKey: queryKeys.vendorDashboard(),
    queryFn: () => storeService.getDashboard().then((res) => res.data),
    staleTime: MINUTE,
  });
}
