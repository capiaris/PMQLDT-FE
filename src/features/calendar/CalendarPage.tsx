import { useMemo, useState } from 'react';
import { useAuthStore } from '@/core/auth';
import { ApiClientError } from '@/core/http';
import { notifier } from '@/core/notify';
import { RISK_LEVELS } from '@/features/offenders/offenders.constants';
import { avatarHue, avatarText } from '@/layouts/avatar';
import { AppModal, AppSvgIcon } from '@/ui';
import { useReviewSchedule, useSchedulesList, useSoftDeleteSchedule } from './calendar.api';
import {
  SCHEDULE_STATUS,
  type CareSchedule,
  type ScheduleStatus,
} from './calendar.types';
import {
  buildMonthGrid,
  buildReminders,
  dueSessions,
  formatVnDate,
  formatVnDateShort,
  monthKeyOf,
  pendingApprovals,
  sessionTimeRange,
  todayIso,
  WEEKDAYS,
} from './calendar.utils';
import { ScheduleCreateModal } from './ScheduleCreateModal';

function StatusTag({ status }: { status: ScheduleStatus }) {
  const meta = SCHEDULE_STATUS[status];
  return (
    <span className="tag" style={{ ['--c' as string]: meta.color }}>
      {meta.label}
    </span>
  );
}

function RiskTag({ level }: { level: CareSchedule['offenderRiskLevel'] }) {
  if (!level) return <>—</>;
  const meta = RISK_LEVELS[level];
  return (
    <span className="tag" style={{ ['--c' as string]: meta.color }}>
      {meta.label}
    </span>
  );
}

function scheduleArea(schedule: CareSchedule): string {
  return [schedule.neighborhoodName, schedule.areaName].filter(Boolean).join(', ') || '—';
}

