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
  hydrated: boolean;
  setSession: (tokens: AuthTokens, user?: AuthUser) => void;
  setUser: (user: AuthUser) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      hydrated: false,
      setSession: (tokens, user) =>
        set((state) => ({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          user: user ?? state.user,
        })),
      setUser: (user) => set({ user }),
      clearSession: () => set({ user: null, accessToken: null, refreshToken: null }),
    }),
    {
      name: 'pmqldt-auth',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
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

export function hasPermission(user: AuthUser | null, permission: string): boolean {
  if (!user) return false;
  return user.permissions.includes(permission);
}
