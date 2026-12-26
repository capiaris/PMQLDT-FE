import { useMemo, useState } from 'react';
import { useAuthStore } from '@/core/auth';
import { ApiClientError } from '@/core/http';
import { notifier } from '@/core/notify';
import { useOffendersList } from '@/features/offenders/offenders.api';
import { RISK_LEVELS } from '@/features/offenders/offenders.constants';
import { AppModal, AppSelect } from '@/ui';
import { useCreateSchedules, useUnavailableDates } from './calendar.api';
import type { CareSchedule, CreateScheduleSessionPayload } from './calendar.types';
import { buildMonthGrid, formatVnDate, todayIso, WEEKDAYS } from './calendar.utils';

export interface ScheduleCreateModalProps {
  open: boolean;
  /** Tháng đang xem trên lịch (YYYY-MM). */
  initialMonthKey: string;
  /** Ngày được bấm trên lịch (YYYY-MM-DD), tuỳ chọn. */
  initialDate?: string | null;
  onClose: () => void;
  onCreated: (created: CareSchedule[]) => void;
}

const DEFAULT_START_TIME = '08:30';

function parseMonthKey(monthKey: string): { year: number; monthIndex: number } {
  const [year = 2026, month = 1] = monthKey.split('-').map(Number);
  return { year, monthIndex: month - 1 };
}

/**
 * Popup xếp lịch tháng (luồng đơn giản):
 * 1. Chọn đối tượng do user đang thao tác phụ trách (GET /offenders?filters=assignedOfficerId).
 * 2. Chọn ngày trong tháng trên lưới lịch; ngày không chọn được tô xám theo API
 *    GET /schedules/unavailable-dates.
 * 3. Nhấn "Hoàn thành" -> tạo record lịch ở trạng thái Chờ duyệt (PENDING).
 */
