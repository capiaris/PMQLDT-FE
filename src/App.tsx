import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuthStore, type AuthUser } from '@/core/auth';
import { CalendarPage } from '@/features/calendar/CalendarPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { SubjectDetailPage } from '@/features/subjects/SubjectDetailPage';
import { SubjectsListPage } from '@/features/subjects/SubjectsListPage';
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
    key: '/subjects',
    label: 'Đối tượng',
    icon: 'users',
    path: '/subjects',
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
  if (!accessToken) return <Navigate to="/login" replace />;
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

function RequireSubjectsRead({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((state) => state.user);
  const permissions = user?.permissions ?? [];
  const allowed = !!user && (permissions.includes('subjects:read') || !!user.role);
  if (!allowed) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export function App() {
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
        path="/subjects"
        element={
          <RequireAuth>
            <RequireSubjectsRead>
              <AppShell activeKey="/subjects" items={NAV_ITEMS}>
                <SubjectsListPage />
              </AppShell>
            </RequireSubjectsRead>
          </RequireAuth>
        }
      />
      <Route
        path="/subjects/:id"
        element={
          <RequireAuth>
            <RequireSubjectsRead>
              <AppShell activeKey="/subjects" items={NAV_ITEMS}>
                <SubjectDetailPage />
              </AppShell>
            </RequireSubjectsRead>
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
