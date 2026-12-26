import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '@/core/auth';
import { ApiClientError } from '@/core/http';
import { notifier } from '@/core/notify';
import { avatarHue, avatarText } from '@/layouts/avatar';
import { PageHeader } from '@/layouts/AppShell';
import { AppModal } from '@/ui';
import {
  useRestoreOffender,
  useSoftDeleteOffender,
  useOffenderDetail,
  useOffendersList,
} from './offenders.api';
import {
  birthText,
  formatVnDate,
  GENDER_LABELS,
  MANAGEMENT_STATUS,
  RISK_LEVELS,
} from './offenders.constants';
import { OffenderAvatar } from './OffenderAvatar';
import { OffenderFormModal } from './OffenderFormModal';

function InfoRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <small>{label}</small>
      {value && value.trim() ? value : '—'}
    </div>
  );
}

/** Chi tiết đối tượng theo giao diện mẫu cadk-source, nối API /offenders. */
export function OffenderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const permissions = useAuthStore((state) => state.user?.permissions) ?? [];

  const { data: offender, isLoading, isError, error, refetch } = useOffenderDetail(id);
  const softDelete = useSoftDeleteOffender();
  const restore = useRestoreOffender();

  const [openForm, setOpenForm] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [busy, setBusy] = useState(false);

  const cccd = offender?.cccd ?? '';
  const duplicateParams = useMemo(
    () => ({
      page: 1,
      limit: 5,
      filters: cccd ? JSON.stringify({ cccd: { eq: cccd } }) : undefined,
    }),
    [cccd],
  );
  const { data: duplicateList } = useOffendersList(duplicateParams, { enabled: !!cccd });

  const duplicates = cccd
    ? (duplicateList?.items ?? []).filter((item) => item.id !== offender?.id)
    : [];

  const handleDelete = async () => {
    if (!offender) return;
    if (!deleteReason.trim()) {
      notifier.warning('Vui lòng nêu lý do xoá.');
      return;
    }
    setBusy(true);
    try {
      await softDelete.mutateAsync({ id: offender.id, reason: deleteReason.trim() });
      notifier.success('Đã chuyển hồ sơ sang trạng thái xoá mềm.');
      setOpenDelete(false);
      setDeleteReason('');
      await refetch();
    } catch (err) {
      notifier.error(err instanceof ApiClientError ? err.message : 'Xoá hồ sơ thất bại.');
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async () => {
    if (!offender) return;
    try {
      await restore.mutateAsync(offender.id);
      notifier.success('Đã khôi phục hồ sơ.');
      await refetch();
    } catch (err) {
      notifier.error(err instanceof ApiClientError ? err.message : 'Khôi phục thất bại.');
    }
  };

  if (isLoading) {
    return (
      <>
        <PageHeader title="Chi tiết đối tượng" />
        <div className="card">
          <div className="empty">Đang tải…</div>
        </div>
      </>
    );
  }

  if (isError || !offender) {
    return (
      <>
        <PageHeader title="Không tìm thấy hồ sơ" />
        <div className="card">
          <div className="empty">
            {error instanceof Error ? error.message : 'Hồ sơ không tồn tại hoặc đã bị xoá.'}
          </div>
          <div className="acts" style={{ justifyContent: 'center' }}>
            <button type="button" className="btn" onClick={() => navigate('/offenders')}>
              ← Danh sách
            </button>
          </div>
        </div>
      </>
    );
  }

  const deleted = !!offender.deletedAt || offender.status === 'DA_XOA_DIEN';
  const canEdit = !deleted && permissions.includes('offenders:update');
  const canDelete = !deleted && permissions.includes('offenders:delete');
  const canRestore = deleted && permissions.includes('offenders:delete');
  const risk = RISK_LEVELS[offender.riskLevel];
  const status = MANAGEMENT_STATUS[offender.status];
  const hue = avatarHue(offender.fullName);
  const extra = offender.extraData ?? {};
  const rep = (extra.rep as { name?: string; role?: string; phone?: string } | undefined) ?? {};
  const group = typeof extra.group === 'string' ? extra.group : '';
  const categoryList =
    offender.categories && offender.categories.length > 0
      ? offender.categories
      : [
          {
            categoryId: offender.categoryId,
            categoryCode: offender.categoryCode ?? '',
            categoryName: offender.categoryName ?? '—',
            categoryColor: offender.categoryColor ?? null,
            groupId: null,
            groupCode: null,
            groupName: group || null,
          },
        ];

  const daysManaged = Math.max(
    0,
    Math.round((new Date().getTime() - new Date(offender.createdAt).getTime()) / 86_400_000),
  );

  return (
    <>
      <PageHeader
        title="Chi tiết đối tượng"
        subtitle={`${offender.neighborhoodName ?? '—'} · ${offender.areaName ?? '—'}${
          offender.teamNo ? ` · Tổ địa bàn ${offender.teamNo}` : ''
        }`}
        actions={
          <>
            <button type="button" className="btn" onClick={() => navigate('/offenders')}>
              ← Danh sách
            </button>
            {canEdit ? (
              <button type="button" className="btn" onClick={() => setOpenForm(true)}>
                Sửa hồ sơ
              </button>
            ) : null}
            {canDelete ? (
              <button
                type="button"
                className="btn no"
                onClick={() => {
                  setDeleteReason('');
                  setOpenDelete(true);
                }}
              >
                Xoá
              </button>
            ) : null}
            {canRestore ? (
              <button type="button" className="btn ok" onClick={() => void handleRestore()}>
                Khôi phục
              </button>
            ) : null}
          </>
        }
      />

      <div className="card profile">
        <OffenderAvatar
          avatarUrl={offender.avatarUrl}
          fullName={offender.fullName}
          className="photo"
          fallbackClassName="av"
          fallbackStyle={{
            background: `linear-gradient(135deg,hsl(${hue} 55% 52%),hsl(${hue + 40} 55% 36%))`,
          }}
          fallback={avatarText(offender.fullName)}
        />
        <div style={{ flex: 1, minWidth: 180 }}>
          <h2>{offender.fullName}</h2>
          <small>
            {offender.offenderCode} · {GENDER_LABELS[offender.gender]} · Sinh {birthText(offender)}
            {offender.cccd ? ` · CCCD ${offender.cccd}` : ''}
          </small>
          <small>
            {offender.neighborhoodName ?? '—'}
            {offender.areaName ? `, ${offender.areaName}` : ''} · Quản lý {daysManaged} ngày
          </small>
        </div>
        <span className="tag" style={{ ['--c' as string]: risk.color }}>
          Mức {risk.label}
        </span>
        <span className="tag" style={{ ['--c' as string]: status.color }}>
          {status.label}
        </span>
      </div>

      {deleted ? (
        <div className="note" style={{ ['--c' as string]: '#8a94a6' }}>
          <b>Hồ sơ đã xoá mềm</b> · Ngày xoá: {formatVnDate(offender.deletedAt)}
          <br />
          <small>Hồ sơ được giữ vĩnh viễn, có thể khôi phục về trạng thái Đang quản lý.</small>
        </div>
      ) : null}

      <div className="cols">
        <div className="stack">
          <div className="card">
            <h3>Lý lịch cá nhân</h3>
            <div className="info">
              <InfoRow label="Họ và tên" value={offender.fullName} />
              <InfoRow label="Tên gọi khác" value={offender.aliases} />
              <InfoRow label="Giới tính" value={GENDER_LABELS[offender.gender]} />
              <InfoRow label="Ngày sinh" value={birthText(offender)} />
              <InfoRow label="CCCD" value={offender.cccd} />
              <InfoRow label="Quốc tịch" value={offender.nationality} />
              <InfoRow label="Dân tộc" value={offender.ethnicity} />
              <InfoRow label="Số điện thoại" value={offender.phone} />
              <InfoRow label="Nghề nghiệp" value={offender.occupation} />
              <InfoRow label="Quê quán" value={offender.hometown} />
              <div style={{ gridColumn: '1 / -1' }}>
                <small>Nơi thường trú</small>
                {offender.permanentAddress || '—'}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <small>Tạm trú / Nơi ở hiện tại</small>
                {offender.temporaryAddress || '—'}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <small>Ghi chú biểu hiện</small>
                {offender.identifyingMarks || '—'}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <small>Ghi chú khác</small>
                {offender.note || '—'}
              </div>
            </div>
          </div>

          <div className="card">
            <h3>Diện đối tượng</h3>
            {categoryList.map((item) => (
              <div key={item.categoryId} className="item">
                <div>
                  <b>{item.categoryName}</b>
                  {item.groupName ? <small>{item.groupName}</small> : null}
                  {item.categoryCode ? <small>Mã diện: {item.categoryCode}</small> : null}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <h3>Quản lý &amp; địa bàn</h3>
            <div className="item">
              <div>
                <small>Địa bàn (xã)</small>
                <b>{offender.areaName ?? '—'}</b>
                {offender.areaCode ? <small>Mã: {offender.areaCode}</small> : null}
              </div>
            </div>
            <div className="item">
              <div>
                <small>Khu phố</small>
                <b>{offender.neighborhoodName ?? '—'}</b>
              </div>
            </div>
            <div className="item">
              <div>
                <small>Tổ địa bàn</small>
                <b>{offender.teamNo ? `Tổ ${offender.teamNo}` : '—'}</b>
              </div>
            </div>
            <div className="item">
              <div>
                <small>Cán bộ phụ trách</small>
                <b>{offender.assignedOfficerName ?? 'Chưa giao'}</b>
              </div>
            </div>
            <div className="item">
              <div>
                <small>Mức nguy cơ</small>
                <b>{risk.label}</b>
              </div>
            </div>
            <div className="item">
              <div>
                <small>Trạng thái quản lý</small>
                <b>{status.label}</b>
              </div>
            </div>
          </div>

          <div className="card">
            <h3>Đại diện khu phố</h3>
            {rep.name ? (
              <div className="item">
                <div>
                  <b>{rep.name}</b>
                  <small>
                    {[rep.role, rep.phone].filter(Boolean).join(' · ') || '—'}
                  </small>
                </div>
              </div>
            ) : (
              <div className="empty">Chưa có</div>
            )}
          </div>

          <div className="card">
            <h3>Thời gian hồ sơ</h3>
            <div className="item">
              <div>
                <small>Ngày tạo</small>
                <b>{formatVnDate(offender.createdAt)}</b>
              </div>
            </div>
            <div className="item">
              <div>
                <small>Cập nhật gần nhất</small>
                <b>{formatVnDate(offender.updatedAt)}</b>
              </div>
            </div>
          </div>
        </div>
      </div>

      {duplicates.length > 0 ? (
        <div className="note" style={{ ['--c' as string]: '#e5566a', marginTop: 16 }}>
          <b>Trùng CCCD</b> với hồ sơ:{' '}
          {duplicates.map((item, index) => (
            <span key={item.id}>
              {index > 0 ? ', ' : ''}
              <a
                href={`/offenders/${item.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  navigate(`/offenders/${item.id}`);
                }}
              >
                {item.fullName}
              </a>
            </span>
          ))}
        </div>
      ) : null}

      <OffenderFormModal
        open={openForm}
        offender={offender}
        onClose={() => setOpenForm(false)}
        onSaved={async () => {
          setOpenForm(false);
          await refetch();
        }}
      />

      <AppModal
        open={openDelete}
        title={`Xoá đối tượng: ${offender.fullName}`}
        onClose={() => setOpenDelete(false)}
        onOk={() => void handleDelete()}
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
            required
          />
        </label>
      </AppModal>
    </>
  );
}
