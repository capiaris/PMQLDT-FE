import { Input } from 'antd';

export interface AppTextareaProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
  status?: 'error' | 'warning';
  maxLength?: number;
}

export function AppTextarea({
  value,
  onChange,
  placeholder,
  rows = 3,
  disabled,
  status,
  maxLength,
}: AppTextareaProps) {
  return (
    <Input.TextArea
      value={value}
      onChange={(event) => onChange?.(event.target.value)}
      placeholder={placeholder}
      rows={rows}
      disabled={disabled}
      status={status}
      maxLength={maxLength}
      showCount={maxLength !== undefined}
    />
  );
}
