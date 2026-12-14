import { useMemo } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { rules } from '@ws/config/marketplace-rules';
import { useHidden } from '@ws/features/hidden/store';
import { useAnchor } from '@ws/features/location/useAnchor';
import { useRecentlyViewed } from '@ws/features/recent/store';
import { HOME_COUNTRY, type Anchor } from '@ws/lib/areas';
import { repos } from '@ws/lib/data';
import type { ListingWithSeller } from '@ws/lib/data/types';
import { FEED_IDS, arrangeFeeds, availableListings, categoryTiles, featuredSellers, homeFeed, recentlyViewed, type FeedId, type Hidden } from '@ws/lib/home';

const STALE = 60_000;

const { carouselMax, gridPage, gridMax } = rules.home;

export const FEED_SIZES: Record<FeedId, { visible: number; max: number }> = {
  featured: { visible: 5, max: carouselMax },
  recent: { visible: gridPage, max: gridMax },
  near: { visible: 4, max: carouselMax },
  trending: { visible: 7, max: 7 },
  offers: { visible: 4, max: carouselMax },
  topRated: { visible: gridPage, max: gridMax },
  international: { visible: 4, max: carouselMax },
  services: { visible: 3, max: 6 },
};

export type FeedState = {
  status: 'pending' | 'error' | 'success';
  listings: ListingWithSeller[];
  retry: () => void;
};

export type HomeScope = {
  anchor: Anchor;
  inferred: boolean;
  country: string;
  hidden: Hidden;
  hiddenKey: string;
};

export function useHomeScope(): HomeScope {
  const { anchor, inferred } = useAnchor();
  const lists = useHidden();
  return useMemo(
    () => ({
      anchor,
      inferred,
      country: HOME_COUNTRY,
      hidden: { listings: new Set(lists.listings), sellers: new Set(lists.sellers) },
      hiddenKey: [...lists.listings, '|', ...lists.sellers].join(','),
    }),
    [anchor, inferred, lists],
  );
}

export function useHomeFeeds(scope: HomeScope): Record<FeedId, FeedState> {
  return useQueries({
    queries: FEED_IDS.map((id) => ({
      queryKey: ['home-feed', id, scope.anchor.id, scope.country, scope.hiddenKey],
      queryFn: async () => homeFeed(id, await repos.listings.list(), { anchor: scope.anchor, country: scope.country, hidden: scope.hidden, now: Date.now() }),
      staleTime: STALE,
    })),
    combine: (results) => {
      const pools: Partial<Record<FeedId, ListingWithSeller[]>> = {};
      results.forEach((result, i) => {
        if (result.data) pools[FEED_IDS[i]] = result.data;
      });
      const arranged = arrangeFeeds(FEED_IDS, pools, FEED_SIZES);
      return Object.fromEntries(
        FEED_IDS.map((id, i) => [id, { status: results[i].status, listings: arranged[id] ?? [], retry: () => void results[i].refetch() }]),
      ) as Record<FeedId, FeedState>;
    },
  });
}

export function useHomeCategories(scope: HomeScope) {
  return useQuery({
    queryKey: ['home-categories', scope.hiddenKey],
    queryFn: async () => categoryTiles(await repos.categories.list(), await repos.listings.list(), scope.hidden),
    staleTime: STALE,
  });
}

export function useFeaturedSellers(scope: HomeScope) {
  return useQuery({
    queryKey: ['home-sellers', scope.hiddenKey],
    queryFn: async () => featuredSellers(await repos.sellers.list(), await repos.listings.list(), scope.hidden),
    staleTime: STALE,
  });
}

export function useRecentlyViewedListings(scope: HomeScope) {
  const ids = useRecentlyViewed();
  return useQuery({
    queryKey: ['home-recently-viewed', ids, scope.hiddenKey],
    queryFn: async () => recentlyViewed(await repos.listings.list(), ids, scope.hidden),
    enabled: ids.length > 0,
    staleTime: STALE,
  });
}

export function useHomeCatalogue(scope: HomeScope) {
  return useQuery({
    queryKey: ['home-catalogue', scope.hiddenKey],
    queryFn: async () => availableListings(await repos.listings.list(), scope.hidden),
    staleTime: STALE,
  });
}
