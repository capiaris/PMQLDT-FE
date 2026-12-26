import type { CareSession, ReminderItem, RiskLevel, SessionStatus } from './calendar.types';

/* ---------- tiện ích ngày (tránh lệch múi giờ, chỉ dùng ngày local) ---------- */

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date {
  const [y = 1970, m = 1, d = 1] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

export function addDays(iso: string, days: number): string {
  const d = parseIsoDate(iso);
  d.setDate(d.getDate() + days);
  return toIsoDate(d);
}

/** dd/mm/yyyy */
export function formatVnDate(iso: string): string {
  if (!iso) return '—';
  return iso.split('-').reverse().join('/');
}

/** dd/mm (dùng cho ô lịch hẹp) */
export function formatVnDateShort(iso: string): string {
  return formatVnDate(iso).slice(0, 5);
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((parseIsoDate(toIso).getTime() - parseIsoDate(fromIso).getTime()) / 86_400_000);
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
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const total = Math.ceil((startOffset + daysInMonth) / 7) * 7;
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

/* ---------- dữ liệu mẫu (sẽ thay bằng API cảm hoá sau) ---------- */

export interface MockSubject {
  id: string;
  name: string;
  riskLevel: RiskLevel;
  area: string;
  /** Số ngày còn lại của bộ đếm cảm hoá (<= 0 là quá hạn) */
  daysLeft: number;
  /** Bộ đếm mặc định theo mức (15/30/60 ngày) */
  cycleDays: number;
  /** Số lần đã dời lịch */
  moves: number;
}

export const MOCK_SUBJECTS: MockSubject[] = [
  {
    id: 's1',
    name: 'Nguyễn Văn An',
    riskLevel: 'high',
    area: 'KP1 Dương Đông, Dương Đông',
    daysLeft: 2,
    cycleDays: 15,
    moves: 1,
  },
  {
    id: 's2',
    name: 'Trần Thị Bích',
    riskLevel: 'mid',
    area: 'KP3 An Thới, An Thới',
    daysLeft: 12,
    cycleDays: 30,
    moves: 0,
  },
  {
    id: 's3',
    name: 'Lê Hoàng Cường',
    riskLevel: 'low',
    area: 'Bãi Thơm, Bãi Thơm',
    daysLeft: -1,
    cycleDays: 60,
    moves: 0,
  },
  {
    id: 's4',
    name: 'Phạm Minh Dũng',
    riskLevel: 'high',
    area: 'KP2 Cửa Cạn, Cửa Cạn',
    daysLeft: 6,
    cycleDays: 15,
    moves: 0,
  },
  {
    id: 's5',
    name: 'Võ Thị Hạnh',
    riskLevel: 'mid',
    area: 'Cửa Lấp, Dương Tơ',
    daysLeft: 25,
    cycleDays: 30,
    moves: 2,
  },
  {
    id: 's6',
    name: 'Huỳnh Văn Khánh',
    riskLevel: 'low',
    area: 'Gành Dầu, Gành Dầu',
    daysLeft: 3,
    cycleDays: 60,
    moves: 0,
  },
];

export const MAX_MOVES = 6;

export const SESSION_TIMES = ['08:30', '10:00', '14:00', '15:30', '16:30'] as const;

function mockSession(
  id: string,
  subject: MockSubject,
  date: string,
  status: SessionStatus,
  extra: Partial<CareSession> = {},
): CareSession {
  return {
    id,
    subjectId: subject.id,
    subjectName: subject.name,
    date,
    time: '08:30',
    status,
    riskLevel: subject.riskLevel,
    area: subject.area,
    ...extra,
  };
}

/** Dữ liệu phiên cảm hoá mẫu, tính tương đối theo ngày hôm nay để lịch luôn có dữ liệu. */
export function buildMockSessions(): CareSession[] {
  const today = todayIso();
  const s1 = MOCK_SUBJECTS[0]!;
  const s2 = MOCK_SUBJECTS[1]!;
  const s3 = MOCK_SUBJECTS[2]!;
  const s4 = MOCK_SUBJECTS[3]!;
  const s5 = MOCK_SUBJECTS[4]!;
  const s6 = MOCK_SUBJECTS[5]!;
  return [
    mockSession('x1', s1, today, 'planned'),
    mockSession('x2', s2, addDays(today, 2), 'planned', { time: '10:00' }),
    mockSession('x3', s3, addDays(today, 5), 'plan_wait', { time: '14:00' }),
    mockSession('x4', s5, addDays(today, -1), 'result_wait', {
      time: '15:30',
      reason: 'Thiếu bản tự kiểm',
    }),
    mockSession('x5', s6, addDays(today, 1), 'planned', { time: '08:30' }),
    mockSession('x6', s4, addDays(today, 6), 'plan_wait', { time: '10:00' }),
    mockSession('x7', s1, addDays(today, -3), 'planned', {
      time: '16:30',
      reason: 'Cán bộ bận họp đột xuất',
    }),
    mockSession('x8', s4, addDays(today, -10), 'done', { time: '08:30' }),
    mockSession('x9', s2, addDays(today, -18), 'done', { time: '10:00' }),
  ];
}

/* ---------- nghiệp vụ hiển thị ---------- */

const careDone = (status: SessionStatus): boolean => status === 'done' || status === 'result_wait';

/** Nhắc việc: phiên đến hạn nộp, sắp tới, bị trả lại + bộ đếm ngày cảm hoá. */
export function buildReminders(sessions: CareSession[], subjects: MockSubject[]): ReminderItem[] {
  const today = todayIso();
  const soon = addDays(today, 3);
  const out: ReminderItem[] = [];

  sessions
    .filter((x) => x.status === 'planned' && x.date <= today)
    .forEach((x) =>
      out.push({
        color: x.date < today ? '#e5566a' : '#e8a92c',
        title: `${x.date < today ? 'Quá hạn nộp: ' : 'Hôm nay: '}${x.subjectName}`,
        subtitle: `${x.time} · ${formatVnDate(x.date)} · cần nộp minh chứng`,
        sessionId: x.id,
      }),
    );

  sessions
    .filter((x) => x.status === 'planned' && x.date > today && x.date <= soon)
    .forEach((x) =>
      out.push({
        color: '#3d7bea',
        title: `Sắp tới: ${x.subjectName}`,
        subtitle: `${x.time} · ${formatVnDate(x.date)}`,
        sessionId: x.id,
      }),
    );

  sessions
    .filter((x) => x.status === 'plan_back' || x.status === 'result_back')
    .forEach((x) =>
      out.push({
        color: '#e5566a',
        title: `${x.status === 'plan_back' ? 'Lịch bị trả lại: ' : 'Kết quả bị trả lại: '}${x.subjectName}`,
        subtitle: x.reason ?? '',
        sessionId: x.id,
      }),
    );

  subjects.forEach((s) => {
    if (s.daysLeft <= 0) {
      out.push({
        color: '#e5566a',
        title: `Quá hạn cảm hoá: ${s.name}`,
        subtitle: `Mức ${s.riskLevel === 'high' ? 'Cao' : s.riskLevel === 'mid' ? 'Trung bình' : 'Thấp'}, bộ đếm ${s.cycleDays} ngày đã về 0`,
      });
    } else if (s.daysLeft <= 3) {
      out.push({
        color: '#e8a92c',
        title: `Sắp đến hạn cảm hoá: ${s.name}`,
        subtitle: `Còn ${s.daysLeft} ngày`,
      });
    }
  });

  return out;
}

/** Các phiên cần nộp minh chứng và chấm điểm hôm nay/quá hạn/bị trả lại. */
export function dueSessions(sessions: CareSession[]): CareSession[] {
  const today = todayIso();
  return sessions
    .filter(
      (x) =>
        (x.status === 'planned' && x.date <= today) ||
        x.status === 'result_back' ||
        x.status === 'result_wait',
    )
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function isSessionDone(x: CareSession): boolean {
  return careDone(x.status);
}
