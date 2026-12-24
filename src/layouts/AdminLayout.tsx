import { Menu, type MenuProps } from 'antd';
import { useMemo, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/core/auth';

export interface MenuItemConfig {
  key: string;
  label: string;
  permission?: string;
}

export interface AdminLayoutProps {
  items: MenuItemConfig[];
  children: ReactNode;
}

/** Layout quản trị: sidebar menu ẩn mục không có quyền + header user. */
export function AdminLayout({ items, children }: AdminLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);

  const menuItems = useMemo<MenuProps['items']>(
    () =>
      items
        .filter((item) => !item.permission || user?.permissions.includes(item.permission))
        .map((item) => ({ key: item.key, label: item.label })),
    [items, user],
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: 240, borderRight: '1px solid #f0f0f0', padding: 16 }}>
        <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 16 }}>PMQLDT</div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </aside>
      <main style={{ flex: 1, padding: 24 }}>
        <header
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: 12,
            marginBottom: 24,
          }}
        >
          <span>{user?.name ?? user?.email}</span>
          <button
            type="button"
            onClick={() => {
              clearSession();
              navigate('/login');
            }}
          >
            Đăng xuất
          </button>
        </header>
        {children}
      </main>
    </div>
  );
}
