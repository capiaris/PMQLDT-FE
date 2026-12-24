import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { httpClient, setAuthBridge } from '../http';

export interface AuthUser {
  id: string;
  code: string;
  email: string;
  name: string;
  phone: string | null;
  status: string;
  roles: string[];
  customFields: Record<string, unknown> | null;
  permissions: string[];
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  accessTokenExpiresAt: string;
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
