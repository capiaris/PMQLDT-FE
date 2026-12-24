import {
  CheckOutlined,
  CloseOutlined,
  DeleteOutlined,
  DownloadOutlined,
  EditOutlined,
  EyeOutlined,
  FilterOutlined,
  LockOutlined,
  LogoutOutlined,
  MenuOutlined,
  PlusOutlined,
  ReloadOutlined,
  SearchOutlined,
  UploadOutlined,
  UserOutlined,
} from '@ant-design/icons';
import type { ReactNode } from 'react';

const ICONS: Record<string, ReactNode> = {
  plus: <PlusOutlined />,
  edit: <EditOutlined />,
  delete: <DeleteOutlined />,
  search: <SearchOutlined />,
  upload: <UploadOutlined />,
  download: <DownloadOutlined />,
  refresh: <ReloadOutlined />,
  eye: <EyeOutlined />,
  lock: <LockOutlined />,
  user: <UserOutlined />,
  logout: <LogoutOutlined />,
  menu: <MenuOutlined />,
  check: <CheckOutlined />,
  close: <CloseOutlined />,
  filter: <FilterOutlined />,
};

export type AppIconName = keyof typeof ICONS;

export interface AppIconProps {
  name: AppIconName;
}

/** Bọc icon để features/patterns không import @ant-design/icons trực tiếp. */
export function AppIcon({ name }: AppIconProps) {
  return <>{ICONS[name]}</>;
}
