import axios, { type AxiosInstance } from 'axios';
import type { User, AuthTokens } from '@/features/auth/types';
import type { ApiResponse } from '@/shared/types/common.types';

const AUTH_SERVICE_URL = import.meta.env.VITE_AUTH_SERVICE_URL || 'https://api.worldstreetgold.com';

const authClient: AxiosInstance = axios.create({
    baseURL: AUTH_SERVICE_URL,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

export const externalAuthService = {
    verifyToken: async (explicitToken?: string): Promise<ApiResponse<{ user: User }>> => {
        const headers: Record<string, string> = {};
        if (explicitToken) {
            headers['Authorization'] = `Bearer ${explicitToken}`;
        }

        const response = await authClient.get<ApiResponse<{ user: User }>>('/api/auth/verify', {
            headers,
        });

        return response.data;
    },

    refreshToken: async (explicitRefreshToken?: string): Promise<ApiResponse<{ tokens: AuthTokens }>> => {
        const requestBody = explicitRefreshToken ? { refreshToken: explicitRefreshToken } : undefined;

        const response = await authClient.post<ApiResponse<{ tokens: AuthTokens }>>(
            '/api/auth/refresh-token',
            requestBody
        );

        return response.data;
    },

    logout: async (explicitRefreshToken?: string): Promise<ApiResponse<{ message: string }>> => {
        const requestBody = explicitRefreshToken ? { refreshToken: explicitRefreshToken } : undefined;

        const response = await authClient.post<ApiResponse<{ message: string }>>(
            '/api/auth/logout',
            requestBody
        );

        return response.data;
    },

    logoutAll: async (explicitAccessToken?: string): Promise<ApiResponse<{ message: string }>> => {
        const headers: Record<string, string> = {};
        if (explicitAccessToken) {
            headers['Authorization'] = `Bearer ${explicitAccessToken}`;
        }

        const response = await authClient.post<ApiResponse<{ message: string }>>(
            '/api/auth/logout-all',
            undefined,
            { headers }
        );

        return response.data;
    },

    redirectToLogin: (returnUrl?: string) => {
        const loginUrl = import.meta.env.VITE_LOGIN_URL || 'https://worldstreetgold.com/login';
        const url = returnUrl ? `${loginUrl}?redirect=${encodeURIComponent(returnUrl)}` : loginUrl;
        window.location.href = url;
    },

    redirectToRegister: (returnUrl?: string) => {
        const registerUrl = import.meta.env.VITE_REGISTER_URL || 'https://worldstreetgold.com/register';
        const url = returnUrl ? `${registerUrl}?redirect=${encodeURIComponent(returnUrl)}` : registerUrl;
        window.location.href = url;
    },
};
