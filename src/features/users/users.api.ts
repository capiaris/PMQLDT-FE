import type { UserRole } from '@/core/auth';
import { httpClient, type PaginatedResponse } from '@/core/http';
import { useApiMutation, useApiQuery } from '@/core/query';

/** Đúng shape `UserDto` backend trả về. */
export interface User {
  id: string;
  username: string;
  fullName: string;
  rank: string | null;
  position: string | null;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
  unitId: string | null;
  unitName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserPayload {
  username: string;
  fullName: string;
  password: string;
  rank?: string;
  position?: string;
  phone?: string;
  role?: UserRole;
  isActive?: boolean;
  unitId?: string;
}

export interface UpdateUserPayload {
  fullName?: string;
  rank?: string;
  position?: string;
  phone?: string;
  role?: UserRole;
  isActive?: boolean;
  unitId?: string;
}

export type ListQueryParams = Record<string, string | number | boolean | undefined>;

const BASE = '/api/v1/users';

export function useUsersList(params: ListQueryParams) {
  return useApiQuery<PaginatedResponse<User>>(['users', 'list', params], () =>
    httpClient.getList<User>(BASE, params),
  );
}

export function useUserDetail(id?: string) {
  return useApiQuery<User>(['users', 'detail', id], () => httpClient.get<User>(`${BASE}/${id}`), {
    enabled: !!id,
  });
}

export function useCreateUser() {
  return useApiMutation<User, CreateUserPayload>((payload) => httpClient.post<User>(BASE, payload));
}

export function useUpdateUser() {
  return useApiMutation<User, { id: string } & UpdateUserPayload>(({ id, ...payload }) =>
    httpClient.patch<User>(`${BASE}/${id}`, payload),
  );
}

export function useSoftDeleteUser() {
  return useApiMutation<User, string>((id) => httpClient.patch<User>(`${BASE}/${id}/soft-delete`));
}

export function useRestoreUser() {
  return useApiMutation<User, string>((id) => httpClient.patch<User>(`${BASE}/${id}/restore`));
}
