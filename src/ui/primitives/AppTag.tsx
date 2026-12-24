import { Tag } from 'antd';
import type { ReactNode } from 'react';

export type AppTagTone = 'success' | 'warning' | 'error' | 'info' | 'default';

export interface AppTagProps {
  children?: ReactNode;
  tone?: AppTagTone;
}

const COLORS: Record<AppTagTone, string | undefined> = {
  success: 'green',
  warning: 'orange',
  error: 'red',
  info: 'blue',
  default: undefined,
};

export function AppTag({ children, tone = 'default' }: AppTagProps) {
  return <Tag color={COLORS[tone]}>{children}</Tag>;
}
