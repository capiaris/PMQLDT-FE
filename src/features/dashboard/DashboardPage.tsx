import { useMemo } from 'react';
import { useAuthStore, ROLE_LABELS } from '@/core/auth';
import { AppSvgIcon } from '@/ui';

/** Màn dashboard đơn giản (chưa có dữ liệu nghiệp vụ từ backend). */
export function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  const today = useMemo(
    () =>
      new Date().toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
    [],
  );

  const cards = [
    { label: 'Đối tượng đang quản lý', value: '—', tone: 'var(--gold)' },
    { label: 'Phiên cảm hoá tháng này', value: '—', tone: 'var(--sea)' },
    { label: 'Hồ sơ chờ duyệt', value: '—', tone: 'var(--blue)' },
    { label: 'Nhắc việc hôm nay', value: '—', tone: 'var(--amb)' },
  ];

  return (
    <>
      <header>
        <div>
          <h1>Xin chào, {user?.fullName ?? user?.username}</h1>
          <p>
            Hôm nay {today} · {user ? ROLE_LABELS[user.role] : ''}
          </p>
        </div>
      </header>

      <div className="kpis">
        {cards.map((card) => (
          <div
            key={card.label}
            className="card kpi"
            style={{ ['--c' as string]: card.tone }}
          >
            <b>{card.value}</b>
            <span>{card.label}</span>
          </div>
        ))}
      </div>

      <div className="cols">
        <div className="card">
          <h3>Bảng điều khiển</h3>
          <p className="hint2">
            Chưa có dữ liệu nghiệp vụ từ máy chủ. Đăng nhập bằng tài khoản Quản trị để tạo cán bộ
            và phân quyền sử dụng hệ thống.
          </p>
        </div>
        <div className="card">
          <h3>Tài khoản của bạn</h3>
          <div className="item">
            <span className="bell" style={{ ['--c' as string]: 'var(--gold)' }}>
              <AppSvgIcon name="shield" />
            </span>
            <div>
              <b>{user?.fullName ?? user?.username}</b>
              <small>
                {user?.username} · {user ? ROLE_LABELS[user.role] : ''}
              </small>
            </div>
          </div>
          <div className="item">
            <span className="bell" style={{ ['--c' as string]: 'var(--blue)' }}>
              <AppSvgIcon name="users" />
            </span>
            <div>
              <b>Đơn vị</b>
              <small>{user?.unitName ?? user?.unitId ?? '—'}</small>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
