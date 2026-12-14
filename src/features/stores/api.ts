import apiClient, { api } from '@/shared/lib/api';
import type { ApiResponse } from '@/shared/types/common.types';

export type StoreStatus = 'DRAFT' | 'ACTIVE' | 'GRACE' | 'EXPIRED' | 'SUSPENDED' | 'BANNED';
export type SubscriptionStatus =
  | 'PENDING_PAYMENT'
  | 'ACTIVE'
  | 'GRACE'
  | 'LAPSED'
  | 'CANCELLED';

export interface DashboardAlert {
  type:
    | 'ACTIVATE' | 'RENEWAL_DUE' | 'PAYMENT_FAILED' | 'EXPIRED' | 'CANCELLED'
    | 'UNREAD' | 'DRAFTS' | 'UNREPLIED_REVIEWS' | 'SUSPENDED';
  severity: 'info' | 'warning' | 'critical';
  message: string;
}

export interface VendorDashboard {
  store: {
    id: string;
    name: string;
    slug: string;
    logo: string | null;
    status: StoreStatus;
    verificationTier: string;
    publiclyVisible: boolean;
    country: string;
    state: string;
    city: string | null;
  };
  subscription: {
    status: SubscriptionStatus;
    autoRenew: boolean;
    currentPeriodStart: string | null;
    currentPeriodEnd: string | null;
    graceEndsAt: string | null;
    daysRemaining: number | null;
    plan: {
      code: string;
      name: string;
      amountMinor: number;
      currency: string;
      intervalMonths: number | null;
      intervalDays: number;
      listingLimit: number | null;
    };
    creditMinor: number;
    lastCharge: {
      status: string;
      amountMinor: number;
      currency: string;
      creditMinor: number;
      walletMinor: number;
      chargedAt: string | null;
      failureCode: string | null;
      periodEnd: string;
    } | null;
  } | null;
  wallet: {
    currency: string;
    availableMinor: number;
    lockedMinor: number;
    dueMinor: number;
    sufficient: boolean;
  } | null;
  listings: {
    published: number;
    draft: number;
    hidden: number;
    removed: number;
    total: number;
    limit: number | null;
  };
  inbox: { unread: number; openThreads: number };
  engagement: {
    since: string;
    inquiriesThisPeriod: number;
    inquiriesAllTime: number;
    views: number;
    responseRate: number | null;
    avgResponseMins: number | null;
  };
  reputation: { avgRating: number; reviewCount: number; unrepliedReviews: number };
  alerts: DashboardAlert[];
}

export interface MyStore {
  id: string;
  name: string;
  slug: string;
  status: StoreStatus;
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
}

export interface UpdateStorePayload {
  name?: string;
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
  regenerateSlug?: boolean;
}

export interface ChargeResult {
  periodEnd: string;
  alreadyPaid: boolean;
}

