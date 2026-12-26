/**
 * Hằng số nghiệp vụ theo bản mẫu cadk-source, đồng bộ enum backend:
 * - RiskLevel: THAP / TRUNG_BINH / CAO / DAC_BIET
 * - ManagementStatus: DANG_QUAN_LY / TAM_DUNG / CHUYEN_DIA_BAN / DANG_GIAM_GIU / DA_XOA_DIEN
 * - Gender: NAM / NU / KHAC
 */

export type RiskLevel = 'THAP' | 'TRUNG_BINH' | 'CAO' | 'DAC_BIET';
export type ManagementStatus =
  | 'DANG_QUAN_LY'
  | 'TAM_DUNG'
  | 'CHUYEN_DIA_BAN'
  | 'DANG_GIAM_GIU'
  | 'DA_XOA_DIEN';
export type Gender = 'NAM' | 'NU' | 'KHAC';

export const RISK_LEVELS: Record<RiskLevel, { label: string; color: string }> = {
  THAP: { label: 'Thấp', color: '#1fa97a' },
  TRUNG_BINH: { label: 'Trung bình', color: '#e99a2c' },
  CAO: { label: 'Cao', color: '#e5566a' },
  DAC_BIET: { label: 'Đặc biệt', color: '#b9324a' },
};

export const RISK_LEVEL_OPTIONS: Array<{ value: RiskLevel; label: string }> = (
  Object.keys(RISK_LEVELS) as RiskLevel[]
).map((value) => ({ value, label: RISK_LEVELS[value].label }));

export const MANAGEMENT_STATUS: Record<ManagementStatus, { label: string; color: string }> = {
  DANG_QUAN_LY: { label: 'Đang quản lý', color: '#1fa97a' },
  TAM_DUNG: { label: 'Tạm dừng', color: '#e99a2c' },
  CHUYEN_DIA_BAN: { label: 'Chuyển địa bàn', color: '#3d7bea' },
  DANG_GIAM_GIU: { label: 'Đang giam giữ', color: '#8b5cf6' },
  DA_XOA_DIEN: { label: 'Đã đưa ra khỏi diện', color: '#8a94a6' },
};

export const MANAGEMENT_STATUS_OPTIONS: Array<{ value: ManagementStatus; label: string }> = (
  Object.keys(MANAGEMENT_STATUS) as ManagementStatus[]
).map((value) => ({ value, label: MANAGEMENT_STATUS[value].label }));

export const GENDER_LABELS: Record<Gender, string> = {
  NAM: 'Nam',
  NU: 'Nữ',
  KHAC: 'Khác',
};

export const GENDER_OPTIONS: Array<{ value: Gender; label: string }> = (
  Object.keys(GENDER_LABELS) as Gender[]
).map((value) => ({ value, label: GENDER_LABELS[value] }));

/** Nhóm con của một số diện (extraData.group) theo CATEGORY_GROUPS của backend. */
export const CATEGORY_GROUPS: Readonly<Record<string, readonly string[]>> = {
  HS: ['Đối tượng PC02', 'Đối tượng đặc khu quản lý', 'Khác'],
  MT: ['Quản lý sử dụng', 'Nghi sử dụng', 'Nghi bán lẻ', 'Quản lý sau cai', 'Khác'],
};

/** Tiện ích ngày local (tránh lệch múi giờ). */
export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayIso(): string {
  return toIsoDate(new Date());
}

/** dd/mm/yyyy */
export function formatVnDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return iso.slice(0, 10).split('-').reverse().join('/');
}

export function birthText(subject: {
  dateOfBirth: string | null;
  birthYear: number | null;
}): string {
  if (subject.dateOfBirth) return formatVnDate(subject.dateOfBirth);
  if (subject.birthYear) return `năm ${subject.birthYear}`;
  return '—';
}
