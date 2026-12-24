import { useEffect, useMemo, useRef, useState } from 'react';
import { notifier } from '@/core/notify';
import { useExcelActions, type ExcelImportResult } from '@/core/hooks';
import { useJobPolling, type JobStatus } from '@/core/hooks/use-job-polling';
import { httpClient } from '@/core/http';
import { AppModal, AppTable, AppTag, AppUpload, type AppColumn } from '@/ui';

export interface ExcelImportModalProps {
  open: boolean;
  resource: string;
  templateEndpoint: string;
  importEndpoint: string;
  jobEndpoint?: string;
  onClose: () => void;
  onSuccess: () => void;
}

type Step = 'select' | 'preview' | 'done';

interface ErrorRow {
  row: number;
  column?: string;
  value?: unknown;
  message: string;
}

const errorColumns: AppColumn<ErrorRow & { id: string }>[] = [
  { key: 'row', title: 'Dòng', dataIndex: 'row', width: 90 },
  { key: 'column', title: 'Cột', dataIndex: 'column', width: 160 },
  { key: 'value', title: 'Giá trị', dataIndex: 'value' },
  { key: 'message', title: 'Lỗi', dataIndex: 'message' },
];

/** Luồng Import 2 bước: chọn file -> dry-run preview lỗi -> commit -> polling nếu job nền. */
export function ExcelImportModal({
  open,
  resource,
  templateEndpoint,
  importEndpoint,
  jobEndpoint,
  onClose,
  onSuccess,
}: ExcelImportModalProps) {
  const { downloadTemplate, dryRunImport, commitImport } = useExcelActions();
  const [step, setStep] = useState<Step>('select');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ExcelImportResult | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Reset toàn bộ state mỗi lần modal mở lại (không setState trong effect).
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open && !wasOpen.current) {
      setStep('select');
      setFile(null);
      setPreview(null);
      setJobId(null);
      setLoading(false);
    }
    wasOpen.current = open;
  }, [open]);

  const pollFetcher = useMemo(
    () => async (id: string) =>
      httpClient.get<JobStatus>((jobEndpoint ?? '/api/v1/jobs/:id').replace(':id', id)),
    [jobEndpoint],
  );

  const { job } = useJobPolling({
    jobId,
    fetcher: pollFetcher,
    onCompleted: () => {
      notifier.success('Import hoàn tất.');
      setStep('done');
      onSuccess();
    },
    onFailed: (failed) => notifier.error(failed.error ?? 'Import thất bại.'),
  });

  const handleSelect = async (selected: File) => {
    setFile(selected);
    setLoading(true);
    try {
      const result = await dryRunImport(importEndpoint, selected);
      setPreview(result);
      setStep('preview');
    } catch (error) {
      notifier.error(error instanceof Error ? error.message : 'Kiểm tra file thất bại.');
    } finally {
      setLoading(false);
    }
  };

  const handleCommit = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const result = await commitImport(importEndpoint, file);
      if (result.jobId) {
        setJobId(result.jobId);
        notifier.info('Đang xử lý file lớn ở nền...');
        return;
      }
      notifier.success(`Đã import ${result.validCount} dòng.`);
      setStep('done');
      onSuccess();
    } catch (error) {
      notifier.error(error instanceof Error ? error.message : 'Import thất bại.');
    } finally {
      setLoading(false);
    }
  };

  const errorRows: Array<ErrorRow & { id: string }> = (preview?.rows ?? []).map((row, index) => ({
    ...row,
    id: `${row.row}-${index}`,
  }));

  return (
    <AppModal
      open={open}
      title={`Import Excel — ${resource}`}
      onClose={onClose}
      onOk={step === 'preview' ? () => void handleCommit() : undefined}
      okText={step === 'preview' ? 'Xác nhận import' : 'Đóng'}
      footer={step === 'preview' ? undefined : null}
      confirmLoading={loading}
      width={860}
    >
      {step === 'select' && (
        <div style={{ textAlign: 'center', padding: 24 }}>
          <p>Chọn file Excel (.xlsx) hoặc CSV. Tối đa 20MB.</p>
          <AppUpload onFileSelected={(selected) => void handleSelect(selected)}>
            <span>Chọn tệp</span>
          </AppUpload>
          <div style={{ marginTop: 12 }}>
            <a
              href="#"
              onClick={(event) => {
                event.preventDefault();
                void downloadTemplate(templateEndpoint, `${resource}-template.xlsx`);
              }}
            >
              Tải file mẫu
            </a>
          </div>
        </div>
      )}

      {step === 'preview' && preview && (
        <div>
          <div style={{ marginBottom: 12, display: 'flex', gap: 8 }}>
            <AppTag tone="success">Hợp lệ: {preview.validCount}</AppTag>
            <AppTag tone={preview.errorCount > 0 ? 'error' : 'default'}>
              Lỗi: {preview.errorCount}
            </AppTag>
          </div>
          <AppTable<ErrorRow & { id: string }>
            columns={errorColumns}
            data={errorRows}
            emptyText="Không có dòng lỗi"
          />
        </div>
      )}

      {(step === 'done' || job) && (
        <div style={{ textAlign: 'center', padding: 24 }}>
          {job && job.status !== 'COMPLETED' ? (
            <p>Đang xử lý... {job.progress}%</p>
          ) : (
            <p>Hoàn tất import.</p>
          )}
        </div>
      )}
    </AppModal>
  );
}
