import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuthStore } from '@/core/auth';
import { LoginPage } from '@/features/auth/LoginPage';
import { UsersListPage } from '@/features/users/UsersListPage';
import { AdminLayout, type MenuItemConfig } from '@/layouts/AdminLayout';

const MENU_ITEMS: MenuItemConfig[] = [
  { key: '/users', label: 'Người dùng', permission: 'users:read' },
];

function RequireAuth({ children }: { children: React.ReactNode }) {
  const accessToken = useAuthStore((state) => state.accessToken);
  if (!accessToken) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/users"
        element={
          <RequireAuth>
            <AdminLayout items={MENU_ITEMS}>
              <UsersListPage />
            </AdminLayout>
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/users" replace />} />
    </Routes>
  );
}
