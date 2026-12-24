import { Checkbox, InputNumber, Form } from 'antd';
import type { ReactNode } from 'react';

export interface AppFormFieldProps {
  label?: ReactNode;
  name?: string | string[];
  required?: boolean;
  error?: string;
  children?: ReactNode;
  extra?: ReactNode;
}

/** Bọc 1 item form chuẩn (label + control + lỗi) để EntityFormModal dùng. */
export function AppFormField({ label, name, required, error, children, extra }: AppFormFieldProps) {
  return (
    <Form.Item
      label={label}
      name={name}
      required={required}
      validateStatus={error ? 'error' : undefined}
      help={error ?? extra}
    >
      {children}
    </Form.Item>
  );
}

export interface AppCheckboxProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  children?: ReactNode;
  disabled?: boolean;
}

export function AppCheckbox({ checked, onChange, children, disabled }: AppCheckboxProps) {
  return (
    <Checkbox checked={checked} onChange={(e) => onChange?.(e.target.checked)} disabled={disabled}>
      {children}
    </Checkbox>
  );
}

export interface AppNumberInputProps {
  value?: number | null;
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  placeholder?: string;
}

export function AppNumberInput({ value, onChange, min, max, disabled, placeholder }: AppNumberInputProps) {
  return (
    <InputNumber
      value={value}
      onChange={(next) => onChange?.(next ?? null)}
      min={min}
      max={max}
      disabled={disabled}
      placeholder={placeholder}
      style={{ width: '100%' }}
    />
  );
}
