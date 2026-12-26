import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { httpClient, setAuthBridge } from '../http';

/** Enum `Role` trong schema.prisma của backend. */
export type UserRole = 'ADMIN' | 'COMMANDER' | 'OFFICER' | 'VIEWER';

/** Đúng shape `UserDto` backend trả về (GET /auth/me, /users). */
export interface AuthUser {
  id: string;
  username: string;
  fullName: string;
  rank: string | null;
  position: string | null;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
  unitId: string | null;
  unitName?: string | null;
  createdAt?: string;
  updatedAt?: string;
  /** Suy ra từ `role` theo PERMISSIONS_BY_ROLE của backend (xem role-permissions.ts). */
  permissions: string[];
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  accessTokenExpiresAt: string;
}

/**
 * Quyền suy ra từ role — đồng bộ với `PERMISSIONS_BY_ROLE` trong
 * `PMQLDT-BE/backend/src/common/auth/role-permissions.ts`.
 */
export const PERMISSIONS_BY_ROLE: Record<UserRole, readonly string[]> = {
  ADMIN: [
    'users:read',
    'users:create',
    'users:update',
    'users:delete',
    'units:read',
    'units:create',
    'units:update',
    'units:delete',
    'offenders:read',
    'offenders:create',
    'offenders:update',
    'offenders:delete',
    'offenders:import',
    'offenders:export',
    'records:read',
    'records:create',
    'records:update',
    'records:delete',
    'attachments:read',
    'attachments:create',
    'attachments:delete',
    'schedules:read',
    'schedules:create',
    'schedules:update',
    'schedules:delete',
    'schedules:approve',
    'audit-logs:read',
  ],
  COMMANDER: [
    'users:read',
    'units:read',
    'offenders:read',
    'offenders:create',
    'offenders:update',
    'offenders:import',
    'offenders:export',
    'records:read',
    'records:create',
    'records:update',
    'attachments:read',
    'attachments:create',
    'schedules:read',
    'schedules:create',
    'schedules:update',
    'schedules:delete',
    'schedules:approve',
    'audit-logs:read',
  ],
  OFFICER: [
    'units:read',
    'offenders:read',
    'offenders:create',
    'offenders:update',
    'records:read',
    'records:create',
    'records:update',
    'attachments:read',
    'attachments:create',
    'schedules:read',
    'schedules:create',
    'schedules:update',
    'schedules:delete',
  ],
  VIEWER: [
    'units:read',
    'offenders:read',
    'records:read',
    'attachments:read',
    'schedules:read',
  ],
};

export const ROLE_LABELS: Record<UserRole, string> = {
  ADMIN: 'Quản trị hệ thống',
  COMMANDER: 'Chỉ huy / Lãnh đạo',
  OFFICER: 'Cán bộ',
  VIEWER: 'Chỉ xem',
};

export function permissionsForRole(role: UserRole): string[] {
  return [...(PERMISSIONS_BY_ROLE[role] ?? [])];
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  /** Thời điểm access token hết hạn (ISO 8601) — lưu cùng session trong localStorage. */
  accessTokenExpiresAt: string | null;
  hydrated: boolean;
  setSession: (tokens: AuthTokens, user?: AuthUser) => void;
  setUser: (user: AuthUser) => void;
  clearSession: () => void;
}

/** Thời hạn token FE dùng khi backend không trả `accessTokenExpiresAt` (1 giờ). */
export const DEFAULT_TOKEN_TTL_MS = 60 * 60 * 1000;

/**
 * Xác định thời điểm hết hạn của session: ưu tiên `accessTokenExpiresAt` từ backend,
 * nếu thiếu thì suy ra từ `expiresIn` (giây), cuối cùng là `exp` trong JWT.
 */
export function resolveTokenExpiresAt(tokens: AuthTokens, now = Date.now()): string {
  if (tokens.accessTokenExpiresAt) {
    const parsed = new Date(tokens.accessTokenExpiresAt).getTime();
    if (Number.isFinite(parsed)) return new Date(parsed).toISOString();
  }
  if (Number.isFinite(tokens.expiresIn) && tokens.expiresIn > 0) {
    return new Date(now + tokens.expiresIn * 1000).toISOString();
  }
  const exp = decodeJwtExp(tokens.accessToken);
  if (exp) return new Date(exp * 1000).toISOString();
  return new Date(now + DEFAULT_TOKEN_TTL_MS).toISOString();
}

function decodeJwtExp(token: string): number | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as { exp?: number };
    return typeof json.exp === 'number' ? json.exp : null;
  } catch {
    return null;
  }
}

/** Token còn hạn khi `accessTokenExpiresAt` > thời điểm hiện tại. */
export function isTokenExpired(expiresAt: string | null, now = Date.now()): boolean {
  if (!expiresAt) return true;
  const time = new Date(expiresAt).getTime();
  if (!Number.isFinite(time)) return true;
  return time <= now;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      accessTokenExpiresAt: null,
      hydrated: false,
      setSession: (tokens, user) =>
        set((state) => ({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          accessTokenExpiresAt: resolveTokenExpiresAt(tokens),
          user: user ?? state.user,
        })),
      setUser: (user) => set({ user }),
      clearSession: () =>
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          accessTokenExpiresAt: null,
        }),
    }),
    {
      name: 'pmqldt-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        accessTokenExpiresAt: state.accessTokenExpiresAt,
      }),
      onRehydrateStorage: () => (state) => {
        useAuthStore.setState({ hydrated: true });
        void state;
      },
    },
  ),
);

// Cầu nối httpClient <-> auth store (tránh vòng import).
setAuthBridge({
  getAccessToken: () => useAuthStore.getState().accessToken,
  refreshAccessToken: async () => {
    const refreshToken = useAuthStore.getState().refreshToken;
    if (!refreshToken) return null;
    try {
      const data = await httpClient.post<AuthTokens & { user: AuthUser }>('/api/v1/auth/refresh', {
        refreshToken,
      });
      useAuthStore.getState().setSession(data, data.user);
      return data.accessToken;
    } catch {
      return null;
    }
  },
  onAuthFailure: () => {
    useAuthStore.getState().clearSession();
  },
});

/** Đánh dấu session hết hạn: xoá token và chuyển về trang đăng nhập (nếu đang ở trong app). */
export function expireSession(): void {
  useAuthStore.getState().clearSession();
  if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
    window.location.assign('/login');
  }
}

export function hasPermission(user: AuthUser | null, permission: string): boolean {
  if (!user) return false;
  return user.permissions.includes(permission);
}
