import { httpClient, type PaginatedResponse } from '@/core/http';
import { invalidateQueries, useApiMutation, useApiQuery } from '@/core/query';
import type { Gender, ManagementStatus, RiskLevel } from './offenders.constants';

/** Đúng shape `OffenderDto` backend trả về. */
export interface Offender {
  id: string;
  offenderCode: string;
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
  categories: OffenderCategoryAssignment[];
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

export interface OffenderCategoryGroup {
  id: string;
  code: string;
  name: string;
  sortOrder: number;
}

export interface OffenderCategory {
  id: string;
  code: string;
  name: string;
  description: string | null;
  color: string | null;
  sortOrder: number;
  groups: OffenderCategoryGroup[];
}

/** Một diện được gắn cho đối tượng (kèm lựa chọn con nếu diện đặc thù). */
export interface OffenderCategoryAssignment {
  categoryId: string;
  categoryCode: string;
  categoryName: string;
  categoryColor: string | null;
  groupId: string | null;
  groupCode: string | null;
  groupName: string | null;
}

export interface OffenderCategorySelection {
  categoryId: string;
  groupId?: string;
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

export interface OffenderPayload {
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
  /** Link ảnh đại diện đã upload lên RustFS (vd `/api/v1/media-files/{id}/content`). */
  avatarUrl?: string;
  categoryId: string;
  categories?: OffenderCategorySelection[];
  areaId: string;
  neighborhoodId: string;
  riskLevel?: RiskLevel;
  assignedUnitId?: string;
  /** `null` để bỏ gán cán bộ phụ trách; bỏ trống khi tạo = mặc định cán bộ tạo */
  assignedOfficerId?: string | null;
  extraData?: Record<string, unknown>;
  note?: string;
}

export type OffenderListParams = Record<string, string | number | boolean | undefined>;

const BASE = '/api/v1/offenders';

export function useOffendersList(params: OffenderListParams, options?: { enabled?: boolean }) {
  return useApiQuery<PaginatedResponse<Offender>>(
    ['offenders', 'list', params],
    () => httpClient.getList<Offender>(BASE, params),
    { enabled: options?.enabled },
  );
}

export function useOffenderDetail(id?: string, includeDeleted = true) {
  return useApiQuery<Offender>(
    ['offenders', 'detail', id, includeDeleted],
    () =>
      httpClient.get<Offender>(
        `${BASE}/${id}`,
        includeDeleted ? { includeDeleted: true } : undefined,
      ),
    { enabled: !!id },
  );
}

/** Danh mục diện đối tượng — dữ liệu tĩnh ít đổi, cache lâu. */
export function useOffenderCategories() {
  return useApiQuery<OffenderCategory[]>(['offenders', 'categories'], () =>
    httpClient.get<OffenderCategory[]>(`${BASE}/categories`),
  );
}

export interface CreateCategoryPayload {
  code: string;
  name: string;
  description?: string;
  color?: string;
  sortOrder?: number;
  groups?: Array<{ code?: string; name: string; sortOrder?: number }>;
}

export interface UpdateCategoryPayload {
  name?: string;
  description?: string;
  color?: string;
  sortOrder?: number;
  isActive?: boolean;
}

export function useCreateOffenderCategory() {
  return useApiMutation<OffenderCategory, CreateCategoryPayload>(
    (payload) => httpClient.post<OffenderCategory>(`${BASE}/categories`, payload),
    { onSuccess: () => void invalidateQueries([['offenders', 'categories']]) },
  );
}

export function useUpdateOffenderCategory() {
  return useApiMutation<OffenderCategory, { id: string } & UpdateCategoryPayload>(
    ({ id, ...payload }) => httpClient.patch<OffenderCategory>(`${BASE}/categories/${id}`, payload),
    { onSuccess: () => void invalidateQueries([['offenders', 'categories']]) },
  );
}

export function useSoftDeleteOffenderCategory() {
  return useApiMutation<OffenderCategory, string>(
    (id) => httpClient.patch<OffenderCategory>(`${BASE}/categories/${id}/soft-delete`),
    { onSuccess: () => void invalidateQueries([['offenders', 'categories']]) },
  );
}

export function useRestoreOffenderCategory() {
  return useApiMutation<OffenderCategory, string>(
    (id) => httpClient.patch<OffenderCategory>(`${BASE}/categories/${id}/restore`),
    { onSuccess: () => void invalidateQueries([['offenders', 'categories']]) },
  );
}

export function useCreateCategoryGroup() {
  return useApiMutation<
    OffenderCategoryGroup,
    { categoryId: string; code?: string; name: string; sortOrder?: number }
  >(
    ({ categoryId, ...payload }) =>
      httpClient.post<OffenderCategoryGroup>(`${BASE}/categories/${categoryId}/groups`, payload),
    { onSuccess: () => void invalidateQueries([['offenders', 'categories']]) },
  );
}

export function useUpdateCategoryGroup() {
  return useApiMutation<
    OffenderCategoryGroup,
    { groupId: string; name?: string; sortOrder?: number; isActive?: boolean }
  >(
    ({ groupId, ...payload }) =>
      httpClient.patch<OffenderCategoryGroup>(`${BASE}/categories/groups/${groupId}`, payload),
    { onSuccess: () => void invalidateQueries([['offenders', 'categories']]) },
  );
}

export function useSoftDeleteCategoryGroup() {
  return useApiMutation<OffenderCategoryGroup, string>(
    (groupId) =>
      httpClient.patch<OffenderCategoryGroup>(`${BASE}/categories/groups/${groupId}/soft-delete`),
    { onSuccess: () => void invalidateQueries([['offenders', 'categories']]) },
  );
}

export function useReorderCategoryGroups() {
  return useApiMutation<OffenderCategoryGroup[], { categoryId: string; groupIds: string[] }>(
    ({ categoryId, groupIds }) =>
      httpClient.patch<OffenderCategoryGroup[]>(`${BASE}/categories/${categoryId}/groups/reorder`, {
        groupIds,
      }),
    { onSuccess: () => void invalidateQueries([['offenders', 'categories']]) },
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
    () => httpClient.get<Area>(`/api/v1/areas/${areaId}`).then((area) => area.neighborhoods ?? []),
    { enabled: !!areaId },
  );
}

export interface AssignableOfficer {
  id: string;
  fullName: string;
  role: string;
  position: string | null;
}

/**
 * Danh sách cán bộ (role OFFICER, đang hoạt động) để chọn cán bộ phụ trách hồ sơ.
 * Dùng endpoint chuyên dụng `GET /api/v1/users/officers` — không cần quyền users:read.
 */
export function useOfficersForAssign(enabled: boolean) {
  return useApiQuery<AssignableOfficer[]>(
    ['users', 'officers'],
    () => httpClient.get<AssignableOfficer[]>('/api/v1/users/officers'),
    { enabled },
  );
}

export function useCreateOffender() {
  return useApiMutation<Offender, OffenderPayload>(
    (payload) => httpClient.post<Offender>(BASE, payload),
    { onSuccess: () => void invalidateQueries([['offenders']]) },
  );
}

export function useUpdateOffender() {
  return useApiMutation<Offender, { id: string } & Partial<OffenderPayload>>(
    ({ id, ...payload }) => httpClient.patch<Offender>(`${BASE}/${id}`, payload),
    { onSuccess: () => void invalidateQueries([['offenders']]) },
  );
}

export function useSoftDeleteOffender() {
  return useApiMutation<Offender, { id: string; reason?: string }>(
    ({ id, reason }) =>
      httpClient.patch<Offender>(`${BASE}/${id}/soft-delete`, reason ? { reason } : {}),
    { onSuccess: () => void invalidateQueries([['offenders']]) },
  );
}

export function useRestoreOffender() {
  return useApiMutation<Offender, string>(
    (id) => httpClient.patch<Offender>(`${BASE}/${id}/restore`),
    {
      onSuccess: () => void invalidateQueries([['offenders']]),
    },
  );
}

export function useUploadOffenderAvatar() {
  return useApiMutation<Offender, { id: string; file: File }>(
    ({ id, file }) => {
      const formData = new FormData();
      formData.append('file', file);
      return httpClient.upload<Offender>(`${BASE}/${id}/avatar`, formData);
    },
    { onSuccess: () => void invalidateQueries([['offenders']]) },
  );
}

/** Metadata tệp/ảnh trả về từ POST /api/v1/media-files (RustFS). */
export interface MediaFile {
  id: string;
  bucket: string;
  objectKey: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  fileType: 'IMAGE' | 'DOCUMENT' | 'OTHER';
  checksum: string | null;
  entityType: string | null;
  entityId: string | null;
  uploadedById: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  /** Đường dẫn tải nội dung qua API — lưu vào `avatar_url` của hồ sơ. */
  contentUrl: string;
}

/**
 * Upload ảnh lên RustFS (POST /api/v1/media-files) trước khi lưu hồ sơ.
 * Backend trả về `contentUrl`; FE truyền link đó vào `avatarUrl` khi tạo/sửa offender.
 */
export function uploadMediaImage(file: File, entityId?: string): Promise<MediaFile> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('entityType', 'offenders');
  if (entityId) formData.append('entityId', entityId);
  return httpClient.upload<MediaFile>('/api/v1/media-files', formData);
}

/**
 * Tải ảnh theo `avatarUrl` đã lưu (vd `/api/v1/media-files/{id}/content`).
 * Gọi `GET /api/v1/media-files/content?url=...` (cần Bearer token) rồi đổi sang blob URL
 * để dùng làm `src` cho thẻ `<img>`.
 */
export async function fetchAvatarBlobUrl(avatarUrl: string): Promise<string> {
  const blob = await httpClient.download('/api/v1/media-files/content', { url: avatarUrl });
  return URL.createObjectURL(blob);
}
