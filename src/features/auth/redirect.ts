import type { UserRole } from '@/core/auth';

/** Trang mặc định sau đăng nhập theo vai trò. */
export function homeForRole(role: UserRole): string {
  return role === 'ADMIN' ? '/users' : '/dashboard';
}
