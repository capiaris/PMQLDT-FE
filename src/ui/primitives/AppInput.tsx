import { Input, type InputProps } from 'antd';
import type { ReactNode } from 'react';

export interface AppInputProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  type?: 'text' | 'password' | 'email' | 'number';
  disabled?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  status?: 'error' | 'warning';
  allowClear?: boolean;
  maxLength?: number;
  onPressEnter?: () => void;
  className?: string;
}

export function AppInput({
  value,
  onChange,
  placeholder,
  type = 'text',
  disabled,
  prefix,
  suffix,
  status,
  allowClear,
  maxLength,
  onPressEnter,
  className,
}: AppInputProps) {
  const inputType: InputProps['type'] = type === 'number' ? 'number' : type;
  return (
    <Input
      value={value}
      onChange={(event) => onChange?.(event.target.value)}
      placeholder={placeholder}
      type={inputType}
      disabled={disabled}
      prefix={prefix}
      suffix={suffix}
      status={status}
      allowClear={allowClear}
      maxLength={maxLength}
      onPressEnter={onPressEnter}
      className={className}
    />
  );
}
