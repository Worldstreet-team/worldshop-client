import { api } from '@/shared/lib/api';
import type {
  User,
  Address,
  Wishlist,
  CreateAddressRequest,
  UpdateAddressRequest,
  AuthTokens,
  LoginRequest,
  RegisterRequest
} from '@/features/auth/types';
import type { ApiResponse } from '@/shared/types/common.types';

export const authService = {
  login: (data: LoginRequest) =>
    api.post<ApiResponse<{ user: User; tokens: AuthTokens }>>('/auth/login', data),

  register: (data: RegisterRequest) =>
    api.post<ApiResponse<{ user: User; tokens: AuthTokens }>>('/auth/register', data),

  logout: () =>
    api.post<ApiResponse<{ message: string }>>('/auth/logout'),

  refreshToken: (refreshToken: string) =>
    api.post<ApiResponse<AuthTokens>>('/auth/refresh', { refreshToken }),

  getProfile: () =>
    api.get<ApiResponse<User>>('/auth/me'),

  updateProfile: (data: Partial<Pick<User, 'firstName' | 'lastName' | 'phone'>>) =>
    api.patch<ApiResponse<User>>('/auth/me', data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post<ApiResponse<{ message: string }>>('/auth/change-password', data),

  requestPasswordReset: (email: string) =>
    api.post<ApiResponse<{ message: string }>>('/auth/forgot-password', { email }),

  resetPassword: (data: { token: string; password: string }) =>
    api.post<ApiResponse<{ message: string }>>('/auth/reset-password', data),

  setupPassword: (data: { token: string; password: string }) =>
    api.post<ApiResponse<{ message: string }>>('/auth/setup-password', data),

  adminLogin: (data: { email: string; password: string }) =>
    api.post<ApiResponse<{ user: User }>>('/auth/admin/login', data),

  adminMe: () => api.get<ApiResponse<{ user: User }>>('/auth/admin/me'),

  adminLogout: () => api.post<ApiResponse<null>>('/auth/admin/logout'),
};

export const addressService = {
  getAddresses: () =>
    api.get<ApiResponse<Address[]>>('/addresses'),

  getAddressById: (id: string) =>
    api.get<ApiResponse<Address>>(`/addresses/${id}`),

  createAddress: (data: CreateAddressRequest) =>
    api.post<ApiResponse<Address>>('/addresses', data),

  updateAddress: (id: string, data: UpdateAddressRequest) =>
    api.put<ApiResponse<Address>>(`/addresses/${id}`, data),

  deleteAddress: (id: string) =>
    api.delete<ApiResponse<{ message: string }>>(`/addresses/${id}`),

  setDefaultAddress: (id: string) =>
    api.patch<ApiResponse<Address>>(`/addresses/${id}/default`),
};

export const wishlistService = {
  getWishlist: () =>
    api.get<{ success: boolean; wishlist: Wishlist }>('/wishlist'),

  addToWishlist: (productId: string) =>
    api.post<{ success: boolean; wishlist: Wishlist }>('/wishlist/items', { productId }),

  removeFromWishlist: (productId: string) =>
    api.delete<{ success: boolean; wishlist: Wishlist }>(`/wishlist/items/${productId}`),

  isInWishlist: (productId: string) =>
    api.get<{ success: boolean; inWishlist: boolean }>(`/wishlist/check/${productId}`),
};
