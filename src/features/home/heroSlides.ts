import { useQuery } from '@tanstack/react-query';
import { MINUTE } from '@/app/providers/QueryProvider';
import { api } from '@/shared/lib/api';
import { queryKeys } from '@/shared/lib/queryKeys';
import type { ApiResponse } from '@/shared/types/common.types';

export const HERO_IMAGE_FOCUS = ['center', 'top', 'bottom', 'left', 'right'] as const;
export type HeroImageFocus = (typeof HERO_IMAGE_FOCUS)[number];

export interface HeroSlide {
  id: string;
  title: string;
  eyebrow: string | null;
  body: string | null;
  actionLabel: string;
  actionHref: string;
  image: string;
  imageAlt: string;
  imageFocus: HeroImageFocus;
}

const POSITION: Record<HeroImageFocus, string | undefined> = {
  center: undefined,
  top: '50% 0%',
  bottom: '50% 100%',
  left: '0% 50%',
  right: '100% 50%',
};

export const focusPosition = (focus: HeroImageFocus) => POSITION[focus];

export function useHeroSlides() {
  return useQuery({
    queryKey: queryKeys.heroSlides(),
    queryFn: async () => {
      const res = await api.get<ApiResponse<HeroSlide[]>>('/hero-slides');
      return Array.isArray(res.data) ? res.data.filter((slide) => slide.image) : [];
    },
    staleTime: 5 * MINUTE,
    retry: false,
  });
}
