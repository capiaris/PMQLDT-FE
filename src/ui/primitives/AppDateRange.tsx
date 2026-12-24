import { DatePicker } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

export interface AppDateRangeValue {
  from?: string;
  to?: string;
}

export interface AppDateRangeProps {
  value?: AppDateRangeValue;
  onChange?: (value: AppDateRangeValue) => void;
  placeholder?: [string, string];
  disabled?: boolean;
  status?: 'error' | 'warning';
  style?: React.CSSProperties;
}

export function AppDateRange({
  value,
  onChange,
  placeholder = ['Từ ngày', 'Đến ngày'],
  disabled,
  status,
  style,
}: AppDateRangeProps) {
  const rangeValue: [Dayjs | null, Dayjs | null] | null =
    value?.from || value?.to
      ? [value.from ? dayjs(value.from) : null, value.to ? dayjs(value.to) : null]
      : null;

  return (
    <DatePicker.RangePicker
      value={rangeValue}
      onChange={(dates) =>
        onChange?.({
          from: dates?.[0]?.startOf('day').toISOString(),
          to: dates?.[1]?.endOf('day').toISOString(),
        })
      }
      placeholder={placeholder}
      disabled={disabled}
      status={status}
      style={style}
      allowClear
    />
  );
}
