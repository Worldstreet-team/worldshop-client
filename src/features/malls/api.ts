import apiClient, { api } from '@/shared/lib/api';
import type { ApiResponse } from '@/shared/types/common.types';
import type {
  Listing,
  PublicStore,
  SubscriptionPlan,
  SubscriptionStatus,
  ChargeResult,
  UpdateStorePayload,
  UploadedImage,
} from '@/features/stores/api';

export type MallStatus = 'DRAFT' | 'ACTIVE' | 'GRACE' | 'EXPIRED' | 'SUSPENDED' | 'BANNED';

export interface MyMall {
  id: string;
  name: string;
  slug: string;
  status: MallStatus;
  isPubliclyVisible: boolean;
  description?: string | null;
  logo?: string | null;
  banner?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  country?: string;
  state?: string;
  city?: string | null;
  address?: string | null;
  featuredListingIds?: string[];
  substoreCount?: number;
  subscription?: {
    status: SubscriptionStatus;
    autoRenew: boolean;
    currentPeriodStart: string | null;
    currentPeriodEnd: string | null;
    graceEndsAt: string | null;
    plan: SubscriptionPlan & { substoreLimit: number | null };
  } | null;
  wallet?: { currency: string; availableMinor: number; lockedMinor: number } | null;
}

export interface CreateMallRequest {
  name: string;
  description?: string;
  country: string;
  state: string;
  city?: string;
  address?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  planCode?: string;
}

export interface Substore {
  id: string;
  name: string;
  slug: string;
  status: string;
  mallId: string | null;
  description?: string | null;
  logo?: string | null;
  banner?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  country?: string;
  state?: string;
  city?: string | null;
  address?: string | null;
  listingCount?: number;
}

export interface CreateSubstoreRequest {
  name: string;
  description?: string;
  country?: string;
  state?: string;
  city?: string;
  address?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
}

export interface PublicMall {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  banner: string | null;
  phone: string | null;
  whatsapp: string | null;
  website: string | null;
  country: string;
  state: string;
  city: string | null;
  address: string | null;
  status: MallStatus;
  substoreCount: number;
  createdAt: string;
}

export interface PublicMallPage extends PublicMall {
  substores: PublicStore[];
  featuredListings: Array<Listing & { store: { id: string; name: string; slug: string } }>;
}

export const mallService = {
  getPlans: () => api.get<ApiResponse<Array<SubscriptionPlan & { substoreLimit: number | null }>>>('/malls/plans'),

  createMall: (data: CreateMallRequest) => api.post<ApiResponse<MyMall>>('/malls', data),

  getMyMall: () => api.get<ApiResponse<MyMall>>('/malls/me'),

  updateMall: (data: UpdateStorePayload) => api.patch<ApiResponse<MyMall>>('/malls/me', data),

  getSubscription: () => api.get<ApiResponse<unknown>>('/malls/me/subscription'),

  chargeSubscription: () => api.post<ApiResponse<ChargeResult>>('/malls/me/subscription/charge'),

  cancelSubscription: () => api.post<ApiResponse<unknown>>('/malls/me/subscription/cancel'),

  resumeSubscription: () => api.post<ApiResponse<unknown>>('/malls/me/subscription/resume'),

  uploadBranding: (file: File) => {
    const form = new FormData();
    form.append('images', file);
    return apiClient
      .post<ApiResponse<UploadedImage[]>>('/malls/me/upload/images?folder=malls', form)
      .then((res) => res.data);
  },

  setFeatured: (listingIds: string[]) =>
    api.put<ApiResponse<{ featuredListingIds: string[] }>>('/malls/me/featured', { listingIds }),

  listSubstores: () => api.get<ApiResponse<Substore[]>>('/malls/me/substores'),

  createSubstore: (data: CreateSubstoreRequest) =>
    api.post<ApiResponse<Substore>>('/malls/me/substores', data),

  getSubstore: (id: string) => api.get<ApiResponse<Substore>>(`/malls/me/substores/${id}`),

  updateSubstore: (id: string, data: UpdateStorePayload) =>
    api.patch<ApiResponse<Substore>>(`/malls/me/substores/${id}`, data),

  archiveSubstore: (id: string) =>
    api.delete<ApiResponse<{ deleted: boolean }>>(`/malls/me/substores/${id}`),

  restoreSubstore: (id: string) =>
    api.post<ApiResponse<Substore>>(`/malls/me/substores/${id}/restore`),

  listMallListings: (params?: { status?: string }) =>
    api.get<ApiResponse<Array<Listing & { store: { id: string; name: string; slug: string } }>>>(
      '/malls/me/listings',
      params,
    ),
};

export default mallService;

export const publicMalls = {
  browse: (params?: Record<string, unknown>) =>
    api.get<{
      success: boolean;
      data: PublicMall[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>('/malls', params),

  getMall: (slug: string) => api.get<ApiResponse<PublicMallPage>>(`/malls/${slug}`),
};