export interface CreateStoreRequest {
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

export interface SubscriptionPlan {
  id: string;
  code: string;
  name: string;
  amountMinor: number;
  currency: string;
  intervalMonths: number | null;
  intervalDays: number;
  listingLimit: number | null;
  perks: string[];
}

export type ListingStatus = 'DRAFT' | 'PUBLISHED' | 'HIDDEN' | 'REMOVED';
export type PriceType = 'FIXED' | 'RANGE' | 'ON_REQUEST';

export interface CustomField {
  label: string;
  value: string;
}

export interface ListingVariant {
  id?: string;
  name: string;
  attributes: Record<string, string>;
  price?: number;
  isAvailable?: boolean;
  images?: Array<Record<string, unknown>>;
}

export interface Listing {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDesc: string | null;
  categoryId: string | null;
  category?: { id: string; name: string; slug: string } | null;
  priceType: PriceType;
  basePrice: number | null;
  maxPrice: number | null;
  isNegotiable: boolean;
  condition: string | null;
  brand: string | null;
  material: string | null;
  tags: string[];
  images: Array<Record<string, unknown>>;
  attributes: Record<string, string> | null;
  customFields: CustomField[];
  variants: ListingVariant[];
  status: ListingStatus;
  publishedAt: string | null;
  country: string;
  state: string | null;
  city: string | null;
  viewCount: number;
  inquiryCount: number;
  avgRating?: number | null;
  reviewCount?: number | null;
  isFeatured?: boolean;
  compareAtPrice?: number | null;
  dealEndsAt?: string | null;
  stockLeft?: number | null;
  delivery?: ListingDelivery | null;
  updatedAt: string;
  compliance?: ListingCompliance;
}

export interface ListingDelivery {
  label: string;
  note: string;
  summary: string;
  zones: Array<{ label: string; value: string }>;
}

export interface ListingCompliance {
  compliant: boolean;
  problems: string[];
}

export interface ListingFilters {
  page?: number;
  limit?: number;
  status?: ListingStatus;
  categoryId?: string;
  search?: string;
}

export interface ListingPayload {
  name: string;
  description: string;
  shortDesc?: string;
  categoryId: string;
  priceType: PriceType;
  basePrice?: number;
  maxPrice?: number;
  isNegotiable: boolean;
  compareAtPrice?: number | null;
  dealEndsAt?: string | null;
  condition?: string;
  brand?: string;
  material?: string;
  tags?: string[];
  images?: Array<Record<string, unknown>>;
  attributes?: Record<string, string>;
  customFields?: CustomField[];
  variants?: ListingVariant[];
  country?: string;
  state?: string;
  city?: string;
}

export interface CategoryFormSpec {
  categoryId: string;
  attributes: Array<{
    name: string;
    type: 'SELECT' | 'TEXT' | 'NUMBER';
    options: string[];
    isRequired: boolean;
    appliesTo: 'PRODUCT' | 'VARIANT';
    isFilterable: boolean;
    sortOrder: number;
  }>;
  customFieldsAllowed: boolean;
}

export interface PublishResult {
  listing: { id: string; status: ListingStatus; publishedAt: string | null };
  publiclyVisible: boolean;
}

export interface UploadedImage {
  key: string;
  url?: string;
  cloudflareId?: string;
}

export function createListingApi(base: string) {
  return {
    list: (filters?: ListingFilters) =>
      api.get<{ success: boolean; data: Listing[]; pagination: { page: number; limit: number; total: number; totalPages: number } }>(
        base,
        filters as Record<string, unknown>,
      ),

    get: (id: string) => api.get<ApiResponse<Listing>>(`${base}/${id}`),

    create: (data: ListingPayload) => api.post<ApiResponse<Listing>>(base, data),

    update: (id: string, data: Partial<ListingPayload>) =>
      api.patch<ApiResponse<Listing>>(`${base}/${id}`, data),

    remove: (id: string) => api.delete<ApiResponse<null>>(`${base}/${id}`),

    publish: (id: string) => api.post<ApiResponse<PublishResult>>(`${base}/${id}/publish`),

    unpublish: (id: string) =>
      api.post<ApiResponse<{ id: string; status: ListingStatus }>>(`${base}/${id}/unpublish`),

    getFormSpec: (categoryId: string) =>
      api.get<ApiResponse<CategoryFormSpec>>(`${base}/form-spec`, { categoryId }),

    uploadImages: (files: File[]) => {
      const form = new FormData();
      files.forEach((f) => form.append('images', f));
      return apiClient
        .post<ApiResponse<UploadedImage[]>>(`${base}/upload/images`, form)
        .then((res) => res.data);
    },
  };
}

export type ListingApi = ReturnType<typeof createListingApi>;

export const listingService = createListingApi('/stores/me/listings');

export const storeService = {
  getPlans: () => api.get<ApiResponse<SubscriptionPlan[]>>('/stores/plans'),

  createStore: (data: CreateStoreRequest) =>
    api.post<ApiResponse<MyStore>>('/stores', data),

  getDashboard: () => api.get<ApiResponse<VendorDashboard>>('/stores/me/dashboard'),

  getMyStore: () => api.get<ApiResponse<MyStore>>('/stores/me'),

  updateStore: (data: UpdateStorePayload) => api.patch<ApiResponse<MyStore>>('/stores/me', data),

  uploadBranding: (file: File) => {
    const form = new FormData();
    form.append('images', file);
    return apiClient
      .post<ApiResponse<UploadedImage[]>>('/stores/me/listings/upload/images?folder=stores', form)
      .then((res) => res.data);
  },

  chargeSubscription: () =>
    api.post<ApiResponse<ChargeResult>>('/stores/me/subscription/charge'),

  cancelSubscription: () => api.post<ApiResponse<unknown>>('/stores/me/subscription/cancel'),

  resumeSubscription: () => api.post<ApiResponse<unknown>>('/stores/me/subscription/resume'),
};

export default storeService;

export type StoreBadge = 'TOP_RATED' | 'FAST_SHIPPER';

export interface PublicStore {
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
  status: StoreStatus;
  verificationTier: string;
  avgRating: number;
  reviewCount: number;
  listingCount: number;
  responseRate: number | null;
  avgResponseMins: number | null;
  kind?: 'PERSONAL' | 'MALL_SUBSTORE';
  mallId?: string | null;
  mall?: { name: string; slug: string; status: string } | null;
  badges?: StoreBadge[];
  itemsSold?: number | null;
  lastActiveAt?: string | null;
  createdAt: string;
}

export interface PublicListing extends Omit<Listing, 'category'> {
  category: { id: string; name: string; slug: string; parentId: string | null } | null;
  store: PublicStore;
}

export const publicMarketplace = {
  browse: (params: Record<string, unknown>) =>
    api.get<{
      success: boolean;
      data: Array<Listing & { store: PublicStore }>;
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>('/listings', params),

  getListing: (idOrSlug: string) => api.get<ApiResponse<PublicListing>>(`/listings/${idOrSlug}`),

  browseStores: (params?: Record<string, unknown>) =>
    api.get<{
      success: boolean;
      data: PublicStore[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>('/stores', params),

  getStore: (slug: string) => api.get<ApiResponse<PublicStore>>(`/stores/${slug}`),

  getStoreListings: (slug: string, params?: Record<string, unknown>) =>
    api.get<{
      success: boolean;
      data: Listing[];
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>(`/stores/${slug}/listings`, params),
};
