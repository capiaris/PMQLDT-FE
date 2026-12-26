import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/core/auth';
import { ApiClientError } from '@/core/http';
import { notifier } from '@/core/notify';
import { useDebounce } from '@/core/hooks/use-debounce';
import { avatarHue, avatarText } from '@/layouts/avatar';
import { PageHeader } from '@/layouts/AppShell';
import { AppModal, AppSvgIcon } from '@/ui';
import { OffenderAvatar } from './OffenderAvatar';
import {
  useAreas,
  useNeighborhoods,
  useRestoreOffender,
  useSoftDeleteOffender,
  useOffenderCategories,
  useOffendersList,
  type Offender,
  type OffenderListParams,
} from './offenders.api';
import {
  birthText,
  MANAGEMENT_STATUS,
  RISK_LEVELS,
  type ManagementStatus,
  type RiskLevel,
} from './offenders.constants';
import { OffenderFormModal } from './OffenderFormModal';

const PAGE_LIMIT = 20;

type StateTab = '' | 'live' | 'deleted';

const STATE_TABS: Array<{ value: StateTab; label: string }> = [
  { value: '', label: 'Tất cả' },
  { value: 'live', label: 'Đang quản lý' },
  { value: 'deleted', label: 'Đã xoá' },
];

interface Filters {
  search: string;
  areaId: string;
  teamNo: string;
  neighborhoodId: string;
  categoryId: string;
  categoryGroupId: string;
  riskLevel: string;
  gender: string;
  state: StateTab;
}

const EMPTY_FILTERS: Filters = {
  search: '',
  areaId: '',
  teamNo: '',
  neighborhoodId: '',
  categoryId: '',
  categoryGroupId: '',
  riskLevel: '',
  gender: '',
  state: '',
};

function riskTag(level: RiskLevel) {
  const meta = RISK_LEVELS[level];
  return (
    <span className="tag" style={{ ['--c' as string]: meta.color }}>
      {meta.label}
    </span>
  );
}

function statusTag(status: ManagementStatus) {
  const meta = MANAGEMENT_STATUS[status];
  return (
    <span className="tag" style={{ ['--c' as string]: meta.color }}>
      {meta.label}
    </span>
  );
}

function categoryText(offender: Offender): string {
  const assignments = offender.categories ?? [];
  if (assignments.length > 0) {
    return assignments
      .map((item) => (item.groupName ? `${item.categoryName} · ${item.groupName}` : item.categoryName))
      .join(', ');
  }
  const extra = offender.extraData ?? {};
  const group = typeof extra.group === 'string' ? extra.group : '';
  const name = offender.categoryName ?? '—';
  return group ? `${name} · ${group}` : name;
}

