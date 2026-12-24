import { useAuthStore } from './auth.store';

/** Kiểm tra quyền của user hiện tại theo mã quyền backend (<resource>:<action>). */
export function usePermission(permission?: string): boolean {
  const user = useAuthStore((state) => state.user);
  if (!permission) return true;
  return !!user?.permissions.includes(permission);
}

export function useHasAnyPermission(permissions: string[]): boolean {
  const user = useAuthStore((state) => state.user);
  if (!user) return false;
  return permissions.some((permission) => user.permissions.includes(permission));
}
