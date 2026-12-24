import type { ReactNode } from 'react';
import { AppButton, AppIcon } from '@/ui';

export interface BulkActionBarProps {
  selectedIds: string[];
  onClear: () => void;
  onDelete?: (ids: string[]) => void;
  actions?: ReactNode;
}

/** Thanh thao tác hàng loạt khi tick chọn nhiều dòng. */
export function BulkActionBar({ selectedIds, onClear, onDelete, actions }: BulkActionBarProps) {
  if (selectedIds.length === 0) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
      <span>Đã chọn {selectedIds.length} bản ghi</span>
      {onDelete && (
        <AppButton
          variant="danger"
          icon={<AppIcon name="delete" />}
          onClick={() => onDelete(selectedIds)}
        >
          Xóa mềm
        </AppButton>
      )}
      {actions}
      <AppButton variant="link" onClick={onClear}>
        Bỏ chọn
      </AppButton>
    </div>
  );
}
