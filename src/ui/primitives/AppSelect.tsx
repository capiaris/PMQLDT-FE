import { Select } from 'antd';
import type { ReactNode } from 'react';

export interface AppSelectOption {
  label: ReactNode;
  value: string | number;
  disabled?: boolean;
}

export interface AppSelectProps {
  value?: string | number | Array<string | number>;
  onChange?: (value: string | number | Array<string | number> | undefined) => void;
  options: AppSelectOption[];
  placeholder?: string;
  mode?: 'multiple';
  allowClear?: boolean;
  disabled?: boolean;
  loading?: boolean;
  status?: 'error' | 'warning';
  style?: React.CSSProperties;
  showSearch?: boolean;
  optionFilterProp?: string;
  /** Tìm kiếm phía server (dùng kèm filterOption={false}). */
  onSearch?: (value: string) => void;
  filterOption?: boolean;
  notFoundContent?: ReactNode;
  /** Chiều cao vùng danh sách cuộn của dropdown (px). */
  listHeight?: number;
}

export function AppSelect({
  value,
  onChange,
  options,
  placeholder,
  mode,
  allowClear = true,
  disabled,
  loading,
  status,
  style,
  showSearch,
  optionFilterProp = 'label',
  onSearch,
  filterOption,
  notFoundContent,
  listHeight,
}: AppSelectProps) {
  return (
    <Select
      value={value}
      onChange={(next) => onChange?.(next as string | number | Array<string | number> | undefined)}
      options={options}
      placeholder={placeholder}
      mode={mode}
      allowClear={allowClear}
      disabled={disabled}
      loading={loading}
      status={status}
      style={style}
      showSearch={showSearch}
      optionFilterProp={optionFilterProp}
      onSearch={onSearch}
      filterOption={filterOption}
      notFoundContent={notFoundContent}
      listHeight={listHeight}
    />
  );
}
