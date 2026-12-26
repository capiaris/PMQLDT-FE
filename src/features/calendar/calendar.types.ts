/** Trạng thái một phiên cảm hoá (đồng bộ với bản mẫu CADK). */
export type SessionStatus =
  'plan_wait' | 'plan_back' | 'planned' | 'result_wait' | 'result_back' | 'done' | 'cancel';

export type RiskLevel = 'high' | 'mid' | 'low';

export interface PendingMove {
  date: string;
  time: string;
  reason: string;
}

/** Một phiên cảm hoá hiển thị trên lịch. */
export interface CareSession {
  id: string;
  subjectId: string;
  subjectName: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  time: string;
  status: SessionStatus;
  riskLevel: RiskLevel;
  /** Khu phố · xã (hiển thị trong popup) */
  area?: string;
  moved?: number;
  reason?: string;
  pendingMove?: PendingMove;
}

export interface StatusMeta {
  label: string;
  color: string;
}

export const SESSION_STATUS: Record<SessionStatus, StatusMeta> = {
  plan_wait: { label: 'Chờ duyệt lịch', color: '#e99a2c' },
  plan_back: { label: 'Lịch bị trả lại', color: '#e5566a' },
  planned: { label: 'Lịch đã duyệt', color: '#3d7bea' },
  result_wait: { label: 'Chờ duyệt kết quả', color: '#8b5cf6' },
  result_back: { label: 'Kết quả bị trả lại', color: '#e5566a' },
  done: { label: 'Hoàn thành', color: '#1fa97a' },
  cancel: { label: 'Đã huỷ', color: '#8a94a6' },
};

export const RISK_LEVEL_LABELS: Record<RiskLevel, string> = {
  high: 'Cao',
  mid: 'Trung bình',
  low: 'Thấp',
};

/** Một dòng nhắc việc ở cột phải. */
export interface ReminderItem {
  color: string;
  title: string;
  subtitle: string;
  sessionId?: string;
}
