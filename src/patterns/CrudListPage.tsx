import type { ReactNode } from 'react';
import type { SortState } from '@/core/hooks';
import type { UseListQueryReturn } from '@/core/hooks/use-list-query';
import {
  AppButton,
  AppFilterBar,
  AppIcon,
  AppPagination,
  AppSearchBar,
  AppTable,
  type AppColumn,
  type AppFilterField,
} from '@/ui';

export interface CrudListPageProps<T extends { id: string }> {
  title: string;
  query: UseListQueryReturn;
  columns: AppColumn<T>[];
  filters?: AppFilterField[];
  rows: T[];
  total: number;
  loading?: boolean;
  emptyText?: string;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  onCreateClick?: () => void;
  onEditClick?: (row: T) => void;
  onBulkDelete?: (ids: string[]) => Promise<unknown> | void;
  onImportClick?: () => void;
  onExportClick?: () => void;
  rowActions?: (row: T) => ReactNode;
  headerExtra?: ReactNode;
  createPermission?: string;
  exportPermission?: string;
  importPermission?: string;
  deletePermission?: string;
  canCreate?: boolean;
  canExport?: boolean;
  canImport?: boolean;
}

/** Khung trang danh sách chuẩn: Header + Search + Filter + Table + Pagination. */
export function CrudListPage<T extends { id: string }>({
  title,
  query,
  columns,
  filters = [],
  rows,
  total,
  loading,
  emptyText,
  selectable,
  selectedIds,
  onSelectionChange,
  onCreateClick,
  onEditClick,
  onBulkDelete,
  onImportClick,
  onExportClick,
  rowActions,
  headerExtra,
}: CrudListPageProps<T>) {
  const mergedRowActions =
    rowActions ??
    (onEditClick
      ? (row: T) => (
          <AppButton variant="link" size="small" icon={<AppIcon name="edit" />} onClick={() => onEditClick(row)}>
            Sửa
          </AppButton>
        )
      : undefined);

  const selected = selectedIds ?? [];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, gap: 12 }}>
        <h2 style={{ margin: 0 }}>{title}</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {headerExtra}
          {onCreateClick && (
            <AppButton variant="primary" icon={<AppIcon name="plus" />} onClick={onCreateClick}>
              Thêm mới
            </AppButton>
          )}
          {onImportClick && (
            <AppButton icon={<AppIcon name="upload" />} onClick={onImportClick}>
              Import Excel
            </AppButton>
          )}
          {onExportClick && (
            <AppButton icon={<AppIcon name="download" />} onClick={onExportClick}>
              Xuất Excel
            </AppButton>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <AppSearchBar value={query.search} onChange={query.setSearch} />
        {selectable && selected.length > 0 && onBulkDelete && (
          <AppButton
            variant="danger"
            icon={<AppIcon name="delete" />}
            onClick={() => void onBulkDelete(selected)}
          >
            Xóa đã chọn ({selected.length})
          </AppButton>
        )}
      </div>

      <AppFilterBar
        key={JSON.stringify(query.filters)}
        fields={filters}
        values={query.filters}
        onChange={query.setFilters}
        onReset={() => query.setFilters({})}
      />

      <AppTable<T>
        columns={columns}
        data={rows}
        loading={loading}
        emptyText={emptyText}
        sort={query.sort}
        onSortChange={(next: SortState[]) => query.setSort(next)}
        selectable={selectable}
        selectedIds={selectedIds}
        onSelectionChange={onSelectionChange}
        rowActions={mergedRowActions}
      />

      <AppPagination
        page={query.page}
        limit={query.limit}
        total={total}
        onChange={query.setPageAndLimit}
      />
    </div>
  );
}
