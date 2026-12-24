import type { ReactNode } from 'react';
import { useAuthStore } from '@/core/auth';

export interface PermissionGateProps {
  permission?: string;
  anyOf?: string[];
  fallback?: ReactNode;
  children: ReactNode;
}

/** Ẩn hoặc thay thế nội dung theo mã quyền RBAC backend (<resource>:<action>). */
export function PermissionGate({ permission, anyOf, fallback = null, children }: PermissionGateProps) {
  const permissions = useAuthStore((state) => state.user?.permissions) ?? [];
  const allowed =
    anyOf && anyOf.length > 0
      ? anyOf.some((code) => permissions.includes(code))
      : permission
        ? permissions.includes(permission)
        : true;
  return <>{allowed ? children : fallback}</>;
}
