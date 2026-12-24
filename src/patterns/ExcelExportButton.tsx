import { useExcelActions } from '@/core/hooks';
import { AppButton, AppIcon } from '@/ui';

export interface ExcelExportButtonProps {
  endpoint: string;
  params?: Record<string, string | number | undefined>;
  label?: string;
}

/** Nút xuất Excel theo đúng bộ lọc hiện tại của bảng (params từ useListQuery.apiParams). */
export function ExcelExportButton({ endpoint, params, label = 'Xuất Excel' }: ExcelExportButtonProps) {
  const { exportExcel } = useExcelActions();
  return (
    <AppButton
      icon={<AppIcon name="download" />}
      onClick={() => void exportExcel(endpoint, params ?? {})}
    >
      {label}
    </AppButton>
  );
}
