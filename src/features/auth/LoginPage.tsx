import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, type AuthUser } from '@/core/auth';
import { ApiClientError, httpClient } from '@/core/http';
import { notifier } from '@/core/notify';
import { AppButton, AppInput } from '@/ui';

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  accessTokenExpiresAt: string;
  user: {
    id: string;
    code: string;
    email: string;
    name: string;
    phone: string | null;
    status: string;
    roles: string[];
    customFields: Record<string, unknown> | null;
  };
}

type MeResponse = LoginResponse['user'];

/**
 * Login + giữ session.
 * Lưu ý: backend hiện chưa trả permissions trong /auth/me.
 * Quyền được suy ra từ roles theo bảng mapping tạm (xem core/auth/auth.store.ts).
 */
export function LoginPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const setUser = useAuthStore((state) => state.setUser);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      notifier.warning('Vui lòng nhập email và mật khẩu.');
      return;
    }
    setLoading(true);
    try {
      const data = await httpClient.post<LoginResponse>('/api/v1/auth/login', { email, password });
      setSession(
        {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          expiresIn: data.expiresIn,
          accessTokenExpiresAt: data.accessTokenExpiresAt,
        },
        { ...data.user, permissions: [] },
      );
      const me = await httpClient.get<MeResponse>('/api/v1/auth/me');
      const user: AuthUser = { ...me, permissions: inferPermissionsFromRoles(me.roles) };
      setUser(user);
      notifier.success('Đăng nhập thành công.');
      navigate('/users');
    } catch (error) {
      notifier.error(error instanceof ApiClientError ? error.message : 'Đăng nhập thất bại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 360, margin: '120px auto', padding: 24 }}>
      <h1 style={{ marginBottom: 16 }}>Đăng nhập</h1>
      <div style={{ display: 'grid', gap: 12 }}>
        <AppInput value={email} onChange={setEmail} placeholder="Email" type="email" />
        <AppInput
          value={password}
          onChange={setPassword}
          placeholder="Mật khẩu"
          type="password"
          onPressEnter={() => void handleLogin()}
        />
        <AppButton variant="primary" loading={loading} onClick={() => void handleLogin()}>
          Đăng nhập
        </AppButton>
      </div>
    </div>
  );
}

/** Tạm thời suy ra permission từ role cho tới khi backend trả permissions trong /auth/me. */
function inferPermissionsFromRoles(roles: string[]): string[] {
  if (roles.includes('SUPER_ADMIN')) {
    return ['users:read', 'users:create', 'users:update', 'users:delete'];
  }
  return [];
}
