import { api } from '@/shared/lib/api';
import type { ApiResponse } from '@/shared/types/common.types';

export interface MarketplaceReview {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  userName: string;
  userId: string;
  isVerified: boolean;
  vendorReply: string | null;
  vendorRepliedAt: string | null;
  status: 'PUBLISHED' | 'FLAGGED' | 'REMOVED';
  createdAt: string;
  updatedAt: string;
  product?: { id: string; name: string; slug: string };
  helpfulCount?: number;
  photos?: string[];
}

export interface ReviewSummary {
  averageRating: number;
  reviewCount: number;
  distribution: Record<'1' | '2' | '3' | '4' | '5', number>;
  verifiedCount?: number;
  responseRate?: number | null;
  avgResponseMins?: number | null;
}

export interface ReviewEligibility {
  canReview: boolean;
  wouldBeVerified: boolean;
  reason?: string;
  conversationId?: string;
}

type ReviewListResponse = {
  success: boolean;
  data: MarketplaceReview[];
  meta: ReviewSummary;
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

export const marketplaceReviewService = {
  forListing: (listingId: string, params?: { page?: number; limit?: number; verifiedOnly?: boolean }) =>
    api.get<ReviewListResponse>(`/listings/${listingId}/reviews`, params as Record<string, unknown>),

  forStore: (slug: string, params?: { page?: number; limit?: number; verifiedOnly?: boolean }) =>
    api.get<ReviewListResponse>(`/stores/${slug}/reviews`, params as Record<string, unknown>),

  mineAsVendor: (params?: { page?: number; limit?: number; unrepliedOnly?: boolean }) =>
    api.get<ReviewListResponse>('/stores/me/reviews', params as Record<string, unknown>),

  removeReply: (reviewId: string) =>
    api.delete<ApiResponse<MarketplaceReview>>(`/reviews/${reviewId}/reply`),

  eligibility: (listingId: string) =>
    api.get<ApiResponse<ReviewEligibility>>(`/listings/${listingId}/reviews/eligibility`),

  mine: (listingId: string) =>
    api.get<ApiResponse<MarketplaceReview | null>>(`/listings/${listingId}/reviews/mine`),

  create: (listingId: string, data: { rating: number; title?: string; comment: string }) =>
    api.post<ApiResponse<MarketplaceReview>>(`/listings/${listingId}/reviews`, data),

  update: (reviewId: string, data: { rating?: number; title?: string | null; comment?: string }) =>
    api.patch<ApiResponse<MarketplaceReview>>(`/reviews/${reviewId}`, data),

  remove: (reviewId: string) => api.delete<ApiResponse<null>>(`/reviews/${reviewId}`),

  reply: (reviewId: string, reply: string) =>
    api.post<ApiResponse<MarketplaceReview>>(`/reviews/${reviewId}/reply`, { reply }),
};

export default marketplaceReviewService;
