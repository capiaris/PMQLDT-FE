import { formatVnDate, toIsoDate, todayIso } from '@/features/offenders/offenders.constants';
import type { RiskLevel } from '@/features/offenders/offenders.constants';
import type { CareSchedule, ReminderItem } from './calendar.types';

/* ---------- tiện ích ngày (tránh lệch múi giờ, chỉ dùng ngày local) ---------- */

export { formatVnDate, toIsoDate, todayIso };

export function parseIsoDate(iso: string): Date {
  const [y = 1970, m = 1, d = 1] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso: string, days: number): string {
  const d = parseIsoDate(iso);
  d.setDate(d.getDate() + days);
  return toIsoDate(d);
}

/** dd/mm */
export function formatVnDateShort(iso: string): string {
  return formatVnDate(iso).slice(0, 5);
}

export function monthKeyOf(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

/** Số ngày trong tháng (monthIndex: 0..11). */
export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export interface CalendarCell {
  iso: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
}

/** Dựng lưới tháng (tuần bắt đầu Thứ 2). month: 0..11 */
export function buildMonthGrid(year: number, month: number): CalendarCell[] {
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7;
  const totalDays = daysInMonth(year, month);
  const total = Math.ceil((startOffset + totalDays) / 7) * 7;
  const today = todayIso();
  const cells: CalendarCell[] = [];
  for (let i = 0; i < total; i += 1) {
    const d = new Date(year, month, i - startOffset + 1);
    const iso = toIsoDate(d);
    cells.push({
      iso,
      day: d.getDate(),
      inMonth: d.getMonth() === month,
      isToday: iso === today,
    });
  }
  return cells;
}

export const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

export const SESSION_TIMES = ['08:30', '10:00', '14:00', '15:30', '16:30'] as const;

export function sessionTimeRange(schedule: Pick<CareSchedule, 'startTime' | 'endTime'>): string {
  return schedule.endTime ? `${schedule.startTime}–${schedule.endTime}` : schedule.startTime;
}

/* ---------- nghiệp vụ hiển thị ---------- */

/** Nhắc việc: buổi đến hạn nộp/quá hạn, sắp tới. */
export function buildReminders(sessions: CareSchedule[]): ReminderItem[] {
  const today = todayIso();
  const soon = addDays(today, 3);
  const out: ReminderItem[] = [];

  sessions
    .filter((x) => x.status === 'PLANNED' && x.date <= today)
    .forEach((x) =>
      out.push({
        color: x.date < today ? '#e5566a' : '#e8a92c',
        title: `${x.date < today ? 'Quá hạn cảm hoá: ' : 'Hôm nay: '}${x.offenderName}`,
        subtitle: `${sessionTimeRange(x)} · ${formatVnDate(x.date)} · cần nộp minh chứng`,
        sessionId: x.id,
      }),
    );

  sessions
    .filter((x) => x.status === 'PLANNED' && x.date > today && x.date <= soon)
    .forEach((x) =>
      out.push({
        color: '#3d7bea',
        title: `Sắp tới: ${x.offenderName}`,
        subtitle: `${sessionTimeRange(x)} · ${formatVnDate(x.date)}`,
        sessionId: x.id,
      }),
    );

  return out;
}

/** Các buổi cần nộp minh chứng hôm nay/quá hạn. */
export function dueSessions(sessions: CareSchedule[]): CareSchedule[] {
  const today = todayIso();
  return sessions
    .filter((x) => x.status === 'PLANNED' && x.date <= today)
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
}

/**
 * Lịch cần duyệt (dành cho chỉ huy / lãnh đạo): các buổi do cán bộ lên lịch
 * đang chờ duyệt (PENDING), sắp xếp theo ngày rồi giờ.
 */
export function pendingApprovals(sessions: CareSchedule[]): CareSchedule[] {
  return sessions
    .filter((x) => x.status === 'PENDING')
    .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
}

export function isValidTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

/** Hạn mức số buổi cảm hoá bắt buộc theo tháng — đồng bộ backend `MONTHLY_SESSION_QUOTA_BY_RISK`. */
export const MONTHLY_SESSION_QUOTA_BY_RISK: Record<RiskLevel, number> = {
  THAP: 1,
  TRUNG_BINH: 2,
  CAO: 3,
  DAC_BIET: 3,
};

export function requiredSessionsForRisk(riskLevel: RiskLevel): number {
  return MONTHLY_SESSION_QUOTA_BY_RISK[riskLevel];
}
