import { DatePicker } from 'antd';
import dayjs from 'dayjs';

export interface AppDateProps {
  value?: string | null;
  onChange?: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  status?: 'error' | 'warning';
  style?: React.CSSProperties;
}

/** Chọn ngày đơn, giá trị trao đổi dạng ISO string (hoặc null). */
export function AppDate({ value, onChange, placeholder, disabled, status, style }: AppDateProps) {
  return (
    <DatePicker
      value={value ? dayjs(value) : null}
      onChange={(date) => onChange?.(date ? date.startOf('day').toISOString() : null)}
      placeholder={placeholder}
      disabled={disabled}
      status={status}
      style={style}
      allowClear
    />
  );
}
