import { describe, expect, it } from 'vitest';
import { buildBackendFilters, type AppFilterField } from '@/ui/data-display/build-backend-filters';
import { serializeSort, parseSortString } from '@/ui/data-display/sort-utils';

describe('buildBackendFilters', () => {
  const fields: AppFilterField[] = [
    { key: 'status', label: 'Trạng thái', type: 'select', operator: 'eq' },
    { key: 'name', label: 'Tên', type: 'text', operator: 'contains' },
    { key: 'roles', label: 'Vai trò', type: 'multi-select' },
    { key: 'createdAt', label: 'Ngày tạo', type: 'date-range' },
    { key: 'age', label: 'Tuổi', type: 'number-range' },
  ];

  it('bỏ qua giá trị rỗng', () => {
    expect(buildBackendFilters(fields, { status: '', name: undefined, roles: [], createdAt: {} })).toEqual({});
  });

  it('map đúng operator theo loại field', () => {
    const result = buildBackendFilters(fields, {
      status: 'ACTIVE',
      name: 'nguyen',
      roles: ['SUPER_ADMIN', 'MEMBER'],
      createdAt: { from: '2026-01-01', to: '2026-12-31' },
      age: { from: 18 },
    });
    expect(result).toEqual({
      status: { eq: 'ACTIVE' },
      name: { contains: 'nguyen' },
      roles: { in: ['SUPER_ADMIN', 'MEMBER'] },
      createdAt: { gte: '2026-01-01', lte: '2026-12-31' },
      age: { gte: 18 },
    });
  });
});

describe('sort utils', () => {
  it('serialize/parse round-trip', () => {
    const sort = [
      { field: 'createdAt', direction: 'desc' as const },
      { field: 'name', direction: 'asc' as const },
    ];
    expect(serializeSort(sort)).toBe('-createdAt,name');
    expect(parseSortString('-createdAt,name')).toEqual(sort);
  });
});
