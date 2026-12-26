import { useEffect } from 'react';
import { expireSession, isTokenExpired, useAuthStore } from '@/core/auth';
import { checkTokenApi } from '@/features/auth/auth.api';

/** Chu kỳ FE tự kiểm tra hạn token với backend (5 phút). */
export const TOKEN_CHECK_INTERVAL_MS = 5 * 60 * 1000;

/**
 * Cứ 5 phút gọi POST /api/v1/auth/check để xem token còn hạn không.
 * - Token trong blacklist hoặc hết hạn/session mất trên Redis -> xoá session + về /login.
 * - Lỗi mạng tạm thời: bỏ qua, chờ lần kiểm tra sau.
 * Chỉ chạy khi đã đăng nhập (có accessToken).
 */
export function useTokenCheck(): void {
  const accessToken = useAuthStore((state) => state.accessToken);
  const accessTokenExpiresAt = useAuthStore((state) => state.accessTokenExpiresAt);

  useEffect(() => {
    if (!accessToken) return;

    // Đã quá hạn theo đồng hồ local -> đăng xuất luôn, không cần gọi API.
    if (isTokenExpired(accessTokenExpiresAt)) {
      expireSession();
      return;
    }

    let cancelled = false;
    const check = async () => {
      if (cancelled) return;
      if (isTokenExpired(useAuthStore.getState().accessTokenExpiresAt)) {
        expireSession();
        return;
      }
      try {
        const result = await checkTokenApi();
        if (cancelled) return;
        if (!result.valid) {
          // reason: BLACKLISTED | EXPIRED | SESSION_EXPIRED | INVALID -> đá ra login.
          expireSession();
        }
      } catch {
        // Lỗi mạng/5xx: bỏ qua, lần kiểm tra sau sẽ thử lại.
      }
    };

    const timer = window.setInterval(() => void check(), TOKEN_CHECK_INTERVAL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [accessToken, accessTokenExpiresAt]);
}