/** Danh sách đối tượng theo giao diện mẫu cadk-source, nối API /offenders. */
export function OffendersListPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const permissions = user?.permissions ?? [];
  const canCreate = permissions.includes('offenders:create');
  const canDelete = permissions.includes('offenders:delete');

  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [openForm, setOpenForm] = useState(false);
  const [editing, setEditing] = useState<Offender | null>(null);
  const [deleting, setDeleting] = useState<Offender | null>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [busy, setBusy] = useState(false);

  const { data: areas = [] } = useAreas();
  const { data: categories = [] } = useOffenderCategories();

  const selectedCategory = categories.find((item) => item.id === filters.categoryId) ?? null;
  const categoryGroups = selectedCategory?.groups ?? [];

  const includeDeleted = filters.state === 'deleted';
  const debouncedSearch = useDebounce(filters.search.trim(), 350);

  const params = useMemo<OffenderListParams>(() => {
    const p: OffenderListParams = {
      page,
      limit: PAGE_LIMIT,
      sort: '-createdAt',
      includeDeleted: includeDeleted || undefined,
      search: debouncedSearch || undefined,
      areaId: filters.areaId || undefined,
      neighborhoodId: filters.neighborhoodId || undefined,
      categoryId: filters.categoryId || undefined,
      categoryGroupId: filters.categoryGroupId || undefined,
      riskLevel: filters.riskLevel || undefined,
      gender: filters.gender || undefined,
      teamNo: filters.teamNo ? Number(filters.teamNo) : undefined,
    };
    if (filters.state === 'live') p.status = 'DANG_QUAN_LY';
    if (filters.state === 'deleted') p.status = 'DA_XOA_DIEN';
    return p;
  }, [
    page,
    filters.areaId,
    filters.neighborhoodId,
    filters.categoryId,
    filters.categoryGroupId,
    filters.riskLevel,
    filters.gender,
    filters.teamNo,
    filters.state,
    includeDeleted,
    debouncedSearch,
  ]);

  const { data, isLoading, refetch } = useOffendersList(params);
  const softDelete = useSoftDeleteOffender();
  const restore = useRestoreOffender();

  const items = data?.items ?? [];
  const total = data?.meta.total ?? 0;
  const totalPages = data?.meta.totalPages ?? 1;

  const { data: neighborhoods = [] } = useNeighborhoods(filters.areaId || undefined);

  const setFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setPage(1);
    setFilters((prev) => {
      const next = { ...prev, [key]: value };
      if (key === 'areaId') next.neighborhoodId = '';
      return next;
    });
  };

  const resetFilters = () => {
    setPage(1);
    setFilters(EMPTY_FILTERS);
  };

  const openCreate = () => {
    setEditing(null);
    setOpenForm(true);
  };

  const openEdit = (offender: Offender) => {
    setEditing(offender);
    setOpenForm(true);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await softDelete.mutateAsync({ id: deleting.id, reason: deleteReason.trim() || undefined });
      notifier.success('Đã chuyển hồ sơ sang trạng thái xoá mềm.');
      setDeleting(null);
      setDeleteReason('');
      await refetch();
    } catch (error) {
      notifier.error(error instanceof ApiClientError ? error.message : 'Xoá hồ sơ thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async (offender: Offender) => {
    const ok = await notifier.confirm({
      title: 'Khôi phục hồ sơ',
      content: `Khôi phục hồ sơ "${offender.fullName}" về trạng thái Đang quản lý?`,
      okText: 'Khôi phục',
    });
    if (!ok) return;
    try {
      await restore.mutateAsync(offender.id);
      notifier.success('Đã khôi phục hồ sơ.');
      await refetch();
    } catch (error) {
      notifier.error(error instanceof ApiClientError ? error.message : 'Khôi phục thất bại.');
    }
  };

  return (
    <>
      <PageHeader
        title="Đối tượng"
        subtitle={`${total} hồ sơ${filters.state === 'deleted' ? ' đã xoá mềm' : ' theo bộ lọc hiện tại'}`}
        actions={
          canCreate ? (
            <button type="button" className="btn pri" onClick={openCreate}>
              <AppSvgIcon name="plus" /> Thêm đối tượng
            </button>
          ) : undefined
        }
      />

      <div className="filters">
        <input
          data-f="q"
          placeholder="Tìm theo tên, CCCD, tên gọi khác, số điện thoại…"
          value={filters.search}
          onChange={(event) => setFilter('search', event.target.value)}
        />
        <select value={filters.areaId} onChange={(event) => setFilter('areaId', event.target.value)}>
          <option value="">Mọi xã, địa bàn</option>
          {areas.map((area) => (
            <option key={area.id} value={area.id}>
              {area.name}
            </option>
          ))}
        </select>
        <select value={filters.teamNo} onChange={(event) => setFilter('teamNo', event.target.value)}>
          <option value="">Mọi tổ địa bàn</option>
          {[1, 2, 3, 4].map((team) => (
            <option key={team} value={String(team)}>
              Tổ địa bàn {team}
            </option>
          ))}
        </select>
        <select
          value={filters.neighborhoodId}
          disabled={!filters.areaId}
          onChange={(event) => setFilter('neighborhoodId', event.target.value)}
        >
          <option value="">Mọi khu phố</option>
          {neighborhoods.map((neighborhood) => (
            <option key={neighborhood.id} value={neighborhood.id}>
              {neighborhood.name}
            </option>
          ))}
        </select>
        <select
          value={filters.categoryId}
          onChange={(event) => {
            const categoryId = event.target.value;
            setFilters((prev) => ({ ...prev, categoryId, categoryGroupId: '' }));
            setPage(1);
          }}
        >
          <option value="">Mọi diện</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {categoryGroups.length > 0 ? (
          <select
            value={filters.categoryGroupId}
            onChange={(event) => {
              setFilters((prev) => ({ ...prev, categoryGroupId: event.target.value }));
              setPage(1);
            }}
          >
            <option value="">Mọi nhóm thuộc diện</option>
            {categoryGroups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
          </select>
        ) : null}
        <select
          value={filters.riskLevel}
          onChange={(event) => setFilter('riskLevel', event.target.value)}
        >
          <option value="">Mọi mức</option>
          {Object.entries(RISK_LEVELS).map(([value, meta]) => (
            <option key={value} value={value}>
              {meta.label}
            </option>
          ))}
        </select>
        <select value={filters.gender} onChange={(event) => setFilter('gender', event.target.value)}>
          <option value="">Nam và nữ</option>
          <option value="NAM">Nam</option>
          <option value="NU">Nữ</option>
          <option value="KHAC">Khác</option>
        </select>
        <button type="button" className="btn sm" onClick={resetFilters}>
          Đặt lại
        </button>
      </div>

      <div className="card">
        <div className="states">
          {STATE_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              className={`btn sm ${filters.state === tab.value ? 'dark' : ''}`}
              onClick={() => setFilter('state', tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <table>
          <thead>
            <tr>
              <th>Đối tượng</th>
              <th className="hide-m">Diện</th>
              <th>Mức nguy cơ</th>
              <th className="hide-m">Trạng thái</th>
              <th className="hide-m">Cán bộ</th>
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
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={6}>
                  <div className="empty">Không có hồ sơ phù hợp</div>
                </td>
              </tr>
            ) : (
              items.map((offender) => {
                const hue = avatarHue(offender.fullName);
                const deleted = !!offender.deletedAt || offender.status === 'DA_XOA_DIEN';
                return (
                  <tr
                    key={offender.id}
                    className={deleted ? 'gone' : ''}
                    data-act="open"
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/offenders/${offender.id}`)}
                  >
                    <td>
                      <div className="who">
                        <OffenderAvatar
                          avatarUrl={offender.avatarUrl}
                          fullName={offender.fullName}
                          className="av"
                          fallbackClassName="av"
                          fallbackStyle={{
                            background: `linear-gradient(135deg,hsl(${hue} 55% 52%),hsl(${hue + 40} 55% 36%))`,
                          }}
                          fallback={avatarText(offender.fullName)}
                        />
                        <div>
                          <b>{offender.fullName}</b>
                          <small>
                            {offender.offenderCode} · {birthText(offender)}
                            {offender.cccd ? ` · CCCD ${offender.cccd}` : ''}
                          </small>
                          <small>
                            {offender.neighborhoodName ?? '—'}
                            {offender.areaName ? `, ${offender.areaName}` : ''}
                            {offender.teamNo ? ` · Tổ ${offender.teamNo}` : ''}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td className="hide-m">{categoryText(offender)}</td>
                    <td>{riskTag(offender.riskLevel)}</td>
                    <td className="hide-m">{statusTag(offender.status)}</td>
                    <td className="hide-m">{offender.assignedOfficerName ?? '—'}</td>
                    <td onClick={(event) => event.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        {!deleted && permissions.includes('offenders:update') ? (
                          <button
                            type="button"
                            className="btn sm"
                            onClick={() => openEdit(offender)}
                          >
                            Sửa
                          </button>
                        ) : null}
                        {deleted && canDelete ? (
                          <button
                            type="button"
                            className="btn ok sm"
                            onClick={() => void handleRestore(offender)}
                          >
                            Khôi phục
                          </button>
                        ) : null}
                        {!deleted && canDelete ? (
                          <button
                            type="button"
                            className="btn no sm"
                            onClick={() => {
                              setDeleteReason('');
                              setDeleting(offender);
                            }}
                          >
                            Xoá
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>

        {totalPages > 1 ? (
          <div
            className="acts"
            style={{ justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}
          >
            <span className="hint2" style={{ margin: 0 }}>
              Trang {page}/{totalPages} · {total} hồ sơ
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="btn sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                ‹ Trước
              </button>
              <button
                type="button"
                className="btn sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Sau ›
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <OffenderFormModal
        open={openForm}
        offender={editing}
        onClose={() => setOpenForm(false)}
        onSaved={async () => {
          setOpenForm(false);
          await refetch();
        }}
      />

      <AppModal
        open={!!deleting}
        title={`Xoá đối tượng: ${deleting?.fullName ?? ''}`}
        onClose={() => setDeleting(null)}
        onOk={() => void confirmDelete()}
        okText="Xoá"
        cancelText="Huỷ"
        confirmLoading={busy}
        width={520}
      >
        <p style={{ color: 'var(--mut)', marginBottom: 12 }}>
          Hồ sơ không mất mà chuyển sang <b>Đã đưa ra khỏi diện</b> (xoá mềm), giữ vĩnh viễn và có
          thể khôi phục.
        </p>
        <label className="fld">
          <span>Lý do xoá (bắt buộc)</span>
          <textarea
            rows={3}
            value={deleteReason}
            onChange={(event) => setDeleteReason(event.target.value)}
            placeholder="Ví dụ: Chuyển nơi cư trú"
            required
          />
        </label>
      </AppModal>
    </>
  );
}
