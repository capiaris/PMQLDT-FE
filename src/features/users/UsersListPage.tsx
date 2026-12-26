import { useMemo, useState } from 'react';
import { ROLE_LABELS, type UserRole } from '@/core/auth';
import { ApiClientError } from '@/core/http';
import { notifier } from '@/core/notify';
import { avatarHue, avatarText } from '@/layouts/avatar';
import { AppModal, AppSvgIcon } from '@/ui';
import {
  useCreateUser,
  useRestoreUser,
  useSoftDeleteUser,
  useUpdateUser,
  useUsersList,
  type User,
} from './users.api';

const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: 'ADMIN', label: ROLE_LABELS.ADMIN },
  { value: 'COMMANDER', label: ROLE_LABELS.COMMANDER },
  { value: 'OFFICER', label: ROLE_LABELS.OFFICER },
  { value: 'VIEWER', label: ROLE_LABELS.VIEWER },
];

interface UserFormState {
  id?: string;
  username: string;
  fullName: string;
  password: string;
  rank: string;
  position: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
}

const EMPTY_FORM: UserFormState = {
  username: '',
  fullName: '',
  password: '',
  rank: '',
  position: '',
  phone: '',
  role: 'OFFICER',
  isActive: true,
};

function roleTag(role: UserRole) {
  return <span className="tag" style={{ ['--c' as string]: '#3d7bea' }}>{ROLE_LABELS[role]}</span>;
}

function statusTag(active: boolean) {
  return active ? (
    <span className="tag" style={{ ['--c' as string]: '#1fa97a' }}>Hoạt động</span>
  ) : (
    <span className="tag" style={{ ['--c' as string]: '#8a94a6' }}>Đã khóa</span>
  );
}

