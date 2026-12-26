import { DatePicker } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';

export interface AppDateProps {
  value?: string | null;
  onChange?: (value: string | null) => void;
  placeholder?: string;
  disabled?: boolean;
  status?: 'error' | 'warning';
  style?: React.CSSProperties;
  /** Chặn các ngày không được chọn (vd: trước hôm nay, ngoài tháng đích). */
  disabledDate?: (date: Dayjs) => boolean;
  /** Tháng mở mặc định khi bảng lịch xổ xuống (YYYY-MM-DD hoặc YYYY-MM). */
  defaultPickerValue?: string;
  format?: string;
}

/** Chọn ngày đơn, giá trị trao đổi dạng ISO string (hoặc null). */
export function AppDate({
  value,
  onChange,
  placeholder,
  disabled,
  status,
  style,
  disabledDate,
  defaultPickerValue,
  format,
}: AppDateProps) {
  return (
    <DatePicker
      value={value ? dayjs(value) : null}
      onChange={(date) => onChange?.(date ? date.startOf('day').toISOString() : null)}
      placeholder={placeholder}
      disabled={disabled}
      status={status}
      style={style}
      allowClear
      disabledDate={disabledDate}
      defaultPickerValue={defaultPickerValue ? dayjs(defaultPickerValue) : undefined}
      format={format}
    />
  );
}
