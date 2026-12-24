import { Table, type TableProps } from 'antd';
import type { Key, ReactNode } from 'react';
import type { SortState } from '@/core/hooks';

export interface AppColumn<T> {
  key: string;
  title: string;
  dataIndex?: keyof T | string;
  width?: number;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  fixed?: 'left' | 'right';
  render?: (value: unknown, record: T, index: number) => ReactNode;
}

export interface AppTableProps<T extends { id: string }> {
  columns: AppColumn<T>[];
  data: T[];
  loading?: boolean;
  emptyText?: string;
  sort?: SortState[];
  onSortChange?: (nextSort: SortState[]) => void;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  rowActions?: (record: T) => ReactNode;
}

function getValue(record: Record<string, unknown>, dataIndex?: string): unknown {
  if (!dataIndex) return undefined;
  return dataIndex.split('.').reduce<unknown>((current, key) => {
    if (current && typeof current === 'object' && key in current) {
      return (current as Record<string, unknown>)[key];
    }
    return undefined;
  }, record);
}

export function AppTable<T extends { id: string }>({
  columns,
  data,
  loading,
  emptyText = 'Không có dữ liệu',
  sort,
  onSortChange,
  selectable,
  selectedIds = [],
  onSelectionChange,
  rowActions,
}: AppTableProps<T>) {
  const tableColumns: TableProps<T>['columns'] = columns.map((col) => ({
    key: col.key,
    title: col.title,
    dataIndex: col.dataIndex as string | undefined,
    width: col.width,
    align: col.align,
    fixed: col.fixed,
    sorter: col.sortable,
    sortOrder: (() => {
      const active = sort?.find((item) => item.field === col.key);
      if (!active) return undefined;
      return active.direction === 'asc' ? 'ascend' : 'descend';
    })(),
    render: (value: unknown, record: T, index: number) =>
      col.render ? col.render(value, record, index) : (getValue(record as unknown as Record<string, unknown>, col.dataIndex as string) as ReactNode),
  }));

  if (rowActions) {
    tableColumns.push({
      key: '__actions',
      title: 'Thao tác',
      fixed: 'right',
      width: 140,
      render: (_: unknown, record: T) => rowActions(record),
    });
  }

  const rowSelection: TableProps<T>['rowSelection'] = selectable
    ? {
        selectedRowKeys: selectedIds as Key[],
        onChange: (keys) => onSelectionChange?.(keys.map(String)),
        preserveSelectedRowKeys: true,
      }
    : undefined;

  return (
    <Table<T>
      rowKey="id"
      columns={tableColumns}
      dataSource={data}
      loading={loading}
      rowSelection={rowSelection}
      pagination={false}
      locale={{ emptyText }}
      size="middle"
      scroll={{ x: 'max-content' }}
      onChange={(_pagination, _filters, sorter) => {
        if (!onSortChange) return;
        const single = Array.isArray(sorter) ? sorter[0] : sorter;
        if (!single || !single.order) {
          onSortChange([]);
          return;
        }
        const field = String(single.columnKey ?? single.field ?? '');
        if (!field) return;
        onSortChange([{ field, direction: single.order === 'ascend' ? 'asc' : 'desc' }]);
      }}
    />
  );
}
