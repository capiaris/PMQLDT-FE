import { useEffect, useState } from 'react';
import { fetchAvatarBlobUrl } from './offenders.api';

export interface OffenderAvatarProps {
  /** Link ảnh đã lưu ở hồ sơ (`offender.avatarUrl`). Rỗng -> hiển thị avatar chữ. */
  avatarUrl: string | null | undefined;
  fullName: string;
  /** Class cho `<img>` (vd `photo` ở trang chi tiết, `av` ở danh sách). */
  className?: string;
  /** Class cho fallback chữ (mặc định `av`). */
  fallbackClassName?: string;
  style?: React.CSSProperties;
  fallbackStyle?: React.CSSProperties;
  fallback: React.ReactNode;
}

interface LoadedAvatar {
  url: string;
  blobUrl: string;
  failed: boolean;
}

/**
 * Ảnh đại diện đối tượng: gọi API lấy nội dung ảnh từ RustFS theo `avatar_url`
 * (`GET /api/v1/media-files/content?url=...`, cần Bearer token) rồi hiển thị qua blob URL.
 * Nếu không có ảnh / tải lỗi -> hiển thị fallback (avatar chữ).
 */
export function OffenderAvatar({
  avatarUrl,
  fullName,
  className = 'photo',
  fallbackClassName = 'av',
  style,
  fallbackStyle,
  fallback,
}: OffenderAvatarProps) {
  const [loaded, setLoaded] = useState<LoadedAvatar | null>(null);

  useEffect(() => {
    if (!avatarUrl) return undefined;

    let cancelled = false;
    let objectUrl: string | null = null;
    fetchAvatarBlobUrl(avatarUrl)
      .then((url) => {
        objectUrl = url;
        if (cancelled) {
          URL.revokeObjectURL(url);
          return;
        }
        setLoaded({ url: avatarUrl, blobUrl: url, failed: false });
      })
      .catch(() => {
        if (!cancelled) setLoaded({ url: avatarUrl, blobUrl: '', failed: true });
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [avatarUrl]);

  // Chỉ dùng kết quả khớp với avatarUrl hiện tại — tránh nháy ảnh cũ khi đổi hồ sơ.
  const current = loaded && loaded.url === avatarUrl ? loaded : null;
  const blobUrl = current && !current.failed ? current.blobUrl : null;

  if (!avatarUrl || !blobUrl) {
    return (
      <span className={fallbackClassName} style={fallbackStyle}>
        {fallback}
      </span>
    );
  }

  return (
    <img
      className={className}
      style={style}
      src={blobUrl}
      alt={`Ảnh chân dung ${fullName}`}
    />
  );
}
