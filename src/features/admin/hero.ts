import apiClient, { api } from '@/shared/lib/api';
import { adminService } from '@/features/admin/api';
import type { HeroImageFocus, HeroSlide } from '@/features/home/heroSlides';
import type { ApiResponse } from '@/shared/types/common.types';

export interface AdminHeroSlide extends Omit<HeroSlide, 'image'> {
  image: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HeroSlideInput {
  title: string;
  eyebrow: string | null;
  body: string | null;
  actionLabel: string;
  actionHref: string;
  image: string;
  imageAlt: string;
  imageFocus: HeroImageFocus;
  isActive: boolean;
}

export const DEFAULT_MAX_SLIDES = 10;

export const adminHeroService = {
  list: async (): Promise<{ slides: AdminHeroSlide[]; max: number }> => {
    const res = await api.get<ApiResponse<AdminHeroSlide[]> & { meta?: { max?: number } }>('/admin/hero-slides');
    return { slides: res.data, max: res.meta?.max ?? DEFAULT_MAX_SLIDES };
  },

  create: async (input: HeroSlideInput): Promise<AdminHeroSlide> => {
    const res = await api.post<ApiResponse<AdminHeroSlide>>('/admin/hero-slides', input);
    return res.data;
  },

  update: async (id: string, input: Partial<HeroSlideInput>): Promise<AdminHeroSlide> => {
    const res = await api.patch<ApiResponse<AdminHeroSlide>>(`/admin/hero-slides/${id}`, input);
    return res.data;
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/admin/hero-slides/${id}`);
  },

  reorder: async (orderedIds: string[]): Promise<AdminHeroSlide[]> => {
    const res = await api.put<ApiResponse<AdminHeroSlide[]>>('/admin/hero-slides/order', { orderedIds });
    return res.data;
  },

  uploadPicture: async (file: File): Promise<{ url: string; key: string }> => {
    const [uploaded] = await adminService.uploadImages([file], 'hero');
    if (!uploaded) throw new Error('The picture was not uploaded.');
    return { url: uploaded.signedUrl, key: uploaded.key };
  },

  discardPicture: (key: string): void => {
    adminService.deleteUploadedImages([key]).catch(() => {});
  },
};
