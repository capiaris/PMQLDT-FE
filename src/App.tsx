import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { isTokenExpired, expireSession, useAuthStore, type AuthUser } from '@/core/auth';
import { useTokenCheck } from '@/features/auth/use-token-check';
import { CalendarPage } from '@/features/calendar/CalendarPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { OffenderDetailPage } from '@/features/offenders/OffenderDetailPage';
import { OffendersListPage } from '@/features/offenders/OffendersListPage';
import { UsersListPage } from '@/features/users/UsersListPage';
import { AppShell, type NavItem } from '@/layouts/AppShell';

const NAV_ITEMS: NavItem[] = [
  {
    key: '/dashboard',
    label: 'Tổng quan',
    icon: 'chart',
    path: '/dashboard',
    visible: () => true,
  },
  {
    key: '/offenders',
    label: 'Đối tượng',
    icon: 'users',
    path: '/offenders',
    visible: () => true,
  },
  {
    key: '/calendar',
    label: 'Lịch',
    icon: 'cal',
    path: '/calendar',
    visible: () => true,
  },
  {
    key: '/users',
    label: 'Tài khoản',
    icon: 'key',
    path: '/users',
    visible: (user) => !!user && user.role === 'ADMIN',
  },
];

function RequireAuth({ children }: { children: React.ReactNode }) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const accessTokenExpiresAt = useAuthStore((state) => state.accessTokenExpiresAt);
  const clearSession = useAuthStore((state) => state.clearSession);

  // Không có token -> login. Có token nhưng quá hạn (mặc định 1 giờ) -> xoá session + về login.
  const expired = !!accessToken && isTokenExpired(accessTokenExpiresAt);
  useEffect(() => {
    if (expired) clearSession();
  }, [expired, clearSession]);

  // Hẹn giờ tới thời điểm token hết hạn để tự đăng xuất dù không điều hướng lại.
  useEffect(() => {
    if (!accessToken || !accessTokenExpiresAt || expired) return;
    const remaining = new Date(accessTokenExpiresAt).getTime() - Date.now();
    if (!Number.isFinite(remaining) || remaining <= 0) return;
    const timer = window.setTimeout(() => expireSession(), remaining);
    return () => window.clearTimeout(timer);
  }, [accessToken, accessTokenExpiresAt, expired]);

  if (!accessToken || expired) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function RequireRole({
  allow,
  children,
}: {
  allow: (user: AuthUser | null) => boolean;
  children: React.ReactNode;
}) {
  const user = useAuthStore((state) => state.user);
  if (!allow(user)) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function RequireOffendersRead({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((state) => state.user);
  const permissions = user?.permissions ?? [];
  const allowed = !!user && (permissions.includes('offenders:read') || !!user.role);
  if (!allowed) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export function App() {
  useTokenCheck();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <AppShell activeKey="/dashboard" items={NAV_ITEMS}>
              <DashboardPage />
            </AppShell>
          </RequireAuth>
        }
      />
      <Route
        path="/offenders"
        element={
          <RequireAuth>
            <RequireOffendersRead>
              <AppShell activeKey="/offenders" items={NAV_ITEMS}>
                <OffendersListPage />
              </AppShell>
            </RequireOffendersRead>
          </RequireAuth>
        }
      />
      <Route
        path="/offenders/:id"
        element={
          <RequireAuth>
            <RequireOffendersRead>
              <AppShell activeKey="/offenders" items={NAV_ITEMS}>
                <OffenderDetailPage />
              </AppShell>
            </RequireOffendersRead>
          </RequireAuth>
        }
      />
      <Route
        path="/calendar"
        element={
          <RequireAuth>
            <AppShell activeKey="/calendar" items={NAV_ITEMS}>
              <CalendarPage />
            </AppShell>
          </RequireAuth>
        }
      />
      <Route
        path="/users"
        element={
          <RequireAuth>
            <RequireRole allow={(user) => user?.role === 'ADMIN'}>
              <AppShell activeKey="/users" items={NAV_ITEMS}>
                <UsersListPage />
              </AppShell>
            </RequireRole>
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
