import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import type { ApiError, ApiErrorResponse, ApiResponse, PaginatedResponse } from './types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export class ApiClientError extends Error implements ApiError {
  code: string;
  details: ApiError['details'];
  status?: number;

  constructor(error: ApiError, status?: number) {
    super(error.message);
    this.name = 'ApiClientError';
    this.code = error.code;
    this.details = error.details ?? [];
    this.status = status;
  }
}

interface AuthBridge {
  getAccessToken: () => string | null;
  refreshAccessToken: () => Promise<string | null>;
  onAuthFailure: () => void;
}

let authBridge: AuthBridge | null = null;

/** Auth store đăng ký cầu nối để httpClient gắn token + refresh khi 401. */
export function setAuthBridge(bridge: AuthBridge): void {
  authBridge = bridge;
}

const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

axiosInstance.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = authBridge?.getAccessToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Hàng đợi refresh: nhiều request 401 cùng lúc chỉ gọi refresh 1 lần.
let refreshPromise: Promise<string | null> | null = null;

function isAuthEndpoint(url?: string): boolean {
  return !!url && /\/auth\/(login|register|refresh)$/.test(url);
}

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
    const status = error.response?.status;

    if (status === 401 && original && !original._retried && !isAuthEndpoint(original.url) && authBridge) {
      original._retried = true;
      try {
        refreshPromise = refreshPromise ?? authBridge.refreshAccessToken();
        const newToken = await refreshPromise;
        refreshPromise = null;
        if (newToken) {
          original.headers.Authorization = `Bearer ${newToken}`;
          return axiosInstance(original);
        }
      } catch {
        refreshPromise = null;
      }
      authBridge.onAuthFailure();
    }
    return Promise.reject(error);
  },
);

function toApiClientError(error: unknown): ApiClientError {
  if (error instanceof AxiosError) {
    const body = error.response?.data;
    if (body && typeof body === 'object' && 'error' in body && body.error) {
      return new ApiClientError(body.error, error.response?.status);
    }
    return new ApiClientError(
      {
        code: error.code === 'ECONNABORTED' ? 'TIMEOUT' : 'NETWORK_ERROR',
        message: error.response
          ? `Lỗi hệ thống (${error.response.status}).`
          : 'Không kết nối được tới máy chủ.',
        details: [],
      },
      error.response?.status,
    );
  }
  if (error instanceof ApiClientError) return error;
  return new ApiClientError({
    code: 'UNKNOWN_ERROR',
    message: error instanceof Error ? error.message : 'Có lỗi xảy ra.',
    details: [],
  });
}

async function request<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  try {
    const response = await promise;
    return response.data.data;
  } catch (error) {
    throw toApiClientError(error);
  }
}

async function requestList<T>(promise: Promise<{ data: ApiResponse<T[]> }>): Promise<PaginatedResponse<T>> {
  try {
    const response = await promise;
    const body = response.data;
    return {
      items: body.data,
      meta: body.meta ?? { total: body.data.length, page: 1, limit: body.data.length, totalPages: 1 },
    };
  } catch (error) {
    throw toApiClientError(error);
  }
}

export type QueryParams = Record<string, string | number | boolean | undefined | null>;

export const httpClient = {
  get<T>(url: string, params?: QueryParams): Promise<T> {
    return request<T>(axiosInstance.get<ApiResponse<T>>(url, { params }));
  },

  getList<T>(url: string, params?: QueryParams): Promise<PaginatedResponse<T>> {
    return requestList<T>(axiosInstance.get<ApiResponse<T[]>>(url, { params }));
  },

  post<T>(url: string, body?: unknown): Promise<T> {
    return request<T>(axiosInstance.post<ApiResponse<T>>(url, body));
  },

  patch<T>(url: string, body?: unknown): Promise<T> {
    return request<T>(axiosInstance.patch<ApiResponse<T>>(url, body));
  },

  /** Tải file binary (export Excel/template). Trả về Blob. */
  async download(url: string, params?: QueryParams): Promise<Blob> {
    try {
      const response = await axiosInstance.get<Blob>(url, { params, responseType: 'blob' });
      return response.data;
    } catch (error) {
      throw toApiClientError(error);
    }
  },

  /** Upload multipart (import Excel). */
  async upload<T>(url: string, formData: FormData): Promise<T> {
    try {
      const response = await axiosInstance.post<ApiResponse<T>>(url, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.data;
    } catch (error) {
      throw toApiClientError(error);
    }
  },

  /** Logout: gửi kèm Bearer hiện tại để backend blacklist access token + thu hồi refresh. */
  async logout(refreshToken?: string | null): Promise<void> {
    const accessToken = authBridge?.getAccessToken();
    try {
      await axiosInstance.post(
        '/api/v1/auth/logout',
        refreshToken ? { refreshToken } : {},
        accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : undefined,
      );
    } catch {
      // Logout idempotent — bỏ qua lỗi mạng, FE vẫn xoá session.
    }
  },

  raw: axiosInstance,
};
