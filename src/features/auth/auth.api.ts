import { permissionsForRole, type AuthTokens, type AuthUser, type UserRole } from '@/core/auth';
import { httpClient } from '@/core/http';

/** Body POST /api/v1/auth/login (LoginDto backend). */
export interface LoginPayload {
  username: string;
  password: string;
}

/** Response POST /api/v1/auth/login (AuthSessionResponseDto). */
export interface LoginResponse extends AuthTokens {
  user: Omit<AuthUser, 'permissions'>;
}

/** Response POST /api/v1/auth/register (tạo role VIEWER). */
export interface RegisterPayload {
  username: string;
  password: string;
  fullName: string;
  phone?: string;
}

function withPermissions(user: Omit<AuthUser, 'permissions'>): AuthUser {
  return { ...user, permissions: permissionsForRole(user.role as UserRole) };
}

export async function loginApi(payload: LoginPayload): Promise<{
  tokens: AuthTokens;
  user: AuthUser;
}> {
  const data = await httpClient.post<LoginResponse>('/api/v1/auth/login', {
    username: payload.username.trim().toLowerCase(),
    password: payload.password,
  });
  return {
    tokens: {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      expiresIn: data.expiresIn,
      accessTokenExpiresAt: data.accessTokenExpiresAt,
    },
    user: withPermissions(data.user),
  };
}

export async function registerApi(payload: RegisterPayload): Promise<{
  tokens: AuthTokens;
  user: AuthUser;
}> {
  const data = await httpClient.post<LoginResponse>('/api/v1/auth/register', payload);
  return {
    tokens: {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      expiresIn: data.expiresIn,
      accessTokenExpiresAt: data.accessTokenExpiresAt,
    },
    user: withPermissions(data.user),
  };
}

export async function fetchMeApi(): Promise<AuthUser> {
  const me = await httpClient.get<Omit<AuthUser, 'permissions'>>('/api/v1/auth/me');
  return withPermissions(me);
}

export async function logoutApi(refreshToken?: string | null): Promise<void> {
  await httpClient.logout(refreshToken);
}

export interface TokenCheckResponse {
  valid: boolean;
  reason?: 'INVALID' | 'EXPIRED' | 'BLACKLISTED' | 'SESSION_EXPIRED';
  expiresAt?: string;
}

/** POST /api/v1/auth/check — public, trả { valid, reason?, expiresAt? } (không throw 401). */
export async function checkTokenApi(): Promise<TokenCheckResponse> {
  return httpClient.post<TokenCheckResponse>('/api/v1/auth/check');
}
