import { useCallback, useEffect, useRef, useState } from 'react';

export interface JobStatus {
  id: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  progress: number;
  resultUrl?: string;
  error?: string;
}

/**
 * Polling tiến độ background job (Excel lớn). Backend chưa có /jobs — hook sẵn sàng khi bật.
 */
export function useJobPolling(options: {
  jobId?: string | null;
  fetcher: (jobId: string) => Promise<JobStatus>;
  intervalMs?: number;
  onCompleted?: (job: JobStatus) => void;
  onFailed?: (job: JobStatus) => void;
}) {
  const { jobId, fetcher, intervalMs = 1500, onCompleted, onFailed } = options;
  const [job, setJob] = useState<JobStatus | null>(null);
  const timerRef = useRef<number | null>(null);

  const stop = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!jobId) return undefined;
    let cancelled = false;

    const tick = async () => {
      try {
        const next = await fetcher(jobId);
        if (cancelled) return;
        setJob(next);
        if (next.status === 'COMPLETED') {
          stop();
          onCompleted?.(next);
        } else if (next.status === 'FAILED') {
          stop();
          onFailed?.(next);
        }
      } catch {
        // bỏ qua lỗi tạm thời, tiếp tục poll
      }
    };

    void tick();
    timerRef.current = window.setInterval(() => void tick(), intervalMs);
    return () => {
      cancelled = true;
      stop();
    };
  }, [jobId, fetcher, intervalMs, onCompleted, onFailed, stop]);

  return { job, stop };
}