/** Trang Lịch cảm hoá nối API `/schedules`: lưới tháng, nhắc việc / lịch cần duyệt, danh sách buổi và popup xếp lịch. */
export function CalendarPage() {
  const user = useAuthStore((state) => state.user);
  const permissions = user?.permissions ?? [];
  const canCreate = permissions.includes('schedules:create');
  const canDelete = permissions.includes('schedules:delete');
  const canApprove = permissions.includes('schedules:approve');
  /** Lãnh đạo / chỉ huy: cột phải thay "Nhắc việc" bằng "Lịch cần duyệt". */
  const isCommander = user?.role === 'COMMANDER';

  const [month, setMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<CareSchedule | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createDate, setCreateDate] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const today = todayIso();
  const monthKey = monthKeyOf(month.year, month.month);

  const { data: scheduleData, isLoading } = useSchedulesList({ monthKey, limit: 100 });
  const sessions = useMemo(() => scheduleData?.items ?? [], [scheduleData]);

  const deleteMutation = useSoftDeleteSchedule();
  const approveMutation = useReviewSchedule('approve');
  const rejectMutation = useReviewSchedule('reject');

  const cells = useMemo(() => buildMonthGrid(month.year, month.month), [month]);
  const reminders = useMemo(() => buildReminders(sessions), [sessions]);
  const due = useMemo(() => dueSessions(sessions), [sessions]);
  const approvals = useMemo(() => pendingApprovals(sessions), [sessions]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CareSchedule[]>();
    sessions
      .filter((x) => x.status !== 'CANCELLED')
      .forEach((x) => {
        const list = map.get(x.date) ?? [];
        list.push(x);
        map.set(x.date, list);
      });
    for (const list of map.values()) {
      list.sort((a, b) => a.startTime.localeCompare(b.startTime));
    }
    return map;
  }, [sessions]);

  const shiftMonth = (delta: number) => {
    setMonth((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  const openCreateModal = (date: string | null = null) => {
    if (!canCreate) {
      notifier.warning('Bạn không có quyền xếp lịch cảm hoá.');
      return;
    }
    setCreateDate(date);
    setCreateOpen(true);
  };

  const handleDayClick = (cell: { iso: string; inMonth: boolean }) => {
    const list = eventsByDate.get(cell.iso) ?? [];
    if (list.length > 0) {
      setSelectedDate(cell.iso);
      return;
    }
    if (!cell.inMonth) return;
    if (cell.iso < today) {
      notifier.info(`Ngày ${formatVnDate(cell.iso)} đã qua.`);
      return;
    }
    if (!canCreate) {
      notifier.info(`Chưa có lịch ngày ${formatVnDate(cell.iso)}.`);
      return;
    }
    openCreateModal(cell.iso);
  };

  const handleDeleteSession = async (session: CareSchedule) => {
    setDeletingId(session.id);
    try {
      await deleteMutation.mutateAsync(session.id);
      notifier.success(`Đã huỷ lịch của ${session.offenderName} ngày ${formatVnDate(session.date)}.`);
      setActiveSession(null);
    } catch (error) {
      notifier.error(
        error instanceof ApiClientError ? error.message : 'Không thể huỷ lịch, vui lòng thử lại.',
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleReview = async (session: CareSchedule, decision: 'approve' | 'reject') => {
    setReviewingId(session.id);
    try {
      await (decision === 'approve' ? approveMutation : rejectMutation).mutateAsync(session.id);
      notifier.success(
        decision === 'approve'
          ? `Đã duyệt lịch của ${session.offenderName} ngày ${formatVnDate(session.date)}.`
          : `Đã không duyệt lịch của ${session.offenderName} ngày ${formatVnDate(session.date)}.`,
      );
      setActiveSession(null);
    } catch (error) {
      notifier.error(
        error instanceof ApiClientError
          ? error.message
          : 'Không thể xử lý duyệt lịch, vui lòng thử lại.',
      );
    } finally {
      setReviewingId(null);
    }
  };

  const renderDayModal = () => {
    if (!selectedDate) return null;
    const list = eventsByDate.get(selectedDate) ?? [];
    return (
      <AppModal
        open
        title={`Lịch ngày ${formatVnDate(selectedDate)}`}
        onClose={() => setSelectedDate(null)}
        footer={null}
        width={480}
      >
        {list.map((x) => (
          <button
            key={x.id}
            type="button"
            className="item"
            style={{ width: '100%', textAlign: 'left', background: 'none', border: 0 }}
            onClick={() => {
              setSelectedDate(null);
              setActiveSession(x);
            }}
          >
            <div>
              <b>
                {sessionTimeRange(x)} · {x.offenderName}
              </b>
              <small>{scheduleArea(x)}</small>
            </div>
            <StatusTag status={x.status} />
          </button>
        ))}
      </AppModal>
    );
  };

  const renderSessionModal = () => {
    if (!activeSession) return null;
    const x = activeSession;
    const isPending = x.status === 'PENDING';
    return (
      <AppModal
        open
        title={x.offenderName}
        onClose={() => setActiveSession(null)}
        footer={null}
        width={520}
      >
        <p className="cur">
          <b>
            {formatVnDate(x.date)} · {sessionTimeRange(x)}
          </b>{' '}
          <StatusTag status={x.status} />
          <br />
          Mức <RiskTag level={x.offenderRiskLevel} /> · {scheduleArea(x)}
        </p>
        <p className="cur">
          Cán bộ phụ trách: <b>{x.officerName ?? '—'}</b>
          <br />
          Cán bộ lên lịch: <b>{x.createdByName ?? x.officerName ?? '—'}</b>
          {x.offenderCode ? (
            <>
              <br />
              Mã hồ sơ: <b>{x.offenderCode}</b>
            </>
          ) : null}
          {x.location ? (
            <>
              <br />
              Địa điểm: <b>{x.location}</b>
            </>
          ) : null}
          {x.note ? (
            <>
              <br />
              Ghi chú: {x.note}
            </>
          ) : null}
        </p>
        <div className="acts" style={{ justifyContent: 'flex-start' }}>
          {canApprove && isPending ? (
            <>
              <button
                type="button"
                className="btn ok"
                onClick={() => void handleReview(x, 'approve')}
                disabled={reviewingId === x.id}
              >
                <AppSvgIcon name="check" />
                {reviewingId === x.id ? 'Đang xử lý...' : 'Duyệt'}
              </button>
              <button
                type="button"
                className="btn no"
                onClick={() => void handleReview(x, 'reject')}
                disabled={reviewingId === x.id}
              >
                {reviewingId === x.id ? 'Đang xử lý...' : 'Không duyệt'}
              </button>
            </>
          ) : null}
          {canDelete &&
          x.status !== 'CANCELLED' &&
          (!(x.status === 'PLANNED' || x.status === 'DONE') || canApprove) ? (
            <button
              type="button"
              className="btn pri"
              onClick={() => void handleDeleteSession(x)}
              disabled={deletingId === x.id}
            >
              {deletingId === x.id ? 'Đang huỷ...' : 'Huỷ lịch'}
            </button>
          ) : null}
        </div>
      </AppModal>
    );
  };

  return (
    <>
      <header>
        <div>
          <h1>Lịch cảm hoá</h1>
          <p>
            Hôm nay {formatVnDate(today)} ·{' '}
            {isCommander
              ? `${approvals.length} lịch cần duyệt`
              : `${reminders.length} nhắc việc`}
          </p>
        </div>
        <div className="acts">
          {canCreate ? (
            <button type="button" className="btn pri" onClick={() => openCreateModal(null)}>
              <AppSvgIcon name="plus" /> Xếp lịch tháng
            </button>
          ) : null}
        </div>
      </header>

      {due.length > 0 ? (
        <div className="card due">
          <h3>Cần nộp minh chứng và chấm điểm ({due.length})</h3>
          {due.map((x) => (
            <div className="item" key={x.id}>
              <div>
                <b>{x.offenderName}</b>
                <small>
                  {sessionTimeRange(x)} · {formatVnDate(x.date)}
                </small>
              </div>
              <button type="button" className="btn pri sm" onClick={() => setActiveSession(x)}>
                <AppSvgIcon name="clip" /> Xem chi tiết
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <div className="cols">
        <div className="card">
          <div className="calhead">
            <button
              type="button"
              className="btn sm"
              onClick={() => shiftMonth(-1)}
              aria-label="Tháng trước"
            >
              ‹
            </button>
            <b>
              Tháng {month.month + 1}/{month.year}
            </b>
            <button
              type="button"
              className="btn sm"
              onClick={() => shiftMonth(1)}
              aria-label="Tháng sau"
            >
              ›
            </button>
          </div>
          <div className="cal">
            {WEEKDAYS.map((d) => (
              <div className="dow" key={d}>
                {d}
              </div>
            ))}
            {cells.map((cell) => {
              const list = eventsByDate.get(cell.iso) ?? [];
              return (
                <div
                  key={cell.iso}
                  className={`day${cell.inMonth ? '' : ' off'}${cell.isToday ? ' today' : ''}`}
                  onClick={() => handleDayClick(cell)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') handleDayClick(cell);
                  }}
                >
                  <i>{cell.day}</i>
                  {list.map((x) => (
                    <span
                      key={x.id}
                      className="ev"
                      style={{ ['--c' as string]: SCHEDULE_STATUS[x.status].color }}
                      onClick={(event) => {
                        event.stopPropagation();
                        setActiveSession(x);
                      }}
                    >
                      {x.startTime.slice(0, 2)}h{' '}
                      {x.offenderName.split(' ').slice(-2).join(' ')}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
          <div className="legend">
            {Object.values(SCHEDULE_STATUS)
              .filter((s) => s.label !== SCHEDULE_STATUS.CANCELLED.label)
              .map((s) => (
                <span key={s.label}>
                  <i style={{ ['--c' as string]: s.color }} />
                  {s.label}
                </span>
              ))}
          </div>
        </div>

        {isCommander ? (
          <div className="card">
            <h3>Lịch cần duyệt ({approvals.length})</h3>
            {approvals.length === 0 ? (
              <div className="empty">Không có lịch chờ duyệt</div>
            ) : (
              approvals.map((x) => (
                <div className="item" key={x.id}>
                  <span className="bell" style={{ ['--c' as string]: SCHEDULE_STATUS.PENDING.color }}>
                    <AppSvgIcon name="cal" />
                  </span>
                  <div>
                    <b>{x.offenderName}</b>
                    <small>
                      {formatVnDate(x.date)} · {x.startTime}
                    </small>
                    <small>Cán bộ lên lịch: {x.createdByName ?? x.officerName ?? '—'}</small>
                  </div>
                  <div className="acts" style={{ flex: 'none', flexWrap: 'nowrap' }}>
                    <button
                      type="button"
                      className="btn ok sm"
                      onClick={() => void handleReview(x, 'approve')}
                      disabled={reviewingId === x.id}
                      aria-label="Duyệt"
                    >
                      <AppSvgIcon name="check" />
                    </button>
                    <button
                      type="button"
                      className="btn no sm"
                      onClick={() => void handleReview(x, 'reject')}
                      disabled={reviewingId === x.id}
                      aria-label="Không duyệt"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="card">
            <h3>Nhắc việc</h3>
            {reminders.length === 0 ? (
              <div className="empty">Không có việc cần nhắc</div>
            ) : (
              reminders.map((r, index) => (
                <div className="item" key={`${r.title}-${index}`}>
                  <span className="bell" style={{ ['--c' as string]: r.color }}>
                    <AppSvgIcon name="bell" />
                  </span>
                  <div>
                    <b>{r.title}</b>
                    <small>{r.subtitle}</small>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3>Phiên cảm hoá trong tháng</h3>
        <p className="hint2">
          Danh sách phiên của tháng {month.month + 1}/{month.year}
        </p>
        <table>
          <thead>
            <tr>
              <th>Đối tượng</th>
              <th>Ngày</th>
              <th>Giờ</th>
              <th className="hide-m">Cán bộ lên lịch</th>
              <th className="hide-m">Địa bàn</th>
              <th>Mức</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={7}>
                  <div className="empty">Đang tải lịch cảm hoá...</div>
                </td>
              </tr>
            ) : sessions.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <div className="empty">Không có phiên nào trong tháng này</div>
                </td>
              </tr>
            ) : (
              sessions.map((x) => {
                const hue = avatarHue(x.offenderName);
                return (
                  <tr
                    key={x.id}
                    onClick={() => setActiveSession(x)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td>
                      <div className="who">
                        <span
                          className="av"
                          style={{
                            background: `linear-gradient(135deg,hsl(${hue} 55% 52%),hsl(${hue + 40} 55% 36%))`,
                          }}
                        >
                          {avatarText(x.offenderName)}
                        </span>
                        <div>
                          <b>{x.offenderName}</b>
                          <small>{x.offenderCode ?? '—'}</small>
                        </div>
                      </div>
                    </td>
                    <td>{formatVnDateShort(x.date)}</td>
                    <td>{sessionTimeRange(x)}</td>
                    <td className="hide-m">{x.createdByName ?? x.officerName ?? '—'}</td>
                    <td className="hide-m">{scheduleArea(x)}</td>
                    <td>
                      <RiskTag level={x.offenderRiskLevel} />
                    </td>
                    <td>
                      <StatusTag status={x.status} />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {renderDayModal()}
      {renderSessionModal()}

      {createOpen ? (
        <ScheduleCreateModal
          open
          initialMonthKey={monthKey}
          initialDate={createDate}
          onClose={() => setCreateOpen(false)}
          onCreated={(created) => {
            // Đưa lịch về đúng tháng của buổi vừa tạo để thấy ngay trên lưới.
            const createdMonthKey = created[0]?.monthKey;
            if (createdMonthKey && createdMonthKey !== monthKey) {
              const [y, m] = createdMonthKey.split('-').map(Number);
              if (y && m) setMonth({ year: y, month: m - 1 });
            }
          }}
        />
      ) : null}
    </>
  );
}
