import { httpClient, type PaginatedResponse } from '@/core/http';
import { useApiMutation, useApiQuery } from '@/core/query';

export interface User {
  id: string;
  code: string;
  email: string;
  name: string;
  phone: string | null;
  status: string;
  roles: string[];
  customFields: Record<string, unknown> | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CreateUserPayload {
  code: string;
  email: string;
  name: string;
  password: string;
  phone?: string;
  status?: string;
  roles?: string[];
  customFields?: Record<string, unknown>;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  phone?: string;
  status?: string;
  roles?: string[];
  customFields?: Record<string, unknown>;
}

export type ListQueryParams = Record<string, string | number | undefined>;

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
