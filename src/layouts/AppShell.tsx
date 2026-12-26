import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '@/assets/logo.png';
import { useAuthStore, ROLE_LABELS, type AuthUser } from '@/core/auth';
import { logoutApi } from '@/features/auth/auth.api';
import { avatarHue, avatarText } from '@/layouts/avatar';
import { AppSvgIcon, type IconName } from '@/ui';

export interface NavItem {
  key: string;
  label: string;
  icon: IconName;
  path: string;
  visible?: (user: AuthUser | null) => boolean;
}

export interface AppShellProps {
  activeKey: string;
  items: NavItem[];
  children: ReactNode;
}

/** Khung ứng dụng: sidebar navy + nav + khối người dùng (giống bản mẫu). */
export function AppShell({ activeKey, items, children }: AppShellProps) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const refreshToken = useAuthStore((state) => state.refreshToken);
  const clearSession = useAuthStore((state) => state.clearSession);

  const visibleItems = items.filter((item) => !item.visible || item.visible(user));

  const handleLogout = async () => {
    await logoutApi(refreshToken);
    clearSession();
    navigate('/login', { replace: true });
  };

  const displayName = user?.fullName ?? user?.username ?? '';
  const hue = avatarHue(displayName || 'U');

  return (
    <div className="app">
      <aside>
        <div className="brand">
          <img className="logo" src={logo} alt="Huy hiệu Công an nhân dân" />
          <div>
            <b className="grad">
              Quản lý dữ liệu
              <br />
              đối tượng
            </b>
            <small>Công an đặc khu Phú Quốc</small>
          </div>
        </div>
        <nav>
          {visibleItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={activeKey === item.key ? 'on' : ''}
              onClick={() => navigate(item.path)}
            >
              <AppSvgIcon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="me">
          <span
            className="av"
            style={{
              background: `linear-gradient(135deg,hsl(${hue} 55% 52%),hsl(${hue + 40} 55% 36%))`,
            }}
          >
            {avatarText(displayName || 'U')}
          </span>
          <div>
            <b>{displayName}</b>
            <small>{user ? ROLE_LABELS[user.role] : ''}</small>
          </div>
          <button type="button" onClick={() => void handleLogout()} aria-label="Đăng xuất">
            <AppSvgIcon name="out" />
          </button>
        </div>
      </aside>
      <main>
        <div className="view">{children}</div>
      </main>
    </div>
  );
}

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <header>
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="acts">{actions}</div>}
    </header>
  );
}
