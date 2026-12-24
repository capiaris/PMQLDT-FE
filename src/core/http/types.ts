/** Envelope thống nhất từ backend (AI_RULES.md §5). */
export interface ApiMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
  code?: string;
}

export interface ApiError {
  code: string;
  message: string;
  details: ApiErrorDetail[];
}

export interface ApiResponse<T> {
  success: true;
  data: T;
  meta: ApiMeta | null;
  error: null;
}

export interface ApiErrorResponse {
  success: false;
  data: null;
  meta: null;
  error: ApiError;
}

/** Kết quả list đã được parse từ envelope: data + meta. */
export interface PaginatedResponse<T> {
  items: T[];
  meta: ApiMeta;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

/** Mã lỗi ổn định backend trả về. */
export const ErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  CONFLICT_DUPLICATE: 'CONFLICT_DUPLICATE',
  TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS',
  BAD_REQUEST: 'BAD_REQUEST',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  ACCOUNT_DISABLED: 'ACCOUNT_DISABLED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  INVALID_TOKEN: 'INVALID_TOKEN',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  INVALID_REFRESH_TOKEN: 'INVALID_REFRESH_TOKEN',
  LAST_ADMIN_PROTECTED: 'LAST_ADMIN_PROTECTED',
  SELF_ACTION_FORBIDDEN: 'SELF_ACTION_FORBIDDEN',
} as const;

export type ErrorCodeValue = (typeof ErrorCode)[keyof typeof ErrorCode];
