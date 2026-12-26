import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '@/core/auth';
import { ApiClientError } from '@/core/http';
import { notifier } from '@/core/notify';
import { avatarHue, avatarText } from '@/layouts/avatar';
import { PageHeader } from '@/layouts/AppShell';
import { AppModal } from '@/ui';
import {
  useRestoreSubject,
  useSoftDeleteSubject,
  useSubjectDetail,
  useSubjectsList,
} from './subjects.api';
import {
  birthText,
  formatVnDate,
  GENDER_LABELS,
  MANAGEMENT_STATUS,
  RISK_LEVELS,
} from './subjects.constants';
import { SubjectFormModal } from './SubjectFormModal';

function InfoRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <small>{label}</small>
      {value && value.trim() ? value : '—'}
    </div>
  );
}

/** Chi tiết đối tượng theo giao diện mẫu cadk-source, nối API /subjects. */
export function SubjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const permissions = useAuthStore((state) => state.user?.permissions) ?? [];

  const { data: subject, isLoading, isError, error, refetch } = useSubjectDetail(id);
  const softDelete = useSoftDeleteSubject();
  const restore = useRestoreSubject();

  const [openForm, setOpenForm] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [busy, setBusy] = useState(false);

  const cccd = subject?.cccd ?? '';
  const duplicateParams = useMemo(
    () => ({
      page: 1,
      limit: 5,
      filters: cccd ? JSON.stringify({ cccd: { eq: cccd } }) : undefined,
    }),
    [cccd],
  );
  const { data: duplicateList } = useSubjectsList(duplicateParams, { enabled: !!cccd });

  const duplicates = cccd
    ? (duplicateList?.items ?? []).filter((item) => item.id !== subject?.id)
    : [];

  const handleDelete = async () => {
    if (!subject) return;
    if (!deleteReason.trim()) {
      notifier.warning('Vui lòng nêu lý do xoá.');
      return;
    }
    setBusy(true);
    try {
      await softDelete.mutateAsync({ id: subject.id, reason: deleteReason.trim() });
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
    if (!subject) return;
    try {
      await restore.mutateAsync(subject.id);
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

  if (isError || !subject) {
    return (
      <>
        <PageHeader title="Không tìm thấy hồ sơ" />
        <div className="card">
          <div className="empty">
            {error instanceof Error ? error.message : 'Hồ sơ không tồn tại hoặc đã bị xoá.'}
          </div>
          <div className="acts" style={{ justifyContent: 'center' }}>
            <button type="button" className="btn" onClick={() => navigate('/subjects')}>
              ← Danh sách
            </button>
          </div>
        </div>
      </>
    );
  }

  const deleted = !!subject.deletedAt || subject.status === 'DA_XOA_DIEN';
  const canEdit = !deleted && permissions.includes('subjects:update');
  const canDelete = !deleted && permissions.includes('subjects:delete');
  const canRestore = deleted && permissions.includes('subjects:delete');
  const risk = RISK_LEVELS[subject.riskLevel];
  const status = MANAGEMENT_STATUS[subject.status];
  const hue = avatarHue(subject.fullName);
  const extra = subject.extraData ?? {};
  const rep = (extra.rep as { name?: string; role?: string; phone?: string } | undefined) ?? {};
  const group = typeof extra.group === 'string' ? extra.group : '';

  const daysManaged = Math.max(
    0,
    Math.round((new Date().getTime() - new Date(subject.createdAt).getTime()) / 86_400_000),
  );

  return (
    <>
      <PageHeader
        title="Chi tiết đối tượng"
        subtitle={`${subject.neighborhoodName ?? '—'} · ${subject.areaName ?? '—'}${
          subject.teamNo ? ` · Tổ địa bàn ${subject.teamNo}` : ''
        }`}
        actions={
          <>
            <button type="button" className="btn" onClick={() => navigate('/subjects')}>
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
        {subject.avatarUrl ? (
          <img className="photo" src={subject.avatarUrl} alt={`Ảnh chân dung ${subject.fullName}`} />
        ) : (
          <span
            className="av"
            style={{
              background: `linear-gradient(135deg,hsl(${hue} 55% 52%),hsl(${hue + 40} 55% 36%))`,
            }}
          >
            {avatarText(subject.fullName)}
          </span>
        )}
        <div style={{ flex: 1, minWidth: 180 }}>
          <h2>{subject.fullName}</h2>
          <small>
            {subject.subjectCode} · {GENDER_LABELS[subject.gender]} · Sinh {birthText(subject)}
            {subject.cccd ? ` · CCCD ${subject.cccd}` : ''}
          </small>
          <small>
            {subject.neighborhoodName ?? '—'}
            {subject.areaName ? `, ${subject.areaName}` : ''} · Quản lý {daysManaged} ngày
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
          <b>Hồ sơ đã xoá mềm</b> · Ngày xoá: {formatVnDate(subject.deletedAt)}
          <br />
          <small>Hồ sơ được giữ vĩnh viễn, có thể khôi phục về trạng thái Đang quản lý.</small>
        </div>
      ) : null}

      <div className="cols">
        <div className="stack">
          <div className="card">
            <h3>Lý lịch cá nhân</h3>
            <div className="info">
              <InfoRow label="Họ và tên" value={subject.fullName} />
              <InfoRow label="Tên gọi khác" value={subject.aliases} />
              <InfoRow label="Giới tính" value={GENDER_LABELS[subject.gender]} />
              <InfoRow label="Ngày sinh" value={birthText(subject)} />
              <InfoRow label="CCCD" value={subject.cccd} />
              <InfoRow label="Quốc tịch" value={subject.nationality} />
              <InfoRow label="Dân tộc" value={subject.ethnicity} />
              <InfoRow label="Số điện thoại" value={subject.phone} />
              <InfoRow label="Nghề nghiệp" value={subject.occupation} />
              <InfoRow label="Quê quán" value={subject.hometown} />
              <div style={{ gridColumn: '1 / -1' }}>
                <small>Nơi thường trú</small>
                {subject.permanentAddress || '—'}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <small>Tạm trú / Nơi ở hiện tại</small>
                {subject.temporaryAddress || '—'}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <small>Ghi chú biểu hiện</small>
                {subject.identifyingMarks || '—'}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <small>Ghi chú khác</small>
                {subject.note || '—'}
              </div>
            </div>
          </div>

          <div className="card">
            <h3>Diện đối tượng</h3>
            <div className="item">
              <div>
                <b>{subject.categoryName ?? '—'}</b>
                {group ? <small>{group}</small> : null}
                {subject.categoryCode ? <small>Mã diện: {subject.categoryCode}</small> : null}
              </div>
            </div>
          </div>
        </div>

        <div className="stack">
          <div className="card">
            <h3>Quản lý &amp; địa bàn</h3>
            <div className="item">
              <div>
                <small>Địa bàn (xã)</small>
                <b>{subject.areaName ?? '—'}</b>
                {subject.areaCode ? <small>Mã: {subject.areaCode}</small> : null}
              </div>
            </div>
            <div className="item">
              <div>
                <small>Khu phố</small>
                <b>{subject.neighborhoodName ?? '—'}</b>
              </div>
            </div>
            <div className="item">
              <div>
                <small>Tổ địa bàn</small>
                <b>{subject.teamNo ? `Tổ ${subject.teamNo}` : '—'}</b>
              </div>
            </div>
            <div className="item">
              <div>
                <small>Cán bộ phụ trách</small>
                <b>{subject.assignedOfficerName ?? 'Chưa giao'}</b>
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
                <b>{formatVnDate(subject.createdAt)}</b>
              </div>
            </div>
            <div className="item">
              <div>
                <small>Cập nhật gần nhất</small>
                <b>{formatVnDate(subject.updatedAt)}</b>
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
                href={`/subjects/${item.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  navigate(`/subjects/${item.id}`);
                }}
              >
                {item.fullName}
              </a>
            </span>
          ))}
        </div>
      ) : null}

      <SubjectFormModal
        open={openForm}
        subject={subject}
        onClose={() => setOpenForm(false)}
        onSaved={async () => {
          setOpenForm(false);
          await refetch();
        }}
      />

      <AppModal
        open={openDelete}
        title={`Xoá đối tượng: ${subject.fullName}`}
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
