import { httpClient, type PaginatedResponse } from '@/core/http';
import { invalidateQueries, useApiMutation, useApiQuery } from '@/core/query';
import type {
  CareSchedule,
  CreateSchedulePayload,
  UnavailableDatesResult,
} from './calendar.types';

const BASE = '/api/v1/schedules';

export type ScheduleListParams = Record<string, string | number | boolean | undefined>;

export function useSchedulesList(
  params: ScheduleListParams,
  options?: { enabled?: boolean },
) {
  return useApiQuery<PaginatedResponse<CareSchedule>>(
    ['schedules', 'list', params],
    () => httpClient.getList<CareSchedule>(BASE, params),
    { enabled: options?.enabled },
  );
}

/**
 * Các ngày không thể chọn khi xếp lịch trong tháng.
 * `dates` rỗng = mọi ngày trong tháng đều chọn được.
 */
export function useUnavailableDates(
  params: { monthKey: string; offenderId?: string },
  options?: { enabled?: boolean },
) {
  return useApiQuery<UnavailableDatesResult>(
    ['schedules', 'unavailable-dates', params],
    () =>
      httpClient.get<UnavailableDatesResult>(`${BASE}/unavailable-dates`, {
        monthKey: params.monthKey,
        offenderId: params.offenderId,
      }),
    { enabled: options?.enabled },
  );
}

export function useCreateSchedules() {
  return useApiMutation<CareSchedule[], CreateSchedulePayload>(
    (payload) => httpClient.post<CareSchedule[]>(BASE, payload),
    {
      onSuccess: () => {
        void invalidateQueries([['schedules']]);
      },
    },
  );
}

export function useSoftDeleteSchedule() {
  return useApiMutation<CareSchedule, string>(
    (id) => httpClient.patch<CareSchedule>(`${BASE}/${id}/soft-delete`),
    {
      onSuccess: () => {
        void invalidateQueries([['schedules']]);
      },
    },
  );
}

/** Chỉ huy / lãnh đạo duyệt (APPROVE) hoặc từ chối (REJECT) lịch đang chờ duyệt. */
export function useReviewSchedule(decision: 'approve' | 'reject') {
  return useApiMutation<CareSchedule, string>(
    (id) => httpClient.patch<CareSchedule>(`${BASE}/${id}/${decision}`),
    {
      onSuccess: () => {
        void invalidateQueries([['schedules']]);
      },
    },
  );
}