/** Màn Quản trị: danh sách tài khoản + tạo/sửa cán bộ. */
export function UsersListPage() {
  const { data, isLoading, refetch } = useUsersList({ page: 1, limit: 100, sort: '-createdAt' });
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const softDelete = useSoftDeleteUser();
  const restore = useRestoreUser();

  const [openForm, setOpenForm] = useState(false);
  const [form, setForm] = useState<UserFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const rows = useMemo(() => {
    const list = data?.items ?? [];
    const keyword = search.trim().toLowerCase();
    if (!keyword) return list;
    return list.filter((item) =>
      [item.fullName, item.username, item.phone ?? '', item.rank ?? '', item.position ?? '']
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [data, search]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setOpenForm(true);
  };

  const openEdit = (user: User) => {
    setForm({
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      password: '',
      rank: user.rank ?? '',
      position: user.position ?? '',
      phone: user.phone ?? '',
      role: user.role,
      isActive: user.isActive,
    });
    setOpenForm(true);
  };

  const setField = <K extends keyof UserFormState>(key: K, value: UserFormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    if (!form.username.trim() || !form.fullName.trim()) {
      notifier.warning('Vui lòng nhập tên đăng nhập và họ tên.');
      return;
    }
    if (!form.id && form.password.length < 8) {
      notifier.warning('Mật khẩu tối thiểu 8 ký tự.');
      return;
    }
    setSaving(true);
    try {
      if (form.id) {
        await updateUser.mutateAsync({
          id: form.id,
          fullName: form.fullName.trim(),
          rank: form.rank.trim() || undefined,
          position: form.position.trim() || undefined,
          phone: form.phone.trim() || undefined,
          role: form.role,
          isActive: form.isActive,
        });
        notifier.success('Cập nhật cán bộ thành công.');
      } else {
        await createUser.mutateAsync({
          username: form.username.trim(),
          fullName: form.fullName.trim(),
          password: form.password,
          rank: form.rank.trim() || undefined,
          position: form.position.trim() || undefined,
          phone: form.phone.trim() || undefined,
          role: form.role,
          isActive: form.isActive,
        });
        notifier.success('Tạo cán bộ thành công.');
      }
      setOpenForm(false);
      await refetch();
    } catch (error) {
      notifier.error(error instanceof ApiClientError ? error.message : 'Lưu tài khoản thất bại.');
    } finally {
      setSaving(false);
    }
  };

  const handleLock = async (user: User) => {
    const ok = await notifier.confirm({
      title: 'Khóa tài khoản',
      content: `Bạn có chắc muốn khóa tài khoản "${user.fullName}"?`,
      danger: true,
      okText: 'Khóa',
    });
    if (!ok) return;
    try {
      await softDelete.mutateAsync(user.id);
      notifier.success('Đã khóa tài khoản.');
      await refetch();
    } catch (error) {
      notifier.error(error instanceof ApiClientError ? error.message : 'Khóa tài khoản thất bại.');
    }
  };

  const handleRestore = async (user: User) => {
    try {
      await restore.mutateAsync(user.id);
      notifier.success('Đã mở khóa tài khoản.');
      await refetch();
    } catch (error) {
      notifier.error(error instanceof ApiClientError ? error.message : 'Mở khóa thất bại.');
    }
  };

  return (
    <>
      <header>
        <div>
          <h1>Tài khoản</h1>
          <p>Chỉ Quản trị được tạo và quản lý</p>
        </div>
        <div className="acts">
          <button type="button" className="btn pri" onClick={openCreate}>
            <AppSvgIcon name="plus" /> Tạo cán bộ
          </button>
        </div>
      </header>

      <div className="filters">
        <input
          placeholder="Tìm theo họ tên, tên đăng nhập, số điện thoại…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Người dùng</th>
              <th>Vai trò</th>
              <th className="hide-m">SĐT</th>
              <th className="hide-m">Cấp bậc, chức vụ</th>
              <th>Trạng thái</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={6}>
                  <div className="empty">Đang tải…</div>
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="empty">Không có tài khoản phù hợp</div>
                </td>
              </tr>
            ) : (
              rows.map((user) => {
                const hue = avatarHue(user.fullName);
                return (
                  <tr key={user.id} className={user.isActive ? '' : 'gone'}>
                    <td>
                      <div className="who">
                        <span
                          className="av"
                          style={{
                            background: `linear-gradient(135deg,hsl(${hue} 55% 52%),hsl(${hue + 40} 55% 36%))`,
                          }}
                        >
                          {avatarText(user.fullName)}
                        </span>
                        <div>
                          <b>{user.fullName}</b>
                          <small>{user.username}</small>
                        </div>
                      </div>
                    </td>
                    <td>{roleTag(user.role)}</td>
                    <td className="hide-m">{user.phone ?? '—'}</td>
                    <td className="hide-m">
                      {[user.rank, user.position].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td>{statusTag(user.isActive)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button type="button" className="btn sm" onClick={() => openEdit(user)}>
                          <AppSvgIcon name="edit" /> Sửa
                        </button>
                        {user.isActive ? (
                          <button
                            type="button"
                            className="btn no sm"
                            onClick={() => void handleLock(user)}
                          >
                            Khóa
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn ok sm"
                            onClick={() => void handleRestore(user)}
                          >
                            Mở khóa
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <AppModal
        open={openForm}
        title={form.id ? 'Sửa tài khoản' : 'Tạo tài khoản'}
        onClose={() => setOpenForm(false)}
        onOk={() => void handleSubmit()}
        okText={form.id ? 'Lưu' : 'Tạo tài khoản'}
        cancelText="Huỷ"
        confirmLoading={saving}
        width={640}
      >
        <div className="grid2">
          <label className="fld">
            <span>Họ và tên</span>
            <input
              value={form.fullName}
              onChange={(event) => setField('fullName', event.target.value)}
              placeholder="Nguyễn Văn A"
            />
          </label>
          <label className="fld">
            <span>Số điện thoại</span>
            <input
              value={form.phone}
              onChange={(event) => setField('phone', event.target.value)}
              placeholder="0901234567"
            />
          </label>
          <label className="fld">
            <span>Tên đăng nhập</span>
            <input
              value={form.username}
              onChange={(event) => setField('username', event.target.value)}
              disabled={!!form.id}
              placeholder="nguyenvana"
              autoCapitalize="none"
            />
          </label>
          {!form.id && (
            <label className="fld">
              <span>Mật khẩu</span>
              <input
                type="password"
                value={form.password}
                onChange={(event) => setField('password', event.target.value)}
                placeholder="Tối thiểu 8 ký tự"
              />
            </label>
          )}
          <label className="fld">
            <span>Cấp bậc</span>
            <input
              value={form.rank}
              onChange={(event) => setField('rank', event.target.value)}
              placeholder="Thượng úy"
            />
          </label>
          <label className="fld">
            <span>Chức vụ</span>
            <input
              value={form.position}
              onChange={(event) => setField('position', event.target.value)}
              placeholder="Cán bộ quản lý"
            />
          </label>
          <label className="fld">
            <span>Vai trò</span>
            <select
              value={form.role}
              onChange={(event) => setField('role', event.target.value as UserRole)}
            >
              {ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="fld">
            <span>Trạng thái</span>
            <select
              value={form.isActive ? 'true' : 'false'}
              onChange={(event) => setField('isActive', event.target.value === 'true')}
            >
              <option value="true">Hoạt động</option>
              <option value="false">Khóa</option>
            </select>
          </label>
        </div>
      </AppModal>
    </>
  );
}
