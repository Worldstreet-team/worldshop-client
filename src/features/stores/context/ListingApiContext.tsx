import { createContext, useContext, useMemo } from 'react';
import {
  createListingApi,
  listingService,
  storeService,
  type ListingApi,
} from '@/features/stores/api';
import { mallService } from '@/features/malls/api';

export interface ListingApiContextValue {
  api: ListingApi;
  productsBasePath: string;
  dashboardPath: string;
  parent?: { to: string; label: string };
  getVisibility: () => Promise<boolean>;
}

const defaultValue: ListingApiContextValue = {
  api: listingService,
  productsBasePath: '/vendor/listings',
  dashboardPath: '/vendor',
  getVisibility: () => storeService.getMyStore().then((res) => res.data.isPubliclyVisible),
};

const ListingApiContext = createContext<ListingApiContextValue>(defaultValue);

// eslint-disable-next-line react-refresh/only-export-components
export function useListingApi(): ListingApiContextValue {
  return useContext(ListingApiContext);
}

export function SubstoreListingApiProvider({
  substoreId,
  children,
}: {
  substoreId: string;
  children: React.ReactNode;
}) {
  const value = useMemo<ListingApiContextValue>(
    () => ({
      api: createListingApi(`/malls/me/substores/${substoreId}/listings`),
      productsBasePath: `/mall/stores/${substoreId}/products`,
      dashboardPath: '/mall',
      parent: { to: '/mall/stores', label: 'Stores' },
      getVisibility: () => mallService.getMyMall().then((res) => res.data.isPubliclyVisible),
    }),
    [substoreId],
  );
  return <ListingApiContext.Provider value={value}>{children}</ListingApiContext.Provider>;
}
