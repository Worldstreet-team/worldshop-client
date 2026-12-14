import { api } from '@/shared/lib/api';
import type { ApiResponse } from '@/shared/types/common.types';

export type SenderRole = 'BUYER' | 'VENDOR';
export type ConversationStatus = 'OPEN' | 'ARCHIVED' | 'BLOCKED';

export type InboxSide = 'buying' | 'selling';

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderRole: SenderRole;
  body: string;
  readAt: string | null;
  createdAt: string;
}

export interface ConversationSummary {
  id: string;
  listingId: string | null;
  storeId: string;
  buyerId: string;
  status: ConversationStatus;
  lastMessageAt: string;
  buyerUnread: number;
  vendorUnread: number;
  vendorFirstReplyAt: string | null;
  unread: number;
  buyer?: { id: string; name: string } | null;
  lastMessage: ChatMessage | null;
  listing: {
    id: string;
    name: string;
    slug: string;
    images: Array<Record<string, unknown>>;
    basePrice: number | null;
    priceType: string;
  } | null;
  store: {
    id: string;
    name: string;
    slug: string;
    logo: string | null;
    verificationTier: string;
  };
}

export interface ConversationThread extends ConversationSummary {
  messages: ChatMessage[];
  myRole: SenderRole;
}

export interface UnreadSummary {
  buying: number;
  selling: number;
  total: number;
}

export const chatService = {
  list: (params: { side: InboxSide; status?: 'OPEN' | 'ARCHIVED'; page?: number; limit?: number }) =>
    api.get<{
      success: boolean;
      data: ConversationSummary[];
      meta: { unreadTotal: number };
      pagination: { page: number; limit: number; total: number; totalPages: number };
    }>('/conversations', params as Record<string, unknown>),

  get: (id: string, params?: { page?: number; limit?: number }) =>
    api.get<ApiResponse<ConversationThread>>(`/conversations/${id}`, params as Record<string, unknown>),

  start: (data: { listingId: string; message: string }) =>
    api.post<ApiResponse<ConversationThread>>('/conversations', data),

  send: (id: string, body: string) =>
    api.post<ApiResponse<ChatMessage>>(`/conversations/${id}/messages`, { body }),

  markRead: (id: string) => api.post<ApiResponse<{ markedRead: number }>>(`/conversations/${id}/read`),

  archive: (id: string) => api.post<ApiResponse<ConversationSummary>>(`/conversations/${id}/archive`),

  unread: () => api.get<ApiResponse<UnreadSummary>>('/conversations/unread'),
};

export default chatService;
