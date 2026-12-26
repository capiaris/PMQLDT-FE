import type { RiskLevel } from '@/features/offenders/offenders.constants';

/** Trạng thái một buổi lịch cảm hoá (đồng bộ enum ScheduleStatus backend). */
export type ScheduleStatus = 'PENDING' | 'PLANNED' | 'REJECTED' | 'DONE' | 'CANCELLED';

/** Một buổi lịch cảm hoá trả về từ API `/schedules`. */
export interface CareSchedule {
  id: string;
  offenderId: string;
  offenderCode: string | null;
  offenderName: string;
  offenderRiskLevel: RiskLevel | null;
  officerId: string;
  officerName: string | null;
  createdById: string;
  /** Tên cán bộ lên lịch (người tạo bản ghi). */
  createdByName: string | null;
  /** YYYY-MM */
  monthKey: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  startTime: string;
  endTime: string | null;
  status: ScheduleStatus;
  location: string | null;
  note: string | null;
  areaName: string | null;
  neighborhoodName: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CreateScheduleSessionPayload {
  date: string;
  startTime: string;
  endTime?: string;
  location?: string;
  note?: string;
}

export interface CreateSchedulePayload {
  offenderId: string;
  monthKey: string;
  sessions: CreateScheduleSessionPayload[];
}

export interface UnavailableDatesResult {
  monthKey: string;
  /** Danh sách ngày YYYY-MM-DD không thể chọn. Rỗng = mọi ngày trong tháng đều chọn được. */
  dates: string[];
}

export interface StatusMeta {
  label: string;
  color: string;
}

export const SCHEDULE_STATUS: Record<ScheduleStatus, StatusMeta> = {
  PENDING: { label: 'Chờ duyệt', color: '#e99a2c' },
  PLANNED: { label: 'Đã duyệt', color: '#3d7bea' },
  REJECTED: { label: 'Không duyệt', color: '#e5566a' },
  DONE: { label: 'Hoàn thành', color: '#1fa97a' },
  CANCELLED: { label: 'Đã huỷ', color: '#8a94a6' },
};

/** Một dòng nhắc việc ở cột phải. */
export interface ReminderItem {
  color: string;
  title: string;
  subtitle: string;
  sessionId?: string;
}
