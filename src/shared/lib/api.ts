import axios, { type AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

let clerkGetToken: (() => Promise<string | null>) | null = null;

export function setClerkTokenGetter(getter: () => Promise<string | null>) {
  clerkGetToken = getter;
}

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (clerkGetToken) {
      try {
        const token = await clerkGetToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch {
        // Token fetch failed — proceed without auth header
      }
    }

    const sessionId = localStorage.getItem('sessionId');
    if (sessionId) {
      config.headers['X-Session-ID'] = sessionId;
    }

    if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
      config.headers.delete('Content-Type');
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error: AxiosError) => {
    const isAdminAuthRoute = (error.config?.url ?? '').startsWith('/auth/');

    type RetriableConfig = typeof error.config & { _retried?: boolean };
    if (!isAdminAuthRoute && error.response?.status === 401 && error.config && !(error.config as RetriableConfig)._retried) {
      (error.config as RetriableConfig)._retried = true;
      if (clerkGetToken) {
        try {
          const freshToken = await clerkGetToken();
          if (freshToken) {
            error.config.headers.Authorization = `Bearer ${freshToken}`;
            return apiClient.request(error.config);
          }
        } catch {
          // Token refresh failed — fall through to rejection
        }
      }
      return Promise.reject(new Error('Session expired. Please log in again.'));
    }

    const errorMessage =
      (error.response?.data as { message?: string })?.message ||
      error.message ||
      'An unexpected error occurred';

    return Promise.reject({
      message: errorMessage,
      statusCode: error.response?.status,
      errors: (error.response?.data as { errors?: Record<string, string[]> })?.errors,
      passwordSetupRequired:
        (error.response?.data as { passwordSetupRequired?: boolean })?.passwordSetupRequired,
    });
  }
);

export default apiClient;

export type NormalizedApiError = {
  message: string;
  statusCode?: number;
  errors?: Record<string, string>;
  passwordSetupRequired?: boolean;
};

export function toApiError(err: unknown, fallback: string): NormalizedApiError {
  const e = (err ?? {}) as {
    message?: unknown;
    statusCode?: number;
    errors?: unknown;
    passwordSetupRequired?: boolean;
  };
  const errors =
    e.errors && typeof e.errors === 'object' && !Array.isArray(e.errors)
      ? (e.errors as Record<string, string>)
      : undefined;
  return {
    message: typeof e.message === 'string' && e.message ? e.message : fallback,
    statusCode: e.statusCode,
    errors,
    passwordSetupRequired: e.passwordSetupRequired === true,
  };
}

export const api = {
  get: <T>(url: string, params?: Record<string, unknown>) =>
    apiClient.get<T>(url, { params }).then(res => res.data),

  post: <T>(url: string, data?: unknown) =>
    apiClient.post<T>(url, data).then(res => res.data),

  put: <T>(url: string, data?: unknown) =>
    apiClient.put<T>(url, data).then(res => res.data),

  patch: <T>(url: string, data?: unknown) =>
    apiClient.patch<T>(url, data).then(res => res.data),

  delete: <T>(url: string) =>
    apiClient.delete<T>(url).then(res => res.data),
};
