import { notifier } from '../notify';
import { httpClient } from '../http';
import { useCallback } from 'react';

export interface ExcelImportResult {
  validCount: number;
  errorCount: number;
  rows: Array<{ row: number; column?: string; value?: unknown; message: string }>;
  jobId?: string;
}

/**
 * Bọc luồng Excel: tải template, dry-run import, commit import, export theo filter.
 * Backend chưa có endpoint Excel (phạm vi sau) — hook đã chuẩn hóa sẵn để nối vào khi bật.
 */
export function useExcelActions() {
  const downloadTemplate = useCallback(async (endpoint: string, filename = 'template.xlsx') => {
    try {
      const blob = await httpClient.download(endpoint);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      notifier.error(error instanceof Error ? error.message : 'Không tải được file mẫu.');
      throw error;
    }
  }, []);

  const dryRunImport = useCallback((endpoint: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return httpClient.upload<ExcelImportResult>(`${endpoint}?mode=dry-run`, formData);
  }, []);

  const commitImport = useCallback((endpoint: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return httpClient.upload<ExcelImportResult>(`${endpoint}?mode=commit`, formData);
  }, []);

  const exportExcel = useCallback(
    async (endpoint: string, params: Record<string, string | number | undefined>) => {
      try {
        const blob = await httpClient.download(endpoint, params);
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `export-${Date.now()}.xlsx`;
        link.click();
        URL.revokeObjectURL(url);
      } catch (error) {
        notifier.error(error instanceof Error ? error.message : 'Xuất Excel thất bại.');
        throw error;
      }
    },
    [],
  );

  return { downloadTemplate, dryRunImport, commitImport, exportExcel };
}