export function ScheduleCreateModal({
  open,
  initialMonthKey,
  initialDate,
  onClose,
  onCreated,
}: ScheduleCreateModalProps) {
  const user = useAuthStore((state) => state.user);
  const [monthKey, setMonthKey] = useState(initialMonthKey);
  const [selectedOffenderId, setSelectedOffenderId] = useState<string | undefined>(undefined);
  const [selectedDates, setSelectedDates] = useState<string[]>(() =>
    initialDate ? [initialDate] : [],
  );
  const [submitting, setSubmitting] = useState(false);

  const createMutation = useCreateSchedules();

  const userId = user?.id;

  /**
   * Backend tự scope theo user trong JWT context: cán bộ (OFFICER) chỉ nhận về
   * đối tượng do mình phụ trách, các vai trò khác nhận toàn bộ đối tượng.
   * Không truyền filter `assignedOfficerId` từ client.
   */
  const offenderParams = useMemo(
    () => ({
      page: 1,
      limit: 100,
      sort: 'fullName',
    }),
    [],
  );

  const { data: offenderData, isLoading: offendersLoading } = useOffendersList(offenderParams, {
    enabled: open && !!userId,
  });

  const offenderOptions = useMemo(
    () =>
      (offenderData?.items ?? []).map((offender) => {
        const risk = RISK_LEVELS[offender.riskLevel];
        return {
          value: offender.id,
          label: `${offender.fullName} · ${offender.offenderCode} · Mức ${risk.label}`,
        };
      }),
    [offenderData],
  );

  const selectedOffender = useMemo(
    () => (offenderData?.items ?? []).find((item) => item.id === selectedOffenderId) ?? null,
    [offenderData, selectedOffenderId],
  );

  // Ngày không thể chọn trong tháng (quá khứ, đã có lịch...). Rỗng = mọi ngày chọn được.
  const { data: unavailableData, isFetching: unavailableLoading } = useUnavailableDates(
    { monthKey, offenderId: selectedOffenderId },
    { enabled: open && !!selectedOffenderId },
  );

  const unavailableSet = useMemo(
    () => new Set(unavailableData?.dates ?? []),
    [unavailableData],
  );

  const { year, monthIndex } = parseMonthKey(monthKey);
  const cells = useMemo(() => buildMonthGrid(year, monthIndex), [year, monthIndex]);
  const today = todayIso();
  const currentMonthKey = today.slice(0, 7);

  const monthOptions = Array.from({ length: 12 }, (_, index) => ({
    value: index,
    label: `Tháng ${index + 1}`,
  }));
  const yearOptions = Array.from({ length: 4 }, (_, index) => {
    const value = year - 1 + index;
    return { value, label: `Năm ${value}` };
  });

  const changeMonth = (nextYear: number, nextMonthIndex: number) => {
    const nextMonthKey = `${nextYear}-${String(nextMonthIndex + 1).padStart(2, '0')}`;
    if (nextMonthKey === monthKey) return;
    setMonthKey(nextMonthKey);
    setSelectedDates([]);
  };

  const handleSelectOffender = (value: string | number | Array<string | number> | undefined) => {
    const nextId = value ? String(value) : undefined;
    if (nextId !== selectedOffenderId) setSelectedDates([]);
    setSelectedOffenderId(nextId);
  };

  const toggleDate = (iso: string) => {
    if (iso < today) return;
    if (unavailableSet.has(iso)) return;
    setSelectedDates((prev) =>
      prev.includes(iso) ? prev.filter((item) => item !== iso) : [...prev, iso],
    );
  };

  const canSelectPrevMonth = monthKey > currentMonthKey;

  const submit = async () => {
    if (!selectedOffenderId) {
      notifier.warning('Vui lòng chọn đối tượng cần xếp lịch.');
      return;
    }
    if (selectedDates.length === 0) {
      notifier.warning('Vui lòng chọn ít nhất một ngày trong tháng.');
      return;
    }
    const sessions: CreateScheduleSessionPayload[] = [...selectedDates]
      .sort()
      .map((date) => ({ date, startTime: DEFAULT_START_TIME }));

    setSubmitting(true);
    try {
      const created = await createMutation.mutateAsync({
        offenderId: selectedOffenderId,
        monthKey,
        sessions,
      });
      notifier.success(
        `Đã gửi duyệt ${created.length} buổi cho ${selectedOffender?.fullName ?? 'đối tượng'} trong tháng ${monthKey}.`,
      );
      onCreated(created);
      onClose();
    } catch (error) {
      notifier.error(
        error instanceof ApiClientError ? error.message : 'Không thể lên lịch, vui lòng thử lại.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppModal
      open={open}
      title={`Xếp lịch tháng ${monthIndex + 1}/${year}`}
      onClose={onClose}
      footer={null}
      width={720}
    >
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <AppSelect
          value={monthIndex}
          onChange={(value) => changeMonth(year, Number(value))}
          options={monthOptions}
          allowClear={false}
          style={{ width: 130 }}
        />
        <AppSelect
          value={year}
          onChange={(value) => changeMonth(Number(value), monthIndex)}
          options={yearOptions}
          allowClear={false}
          style={{ width: 130 }}
        />
        <button
          type="button"
          className="btn sm"
          disabled={!canSelectPrevMonth}
          onClick={() => changeMonth(monthIndex === 0 ? year - 1 : year, (monthIndex + 11) % 12)}
        >
          Tháng trước
        </button>
        <button
          type="button"
          className="btn sm"
          onClick={() => changeMonth(monthIndex === 11 ? year + 1 : year, (monthIndex + 1) % 12)}
        >
          Tháng sau
        </button>
      </div>

      <h3 style={{ margin: '4px 0 8px' }}>1. Chọn đối tượng</h3>
      <AppSelect
        value={selectedOffenderId}
        onChange={handleSelectOffender}
        options={offenderOptions}
        placeholder="Chọn đối tượng do bạn phụ trách"
        showSearch
        optionFilterProp="label"
        loading={offendersLoading}
        notFoundContent={
          offendersLoading ? 'Đang tải danh sách...' : 'Không có đối tượng phụ trách nào'
        }
        style={{ width: '100%' }}
      />

      {selectedOffender ? (
        <>
          <h3 style={{ margin: '14px 0 8px' }}>
            2. Chọn ngày trong tháng {monthIndex + 1}/{year}
          </h3>
          <p className="hint2" style={{ margin: '0 0 8px' }}>
            Ngày tô xám là ngày không thể chọn
            {unavailableLoading ? ' (đang kiểm tra...)' : ''}. Đã chọn{' '}
            <b>{selectedDates.length}</b> ngày.
          </p>
          <div className="cal">
            {WEEKDAYS.map((d) => (
              <div className="dow" key={d}>
                {d}
              </div>
            ))}
            {cells.map((cell) => {
              const disabled =
                !cell.inMonth || cell.iso < today || unavailableSet.has(cell.iso);
              const selected = selectedDates.includes(cell.iso);
              return (
                <div
                  key={cell.iso}
                  className={`day${cell.inMonth ? '' : ' off'}${
                    cell.isToday ? ' today' : ''
                  }${disabled ? ' disabled' : ''}${selected ? ' selected' : ''}`}
                  onClick={() => {
                    if (!disabled) toggleDate(cell.iso);
                  }}
                  role="button"
                  aria-disabled={disabled}
                  tabIndex={disabled ? -1 : 0}
                  onKeyDown={(event) => {
                    if ((event.key === 'Enter' || event.key === ' ') && !disabled) {
                      event.preventDefault();
                      toggleDate(cell.iso);
                    }
                  }}
                  style={{
                    minHeight: 54,
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    opacity: disabled ? 0.45 : 1,
                    background: selected ? 'var(--gold2)' : undefined,
                    borderColor: selected ? 'var(--gold)' : undefined,
                  }}
                >
                  <i>{cell.day}</i>
                </div>
              );
            })}
          </div>
          {selectedDates.length > 0 ? (
            <p className="hint2" style={{ marginTop: 10 }}>
              Ngày đã chọn: {[...selectedDates].sort().map(formatVnDate).join(', ')}
            </p>
          ) : null}
        </>
      ) : (
        <p className="hint2" style={{ marginTop: 12 }}>
          Chọn một đối tượng để bắt đầu chọn ngày xếp lịch.
        </p>
      )}

      <div className="acts" style={{ justifyContent: 'flex-end', marginTop: 16 }}>
        <button type="button" className="btn" onClick={onClose} disabled={submitting}>
          Huỷ
        </button>
        <button
          type="button"
          className="btn pri"
          onClick={() => void submit()}
          disabled={submitting || !selectedOffenderId || selectedDates.length === 0}
        >
          {submitting ? 'Đang lưu...' : 'Hoàn thành'}
        </button>
      </div>
    </AppModal>
  );
}
