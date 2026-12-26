import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logo from '@/assets/logo.png';
import { isTokenExpired, useAuthStore } from '@/core/auth';
import { ApiClientError } from '@/core/http';
import { notifier } from '@/core/notify';
import { AppSvgIcon } from '@/ui';
import { loginApi } from './auth.api';
import { homeForRole } from './redirect';

interface QuickAccount {
  username: string;
  label: string;
  password: string;
}

/** Tài khoản demo (tuỳ chọn): VITE_QUICK_ACCOUNTS='admin:Quản trị:12345678,canbo1:Cán bộ:12345678' */
function readQuickAccounts(): QuickAccount[] {
  const raw = import.meta.env.VITE_QUICK_ACCOUNTS as string | undefined;
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.split(':'))
    .filter((parts) => parts.length >= 3)
    .map(([username, label, password]) => ({ username, label, password }));
}

export function LoginPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((state) => state.setSession);
  const accessToken = useAuthStore((state) => state.accessToken);
  const accessTokenExpiresAt = useAuthStore((state) => state.accessTokenExpiresAt);
  const clearSession = useAuthStore((state) => state.clearSession);
  const user = useAuthStore((state) => state.user);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  const quickAccounts = readQuickAccounts();

  // Đã đăng nhập thì vào thẳng trang chính theo role; token quá hạn thì xoá session.
  useEffect(() => {
    if (!accessToken) return;
    if (isTokenExpired(accessTokenExpiresAt)) {
      clearSession();
      return;
    }
    if (user) navigate(homeForRole(user.role), { replace: true });
  }, [accessToken, accessTokenExpiresAt, user, clearSession, navigate]);

  const doLogin = async (u: string, p: string) => {
    const account = u.trim();
    if (!account || !p) {
      notifier.warning('Vui lòng nhập tên đăng nhập và mật khẩu.');
      return;
    }
    setLoading(true);
    try {
      const { tokens, user: loggedIn } = await loginApi({ username: account, password: p });
      setSession(tokens, loggedIn);
      notifier.success('Đăng nhập thành công.');
      navigate(homeForRole(loggedIn.role), { replace: true });
    } catch (error) {
      setShake(true);
      window.setTimeout(() => setShake(false), 450);
      notifier.error(
        error instanceof ApiClientError ? error.message : 'Đăng nhập thất bại.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <div className="orb a" />
      <div className="orb b" />
      <section className="hero">
        <h1>
          Đồng hành cảm hoá,
          <br />
          <span className="grad">giữ bình yên đảo ngọc</span>
        </h1>
        <p>
          Một nơi để quản lý hồ sơ, lên lịch cảm hoá, lưu minh chứng và theo dõi tiến bộ trên từng
          khu phố.
        </p>
        <div className="pills">
          <span>
            <AppSvgIcon name="cal" /> Lịch thông minh
          </span>
          <span>
            <AppSvgIcon name="shield" /> Phân quyền rõ ràng
          </span>
          <span>
            <AppSvgIcon name="check" /> Minh chứng đầy đủ
          </span>
        </div>
      </section>
      <section className="panel">
        <form
          className={`glass${shake ? ' shake' : ''}`}
          onSubmit={(event) => {
            event.preventDefault();
            void doLogin(username, password);
          }}
        >
          <img className="logo" src={logo} alt="Huy hiệu Công an nhân dân" />
          <h2 className="sitename">
            <span className="grad">Quản lý dữ liệu đối tượng</span>
          </h2>
          <p className="sub">Công an đặc khu Phú Quốc</p>
          <label className="fld">
            <span>Tên đăng nhập</span>
            <input
              name="username"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
            />
          </label>
          <label className="fld">
            <span>Mật khẩu</span>
            <input
              name="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          <button className="btn pri wide" type="submit" disabled={loading}>
            {loading ? 'Đang đăng nhập…' : 'Đăng nhập'}
          </button>
          {quickAccounts.length > 0 && (
            <div className="quick">
              <p>Chạm để vào nhanh</p>
              <div>
                {quickAccounts.map((account) => (
                  <button
                    key={account.username}
                    type="button"
                    onClick={() => {
                      setUsername(account.username);
                      setPassword(account.password);
                      void doLogin(account.username, account.password);
                    }}
                  >
                    {account.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
