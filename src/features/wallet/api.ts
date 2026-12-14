import { api } from '@/shared/lib/api';
import type { ApiResponse } from '@/shared/types/common.types';

export interface Wallet {
  currency: string;
  availableMinor: number;
  lockedMinor: number;
}

export const walletService = {
  get: () => api.get<ApiResponse<Wallet>>('/wallet'),
};
