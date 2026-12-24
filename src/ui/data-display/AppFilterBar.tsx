import { Button, Card, Space } from 'antd';
import { useState } from 'react';
import { AppDateRange } from '../primitives/AppDateRange';
import { AppInput } from '../primitives/AppInput';
import { AppNumberInput } from '../primitives/AppFormField';
import { AppSelect } from '../primitives/AppSelect';
import { buildBackendFilters } from './build-backend-filters';

export type FilterFieldType = 'text' | 'select' | 'multi-select' | 'date-range' | 'number-range';

export interface FilterOption {
  label: string;
  value: string | number;
}

export interface AppFilterField {
  key: string;
  label: string;
  type: FilterFieldType;
  operator?: 'eq' | 'in' | 'contains' | 'gte' | 'lte';
  options?: FilterOption[];
  placeholder?: string;
}

export interface AppFilterBarProps {
  fields: AppFilterField[];
  values: Record<string, unknown>;
  onChange: (nextValues: Record<string, unknown>) => void;
  onReset: () => void;
}

/**
 * Thanh lọc động. Là component "uncontrolled draft": nhận `values` làm giá trị khởi tạo,
 * cha nên truyền `key` theo filters để reset khi bộ lọc URL đổi từ bên ngoài (resetAll/back).
 */
export function AppFilterBar({ fields, values, onChange, onReset }: AppFilterBarProps) {
  const [draft, setDraft] = useState<Record<string, unknown>>(values);

  const setField = (key: string, value: unknown) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const renderControl = (field: AppFilterField) => {
    const value = draft[field.key];
    switch (field.type) {
      case 'text':
        return (
          <AppInput
            value={(value as string) ?? ''}
            placeholder={field.placeholder ?? field.label}
            onChange={(next) => setField(field.key, next)}
            allowClear
          />
        );
      case 'select':
        return (
          <AppSelect
            value={value as string | number | undefined}
            options={field.options ?? []}
            placeholder={field.placeholder ?? field.label}
            onChange={(next) => setField(field.key, next)}
            style={{ width: '100%' }}
          />
        );
      case 'multi-select':
        return (
          <AppSelect
            mode="multiple"
            value={(value as Array<string | number>) ?? []}
            options={field.options ?? []}
            placeholder={field.placeholder ?? field.label}
            onChange={(next) => setField(field.key, next)}
            style={{ width: '100%' }}
          />
        );
      case 'date-range':
        return (
          <AppDateRange
            value={value as { from?: string; to?: string } | undefined}
            onChange={(next) => setField(field.key, next)}
            placeholder={[field.placeholder ?? 'Từ ngày', 'Đến ngày']}
            style={{ width: '100%' }}
          />
        );
      case 'number-range': {
        const range = (value as { from?: number; to?: number } | undefined) ?? {};
        return (
          <Space.Compact style={{ width: '100%' }}>
            <AppNumberInput
              value={range.from ?? null}
              onChange={(next) => setField(field.key, { ...range, from: next ?? undefined })}
              placeholder="Từ"
            />
            <AppNumberInput
              value={range.to ?? null}
              onChange={(next) => setField(field.key, { ...range, to: next ?? undefined })}
              placeholder="Đến"
            />
          </Space.Compact>
        );
      }
      default:
        return null;
    }
  };

  if (fields.length === 0) return null;

  return (
    <Card size="small" style={{ marginBottom: 12 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: 12,
          alignItems: 'end',
        }}
      >
        {fields.map((field) => (
          <div key={field.key}>
            <div style={{ marginBottom: 4, fontSize: 13 }}>{field.label}</div>
            {renderControl(field)}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
        <Button type="primary" onClick={() => onChange(buildBackendFilters(fields, draft))}>
          Áp dụng
        </Button>
        <Button
          onClick={() => {
            setDraft({});
            onReset();
          }}
        >
          Đặt lại
        </Button>
      </div>
    </Card>
  );
}
