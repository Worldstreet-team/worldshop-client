import { api } from '@/shared/lib/api';
import type { UserProfile, UpdateProfileRequest } from '@/features/auth/types';
import type { ApiResponse } from '@/shared/types/common.types';

export const profileService = {
    getProfile: () =>
        api.get<ApiResponse<UserProfile>>('/profile'),

    updateProfile: (data: UpdateProfileRequest) =>
        api.patch<ApiResponse<UserProfile>>('/profile', data),
};
