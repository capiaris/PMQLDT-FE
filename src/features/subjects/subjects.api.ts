import { httpClient, type PaginatedResponse } from '@/core/http';
import { invalidateQueries, useApiMutation, useApiQuery } from '@/core/query';
import type { Gender, ManagementStatus, RiskLevel } from './subjects.constants';

/** Đúng shape `SubjectDto` backend trả về. */
export interface Subject {
  id: string;
  subjectCode: string;
  fullName: string;
  aliases: string | null;
  gender: Gender;
  dateOfBirth: string | null;
  birthYear: number | null;
  cccd: string | null;
  nationality: string;
  ethnicity: string | null;
  phone: string | null;
  permanentAddress: string | null;
  temporaryAddress: string | null;
  hometown: string | null;
  occupation: string | null;
  identifyingMarks: string | null;
  avatarUrl: string | null;
  categoryId: string;
  categoryCode?: string | null;
  categoryName?: string | null;
  categoryColor?: string | null;
  areaId: string | null;
  areaCode?: string | null;
  areaName?: string | null;
  teamNo?: number | null;
  neighborhoodId: string | null;
  neighborhoodName?: string | null;
  status: ManagementStatus;
  riskLevel: RiskLevel;
  assignedUnitId: string | null;
  assignedOfficerId: string | null;
  assignedOfficerName?: string | null;
  extraData: Record<string, unknown> | null;
  note: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface SubjectCategory {
  id: string;
  code: string;
  name: string;
  description: string | null;
  color: string | null;
}

export interface Neighborhood {
  id: string;
  code: string;
  name: string;
  areaId: string;
}

export interface Area {
  id: string;
  code: string;
  name: string;
  teamNo: number;
  neighborhoods: Neighborhood[];
}

export interface SubjectPayload {
  fullName: string;
  aliases?: string;
  gender?: Gender;
  dateOfBirth?: string;
  birthYear?: number;
  cccd?: string;
  nationality?: string;
  ethnicity?: string;
  phone?: string;
  permanentAddress?: string;
  temporaryAddress?: string;
  hometown?: string;
  occupation?: string;
  identifyingMarks?: string;
  categoryId: string;
  areaId: string;
  neighborhoodId: string;
  riskLevel?: RiskLevel;
  assignedUnitId?: string;
  assignedOfficerId?: string;
  extraData?: Record<string, unknown>;
  note?: string;
}

export type SubjectListParams = Record<string, string | number | boolean | undefined>;

const BASE = '/api/v1/subjects';

export function useSubjectsList(
  params: SubjectListParams,
  options?: { enabled?: boolean },
) {
  return useApiQuery<PaginatedResponse<Subject>>(
    ['subjects', 'list', params],
    () => httpClient.getList<Subject>(BASE, params),
    { enabled: options?.enabled },
  );
}

export function useSubjectDetail(id?: string, includeDeleted = true) {
  return useApiQuery<Subject>(
    ['subjects', 'detail', id, includeDeleted],
    () =>
      httpClient.get<Subject>(
        `${BASE}/${id}`,
        includeDeleted ? { includeDeleted: true } : undefined,
      ),
    { enabled: !!id },
  );
}

/** Danh mục diện đối tượng — dữ liệu tĩnh ít đổi, cache lâu. */
export function useSubjectCategories() {
  return useApiQuery<SubjectCategory[]>(['subjects', 'categories'], () =>
    httpClient.get<SubjectCategory[]>(`${BASE}/categories`),
  );
}

/** Địa bàn (xã) kèm khu phố — gọi GET /api/v1/areas. */
export function useAreas() {
  return useApiQuery<Area[]>(['areas', 'list'], () =>
    httpClient.getList<Area>('/api/v1/areas', { limit: 100 }).then((res) => res.items),
  );
}

/** Khu phố thuộc một địa bàn (xã) — gọi GET /api/v1/areas/:id rồi lấy neighborhoods. */
export function useNeighborhoods(areaId?: string) {
  return useApiQuery<Neighborhood[]>(
    ['areas', 'neighborhoods', areaId],
    () =>
      httpClient
        .get<Area>(`/api/v1/areas/${areaId}`)
        .then((area) => area.neighborhoods ?? []),
    { enabled: !!areaId },
  );
}

export interface AssignableOfficer {
  id: string;
  fullName: string;
  role: string;
  position: string | null;
}

/** Danh sách cán bộ để gán vào hồ sơ (chỉ người có quyền users:read mới gọi). */
export function useUsersForAssign(enabled: boolean) {
  return useApiQuery<AssignableOfficer[]>(
    ['users', 'assignable'],
    () =>
      httpClient
        .getList<AssignableOfficer>('/api/v1/users', { limit: 100, role: 'OFFICER', isActive: true })
        .then((res) => res.items),
    { enabled },
  );
}

export function useCreateSubject() {
  return useApiMutation<Subject, SubjectPayload>(
    (payload) => httpClient.post<Subject>(BASE, payload),
    { onSuccess: () => void invalidateQueries([['subjects']]) },
  );
}

export function useUpdateSubject() {
  return useApiMutation<Subject, { id: string } & Partial<SubjectPayload>>(
    ({ id, ...payload }) => httpClient.patch<Subject>(`${BASE}/${id}`, payload),
    { onSuccess: () => void invalidateQueries([['subjects']]) },
  );
}

export function useSoftDeleteSubject() {
  return useApiMutation<Subject, { id: string; reason?: string }>(
    ({ id, reason }) =>
      httpClient.patch<Subject>(`${BASE}/${id}/soft-delete`, reason ? { reason } : {}),
    { onSuccess: () => void invalidateQueries([['subjects']]) },
  );
}

export function useRestoreSubject() {
  return useApiMutation<Subject, string>((id) => httpClient.patch<Subject>(`${BASE}/${id}/restore`), {
    onSuccess: () => void invalidateQueries([['subjects']]),
  });
}

export function useUploadSubjectAvatar() {
  return useApiMutation<Subject, { id: string; file: File }>(
    ({ id, file }) => {
      const formData = new FormData();
      formData.append('file', file);
      return httpClient.upload<Subject>(`${BASE}/${id}/avatar`, formData);
    },
    { onSuccess: () => void invalidateQueries([['subjects']]) },
  );
}
